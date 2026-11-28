#!/usr/bin/env node
/**
 * inspect.mjs — Real-Browser Multi-Viewport Floor & Layout Inspector
 *
 * Usage:
 *   node scripts/inspect.mjs <url-or-file> [--root dist] [--slug <slug>] [--kind software]
 *     [--widths 1440,1024,768,390,375] [--landscape] [--check-dark] [--check-zoom] [--json]
 */
import { resolve } from 'node:path'
import { serveStaticIfNeeded, withCdpSession } from './lib/cdp.mjs'

const args = process.argv.slice(2)
const has = (n) => args.includes(`--${n}`)
const flag = (n, fb) => {
  const i = args.indexOf(`--${n}`)
  return i === -1 ? fb : args[i + 1]
}

const isMain = Boolean(process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname))

if (isMain && (has('help') || !args.length)) {
  console.log(`
Sunnyside Taste UI Real-Browser Inspector
Usage:
  node scripts/inspect.mjs <url-or-file> [--root dist] [--slug <slug>] [--kind software]
    [--widths 1440,1024,768,390,375] [--landscape] [--check-dark] [--check-zoom] [--json]
Measures all 10 Floor laws, light+dark contrast, landscape overflow, 200% zoom, reduced motion, and imagery.
`)
  process.exit(0)
}

