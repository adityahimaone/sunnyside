import { test, expect, type Page } from '@playwright/test'

/**
 * The hero, then one record: six sleeves that stack, under one sun. See
 * `plan.md`. What each object does is in `work.spec.ts` and `side-a.spec.ts`.
 */

/** Scroll to a share of a section's own scroll. Twice: lazy parts move it. */
async function visit(page: Page, id: string, share = 0) {
  for (let i = 0; i < 2; i++) {
    await page.evaluate(
      ([id, share]) => {
        const el = document.getElementById(id as string)!
        const box = el.getBoundingClientRect()
        window.scrollTo({
          top:
            box.top +
            window.scrollY +
            Math.max(0, box.height - window.innerHeight) * (share as number),
          behavior: 'instant',
        })
      },
      [id, share] as const,
    )
    await page.waitForTimeout(350)
  }
}

async function open(page: Page) {
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  // The openers are drawn once the page has taken over.
  await page.waitForSelector('#outro [data-ready="true"]', {
    state: 'attached',
  })
}

test('the scenes are in story order', async ({ page }) => {
  await open(page)
  const ids = await page.evaluate(() =>
    Array.from(
      document.querySelectorAll('main > section[id], [data-sleeve]'),
      (s) => s.id,
    ),
  )
  expect(ids).toEqual([
    'home',
    'about',
    'showcase',
    'work',
    'skills',
    'contact',
    'outro',
  ])
})

for (const motion of ['no-preference', 'reduce'] as const) {
  test(`no console errors, motion ${motion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: motion })
    const errors: string[] = []
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    page.on('pageerror', (e) => errors.push(String(e)))
    await open(page)
    for (const id of ['about', 'showcase', 'work', 'skills', 'contact'])
      await visit(page, id, 0.5)
    const real = errors.filter(
      (e) => !/Failed to load resource|MIME type|net::ERR_/.test(e),
    )
    expect(real, real.join(' | ')).toHaveLength(0)
  })
}

test('there is only ever one sun', async ({ page }) => {
  await open(page)
  for (const [id, share] of [
    ['about', 0.3],
    ['showcase', 0.5],
    ['work', 0.6],
    ['skills', 0.5],
    ['contact', 0],
  ] as const) {
    await visit(page, id, share)
    await expect(page.locator('[data-the-sun]')).toHaveCount(1)
    await expect(page.locator('[data-the-sun]')).not.toHaveAttribute(
      'data-form',
      'hidden',
    )
  }
})

test('the page behind the sleeves never shows', async ({ page }) => {
  for (const [width, height] of [
    [1280, 720],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height })
    await open(page)
    await visit(page, 'outro')
    const bare = await page.evaluate(async () => {
      const first = document.querySelector('[data-sleeve]')!
      const from = first.getBoundingClientRect().top + scrollY - innerHeight
      const end = document.documentElement.scrollHeight - innerHeight
      const found: string[] = []
      for (let i = 0; i <= 140; i++) {
        scrollTo({ top: from + ((end - from) * i) / 140, behavior: 'instant' })
        await new Promise((r) => requestAnimationFrame(() => setTimeout(r)))
        for (const x of [1, innerWidth / 2, innerWidth - 2])
          for (let y = 1; y < innerHeight; y += innerHeight / 20) {
            const hit = document.elementsFromPoint(x, y)
            if (!hit.some((el) => el.closest('[data-sleeve], #home')))
              found.push(`${Math.round(scrollY)}: ${x},${Math.round(y)}`)
          }
      }
      return found
    })
    expect(bare).toEqual([])
  }
})

test('a chapter link lands with the title in place', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await open(page)
  await visit(page, 'about')
  await page
    .getByRole('navigation', { name: 'Page chapters' })
    .getByRole('button', { name: /Work/ })
    .click()
  const line = page.locator('#work-title [data-live]').filter({ visible: true })
  await expect
    .poll(async () =>
      Number(
        await line
          .last()
          .evaluate((el) => (el as HTMLElement).style.fontWeight),
      ),
    )
    .toBeGreaterThan(700)
  await expect(page.locator('#work [data-on="true"]').first()).toBeVisible()
})

test('every release, system and tool is on the page', async ({ page }) => {
  await open(page)
  const work = page.locator('#work')
  await expect(work.locator('a[href^="/projects/"]')).toHaveCount(16)
  expect(
    await work.locator('section a').count(),
    'design systems',
  ).toBeGreaterThanOrEqual(16)
  await expect(page.locator('#skills li')).toHaveCount(19)
  for (const name of [
    'I make the interface and the thing behind it.',
    'Work that shipped.',
    'Bring me the hard part.',
  ])
    await expect(page.getByRole('heading', { name, exact: true })).toHaveCount(
      1,
    )
})

test('reduced motion holds nothing and shows everything', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page)
  await visit(page, 'work')
  const hidden = await page.evaluate(
    () =>
      [...document.querySelectorAll('[data-sleeve] [data-on]')].filter(
        (el) => getComputedStyle(el).opacity !== '1',
      ).length,
  )
  expect(hidden).toBe(0)
})

for (const width of [320, 390, 820, 1440]) {
  test(`no scene overflows sideways at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await open(page)
    for (const id of ['about', 'showcase', 'work', 'skills', 'contact']) {
      await visit(page, id, 0.5)
      const extra = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      )
      expect(extra, id).toBeLessThanOrEqual(0)
    }
  })
}

