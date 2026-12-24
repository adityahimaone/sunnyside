/**
 * The second ending: postbox, postcard, and the paper sunrise. Draws
 * storyboard-2.webp with the site's own fonts and script, from a running page.
 *
 *   BROWSER=/path/to/chromium node design/ending/render-board-2.mjs
 */
import fs from 'node:fs'

import { chromium } from '@playwright/test'

import { layoutScript } from '../../lib/script-alphabet.ts'

const INK = '#191a2e'
const C = {
  cream: '#fffaf1',
  paper: '#f3ecdf',
  cobalt: '#3d53d6',
  tangerine: '#ff6a2b',
  deep: '#d94f17',
  butter: '#ffd23f',
  pink: '#ffb6e1',
  mint: '#b7e4c7',
  sky: '#a9c8ff',
  slate: '#5a68b4',
}
const [W, H] = [760, 475]
const T = { stroke: INK, 'stroke-width': 2 }
const at = (o) =>
  Object.entries(o)
    .map(([k, v]) => `${k}="${v}"`)
    .join(' ')
const rect = (x, y, w, h, fill, r = 0, o = T) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${at(o)}/>`
const none = { stroke: 'none' }
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('')

const sun = (x, y, r, rays = 0) =>
  `<g transform="translate(${x} ${y})">${many(rays, (i) => `<path d="M${-r * 0.13} ${-r * 1.18}L0 ${-r * 1.5}L${r * 0.13} ${-r * 1.18}Z" fill="${C.tangerine}" transform="rotate(${(i * 360) / rays})"/>`)}<circle r="${r}" fill="${C.butter}" stroke="${INK}" stroke-width="${r * 0.07}"/><circle cx="${-r * 0.33}" cy="${-r * 0.15}" r="${r * 0.1}" fill="${INK}"/><circle cx="${r * 0.33}" cy="${-r * 0.15}" r="${r * 0.1}" fill="${INK}"/><path d="M${-r * 0.42} ${r * 0.18}Q0 ${r * 0.62} ${r * 0.42} ${r * 0.18}" fill="none" stroke="${INK}" stroke-width="${r * 0.1}" stroke-linecap="round"/></g>`
const obi = (bg, word, code, wave) =>
  `<g>${rect(0, 0, 44, H, bg)}${rect(7, 12, 30, 14, C.butter, 7, { stroke: INK, 'stroke-width': 1.2 })}<text x="22" y="22" font-size="8" text-anchor="middle" class="m">${code}</text>${[...word].map((w, i) => `<text x="22" y="${62 + i * 32}" font-size="28" text-anchor="middle" class="j">${w}</text>`).join('')}<path d="M0 ${H - 100}H44" stroke="${INK}" stroke-width="2"/>${many(
    24,
    (i) => {
      const [x, y] = [(i % 3) * 15, H - 86 + Math.floor(i / 3) * 13]
      return wave
        ? `<path d="M${x} ${y}a7.5 9 0 0 1 15 0m-11 0a3.5 4 0 0 1 7 0" fill="none" stroke="${INK}" stroke-width="1.5"/>`
        : `<path d="M${x} ${y}l7.5 -11l7.5 11Z" fill="${INK}"/>`
    },
  )}</g>`

/** The round postbox. */
const postbox = (x, y, k, flap = 0) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><defs><linearGradient id="enamel"><stop offset="0" stop-color="${C.deep}"/><stop offset=".22" stop-color="#ff8a55"/><stop offset=".5" stop-color="${C.tangerine}"/><stop offset="1" stop-color="${C.deep}"/></linearGradient></defs>
  <ellipse cx="22" cy="236" rx="104" ry="15" fill="${INK}" opacity=".2"/>
  <path d="M-72 214H72V232Q0 248 -72 232Z" fill="url(#enamel)" ${at(T)}/><path d="M-60 -20H60V216Q0 230 -60 216Z" fill="url(#enamel)" ${at(T)}/>
  <path d="M-72 -28Q0 -12 72 -28V-14Q0 4 -72 -14Z" fill="url(#enamel)" ${at(T)}/><path d="M-70 -30Q-60 -84 0 -88Q60 -84 70 -30Q0 -14 -70 -30Z" fill="url(#enamel)" ${at(T)}/><circle cy="-92" r="8" fill="url(#enamel)" ${at(T)}/>
  ${rect(-42, 22, 84, 30, '#ff8a55', 8)}${rect(-34, 31, 68, 12, INK, 6, none)}<path d="M-34 31H34L${30} ${31 + 11 * (1 - flap)}H-30Z" fill="${C.deep}" stroke="${INK}" stroke-width="1.5"/>
  ${rect(-26, 66, 52, 74, C.cream, 4)}<text y="94" font-size="25" text-anchor="middle" class="j">便</text><text y="122" font-size="25" text-anchor="middle" class="j">り</text>
  ${rect(-34, 152, 68, 50, '#ff7d45', 5)}<circle cx="22" cy="177" r="4" fill="${C.butter}" ${at(T)}/><path d="M-46 -8V206" stroke="#ffc0a0" stroke-width="5" stroke-linecap="round" opacity=".8"/></g>`