const DOM_AUDIT_FN = `((opts) => {
  const findings = [];
  const add = (sev, rule, detail) => findings.push({ severity: sev, rule, detail });
  const parseRgb = (s) => {
    const m = String(s || '').match(/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)(?:,\\s*([\\d.]+))?/i);
    if (!m) return null;
    return { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] };
  };
  const lum = (c) => {
    const [r, g, b] = [c.r, c.g, c.b].map((v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (fg, bg) => {
    const l1 = lum(fg), l2 = lum(bg);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  };
  const effBg = (el) => {
    let cur = el;
    while (cur && cur.nodeType === 1) {
      const c = parseRgb(getComputedStyle(cur).backgroundColor);
      if (c && c.a >= 0.85) return c;
      cur = cur.parentElement;
    }
    return { r: 255, g: 255, b: 255, a: 1 };
  };

  const overflow = document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;
  if (overflow) add('FAIL', 'no-overflow', \`scrollWidth \${document.documentElement.scrollWidth} > clientWidth \${document.documentElement.clientWidth} at \${window.innerWidth}px\`);

  // H1 lines & scale ratio
  const h1 = document.querySelector('h1');
  let h1Lines = 0, h1Px = 0, bodyPx = 16;
  if (h1) {
    const cs = getComputedStyle(h1);
    h1Px = parseFloat(cs.fontSize) || 0;
    const lh = parseFloat(cs.lineHeight) || h1Px * 1.1;
    const rect = h1.getBoundingClientRect();
    h1Lines = Math.max(1, Math.round(rect.height / lh));
    if (h1Lines > 2) add('FAIL', 'h1-two-lines', \`H1 wraps to \${h1Lines} lines at \${window.innerWidth}px (max 2)\`);
  } else {
    add('FAIL', 'h1-present', 'No <h1> element found');
  }
  const p0 = document.querySelector('main p');
  if (p0) bodyPx = parseFloat(getComputedStyle(p0).fontSize) || 16;
  const typeRatio = bodyPx ? Number((h1Px / bodyPx).toFixed(2)) : 0;
  if (opts.width >= 1024 && typeRatio < 2.2) add('FAIL', 'type-scale-ratio', \`H1/body ratio \${typeRatio} < 2.2\`);

  if (opts.width >= 1200) {
    // Floor 1: Zero Eyebrows above h1/h2
    for (const h of document.querySelectorAll('h1, main section h2')) {
      const prev = h.previousElementSibling;
      if (prev && /P|SPAN|DIV/.test(prev.tagName)) {
        const pcs = getComputedStyle(prev);
        const pSize = parseFloat(pcs.fontSize) || 16;
        if (pSize <= 13 && (pcs.textTransform === 'uppercase' || parseFloat(pcs.letterSpacing) > 0.5) && !prev.closest('[data-faux-ui]')) {
          add('FAIL', 'zero-eyebrows', \`Eyebrow "\${prev.textContent.trim().slice(0, 40)}" precedes \${h.tagName}\`);
        }
      }
    }

    // Floor 2: Monospace legal in 4 places only
    for (const el of document.querySelectorAll('nav a, button, .btn, h1, h2, main p')) {
      if (el.closest('table, code, pre, [data-mono-legal], [data-faux-ui], [data-live-thing], .rail-num, .stamp')) continue;
      const ff = getComputedStyle(el).fontFamily.toLowerCase();
      if (/mono|courier|consolas/.test(ff)) {
        add('FAIL', 'mono-legal-only', \`Monospace used on <\${el.tagName.toLowerCase()}> ("\${el.textContent.trim().slice(0, 30)}")\`);
        break;
      }
    }

    // Floor 4: Single primary accent button in hero fold
    const hero = document.querySelector('main > section');
    if (hero) {
      const bodyBg = effBg(document.body);
      const primaryBtns = [...hero.querySelectorAll('a, button')].filter((b) => {
        const bg = parseRgb(getComputedStyle(b).backgroundColor);
        if (!bg || bg.a < 0.5) return false;
        const diff = Math.abs(bg.r - bodyBg.r) + Math.abs(bg.g - bodyBg.g) + Math.abs(bg.b - bodyBg.b);
        return diff > 60 && b.getBoundingClientRect().height >= 32;
      });
      if (primaryBtns.length > 1) {
        add('FAIL', 'single-primary-action', \`\${primaryBtns.length} filled primary actions in hero section (max 1)\`);
      }
    }

    // Floor 5: No nested bordered cards
    const cards = [...document.querySelectorAll('main article, main .card, main [class*="card"], main [class*="panel"]')].filter((el) => {
      if (el.closest('[data-faux-ui], [data-live-thing]')) return false;
      const cs = getComputedStyle(el);
      return parseFloat(cs.borderTopWidth) >= 1 && parseFloat(cs.paddingTop) >= 12;
    });
    for (const c of cards) {
      if (cards.some((other) => other !== c && other.contains(c))) {
        add('FAIL', 'no-nested-cards', 'Bordered card nested inside another bordered card');
        break;
      }
    }

    // Floor 6: All eager/loaded images render
    const brokenImgs = [...document.querySelectorAll('img')].filter((img) => img.getAttribute('loading') !== 'lazy' && (!img.complete || img.naturalWidth === 0)).map((i) => i.getAttribute('src'));
    if (brokenImgs.length) add('FAIL', 'broken-images', \`\${brokenImgs.length} image(s) failed to load: \${brokenImgs.slice(0, 3).join(', ')}\`);

    // Imagery floor & Live Thing & Fullness
    const realImgs = [...document.querySelectorAll('img')].filter((img) => !img.getAttribute('src')?.toLowerCase().split('?')[0].endsWith('.svg'));
    const hasFauxUi = Boolean(document.querySelector('[data-faux-ui]'));
    const hasLiveThing = Boolean(document.querySelector('[data-live-thing]'));
    if (!hasLiveThing) add('FAIL', 'one-live-thing', 'Missing [data-live-thing] interactive element');
    if (opts.kind === 'software') {
      if (!hasFauxUi && realImgs.length < 2) add('FAIL', 'software-visual-floor', 'Software page requires [data-faux-ui] or >= 2 real visuals');
    } else if (realImgs.length < 4) {
      add('FAIL', 'imagery-floor', \`\${opts.kind} page has \${realImgs.length} real photos (min 4 required)\`);
    }

    const secs = [...document.querySelectorAll('main > section')];
    const sparseSecs = secs.filter((s) => s.getBoundingClientRect().height < 220 && s.textContent.trim().length < 80);
    if (sparseSecs.length >= 2) add('FAIL', 'fullness-rule', \`\${sparseSecs.length} near-empty sections (max 1 deliberate rest)\`);

    // Floor 8: Equal Edge Margins on main wrap
    const wraps = [...document.querySelectorAll('main .wrap, main [class*="shell"], main [class*="wrap"]')].slice(0, 3);
    for (const w of wraps) {
      const r = w.getBoundingClientRect();
      if (r.width > 600 && Math.abs(r.left - (window.innerWidth - r.right)) > 4) {
        add('FAIL', 'equal-edges', \`Unbalanced container edges: left=\${Math.round(r.left)} right=\${Math.round(window.innerWidth - r.right)}\`);
        break;
      }
    }
  }

  // Mobile tap target check at 390px
  if (opts.width <= 395 && !opts.landscape) {
    const smallControls = [...document.querySelectorAll('main button, main a.btn, main a[class*="btn"], header a')].filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.height < 24;
    });
    if (smallControls.length) add('WARN', 'tap-target-24', \`\${smallControls.length} control(s) < 24px tall at \${opts.width}px\`);
  }

  // Contrast sampling
  let minContrast = 21;
  let worstPair = null;
  for (const el of document.querySelectorAll('main h1, main h2, main p, main li, main dt, main dd, header a')) {
    if (!el.textContent || !el.textContent.trim()) continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    const cs = getComputedStyle(el);
    if (parseFloat(cs.opacity) === 0) continue;
    const fg = parseRgb(cs.color);
    const bg = effBg(el);
    if (!fg || !bg) continue;
    const cr = contrast(fg, bg);
    const isLarge = parseFloat(cs.fontSize) >= 24 || (parseFloat(cs.fontSize) >= 18.66 && Number(cs.fontWeight) >= 700);
    const req = isLarge ? 3.0 : 4.5;
    if (cr < minContrast) {
      minContrast = Number(cr.toFixed(2));
      worstPair = \`\${el.tagName.toLowerCase()} ("\${el.textContent.trim().slice(0, 24)}") \${minContrast}:1 < \${req}:1\`;
    }
    if (cr < req) {
      add('FAIL', opts.darkPass ? 'dark-contrast' : 'light-contrast', \`Low contrast \${cr.toFixed(2)}:1 (min \${req}:1) on \${el.tagName.toLowerCase()} "\${el.textContent.trim().slice(0, 24)}"\`);
      break;
    }
  }

  let liveThingControls = 0
  let hasFauxUi = false
  let hasThemeToggle = false
  let realPhotoCount = 0
  let h1Chars = 0
  let h1Words = 0
  if (opts.width >= 1200) {
    liveThingControls = document.querySelectorAll('[data-live-thing] button, [data-live-thing] input, [data-live-thing] select').length
    hasFauxUi = Boolean(document.querySelector('[data-faux-ui]'))
    hasThemeToggle = Boolean(document.querySelector('header button[aria-pressed]'))
    realPhotoCount = Array.from(document.querySelectorAll('img')).filter((img) => {
      const r = img.getBoundingClientRect()
      return img.complete && img.naturalWidth > 0 && r.width >= 80 && r.height >= 60
    }).length
    if (h1) {
      const t = h1.textContent.trim().replace(/\\s+/g, ' ')
      h1Chars = t.length
      h1Words = t ? t.split(' ').length : 0
    }
  }

  return { width: window.innerWidth, height: window.innerHeight, overflow, h1Lines, h1Px, bodyPx, typeRatio, minContrast, worstPair, liveThingControls, hasFauxUi, hasThemeToggle, realPhotoCount, h1Chars, h1Words, findings };
})`