test('the landing document ships render-blocking CSS in head', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/', { waitUntil: 'domcontentloaded' })

  /* The unstyled-flash bug, guarded.

     The critical-css script used to delete the stylesheet <link> tags and
     replace them with an inline block. When that block was trimmed it turned
     out to be almost entirely @font-face, so nothing styled the document until
     React injected the sheets during hydration — a cold first visit rendered
     raw markup for over a second. The links are render-blocking and are what
     hold the first paint, so their presence in <head> is the contract. */
  const head = await page.evaluate(() => {
    const h = document.head.innerHTML
    return {
      links: document.head.querySelectorAll('link[rel="stylesheet"]').length,
      inlineCritical: h.includes('data-critical'),
      bodyLinks: document.body.querySelectorAll('link[rel="stylesheet"]')
        .length,
    }
  })

  expect(head.links, 'stylesheet links in <head>').toBeGreaterThan(0)
  expect(
    head.bodyLinks,
    'stylesheet links must not be stranded in <body>',
  ).toBe(0)
  expect(head.inlineCritical, 'critical CSS inlined').toBe(true)
})

test('the first paint is already styled', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })

  /* Cold and throttled: the case a first-time visitor and every shared link
     get. A warm edge hid this entirely — FCP measured ~0.59s cached versus
     ~1.49s cold, which is why it survived review. */
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Network.enable')
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 40,
    downloadThroughput: (10 * 1024 * 1024) / 8 / 4,
    uploadThroughput: (2 * 1024 * 1024) / 8 / 4,
  })
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })

  await page.goto('/', { waitUntil: 'commit' })

  // Wait for the first paint, then judge what it produced.
  await page.waitForFunction(
    () => performance.getEntriesByType('paint').length > 0,
    undefined,
    { timeout: 15_000 },
  )
  await page.waitForTimeout(150)

  const atFirstPaint = await page.evaluate(() => {
    const hero = document.querySelector('main > section')
    const r = hero?.getBoundingClientRect()
    return {
      /* The unstyled hero collapsed to the raw text line height; a styled one is
         a full-bleed panel. 1200px wide also proves the layout rules ran, not
         just the font faces. */
      heroWidth: r ? Math.round(r.width) : 0,
      heroHeight: r ? Math.round(r.height) : 0,
      sheets: document.styleSheets.length,
    }
  })

  expect(
    atFirstPaint.heroWidth,
    'hero laid out at first paint',
  ).toBeGreaterThanOrEqual(1200)
  expect(
    atFirstPaint.heroHeight,
    'hero has real height at first paint (not collapsed)',
  ).toBeGreaterThan(400)
})
