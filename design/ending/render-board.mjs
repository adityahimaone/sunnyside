/**
 * Draws the four-frame storyboard of the ending to storyboard.webp, with the
 * site's own marker script and fonts from a running page.
 *
 *   BROWSER=/path/to/chromium node design/ending/render-board.mjs
 */
import fs from 'node:fs'

import { chromium } from '@playwright/test'

import { layoutScript } from '../../lib/script-alphabet.ts'

const INK = '#191a2e'
const C = {
  cream: '#fffaf1',
  paper: '#f3ecdf',
  cobalt: '#3d53d6',
  deep: '#2c3cae',
  tangerine: '#ff6a2b',
  butter: '#ffd23f',
  pink: '#ffb6e1',
  mint: '#b7e4c7',
  mintLo: '#8fcfa6',
  sky: '#a9c8ff',
}
const [W, H] = [760, 475]
const script = layoutScript('himaone')

const sun = (x, y, r, rays = false) => `<g transform="translate(${x} ${y})">
  ${rays ? Array.from({ length: 14 }, (_, i) => `<path d="M0 ${-r * 1.18}L${r * 0.13} ${-r * 1.5}L${-r * 0.13} ${-r * 1.5}Z" fill="${C.tangerine}" transform="rotate(${(i * 360) / 14})"/>`).join('') : ''}
  <circle r="${r}" fill="${C.butter}" stroke="${INK}" stroke-width="${r * 0.08}"/>
  <circle cx="${-r * 0.33}" cy="${-r * 0.15}" r="${r * 0.1}" fill="${INK}"/><circle cx="${r * 0.33}" cy="${-r * 0.15}" r="${r * 0.1}" fill="${INK}"/>
  <path d="M${-r * 0.42} ${r * 0.18}Q0 ${r * 0.62} ${r * 0.42} ${r * 0.18}" fill="none" stroke="${INK}" stroke-width="${r * 0.11}" stroke-linecap="round"/></g>`
const obi = (
  bg,
  word,
  code,
  ink = INK,
) => `<g><rect width="44" height="${H}" fill="${bg}"/><path d="M44 0V${H}" stroke="${INK}" stroke-width="2"/>
  <rect x="7" y="12" width="30" height="14" rx="7" fill="${C.butter}" stroke="${INK}" stroke-width="1.2"/><text x="22" y="22" font-size="8" text-anchor="middle" class="m">${code}</text>
  ${[...word].map((w, i) => `<text x="22" y="${62 + i * 32}" font-size="28" text-anchor="middle" class="j" fill="${ink}">${w}</text>`).join('')}
  <path d="M0 ${H - 100}H44" stroke="${INK}" stroke-width="2"/>${Array.from({ length: 24 }, (_, i) => `<path d="M${(i % 3) * 15} ${H - 86 + Math.floor(i / 3) * 13}l7.5 -11l7.5 11Z" fill="${INK}"/>`).join('')}</g>`
const knot = (s = 1, solved = false) =>
  solved
    ? `<g transform="scale(${s})" fill="none" stroke-linecap="round">${[26, 19, 12].map((r) => `<ellipse rx="${r}" ry="${r * 0.9}" stroke="${INK}" stroke-width="8"/><ellipse rx="${r}" ry="${r * 0.9}" stroke="${C.tangerine}" stroke-width="5.4"/>`).join('')}</g>`
    : `<g transform="scale(${s})" fill="none" stroke-linecap="round">${['M-24 10C-30 -24 14 -34 22 -8S-16 26 -20 -6S26 -20 24 12S-22 30 -6 -4S30 8 8 22S-26 20 -24 10Z'].map((d) => `<path d="${d}" stroke="${INK}" stroke-width="9"/><path d="${d}" stroke="${C.tangerine}" stroke-width="6"/>`).join('')}</g>`