const card = (x, y, k, turn, text) =>
  `<g transform="translate(${x} ${y}) scale(${k}) rotate(${turn})"><rect x="8" y="11" width="300" height="196" fill="${INK}" opacity=".18"/>${rect(0, 0, 300, 196, C.cream, 3)}
  <path d="M176 16V180" stroke="${INK}" stroke-width="1.4"/>${many(7, (i) => rect(186 + i * 11 + (i > 2 ? 4 : 0), 14, 9, 13, 'none', 0, { stroke: '#e8404e', 'stroke-width': 1.3 }))}
  <g transform="translate(188 38)"><rect width="50" height="50" fill="#fff" stroke="${INK}" stroke-width="1.4" stroke-dasharray="3 2.4"/>${sun(25, 25, 15, 12)}</g>
  ${text ? `<g class="h" font-size="14.5"><text x="14" y="38">Hi Aditya,</text><text x="14" y="62">our tables are slow</text><text x="14" y="86">and nobody knows</text><text x="14" y="110">why. Free in May?</text><text x="188" y="112">Sam</text></g>` : ''}
  <path d="M14 45H164M14 69H164M14 93H164M14 117H164M186 118H288" stroke="${INK}" opacity=".25"/>${rect(186, 144, 58, 26, C.cobalt, 13)}<text x="215" y="161" font-size="11" text-anchor="middle" class="b" fill="#fff">Post it</text><text x="254" y="161" font-size="10.5" class="b">Copy</text></g>`

const envelope = (x, y, k, turn) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${k})">${rect(-24, -16, 48, 32, C.cream, 2)}<path d="M-24 -16L0 4L24 -16" fill="none" ${at(T)}/><circle cx="0" cy="3" r="5" fill="${C.tangerine}" stroke="${INK}" stroke-width="1.5"/></g>`

/* ── The paper morning ── */
const shade = (d, fill, dx = 5, dy = 6) =>
  `<path d="${d}" fill="${INK}" opacity=".28" transform="translate(${dx} ${dy})"/><path d="${d}" fill="${fill}" ${at(T)}/>`
const fuji = (x, y, w, h) => {
  const p = (a, b) => `${(x + a * w).toFixed(1)} ${(y - b * h).toFixed(1)}`
  const snow = [
    [-0.3, 0.42],
    [-0.25, 0.5],
    [-0.2, 0.37],
    [-0.15, 0.53],
    [-0.1, 0.4],
    [-0.04, 0.55],
    [0.02, 0.38],
    [0.08, 0.53],
    [0.14, 0.4],
    [0.19, 0.52],
    [0.25, 0.39],
    [0.3, 0.42],
  ]
  return `${shade(`M${p(-1, 0)}Q${p(-0.42, 0.18)} ${p(-0.13, 0.98)}Q${p(0, 1.03)} ${p(0.13, 0.98)}Q${p(0.42, 0.18)} ${p(1, 0)}Z`, C.cobalt)}<path d="M${p(-0.3, 0.52)}Q${p(-0.2, 0.7)} ${p(-0.13, 0.98)}Q${p(0, 1.03)} ${p(0.13, 0.98)}Q${p(0.2, 0.7)} ${p(0.3, 0.52)}L${snow
    .reverse()
    .slice(1, -1)
    .map(([a, b]) => p(a, b))
    .join('L')}Z" fill="${C.cream}" ${at(T)}/>`
}
const block = (x, y, w, h, wall, cap, on, seed) =>
  `${rect(x + 4, y + 5, w, h, INK, 0, { stroke: 'none', opacity: 0.25 })}${rect(x, y, w, h, wall)}${rect(x - 2, y - 5, w + 4, 7, cap)}${many(
    Math.floor((h - 10) / 11) * Math.floor((w - 6) / 9),
    (i) => {
      const n = Math.floor((w - 6) / 9)
      const lit = (i * 7 + seed * 5) % 11 < on
      return rect(
        x + 5 + (i % n) * 9,
        y + 9 + Math.floor(i / n) * 11,
        5.4,
        6,
        lit ? C.butter : wall === C.cobalt ? C.sky : C.slate,
        0,
        none,
      )
    },
  )}`
