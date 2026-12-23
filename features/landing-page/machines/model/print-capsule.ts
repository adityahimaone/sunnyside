import type { SERIES } from '../series'
import { face, pattern, shrink, type Box, type Faces, type Ink } from './print'

export type Series = (typeof SERIES)[number]

const INK = '#191a2e'
const CREAM = '#fffaf1'

/** Where each printed part of the gachapon sits on its sheet. */
export const CAPSULE_PARTS = {
  cap: [0, 0, 1024, 120],
  card: [0, 130, 1024, 400],
  dial: [0, 540, 480, 480],
  price: [500, 540, 240, 160],
  turn: [500, 710, 250, 250],
  outlet: [760, 540, 260, 80],
  smile: [780, 700, 220, 220],
} as const satisfies Record<string, Box>
export const CAPSULE_PRINT = [1024, 1024] as const

export function printCapsuleMachine(
  c: Ink,
  series: Series,
  count: number,
  f: Faces,
) {
  c.clearRect(0, 0, ...CAPSULE_PRINT)
  c.textBaseline = 'middle'
  {
    const [x, y, w, h] = CAPSULE_PARTS.cap
    c.fillStyle = INK
    c.textAlign = 'left'
    face(c, x + 62, y + h / 2, 44)
    c.fillStyle = INK
    shrink(c, 'HIMA CAPSULE', (px) => `800 ${px}px ${f.syne}`, 92, w - 150)
    c.fillText('HIMA CAPSULE', x + 130, y + h / 2 + 6)
  }
  {
    // The card that says what is inside, hung behind the clear front.
    const [x, y, w, h] = CAPSULE_PARTS.card
    c.fillStyle = CREAM
    c.fillRect(x, y, w, h)
    c.fillStyle = series.color
    c.fillRect(x, y, 200, h)
    pattern(c, series.pattern, [x, y, 200, h], 2.1)
    c.fillStyle = INK
    c.fillRect(x + 200, y, 8, h)
    c.textAlign = 'left'
    shrink(c, series.ja, (px) => `400 ${px}px ${f.ja}`, 190, w - 270)
    c.fillText(series.ja, x + 246, y + 122)
    shrink(c, series.name, (px) => `800 ${px}px ${f.syne}`, 96, w - 270)
    c.fillText(series.name, x + 246, y + 262)
    c.font = `500 38px ${f.mono}`
    c.fillText(`${count} design systems`, x + 250, y + 346)
    c.lineWidth = 12
    c.strokeStyle = INK
    c.strokeRect(x + 6, y + 6, w - 12, h - 12)
  }
  {
    // The ring round the handle, with arrows for which way it goes.
    const [x, y, w] = CAPSULE_PARTS.dial
    const [cx, cy, r] = [x + w / 2, y + w / 2, w / 2 - 4]
    c.fillStyle = INK
    c.beginPath()
    c.arc(cx, cy, r, 0, 7)
    c.fill()
    c.fillStyle = series.color
    c.beginPath()
    c.arc(cx, cy, r - 12, 0, 7)
    c.fill()
    c.strokeStyle = c.fillStyle = INK
    c.lineWidth = 13
    c.lineCap = 'butt'
    for (let i = 0; i < 3; i++) {
      const from = (i * Math.PI * 2) / 3 - Math.PI / 2 + 0.34
      const to = from + 1.22
      c.beginPath()
      c.arc(cx, cy, r - 42, from, to)
      c.stroke()
      c.save()
      c.translate(cx + Math.cos(to) * (r - 42), cy + Math.sin(to) * (r - 42))
      c.rotate(to + Math.PI / 2)
      c.beginPath()
      c.moveTo(-4, -26)
      c.lineTo(40, 0)
      c.lineTo(-4, 26)
      c.fill()
      c.restore()
    }
    c.fillStyle = INK
    c.beginPath()
    c.arc(cx, cy, r - 78, 0, 7)
    c.fill()
  }
  {
    const [x, y, w, h] = CAPSULE_PARTS.price
    c.fillStyle = '#ffd23f'
    c.beginPath()
    c.roundRect(x, y, w, h, 26)
    c.fill()
    c.fillStyle = INK
    c.textAlign = 'center'
    c.font = `700 104px ${f.mono}`
    c.fillText('1', x + 60, y + h / 2 + 6)
    face(c, x + 158, y + h / 2, 50, '#ff6a2b')
  }
  {
    const [x, y, w] = CAPSULE_PARTS.turn
    c.fillStyle = '#3d53d6'
    c.beginPath()
    c.arc(x + w / 2, y + w / 2, w / 2, 0, 7)
    c.fill()
    c.fillStyle = CREAM
    c.textAlign = 'center'
    c.font = `400 72px ${f.ja}`
    c.fillText('ガチャ', x + w / 2, y + 98)
    c.font = `500 31px ${f.mono}`
    c.fillText('one turn', x + w / 2, y + 158)
    c.fillText('one is yours', x + w / 2, y + 194, w - 56)
  }
  {
    const [x, y, w, h] = CAPSULE_PARTS.outlet
    c.fillStyle = INK
    c.textAlign = 'center'
    c.font = `400 58px ${f.ja}`
    c.fillText('取出口', x + w / 2, y + h / 2)
  }
  {
    const [x, y, w] = CAPSULE_PARTS.smile
    face(c, x + w / 2, y + w / 2, w * 0.45)
  }
}

/** The paper slip, folded: the series' colour, its pattern and a band. */
export function printSlip(c: Ink, series: Series, f: Faces) {
  const { width: w, height: h } = c.canvas
  c.fillStyle = CREAM
  c.fillRect(0, 0, w, h)
  c.fillStyle = series.color
  c.fillRect(0, 0, w * 0.28, h)
  pattern(c, series.pattern, [0, h * 0.72, w * 0.28, h * 0.28], 1.1)
  c.fillStyle = INK
  c.fillRect(w * 0.28, 0, 5, h)
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  shrink(c, series.ja, (px) => `400 ${px}px ${f.ja}`, 96, w * 0.6)
  c.fillText(series.ja, w * 0.64, h * 0.42)
  c.font = `500 26px ${f.mono}`
  c.fillText('design system', w * 0.64, h * 0.7)
}