const blocks = (s = 1, ok = false) =>
  `<g transform="scale(${s})" stroke="${INK}" stroke-width="2">${
    ok
      ? `<rect x="-24" y="-24" width="24" height="24" rx="4" fill="${C.cobalt}"/><rect x="0" y="-24" width="24" height="24" rx="4" fill="${C.butter}"/><rect x="-24" y="0" width="24" height="24" rx="4" fill="${C.mint}"/><rect x="0" y="0" width="24" height="24" rx="4" fill="${C.pink}"/>`
      : `<rect x="-28" y="-2" width="26" height="26" rx="4" fill="${C.cobalt}" transform="rotate(-9)"/><rect x="2" y="4" width="20" height="20" rx="4" fill="${C.mint}" transform="rotate(14 12 14)"/><rect x="-10" y="-28" width="28" height="22" rx="4" fill="${C.butter}" transform="rotate(19 4 -17)"/>`
  }</g>`
const spring = (s = 1, bent = true) =>
  `<g transform="scale(${s})" fill="none" stroke-linecap="round">${Array.from(
    { length: 6 },
    (_, i) => {
      const [x, y] = [bent ? Math.sin(i * 0.85) * 9 : 0, 22 - i * 9]
      return `<ellipse cx="${x}" cy="${y}" rx="17" ry="6" stroke="${INK}" stroke-width="6"/><ellipse cx="${x}" cy="${y}" rx="17" ry="6" stroke="${C.sky}" stroke-width="3.4"/>`
    },
  ).join('')}</g>`
const cube = (
  s = 1,
  gold = false,
) => `<g transform="scale(${s})" stroke="${INK}" stroke-width="2" stroke-linejoin="round"><path d="M0 -28L26 -15V14L0 28L-26 14V-15Z" fill="${C.cream}"/><path d="M-26 -15L0 -2L26 -15M0 -2V28" fill="none"/>
  <path d="M-15 -20L-6 -10L-13 0L-3 9L-9 23M10 -8L16 2L9 12" fill="none" stroke="${gold ? '#f4b928' : INK}" stroke-width="${gold ? 4 : 2.4}"/></g>`
const cap = (x, y, r, c, a = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${a})"><circle r="${r}" fill="${C.cream}" stroke="${INK}" stroke-width="2"/><path d="M${-r} 0a${r} ${r} 0 0 0 ${2 * r} 0Z" fill="${c}" stroke="${INK}" stroke-width="2"/><path d="M${-r * 0.55} ${-r * 0.5}q${r * 0.3} -${r * 0.3} ${r * 0.6} -${r * 0.25}" stroke="#fff" stroke-width="${r * 0.16}" fill="none" stroke-linecap="round"/></g>`
const disc = (x, y, r, a) =>
  `<g transform="translate(${x} ${y}) rotate(${a}) scale(1 .62)"><circle r="${r}" fill="#dfe5ff" stroke="${INK}" stroke-width="2"/><path d="M0 0L${r * 0.7} ${-r * 0.7}A${r} ${r} 0 0 1 ${r} 0Z" fill="${C.pink}"/><circle r="${r * 0.36}" fill="${C.cream}" stroke="${INK}" stroke-width="2"/></g>`