const tower = (x, y, h) =>
  `<g fill="none" stroke="${INK}" stroke-width="5">${`<path d="M${x - 20} ${y}Q${x - 6} ${y - h * 0.5} ${x} ${y - h}Q${x + 6} ${y - h * 0.5} ${x + 20} ${y}M${x - 14} ${y - h * 0.22}H${x + 14}M${x - 8} ${y - h * 0.5}H${x + 8}"/>`}</g><g fill="none" stroke="${C.tangerine}" stroke-width="2.6"><path d="M${x - 20} ${y}Q${x - 6} ${y - h * 0.5} ${x} ${y - h}Q${x + 6} ${y - h * 0.5} ${x + 20} ${y}M${x - 14} ${y - h * 0.22}H${x + 14}M${x - 8} ${y - h * 0.5}H${x + 8}"/></g>${rect(x - 8, y - h * 0.64, 16, 9, C.cream, 2)}`
const board = (x, y, w, h, fill, text, ink = INK) =>
  `${rect(x, y, w, h, fill)}<text x="${x + w / 2}" y="${y + h * 0.68}" font-size="${h * 0.52}" text-anchor="middle" class="s" fill="${ink}" textLength="${w - 10}" lengthAdjust="spacingAndGlyphs">${text}</text>`
const city = (on) =>
  `${block(62, 188, 34, 122, C.cream, C.cobalt, on, 1)}${block(100, 160, 38, 150, C.cobalt, C.cream, on, 2)}${block(142, 204, 32, 106, C.sky, C.cream, on, 3)}${block(178, 236, 44, 74, C.cream, C.tangerine, on, 4)}${board(180, 214, 58, 20, C.butter, 'INTERFACES')}${block(228, 256, 40, 54, C.pink, C.cream, on, 5)}${block(498, 250, 42, 60, C.cream, C.mint, on, 6)}${block(546, 228, 46, 82, C.cobalt, C.cream, on, 7)}${board(540, 200, 60, 22, C.cream, 'Design')}${tower(640, 310, 158)}${block(672, 212, 36, 98, C.cream, C.butter, on, 8)}${block(712, 240, 50, 70, C.sky, C.cream, on, 9)}${board(604, 278, 46, 18, INK, 'MOTION', C.pink)}`
const train = (x, y, mail) =>
  `<g transform="translate(${x} ${y})">${many(5, (i) => `${rect(-i * 86 - 86, -24, 84, 25, C.cream, 4)}${rect(-i * 86 - 86, -8, 84, 5, C.pink, 0, none)}${many(8, (j) => rect(-i * 86 - 80 + j * 9.6, -18, 6, 7, C.cobalt, 1, none))}`)}<path d="M-4 -24H24Q58 -20 74 -3Q74 1 66 1H-4Z" fill="${C.cream}" ${at(T)}/><path d="M22 -21Q38 -18 46 -12H26Z" fill="${C.cobalt}" stroke="${INK}" stroke-width="1.4"/><path d="M-4 -8H60L68 -3H-4Z" fill="${C.pink}"/>${mail ? envelope(-130, -36, 0.86, -7) : ''}</g>`
const rail = `${rect(-4, 312, W + 8, 13, C.paper)}${many(10, (i) => rect(74 + i * 80, 325, 13, 40, C.paper))}<path d="M44 318H760" stroke="${INK}" opacity=".3"/>`
const scene = ({ sky, sunAt, on, x, mail }) =>
  `<rect width="${W}" height="${H}" fill="url(#${sky})"/>${sun(...sunAt)}<path d="M236 106h84q14 0 14 -13t-14 -12q-4 -18 -24 -16q-14 -18 -32 -4q-26 -4 -28 20q-14 2 -14 13t14 12Z" fill="${C.cream}" ${at(T)}/>${fuji(400, 312, 286, 196)}${shade('M44 312V262Q120 236 214 276T400 288T600 266T760 246V312Z', C.mint, 0, 0)}${city(on)}${rail}${train(x, 311, mail)}`