export async function runInspect(opts) {
  const srv = await serveStaticIfNeeded(opts.target, opts.rootDir)
  try {
    return await withCdpSession({}, async (page) => {
      const viewports = []
      const widths = opts.widths || [1440, 1024, 768, 390, 375]
      for (const w of widths) {
        const h = w <= 420 ? 844 : w <= 820 ? 1024 : 900
        await page.setViewport({ width: w, height: h, mobile: w <= 480 })
        await page.goto(srv.url)
        const res = await page.evaluate(`(${DOM_AUDIT_FN})(${JSON.stringify({ width: w, kind: opts.kind || 'software', darkPass: false, landscape: false })})`)
        viewports.push(res)
      }

      if (opts.landscape) {
        await page.setViewport({ width: 844, height: 390, mobile: true })
        await page.goto(srv.url)
        viewports.push(await page.evaluate(`(${DOM_AUDIT_FN})(${JSON.stringify({ width: 844, kind: opts.kind || 'software', darkPass: false, landscape: true })})`))
      }

      let darkCheck = null
      if (opts.checkDark) {
        await page.setViewport({ width: 1440, height: 900, mobile: false })
        await page.goto(srv.url)
        await page.evaluate(`(() => {
          for (const n of document.querySelectorAll('*')) {
            for (const a of n.getAttributeNames()) {
              if (/^data-.*scope$/i.test(a) || a === 'data-theme') n.setAttribute(a, 'night');
            }
          }
          document.documentElement.classList.add('dark');
        })()`)
        await new Promise((r) => setTimeout(r, 120))
        darkCheck = await page.evaluate(`(${DOM_AUDIT_FN})(${JSON.stringify({ width: 1440, kind: opts.kind || 'software', darkPass: true, landscape: false })})`)
      }

      let reducedMotionOk = true
      await page.setViewport({ width: 1440, height: 900, mobile: false })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto(srv.url)
      reducedMotionOk = await page.evaluate(`(() => {
        const h1 = document.querySelector('h1');
        if (h1 && parseFloat(getComputedStyle(h1).opacity) === 0) return false;
        return [...document.querySelectorAll('main > section')].every((s) => parseFloat(getComputedStyle(s).opacity) > 0);
      })()`)
      await page.emulateMedia({ reducedMotion: 'no-preference' })

      let zoomOverflow = false
      if (opts.checkZoom) {
        await page.setViewport({ width: 1280, height: 900, mobile: false })
        await page.goto(srv.url)
        zoomOverflow = await page.evaluate(`(() => {
          document.documentElement.style.fontSize = '200%';
          return document.documentElement.scrollWidth > document.documentElement.clientWidth + 2;
        })()`)
      }

      const allFindings = [...viewports.flatMap((v) => v.findings), ...(darkCheck ? darkCheck.findings : [])]
      if (!reducedMotionOk) allFindings.push({ severity: 'FAIL', rule: 'reduced-motion-payoff', detail: 'Element stuck at opacity:0 under prefers-reduced-motion: reduce' })
      if (zoomOverflow) allFindings.push({ severity: 'WARN', rule: 'zoom-200-overflow', detail: 'Horizontal overflow at 200% root font zoom' })
      if (page.pageErrors.length) allFindings.push({ severity: 'FAIL', rule: 'page-errors', detail: page.pageErrors.join(' · ') })

      const fails = allFindings.filter((f) => f.severity === 'FAIL')
      return { ok: fails.length === 0, failCount: fails.length, findings: allFindings, viewports, darkCheck, reducedMotionOk, zoomOverflow }
    })
  } finally {
    await srv.close()
  }
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname)) {
  const target = args.find((a) => !a.startsWith('--'))
  const res = await runInspect({
    target,
    rootDir: flag('root', ''),
    slug: flag('slug', ''),
    kind: flag('kind', 'software'),
    widths: flag('widths', '1440,1024,768,390,375').split(',').map(Number),
    landscape: has('landscape'),
    checkDark: has('check-dark'),
    checkZoom: has('check-zoom'),
  })
  if (has('json')) {
    console.log(JSON.stringify(res, null, 2))
  } else {
    console.log(`\n  inspect.mjs — ${res.viewports.length} viewports · ${res.failCount} FAIL · reducedMotion=${res.reducedMotionOk}`)
    for (const f of res.findings) console.log(`  ${f.severity.padEnd(4)}  ${f.rule.padEnd(22)}  ${f.detail}`)
    console.log()
  }
  process.exit(res.ok ? 0 : 1)
}