/** HIMA POST. `put` is what lies on the scale. */
const post = (
  x,
  y,
  k,
  put = '',
  slip = 0,
) => `<g transform="translate(${x} ${y}) scale(${k})">
  <ellipse cx="14" cy="236" rx="190" ry="15" fill="${INK}" opacity=".2"/>
  <path d="M170 -28L192 -16V222L170 232Z" fill="${C.mintLo}" stroke="${INK}" stroke-width="2.5"/>
  <rect x="-170" y="-30" width="340" height="262" rx="22" fill="${C.mint}" stroke="${INK}" stroke-width="2.5"/>
  <rect x="-154" y="-14" width="308" height="46" rx="8" fill="${C.butter}" stroke="${INK}" stroke-width="2"/>${sun(-130, 9, 14)}
  <text x="-106" y="17" font-size="16.5" class="s">HIMA POST</text><text x="57" y="17" font-size="20" class="j">便り</text>
  ${Array.from({ length: 6 }, (_, i) => `<path d="M${107 + (i % 3) * 13} ${10 + Math.floor(i / 3) * 18}l6.5 -14l6.5 14Z" fill="${INK}"/>`).join('')}
  <rect x="-150" y="124" width="150" height="16" rx="7" fill="${C.cream}" stroke="${INK}" stroke-width="2"/><path d="M-92 140V152H-58V140" fill="${C.tangerine}" stroke="${INK}" stroke-width="2"/>
  <circle cx="-75" cy="180" r="29" fill="${C.cream}" stroke="${INK}" stroke-width="2.5"/>${Array.from({ length: 7 }, (_, i) => `<path d="M-75 157v6" stroke="${INK}" stroke-width="2" transform="rotate(${-90 + i * 30} -75 180)"/>`).join('')}<path d="M-75 180L${put ? '-55 168' : '-94 172'}" stroke="${C.tangerine}" stroke-width="4" stroke-linecap="round"/>
  <g transform="translate(-75 97)">${put}</g>
  <rect x="26" y="52" width="122" height="60" rx="10" fill="${C.cream}" stroke="${INK}" stroke-width="2"/><rect x="42" y="74" width="90" height="15" rx="7" fill="${INK}"/><text x="87" y="66" font-size="9" text-anchor="middle" class="m">PUT IT IN HERE</text>
  ${slip ? `<g transform="translate(40 146)"><rect width="96" height="${slip}" fill="${C.cream}" stroke="${INK}" stroke-width="2"/><path d="M8 16H60M8 28H80M8 38H72" stroke="${INK}" stroke-width="3"/><rect x="8" y="48" width="42" height="12" rx="6" fill="${C.cobalt}"/></g>` : ''}
  <rect x="26" y="126" width="122" height="24" rx="8" fill="${INK}"/><path d="M40 142H134" stroke="#4a4d74" stroke-width="3"/></g>`
const word = (sx, sy, k, w, fill, extra = '') =>
  `<g transform="translate(${sx} ${sy}) scale(${k})"><g transform="skewX(-9)"><path d="${script.main}" fill="none" stroke="${fill}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>${script.extra.map((d) => `<path d="${d}" fill="none" stroke="${fill}" stroke-width="${w}" stroke-linecap="round"/>`).join('')}</g></g>`
const title = (y, o = 1) =>
  `<g opacity="${o}"><text x="70" y="${y}" font-size="74" class="t">Bring me the</text><text x="70" y="${y + 78}" font-size="92" class="s" textLength="620" lengthAdjust="spacingAndGlyphs">hard part.</text></g>`

const one = `<rect width="${W}" height="${H}" fill="${C.pink}"/>${title(88)}
  ${post(410, 246, 0.8)}<g transform="translate(120 418)">${knot(1.05)}</g><g transform="translate(196 418)">${blocks(1.05)}</g><g transform="translate(610 416)">${spring(0.95)}</g><g transform="translate(690 418)">${cube(1.05)}</g>${obi(C.mint, '便り', 'A-05')}`
const two = `<rect width="${W}" height="${H}" fill="${C.pink}"/>${title(60, 0.9)}${post(300, 160, 1.18, cube(1.15), 70)}
  <g transform="translate(560 120) rotate(3)"><rect x="6" y="9" width="172" height="250" fill="${INK}" opacity=".18"/><rect width="172" height="250" fill="${C.cream}" stroke="${INK}" stroke-width="2"/><rect width="172" height="30" fill="${C.tangerine}" stroke="${INK}" stroke-width="2"/><text x="12" y="20" font-size="12" class="m">THE HARD PART</text><text x="14" y="58" font-size="17" class="s">A rescue</text>
  ${[84, 104, 124, 144].map((y) => `<path d="M14 ${y}H158" stroke="${INK}" stroke-width="1" opacity=".35"/>`).join('')}<path d="M14 80h70M14 100h112M14 120h46" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
  <rect x="14" y="196" width="78" height="32" rx="16" fill="${C.cobalt}" stroke="${INK}" stroke-width="2"/><text x="53" y="216" font-size="12" text-anchor="middle" class="b" fill="#fff">Post it</text><text x="106" y="216" font-size="11" class="b">Copy</text></g>${obi(C.mint, '便り', 'A-05')}`