const script = layoutScript('himaone')
const a = script.boxes[3].x0
const strokes = [
  script.main,
  ...script.extra,
  `M${a + 5} -10C${a + 7.2} -10.5 ${a + 8.8} -9.2 ${a + 9.4} -6.8`,
]
const word = (x, y, k) => {
  const pass = (dx, dy, w, c, o = 1) =>
    `<g transform="translate(${x + dx} ${y + dy}) scale(${k}) skewX(-9)" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}">${strokes.map((d) => `<path d="${d}"/>`).join('')}</g>`
  return `${pass(8, 9, 4.3, INK, 0.3)}${many(7, (i) => pass(6 - i, 7 - i * 1.1, 4.1, i < 3 ? '#b9ad99' : '#d3c8b4'))}${pass(0, 0, 4.1, '#ece3d3')}${pass(-0.8, -1, 3.2, '#f8f1e5')}${pass(-1.6, -2, 2, C.cream)}${pass(-3, -4, 0.5, '#fff', 0.9)}`
}
const cap = (x, y, r, c, c2, t) =>
  `<g transform="translate(${x} ${y}) rotate(${t})"><circle r="${r}" fill="${c2}" ${at(T)}/><path d="M${-r} 0a${r} ${r} 0 0 0 ${2 * r} 0Z" fill="${c}" ${at(T)}/><path d="M${-r * 0.5} ${-r * 0.5}q${r * 0.3} -${r * 0.25} ${r * 0.6} -${r * 0.2}" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`
const tones = [C.tangerine, C.butter, C.sky, C.pink, C.mint, C.cobalt]
const pile = [
  [64, 428, 15],
  [92, 431, 14],
  [122, 428, 16],
  [78, 404, 14],
  [107, 405, 13],
  [152, 432, 13],
  [648, 430, 14],
  [676, 427, 16],
  [706, 430, 14],
  [736, 427, 16],
  [690, 403, 14],
  [721, 402, 13],
  [748, 404, 12],
  [452, 433, 12],
]
  .map(([x, y, r], i) =>
    cap(x, y, r, tones[(i * 5) % 6], tones[(i * 5 + 3) % 6], i * 53),
  )
  .join('')
const quay = `${rect(-4, 362, W + 8, 120, C.mint)}<path d="M0 372H760" stroke="${INK}" opacity=".25"/>`
const foot = `${rect(44, 446, W, 29, INK, 0, none)}<text x="62" y="465" font-size="11.5" class="b" fill="${C.cream}">About&#160;&#160;&#160;&#160;Work&#160;&#160;&#160;&#160;Skills&#160;&#160;&#160;&#160;Contact&#160;&#160;&#160;&#160;&#160;&#160;&#160;&#160;Email&#160;&#160;&#160;&#160;GitHub&#160;&#160;&#160;&#160;LinkedIn&#160;&#160;&#160;&#160;X</text><text x="${W - 16}" y="465" font-size="11.5" text-anchor="end" class="b" fill="${C.butter}">Play side A again ↑</text>`
const title = `<text x="70" y="84" font-size="70" class="t">Bring me the</text><text x="70" y="158" font-size="88" class="s" textLength="600" lengthAdjust="spacingAndGlyphs">hard part.</text>`
const line = `<text x="70" y="452" font-size="12.5" class="b">someone@email&#160;&#160;&#160;&#160;GitHub&#160;&#160;&#160;&#160;LinkedIn&#160;&#160;&#160;&#160;X&#160;&#160;&#160;&#160;Résumé</text>`
const skies = `<defs><linearGradient id="early" x2="0" y2="1"><stop stop-color="#2c3cae"/><stop offset=".75" stop-color="#7a6bd0"/><stop offset="1" stop-color="#ff9a7a"/></linearGradient><linearGradient id="day" x2="0" y2="1"><stop stop-color="${C.cobalt}"/><stop offset=".55" stop-color="${C.sky}"/><stop offset=".8" stop-color="#ffd9a0"/></linearGradient></defs>`

