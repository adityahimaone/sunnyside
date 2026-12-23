import { labelOf, stillOf } from '../genres'
import type { PatternName } from '../../obi/theme'
import { ACROSS } from './across'

export type Disc = { slug: string; title: string; genre: string; year: number }

const INK = '#191a2e'
const CREAM = '#fffaf1'
export type Ink = CanvasRenderingContext2D
export type Box = readonly [x: number, y: number, w: number, h: number]

export const canvas = (w: number, h: number) => {
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  return el
}

/** The site's own faces, by the names the browser knows them. */
export async function faces() {
  const css = getComputedStyle(document.body)
  const pick = (name: string, or: string) =>
    css.getPropertyValue(name).trim() || or
  const f = {
    syne: pick('--font-syne', 'sans-serif'),
    mono: pick('--font-geist-mono', 'monospace'),
    ja: "'Dela Obi', 'Hiragino Sans', sans-serif",
  }
  const all = '道具便利写真会社学習電子生物作品取出口デザイン'
  await Promise.all([
    document.fonts.load(`800 40px ${f.syne}`),
    document.fonts.load(`500 20px ${f.mono}`),
    document.fonts.load("40px 'Dela Obi'", all),
  ]).catch(() => {})
  return f
}
type Faces = Awaited<ReturnType<typeof faces>>

/** The four sun patterns, on canvas. */
export function pattern(c: Ink, name: PatternName, [x, y, w, h]: Box, s = 1) {
  c.save()
  c.beginPath()
  c.rect(x, y, w, h)
  c.clip()
  c.strokeStyle = c.fillStyle = INK
  c.lineWidth = 2.6 * s
  const step = 32 * s
  for (let j = -1; j * step * 0.5 < h + step; j++)
    for (let i = -1; i * step < w + step; i++) {
      const cx = x + i * step
      const cy = y + j * step
      if (name === 'ray') {
        c.beginPath()
        c.moveTo(cx, cy + step * 0.86)
        c.lineTo(cx + step / 2, cy)
        c.lineTo(cx + step, cy + step * 0.86)
        c.fill()
      } else if (name === 'ring') {
        for (const d of [0, step / 2]) {
          c.beginPath()
          c.arc(cx + d, cy + d, step / 2, 0, 7)
          c.stroke()
        }
      } else if (name === 'check') {
        c.fillRect(cx, cy, step / 2, step / 2)
        c.fillRect(cx + step / 2, cy + step / 2, step / 2, step / 2)
      } else {
        for (const r of [0.5, 0.28]) {
          c.beginPath()
          c.arc(cx + step / 2, cy + step / 2, r * step, Math.PI, 0)
          c.stroke()
        }
      }
    }
  c.restore()
}

export const shrink = (
  c: Ink,
  text: string,
  font: (px: number) => string,
  px: number,
  max: number,
) => {
  c.font = font(px)
  const wide = c.measureText(text).width
  if (wide > max) c.font = font((px * max) / wide)
}

/** A drawn cover for work that has no picture: a sun over its own name. */
function drawn(c: Ink, [x, y, w, h]: Box, color: string) {
  c.save()
  c.beginPath()
  c.rect(x, y, w, h)
  c.clip()
  c.fillStyle = '#1d2258'
  c.fillRect(x, y, w, h)
  c.translate(x + w * 0.5, y + h * 0.98)
  c.fillStyle = color
  for (let i = -8; i <= 8; i++) {
    c.save()
    c.rotate((i * Math.PI) / 16)
    c.beginPath()
    c.moveTo(-13, -h * 0.5)
    c.lineTo(0, -h * 1.5)
    c.lineTo(13, -h * 0.5)
    c.fill()
    c.restore()
  }
  c.fillStyle = '#ffd23f'
  c.beginPath()
  c.arc(0, 0, h * 0.44, 0, 7)
  c.fill()
  c.restore()
}

export const CELL = [512, 451] as const
export { ACROSS }

/**
 * Every CD front on one sheet: the obi, the whole 16:10 cover, the title. It
 * is drawn at once in flat colour, then again as the covers arrive.
 */