const three = `<rect width="${W}" height="${H}" fill="${C.cobalt}"/><text x="400" y="430" font-size="330" text-anchor="middle" class="j" fill="${C.tangerine}">朝</text>
  <path d="M0 0H${W}V176Q${W} 196 ${W - 24} 196H24Q0 196 0 176Z" fill="${INK}" opacity=".25" transform="translate(0 10)"/><path d="M0 0H${W}V176Q${W} 196 ${W - 24} 196H24Q0 196 0 176Z" fill="${C.pink}" stroke="${INK}" stroke-width="2"/><text x="70" y="66" font-size="92" class="s" textLength="620" lengthAdjust="spacingAndGlyphs" opacity=".95">hard part.</text>
  <clipPath id="up"><rect width="${W}" height="196"/></clipPath><g clip-path="url(#up)">${post(330, -70, 1)}</g>
  <path d="M420 206V268M452 206V292M388 210V262" stroke="${C.cream}" stroke-width="4" stroke-linecap="round" opacity=".8"/>
  <g transform="translate(424 336) rotate(-16)"><rect x="-44" y="-38" width="88" height="76" rx="6" fill="#d9a066" stroke="${INK}" stroke-width="2.5"/><rect x="-10" y="-38" width="20" height="76" fill="${C.butter}" stroke="${INK}" stroke-width="2"/><rect x="14" y="4" width="24" height="24" fill="${C.cream}" stroke="${INK}" stroke-width="1.6"/></g>
  <text x="560" y="350" font-size="58" class="j" fill="${C.butter}" transform="rotate(-8 560 350)">ポン！</text>`
const floor = [
  62, 100, 140, 184, 226, 270, 316, 360, 404, 448, 494, 540, 584, 628, 672, 716,
]
const tones = [C.tangerine, C.butter, C.sky, C.pink, C.mint, C.cobalt]
const back = floor
  .map((x, i) =>
    i % 5 === 2
      ? disc(x, 366, 24, i * 40)
      : cap(x + 8, 364 + (i % 3) * 6, 20, tones[(i * 5) % 6], i * 47),
  )
  .join('')
const front = floor
  .map((x, i) =>
    i % 6 === 4
      ? disc(x + 14, 424, 26, i * 31)
      : cap(x + 12, 416 - (i % 4) * 5, 23, tones[(i * 7 + 2) % 6], i * 71),
  )
  .join('')
const k = 640 / script.width
const four = `<defs><linearGradient id="sky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${C.deep}"/><stop offset=".62" stop-color="${C.cobalt}"/><stop offset="1" stop-color="#ff9a5e"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#sky)"/>
  ${sun(470, 176, 86, true)}${back}${cap(250, 90, 20, C.tangerine, 30)}${cap(610, 70, 17, C.mint, 120)}${disc(150, 60, 22, 20)}${cap(690, 170, 21, C.pink, 80)}
  ${word(92, 352, k, 4.5, INK)}${word(88, 347, k, 4.3, '#cfc4b0')}${word(80, 338, k, 3.6, C.cream)}
  <g transform="translate(404 256)">${cube(1.2, true)}</g>${front}
  <rect x="44" y="446" width="${W - 44}" height="29" fill="${INK}" opacity=".88"/><text x="62" y="465" font-size="11.5" class="b" fill="${C.cream}">About&#160;&#160;&#160;&#160;Work&#160;&#160;&#160;&#160;Skills&#160;&#160;&#160;&#160;Contact&#160;&#160;&#160;&#160;&#160;&#160;&#160;&#160;Email&#160;&#160;&#160;&#160;GitHub&#160;&#160;&#160;&#160;LinkedIn&#160;&#160;&#160;&#160;X</text><text x="${W - 16}" y="465" font-size="11.5" text-anchor="end" class="b" fill="${C.butter}">Play side A again ↑</text>${obi(C.tangerine, '朝', 'A-06')}`