const pinkBg = `<rect width="${W}" height="${H}" fill="${C.pink}"/>`
const one = `${pinkBg}${title}${postbox(610, 214, 0.98)}${card(92, 190, 1.18, -2.5, true)}${line}${obi(C.mint, '便り', 'A-05')}`
const two = `${pinkBg}<g opacity=".92">${title}</g><g transform="translate(-24 0)">${postbox(480, 190, 1.16, 1)}</g><g transform="translate(330 196) skewY(-9) scale(.74 .66)">${card(0, 0, 1, 0, true)}</g><path d="M232 262Q280 236 322 246M226 300Q270 284 318 290" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><text x="560" y="330" font-size="54" class="j" fill="${C.butter}" stroke="${INK}" stroke-width="5" paint-order="stroke" transform="rotate(-8 560 330)">ペタッ</text><rect x="566" y="360" width="172" height="56" fill="${C.cream}" ${at(T)}/><text x="578" y="383" font-size="12.5" class="b">Ready in your email app.</text><text x="578" y="402" font-size="12.5" class="b">I reply in a day or two.</text>${line}${obi(C.mint, '便り', 'A-05')}`
const three = `${skies}${scene({ sky: 'early', sunAt: [560, 300, 46, 14], on: 6, x: 470, mail: false })}${quay}<path d="M0 0H${W}V130Q${W} 150 ${W - 24} 150H24Q0 150 0 130Z" fill="${INK}" opacity=".25" transform="translate(0 10)"/><path d="M0 0H${W}V130Q${W} 150 ${W - 24} 150H24Q0 150 0 130Z" fill="${C.pink}" ${at(T)}/><clipPath id="up"><rect width="${W}" height="149"/></clipPath><g clip-path="url(#up)">${postbox(610, -98, 0.98)}<text x="70" y="112" font-size="12.5" class="b">someone@email&#160;&#160;&#160;&#160;GitHub&#160;&#160;&#160;&#160;LinkedIn&#160;&#160;&#160;&#160;X&#160;&#160;&#160;&#160;Résumé</text></g><path d="M600 160Q560 190 480 214Q410 234 362 256" fill="none" stroke="${C.cream}" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round"/>${envelope(362, 258, 1.05, -16)}`
const k = 590 / script.width
const four = `${skies}${scene({ sky: 'day', sunAt: [560, 92, 46, 14], on: 1, x: 590, mail: true })}${quay}${word(92, 424, k)}${pile}${foot}${obi(C.tangerine, '朝', 'A-06', true)}`

const FRAMES = [
  [
    '1',
    'Write on the postcard',
    'A postbox and a card. Nothing to learn: click the card and write.',
    one,
  ],
  [
    '2',
    'It goes in the slot',
    'The card turns over and slides in. Your email app opens with the same words.',
    two,
  ],
  [
    '3',
    'The pink sheet lifts',
    'Before sunrise, the lights are on. The letter flies down to the Shinkansen.',
    three,
  ],
  [
    '4',
    'The message takes the train',
    'Smooth 3D name, a paper Hinata behind it, a small pile at both ends.',
    four,
  ],
]
const html = `<style>body{margin:0;background:${C.paper};color:${INK}}#b{width:1600px;box-sizing:border-box;padding:34px 34px 30px;display:grid;grid-template-columns:1fr 1fr;gap:26px 24px;font-family:var(--font-geist)}
  figure{margin:0}svg.f{display:block;width:100%;border:2px solid ${INK};border-radius:5px;box-shadow:6px 7px 0 ${INK}}figcaption{display:grid;grid-template-columns:34px 1fr;gap:0 12px;margin-top:18px;align-items:center}figcaption b{grid-row:1/3;width:32px;height:32px;border:2px solid ${INK};border-radius:50%;display:grid;place-items:center;background:${C.butter};font:600 14px var(--font-geist-mono)}
  strong{font:800 21px/1.2 var(--font-syne)}figcaption span{font-size:15.5px;line-height:1.45}text{fill:${INK}}
  .s{font-family:var(--font-syne);font-weight:800}.t{font-family:var(--font-syne);font-weight:500;letter-spacing:-.03em}.m{font-family:var(--font-geist-mono);font-weight:500}.b{font-family:var(--font-geist);font-weight:600}.h{font-family:var(--font-geist);font-weight:500}.j{font-family:'Dela Obi'}</style>
  <div id="b">${FRAMES.map(([n, t, d, art]) => `<figure><svg class="f" viewBox="0 0 ${W} ${H}">${art}</svg><figcaption><b>${n}</b><strong>${t}</strong><span>${d}</span></figcaption></figure>`).join('')}</div>`

const browser = await chromium.launch({ executablePath: process.env.BROWSER })
const page = await browser.newPage({
  viewport: { width: 1600, height: 1230 },
  reducedMotion: 'reduce',
})
await page.goto(process.env.SITE ?? 'http://localhost:3000')
await page.waitForTimeout(1500)
const tall = await page.evaluate(async (markup) => {
  await document.fonts.load("40px 'Dela Obi'", '便り朝ペタッ')
  document.body.innerHTML = markup
  document
    .querySelectorAll('text[fill]')
    .forEach((el) => (el.style.fill = el.getAttribute('fill')))
  await document.fonts.ready
  return document.getElementById('b').offsetHeight
}, html)
await page.setViewportSize({ width: 1600, height: tall })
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
  return canvas.toDataURL('image/webp', 0.88).split(',')[1]
}, png)
fs.writeFileSync(
  new URL('storyboard-2.webp', import.meta.url),
  Buffer.from(webp, 'base64'),
)
await browser.close()