export async function printDiscs(
  c: Ink,
  discs: readonly Disc[],
  f: Faces,
  changed: () => void,
) {
  const [W, H] = CELL
  const one = (i: number, cover?: HTMLImageElement) => {
    const disc = discs[i]
    const label = labelOf(disc.genre)
    const x = (i % ACROSS) * W
    const y = Math.floor(i / ACROSS) * H
    const band = 104
    c.fillStyle = CREAM
    c.fillRect(x, y, W, H)
    const art: Box = [x + band, y, W - band, (W - band) / 1.6]
    if (cover) c.drawImage(cover, ...art)
    else drawn(c, art, label.color)
    c.fillStyle = INK
    c.fillRect(art[0], art[1] + art[3], art[2], 5)
    c.textAlign = 'left'
    c.textBaseline = 'alphabetic'
    // Two lines if it has two words and needs them.
    const words = disc.title.split(' ')
    const lines =
      disc.title.length > 12 && words.length > 1
        ? [
            words.slice(0, Math.ceil(words.length / 2)).join(' '),
            words.slice(Math.ceil(words.length / 2)).join(' '),
          ]
        : [disc.title]
    lines.forEach((line, n) => {
      shrink(c, line, (px) => `800 ${px}px ${f.syne}`, 47, W - band - 44)
      c.fillText(line, x + band + 22, y + art[3] + 58 + n * 46)
    })
    c.font = `500 20px ${f.mono}`
    c.fillText(disc.genre.toLowerCase(), x + band + 22, y + H - 24)
    // The obi, wrapped over the edge of the case.
    c.fillStyle = label.color
    c.fillRect(x, y, band, H)
    pattern(c, label.pattern, [x, y + H - 92, band, 92])
    c.fillStyle = INK
    c.fillRect(x + band - 4, y, 4, H)
    c.fillRect(x, y + H - 95, band, 4)
    c.textAlign = 'center'
    c.font = `500 25px ${f.mono}`
    c.fillText(
      `${'ABCDEFGH'[Math.floor(i / ACROSS)]}${(i % ACROSS) + 1}`,
      x + band / 2 - 2,
      y + 42,
    )
    const size = label.ja.length > 2 ? 47 : 62
    c.font = `400 ${size}px ${f.ja}`
    ;[...label.ja].forEach((ch, n) =>
      c.fillText(ch, x + band / 2 - 2, y + 112 + n * size * 1.08),
    )
    c.font = `500 22px ${f.mono}`
    c.fillText(String(disc.year), x + band / 2 - 2, y + H - 112)
  }
  discs.forEach((_, i) => one(i))
  changed()
  await Promise.all(
    discs.map(async (disc, i) => {
      const src = stillOf(disc.slug)
      if (!src) return
      const image = new Image()
      image.src = src
      try {
        await image.decode()
        one(i, image)
        changed()
      } catch {
        // The drawn cover stays.
      }
    }),
  )
}

/** Where each printed part of the machine sits on its own sheet. */
export const PARTS = {
  header: [0, 0, 2048, 224],
  poster: [0, 240, 900, 400],
  outlet: [920, 240, 720, 110],
  reader: [1660, 240, 200, 200],
  smile: [1870, 240, 160, 160],
  plate: [920, 370, 420, 120],
  coins: [1360, 370, 280, 120],
  label: [0, 660, 256, 80],
} as const satisfies Record<string, Box>
export const PRINT = [2048, 1024] as const