const FRAMES = [
  [
    '1',
    'Pick the hard part',
    'Four things that are wrong with a project, as toys. The words stand behind them.',
    one,
  ],
  [
    '2',
    'Weigh it, write, post it',
    'The machine prints a slip. It is a real form, and it opens your email app.',
    two,
  ],
  [
    '3',
    'The night lifts',
    'The pink sleeve goes up like a sheet. Your parcel drops out into the morning.',
    three,
  ],
  [
    '4',
    'It lands solved',
    'Mended with gold, among 3D letters and a pile of capsules you can throw.',
    four,
  ],
]
const html = `<style>body{margin:0;background:${C.paper};color:${INK}}#b{width:1600px;box-sizing:border-box;padding:34px 34px 30px;display:grid;grid-template-columns:1fr 1fr;gap:26px 24px;font-family:var(--font-geist)}
  figure{margin:0}svg.f{display:block;width:100%;border:2px solid ${INK};border-radius:5px;box-shadow:6px 7px 0 ${INK}}figcaption{display:grid;grid-template-columns:34px 1fr;gap:0 12px;margin-top:18px;align-items:center}figcaption b{grid-row:1/3;width:32px;height:32px;border:2px solid ${INK};border-radius:50%;display:grid;place-items:center;background:${C.butter};font:600 14px var(--font-geist-mono)}
  strong{font:800 21px/1.2 var(--font-syne)}span{font-size:15.5px;line-height:1.45}text{fill:${INK}}text[fill]{fill:attr(fill)}
  .s{font-family:var(--font-syne);font-weight:800}.t{font-family:var(--font-syne);font-weight:500;letter-spacing:-.03em}.m{font-family:var(--font-geist-mono);font-weight:500}.b{font-family:var(--font-geist);font-weight:600}.j{font-family:'Dela Obi'}</style>
  <div id="b">${FRAMES.map(([n, t, d, art]) => `<figure><svg class="f" viewBox="0 0 ${W} ${H}">${art}</svg><figcaption><b>${n}</b><strong>${t}</strong><span>${d}</span></figcaption></figure>`).join('')}</div>`

const browser = await chromium.launch({ executablePath: process.env.BROWSER })
const page = await browser.newPage({
  viewport: { width: 1600, height: 1230 },
  reducedMotion: 'reduce',
})
await page.goto(process.env.SITE ?? 'http://localhost:3000')
await page.waitForTimeout(1500)
const shot = await page.evaluate(async (markup) => {
  await document.fonts.load("40px 'Dela Obi'", '便り朝ポン！')
  document.body.innerHTML = markup.replace('text[fill]{fill:attr(fill)}', '')
  // The class sets ink; a colour given on the element wins.
  document
    .querySelectorAll('text[fill]')
    .forEach((el) => (el.style.fill = el.getAttribute('fill')))
  await document.fonts.ready
  return document.getElementById('b').offsetHeight
}, html)
await page.setViewportSize({ width: 1600, height: shot })
await page.waitForTimeout(400)
const png = (await page.screenshot()).toString('base64')
const webp = await page.evaluate(async (data) => {
  const image = new Image()
  image.src = `data:image/png;base64,${data}`
  await image.decode()
  const canvas = document.createElement('canvas')
  canvas.width = image.width
  canvas.height = image.height
  canvas.getContext('2d').drawImage(image, 0, 0)
  return canvas.toDataURL('image/webp', 0.86).split(',')[1]
}, png)
fs.writeFileSync(
  new URL('storyboard.webp', import.meta.url),
  Buffer.from(webp, 'base64'),
)
await browser.close()