export function printMachine(c: Ink, discs: readonly Disc[], f: Faces) {
  const at = (name: keyof typeof PARTS) => PARTS[name] as Box
  c.clearRect(0, 0, ...PRINT)
  c.textBaseline = 'middle'
  {
    const [x, y, w, h] = at('header')
    c.fillStyle = '#ffd23f'
    c.fillRect(x, y, w, h)
    pattern(c, 'wave', [x + w - 470, y, 470, h], 2)
    c.fillStyle = INK
    c.fillRect(x + w - 478, y, 8, h)
    face(c, x + 130, y + h / 2, 74)
    c.fillStyle = INK
    c.textAlign = 'left'
    c.font = `800 112px ${f.syne}`
    c.fillText('HIMA DISC', x + 250, y + h / 2 + 8)
    const end = x + 250 + c.measureText('HIMA DISC').width
    c.font = `400 108px ${f.ja}`
    c.fillText('作品', end + 60, y + h / 2 + 2)
  }
  {
    const [x, y, w, h] = at('poster')
    c.fillStyle = '#ffb6e1'
    c.fillRect(x, y, w, h)
    c.fillStyle = '#ff6a2b'
    c.beginPath()
    c.arc(x + 690, y + h, 230, Math.PI, 0)
    c.fill()
    face(c, x + 690, y + h - 90, 104)
    c.fillStyle = INK
    c.textAlign = 'left'
    c.font = `800 74px ${f.syne}`
    ;['Press one.', 'Watch it', 'drop.'].forEach((line, i) =>
      c.fillText(line, x + 40, y + 92 + i * 84),
    )
    c.font = `500 26px ${f.mono}`
    c.fillText('the price is the year', x + 42, y + h - 42)
  }
  {
    const [x, y, , h] = at('outlet')
    c.fillStyle = CREAM
    c.textAlign = 'left'
    c.font = `400 58px ${f.ja}`
    c.fillText('取出口', x + 10, y + h / 2)
    c.font = `500 36px ${f.mono}`
    c.fillText('push and take', x + 250, y + h / 2 + 2)
  }
  {
    const [x, y, w] = at('reader')
    c.fillStyle = INK
    c.beginPath()
    c.arc(x + w / 2, y + w / 2, w / 2, 0, 7)
    c.fill()
    c.strokeStyle = '#a9c8ff'
    c.lineWidth = 9
    for (const r of [26, 48, 70]) {
      c.beginPath()
      c.arc(x + w / 2 - 34, y + w / 2, r, -0.8, 0.8)
      c.stroke()
    }
  }
  {
    const [x, y, w] = at('smile')
    c.fillStyle = '#fff'
    c.beginPath()
    c.arc(x + w / 2, y + w / 2, w / 2, 0, 7)
    c.fill()
    face(c, x + w / 2, y + w / 2, w * 0.41, '#3d53d6', '#fff')
  }
  {
    const [x, y, w, h] = at('plate')
    c.fillStyle = '#dfe4fb'
    c.fillRect(x, y, w, h)
    c.fillStyle = INK
    c.textAlign = 'left'
    c.font = `500 26px ${f.mono}`
    c.fillText('HIMA MART · SIDE A', x + 20, y + 40)
    c.fillText('Jakarta, 2026', x + 20, y + 82)
  }
  {
    const [x, y, , h] = at('coins')
    c.fillStyle = CREAM
    c.textAlign = 'left'
    c.font = `500 30px ${f.mono}`
    c.fillText('one sun', x + 6, y + h / 2)
  }
  // The price tags: shelf code, and the year as the price.
  const [lx, ly, lw, lh] = at('label')
  const newest = Math.max(...discs.map((d) => d.year))
  discs.forEach((disc, i) => {
    const x = lx + (i % 8) * lw
    const y = ly + Math.floor(i / 8) * lh
    c.fillStyle = disc.year === newest ? '#ff6a2b' : '#a9c8ff'
    c.fillRect(x, y, lw, lh)
    c.fillStyle = INK
    c.font = `500 40px ${f.mono}`
    c.textAlign = 'left'
    c.fillText(
      `${'ABCDEFGH'[Math.floor(i / ACROSS)]}${(i % ACROSS) + 1}`,
      x + 20,
      y + lh / 2 + 2,
    )
    c.textAlign = 'right'
    c.fillText(String(disc.year), x + lw - 20, y + lh / 2 + 2)
  })
}

export function face(
  c: Ink,
  x: number,
  y: number,
  r: number,
  skin = '#ffd23f',
  line = INK,
) {
  c.fillStyle = skin
  c.strokeStyle = line
  c.lineWidth = r * 0.1
  c.beginPath()
  c.arc(x, y, r, 0, 7)
  c.fill()
  c.stroke()
  c.fillStyle = line
  for (const s of [-1, 1]) {
    c.beginPath()
    c.ellipse(x + s * r * 0.33, y - r * 0.14, r * 0.1, r * 0.15, 0, 0, 7)
    c.fill()
  }
  c.lineCap = 'round'
  c.beginPath()
  c.arc(x, y + r * 0.08, r * 0.42, 0.35, Math.PI - 0.35)
  c.stroke()
}

/** The little lit display: one line, dots of light. */
export function printDisplay(c: Ink, text: string, f: Faces) {
  const { width: w, height: h } = c.canvas
  c.fillStyle = '#10122e'
  c.fillRect(0, 0, w, h)
  c.fillStyle = '#ffd23f'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  shrink(c, text, (px) => `500 ${px}px ${f.mono}`, 52, w - 40)
  c.fillText(text, w / 2, h / 2 + 3)
}
export type { Faces }
