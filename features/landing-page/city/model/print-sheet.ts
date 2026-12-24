import * as THREE from 'three'

import { HIDDEN, STOPS } from '../../journey/stops'

/**
 * Everything printed in the model, on one sheet: signs, posters, road-side
 * boards. Only true things are printed (real sections, real project titles).
 *
 * The small Japanese signs fall back to the system's Japanese font here. When
 * the city is built the sheet is rendered once at build time and shipped as an
 * image, so every visitor gets the same letters.
 */
export type Cell = {
  uv: readonly [number, number, number, number]
  /** Colour this sign throws on the street. */
  spill: string
}

type Fonts = { display: string; mono: string; sans: string; ja: string }
type Ink = CanvasRenderingContext2D
type Draw = (c: Ink, w: number, h: number, f: Fonts) => void
type Job = { x: number; y: number; w: number; h: number; draw: Draw }

export const C = {
  ink: '#191a2e',
  paper: '#fffaf1',
  cream: '#f3ecdf',
  cobalt: '#3d53d6',
  tangerine: '#ff6a2b',
  butter: '#ffd23f',
  pink: '#ffb6e1',
  mint: '#b7e4c7',
  sky: '#a9c8ff',
} as const

const SHEET = 4096

const fit = (
  c: Ink,
  text: string,
  font: (px: number) => string,
  max: number,
  px: number,
) => {
  c.font = font(px)
  const width = c.measureText(text).width
  c.font = font(width > max ? Math.floor((px * max) / width) : px)
}

const fill = (c: Ink, w: number, h: number, color: string) => {
  c.fillStyle = color
  c.fillRect(0, 0, w, h)
}

/** Sunnyside's sun, flat, for clocks, curtains and posters. */
export function sun(
  c: Ink,
  x: number,
  y: number,
  r: number,
  ink: string = C.ink,
) {
  c.save()
  c.translate(x, y)
  c.fillStyle = C.butter
  c.strokeStyle = C.butter
  c.lineCap = 'round'
  c.lineWidth = r * 0.2
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    c.beginPath()
    c.moveTo(Math.cos(a) * r * 1.3, Math.sin(a) * r * 1.3)
    c.lineTo(Math.cos(a) * r * 1.62, Math.sin(a) * r * 1.62)
    c.stroke()
  }
  c.beginPath()
  c.arc(0, 0, r, 0, 7)
  c.fill()
  c.fillStyle = ink
  for (const s of [-1, 1]) {
    c.beginPath()
    c.ellipse(s * r * 0.34, -r * 0.14, r * 0.1, r * 0.15, 0, 0, 7)
    c.fill()
  }
  c.strokeStyle = ink
  c.lineWidth = r * 0.1
  c.beginPath()
  c.arc(0, r * 0.08, r * 0.42, 0.25, Math.PI - 0.25)
  c.stroke()
  c.restore()
}

export class PrintSheet {
  readonly texture: THREE.CanvasTexture
  private canvas = document.createElement('canvas')
  private jobs: Job[] = []
  private x = 8
  private y = 8
  private row = 0

  constructor(private scale = 1) {
    this.canvas.width = this.canvas.height = SHEET * scale
    this.texture = new THREE.CanvasTexture(this.canvas)
    this.texture.colorSpace = THREE.SRGBColorSpace
    this.texture.anisotropy = 8
  }

  /** Reserve a place on the sheet. Rows are packed left to right. */
  add(w: number, h: number, spill: string, draw: Draw): Cell {
    if (this.x + w + 8 > SHEET) {
      this.x = 8
      this.y += this.row + 12
      this.row = 0
    }
    if (this.y + h > SHEET) throw new Error('Print sheet is full')
    const [x, y] = [this.x, this.y]
    this.jobs.push({ x, y, w, h, draw })
    this.x += w + 12
    this.row = Math.max(this.row, h)
    return {
      uv: [x / SHEET, 1 - (y + h) / SHEET, (x + w) / SHEET, 1 - y / SHEET],
      spill,
    }
  }

  async paint() {
    const css = getComputedStyle(document.body)
    const pick = (name: string, or: string) =>
      css.getPropertyValue(name).trim() || or
    const jaStack =
      "'Hiragino Sans', 'Hiragino Kaku Gothic ProN', 'Noto Sans JP', 'Yu Gothic', sans-serif"
    const fonts: Fonts = {
      display: pick('--font-syne', 'sans-serif'),
      mono: pick('--font-geist-mono', 'monospace'),
      sans: pick('--font-geist', 'sans-serif'),
      ja: `'Dela Line', ${jaStack}`,
    }
    await Promise.race([
      Promise.allSettled([
        document.fonts.load(`800 60px ${fonts.display}`, 'HINATA'),
        document.fonts.load(`500 24px ${fonts.mono}`, 'hinata'),
        document.fonts.load(`600 24px ${fonts.sans}`, 'hinata'),
        document.fonts.load(`400 60px 'Dela Line'`, 'ひなた'),
      ]),
      new Promise((done) => setTimeout(done, 2500)),
    ])
    const c = this.canvas.getContext('2d')
    if (!c) return
    c.fillStyle = '#8d8a86'
    c.fillRect(0, 0, this.canvas.width, this.canvas.height)
    for (const { x, y, w, h, draw } of this.jobs) {
      c.save()
      c.scale(this.scale, this.scale)
      c.translate(x, y)
      c.beginPath()
      c.rect(-3, -3, w + 6, h + 6)
      c.clip()
      c.textAlign = 'left'
      c.textBaseline = 'alphabetic'
      draw(c, w, h, fonts)
      c.restore()
    }
    this.texture.needsUpdate = true
  }
}

/** Stacked vertical lettering, the way a blade sign is set. */
const down =
  (bg: string, fg: string, text: string, foot?: string): Draw =>
  (c, w, h, f) => {
    fill(c, w, h, bg)
    c.fillStyle = fg
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    const chars = [...text]
    const room = foot ? h * 0.86 : h
    const step = Math.min((room - w * 0.3) / chars.length, w * 1.02)
    const top = (room - step * chars.length) / 2
    c.font = `800 ${Math.min(step * 0.9, w * 0.72)}px ${f.ja}`
    chars.forEach((ch, i) => {
      if (ch === 'ー') {
        c.save()
        c.translate(w / 2, top + step * (i + 0.5))
        c.rotate(Math.PI / 2)
        c.fillText(ch, 0, 0)
        c.restore()
      } else c.fillText(ch, w / 2, top + step * (i + 0.5))
    })
    if (foot) {
      fit(c, foot, (px) => `700 ${px}px ${f.sans}`, w * 0.84, w * 0.3)
      c.fillText(foot, w / 2, h * 0.93)
    }
  }

/** A tenant's floor band: the project's real title, big. */
const band =
  (bg: string, fg: string, title: string, note: string): Draw =>
  (c, w, h, f) => {
    fill(c, w, h, bg)
    c.fillStyle = fg
    c.textBaseline = 'middle'
    fit(c, title, (px) => `800 ${px}px ${f.display}`, w * 0.7, h * 0.52)
    c.fillText(title, h * 0.4, h * 0.53)
    c.textAlign = 'right'
    fit(c, note, (px) => `500 ${px}px ${f.mono}`, w * 0.2, h * 0.2)
    c.fillText(note, w - h * 0.35, h * 0.54)
  }

export function printCorner(
  sheet: PrintSheet,
  projects: readonly { title: string; genre: string }[],
) {
  const p = (i: number) =>
    projects[i % Math.max(1, projects.length)] ?? { title: 'Work', genre: '' }

  const board = sheet.add(2000, 900, '#ffcf6b', (c, w, h, f) => {
    fill(c, w, h, '#14152a')
    c.fillStyle = C.butter
    c.fillRect(0, 0, w, 128)
    c.fillStyle = C.ink
    c.textBaseline = 'middle'
    c.font = `800 66px ${f.display}`
    c.fillText('Departures', 44, 68)
    const after = 44 + c.measureText('Departures').width + 36
    c.font = `400 54px ${f.ja}`
    c.fillText('出発', after, 68)
    c.textAlign = 'right'
    c.font = `800 50px ${f.display}`
    c.fillText('Hinata Station', w - 44, 68)
    const stops = STOPS.slice(1).filter((s) => !HIDDEN.includes(s.id))
    const row = (h - 128) / stops.length
    stops.forEach((stop, i) => {
      const y = 128 + row * (i + 0.5)
      if (i) {
        c.fillStyle = '#34365a'
        c.fillRect(0, y - row / 2 - 1, w, 3)
      }
      c.textAlign = 'left'
      c.fillStyle = C.butter
      c.font = `500 46px ${f.mono}`
      c.fillText(`A-${stop.code}`, 44, y)
      const letters = stop.name.toUpperCase().padEnd(11).split('')
      letters.forEach((letter, k) => {
        const x = 240 + k * 70
        c.fillStyle = '#262846'
        c.beginPath()
        c.roundRect(x, y - 48, 62, 96, 8)
        c.fill()
        c.fillStyle = C.paper
        c.textAlign = 'center'
        c.font = `600 66px ${f.mono}`
        c.fillText(letter, x + 31, y + 4)
        c.fillStyle = '#14152a'
        c.fillRect(x, y - 1, 62, 3)
      })
      c.textAlign = 'left'
      c.fillStyle = '#d8daf0'
      c.font = `500 46px ${f.sans}`
      c.fillText(stop.note, 1064, y + 2)
      const hot = stop.status === 'Express'
      c.fillStyle = hot ? C.tangerine : '#262846'
      c.beginPath()
      c.roundRect(w - 330, y - 42, 286, 84, 10)
      c.fill()
      c.fillStyle = hot ? C.ink : C.butter
      c.textAlign = 'center'
      c.font = `500 44px ${f.mono}`
      c.fillText(stop.status, w - 187, y + 3)
    })
  })

  const stationName = sheet.add(1100, 210, '#dfe6ff', (c, w, h, f) => {
    fill(c, w, h, C.paper)
    c.fillStyle = C.cobalt
    c.fillRect(0, h - 34, w, 34)
    sun(c, 118, 90, 40)
    c.fillStyle = C.ink
    c.textBaseline = 'middle'
    c.font = `400 92px ${f.ja}`
    c.fillText('ひなた', 206, 94)
    const after = 206 + c.measureText('ひなた').width + 32
    fit(
      c,
      'Hinata Station',
      (px) => `800 ${px}px ${f.display}`,
      w - after - 36,
      66,
    )
    c.fillText('Hinata Station', after, 97)
  })

  const clock = sheet.add(360, 360, '#fff2cf', (c, w, h) => {
    fill(c, w, h, '#f7f2e6')
    c.translate(w / 2, h / 2)
    c.strokeStyle = C.ink
    c.lineCap = 'round'
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2
      c.lineWidth = i % 3 ? 6 : 13
      c.beginPath()
      c.moveTo(Math.cos(a) * 158, Math.sin(a) * 158)
      c.lineTo(Math.cos(a) * 134, Math.sin(a) * 134)
      c.stroke()
    }
    sun(c, 0, 0, 44)
    const hand = (turn: number, length: number, width: number) => {
      c.save()
      c.rotate(turn * Math.PI * 2)
      c.lineWidth = width
      c.beginPath()
      c.moveTo(0, -70)
      c.lineTo(0, -length)
      c.stroke()
      c.restore()
    }
    hand(10.2 / 12, 98, 15)
    hand(10 / 60, 132, 10)
  })

  const billboard = sheet.add(1500, 620, '#fff1cc', (c, w, h, f) => {
    fill(c, w, h, C.paper)
    // A printed component sheet: the thing itself, not a picture of an idea.
    c.fillStyle = C.cobalt
    c.fillRect(0, 0, 470, h)
    c.fillStyle = C.butter
    c.beginPath()
    c.arc(155, 168, 92, 0, 7)
    c.fill()
    c.fillStyle = C.pink
    c.fillRect(268, 76, 134, 184)
    c.fillStyle = C.tangerine
    c.beginPath()
    c.moveTo(63, 530)
    c.lineTo(155, 344)
    c.lineTo(247, 530)
    c.fill()
    c.fillStyle = C.mint
    c.beginPath()
    c.roundRect(276, 400, 134, 78, 39)
    c.fill()
    c.fillStyle = C.ink
    c.textBaseline = 'alphabetic'
    fit(c, 'Design', (px) => `800 ${px}px ${f.display}`, w - 560, 196)
    c.fillText('Design', 530, 226)
    fit(c, 'systems', (px) => `800 ${px}px ${f.display}`, w - 560, 196)
    c.fillText('systems', 530, 396)
    c.font = `500 52px ${f.sans}`
    c.fillText('teams can maintain', 536, 482)
    c.fillStyle = C.tangerine
    c.fillRect(536, 526, 120, 16)
  })

  const blades = [
    sheet.add(200, 760, '#ffd23f', down(C.butter, C.ink, '喫茶店', '1F')),
    sheet.add(
      200,
      760,
      '#ff7a45',
      down(C.tangerine, C.paper, '横丁酒場', '2F'),
    ),
    sheet.add(200, 760, '#6f86ff', down(C.cobalt, C.paper, 'デザイン', '3F')),
    sheet.add(200, 760, '#ffffff', down(C.paper, C.ink, '本と文具', '4F')),
    sheet.add(200, 760, '#ff9fd8', down(C.pink, C.ink, '写真館', '5F')),
  ]
  const bands = [
    sheet.add(1100, 120, '#6f86ff', band(C.cobalt, C.paper, p(0).title, '2F')),
    sheet.add(1100, 120, '#ffd23f', band(C.butter, C.ink, p(2).title, '3F')),
    sheet.add(1100, 120, '#8fe0b2', band('#1f7a5f', C.paper, p(4).title, '4F')),
    sheet.add(1100, 120, '#ff7a45', band(C.tangerine, C.ink, p(5).title, '5F')),
  ]

  const mart = sheet.add(1300, 190, '#fff4dc', (c, w, h, f) => {
    fill(c, w, h, C.paper)
    c.fillStyle = C.tangerine
    c.fillRect(0, 0, w, 30)
    c.fillStyle = C.cobalt
    c.fillRect(0, h - 30, w, 30)
    c.fillStyle = C.ink
    c.textBaseline = 'middle'
    fit(c, 'HIMA MART', (px) => `800 ${px}px ${f.display}`, w - 520, 96)
    c.fillText('HIMA MART', 180, h / 2 + 4)
    sun(c, 92, h / 2, 32)
    c.textAlign = 'right'
    c.font = `500 40px ${f.mono}`
    c.fillText('open late', w - 50, h / 2 + 4)
  })

  const curtain = sheet.add(760, 260, '#ffb27a', (c, w, h, f) => {
    fill(c, w, h, C.cobalt)
    c.fillStyle = C.paper
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = `800 150px ${f.ja}`
    ;['ラ', 'ー', 'メ', 'ン'].forEach((ch, i) =>
      c.fillText(ch, (w / 4) * (i + 0.5), h * 0.52),
    )
    c.fillStyle = '#1d2c8c'
    for (const k of [1, 2, 3]) c.fillRect((w / 4) * k - 3, h * 0.12, 6, h)
  })

  const lantern = sheet.add(200, 260, '#ff8a4a', (c, w, h, f) => {
    fill(c, w, h, '#e8442a')
    c.fillStyle = 'rgba(80,10,5,.25)'
    for (let y = 14; y < h; y += 26) c.fillRect(0, y, w, 4)
    c.fillStyle = C.paper
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = `400 104px ${f.ja}`
    c.fillText('横', w / 2, h * 0.3)
    c.fillText('丁', w / 2, h * 0.72)
  })

  const posters = [
    // A morning at Hinata.
    sheet.add(420, 594, '#ffffff', (c, w, h, f) => {
      fill(c, w, h, C.cobalt)
      c.fillStyle = C.butter
      c.beginPath()
      c.arc(w / 2, h * 0.5, 120, 0, 7)
      c.fill()
      c.fillStyle = C.paper
      c.beginPath()
      c.moveTo(0, h * 0.72)
      c.lineTo(w * 0.36, h * 0.44)
      c.lineTo(w * 0.66, h * 0.66)
      c.lineTo(w, h * 0.5)
      c.lineTo(w, h)
      c.lineTo(0, h)
      c.fill()
      c.fillStyle = C.paper
      c.font = `400 92px ${f.ja}`
      c.fillText('日向', 32, 112)
      c.fillStyle = C.ink
      c.font = `800 40px ${f.display}`
      c.fillText('A place in', 32, h - 74)
      c.fillText('the sun', 32, h - 30)
    }),
    // The local.
    sheet.add(420, 594, '#ffffff', (c, w, h, f) => {
      fill(c, w, h, C.butter)
      c.fillStyle = C.tangerine
      c.beginPath()
      c.roundRect(76, 150, w - 152, 300, 54)
      c.fill()
      c.fillStyle = C.ink
      c.beginPath()
      c.roundRect(104, 186, w - 208, 126, 20)
      c.fill()
      c.fillStyle = C.paper
      for (const x of [132, w - 132]) {
        c.beginPath()
        c.arc(x, 386, 22, 0, 7)
        c.fill()
      }
      c.fillStyle = C.ink
      c.font = `400 60px ${f.ja}`
      c.fillText('各駅停車', 32, 100)
      fit(c, 'Take the local', (px) => `800 ${px}px ${f.display}`, w - 64, 46)
      c.fillText('Take the local', 32, h - 44)
    }),
    // Show & tell.
    sheet.add(420, 594, '#ffffff', (c, w, h, f) => {
      fill(c, w, h, C.pink)
      const set = [C.tangerine, C.cobalt, C.butter, C.mint]
      for (let i = 0; i < 4; i++) {
        c.fillStyle = set[i]
        c.save()
        c.translate(112 + (i % 2) * 196, 232 + Math.floor(i / 2) * 170)
        c.rotate((i - 1.5) * 0.12)
        c.beginPath()
        if (i % 3) c.roundRect(-74, -66, 148, 132, 22)
        else c.arc(0, 0, 76, 0, 7)
        c.fill()
        c.restore()
      }
      c.fillStyle = C.ink
      fit(c, 'Show & tell', (px) => `800 ${px}px ${f.display}`, w - 60, 60)
      c.fillText('Show & tell', 30, 94)
      c.font = `500 27px ${f.mono}`
      c.fillText('small studies', 32, h - 36)
    }),
    // Stripes, for the fence.
    sheet.add(420, 594, '#ffffff', (c, w, h, f) => {
      fill(c, w, h, C.paper)
      for (let i = 0; i < 7; i++) {
        c.fillStyle = i % 2 ? C.tangerine : C.cobalt
        c.beginPath()
        c.arc(w / 2, h * 0.62, 230 - i * 32, Math.PI, 0)
        c.fill()
      }
      c.fillStyle = C.paper
      c.fillRect(0, h * 0.62, w, h)
      c.fillStyle = C.ink
      fit(c, 'Motion', (px) => `800 ${px}px ${f.display}`, w - 60, 84)
      c.fillText('Motion', 30, h - 104)
      c.font = `500 34px ${f.sans}`
      c.fillText('with a job', 34, h - 52)
    }),
  ]

  const vending = [
    [C.tangerine, 'つめたい'],
    [C.paper, 'あたたかい'],
    [C.cobalt, 'つめたい'],
  ].map(([bg, word]) =>
    sheet.add(240, 420, '#eef4ff', (c, w, h, f) => {
      fill(c, w, h, bg)
      c.fillStyle = '#f4f9ff'
      c.fillRect(18, 18, w - 36, 220)
      const cans = [C.tangerine, C.cobalt, C.mint, C.butter, C.pink, '#7a4a2a']
      for (let row = 0; row < 3; row++)
        for (let k = 0; k < 6; k++) {
          c.fillStyle = cans[(k * 2 + row * 5 + bg.length) % 6]
          c.beginPath()
          c.roundRect(28 + k * 32, 28 + row * 70, 22, 44, 5)
          c.fill()
          c.fillStyle = '#9fb3cc'
          c.fillRect(24, 78 + row * 70, w - 48, 6)
        }
      c.fillStyle = bg === C.paper ? C.cobalt : C.paper
      c.font = `800 34px ${f.ja}`
      c.fillText(word, 20, 290)
      c.fillStyle = C.ink
      c.fillRect(24, h - 70, w - 48, 44)
      c.fillRect(w - 62, 262, 38, 60)
    }),
  )

  const stop = sheet.add(220, 640, '#ffffff', (c, w, h, f) => {
    fill(c, w, h, '#4c4a45')
    c.fillStyle = '#eceae4'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = `800 190px ${f.ja}`
    ;['止', 'ま', 'れ'].forEach((ch, i) =>
      c.fillText(ch, w / 2, h * (0.18 + i * 0.32)),
    )
  })

  const manhole = sheet.add(256, 256, '#ffffff', (c, w, h) => {
    fill(c, w, h, '#5d5d63')
    c.translate(w / 2, h / 2)
    c.strokeStyle = '#3c3c42'
    c.lineWidth = 8
    c.beginPath()
    c.arc(0, 0, 112, 0, 7)
    c.stroke()
    for (let i = 0; i < 24; i++) {
      c.rotate(Math.PI / 12)
      c.fillStyle = '#3c3c42'
      c.fillRect(74, -5, 28, 10)
    }
    sun(c, 0, 0, 38, '#3c3c42')
  })

  const destination = sheet.add(420, 90, '#ffd23f', (c, w, h, f) => {
    fill(c, w, h, '#0c0d18')
    c.fillStyle = '#ffb52e'
    c.textBaseline = 'middle'
    c.textAlign = 'center'
    c.font = `400 50px ${f.ja}`
    c.fillText('各駅停車', w * 0.32, h / 2 + 3)
    c.font = `600 44px ${f.mono}`
    c.fillText('HINATA', w * 0.79, h / 2 + 4)
  })

  const tickets = sheet.add(520, 120, '#ffffff', (c, w, h, f) => {
    fill(c, w, h, C.cobalt)
    c.fillStyle = C.paper
    c.textBaseline = 'middle'
    c.font = `800 60px ${f.ja}`
    c.fillText('きっぷ', 26, h / 2 + 3)
    const after = 26 + c.measureText('きっぷ').width + 26
    fit(c, 'Tickets', (px) => `700 ${px}px ${f.sans}`, w - after - 20, 52)
    c.fillText('Tickets', after, h / 2 + 3)
  })

  return {
    board,
    stationName,
    clock,
    billboard,
    blades,
    bands,
    mart,
    curtain,
    lantern,
    posters,
    vending,
    stop,
    manhole,
    destination,
    tickets,
  }
}

/** The corner's prints plus the Key Signs you read from the air. */
export function printCity(
  sheet: PrintSheet,
  projects: readonly { title: string; genre: string }[],
) {
  const interfaces = sheet.add(1760, 480, '#ffd98a', (c, w, h, f) => {
    fill(c, w, h, C.butter)
    c.fillStyle = C.tangerine
    c.fillRect(0, h - 26, w, 26)
    c.fillStyle = C.ink
    c.textBaseline = 'middle'
    fit(c, 'INTERFACES', (px) => `800 ${px}px ${f.display}`, w - 120, 250)
    c.fillText('INTERFACES', 60, h * 0.4)
    c.font = `600 70px ${f.sans}`
    c.fillText('that stay obvious', 66, h * 0.76)
    c.textAlign = 'right'
    c.font = `400 78px ${f.ja}`
    c.fillText('デザイン', w - 60, h * 0.76)
  })
  const motion = sheet.add(900, 560, '#ff9fd8', (c, w, h, f) => {
    fill(c, w, h, C.ink)
    // One shape easing across the screen, drawn as its own onion skin.
    for (let i = 0; i < 7; i++) {
      const t = i / 6
      c.globalAlpha = 0.16 + t * 0.84
      c.fillStyle = i % 2 ? C.tangerine : C.pink
      c.beginPath()
      c.arc(110 + (w - 220) * t * t * (3 - 2 * t), 165, 74, 0, 7)
      c.fill()
    }
    c.globalAlpha = 1
    c.fillStyle = C.paper
    c.textBaseline = 'middle'
    fit(c, 'MOTION', (px) => `800 ${px}px ${f.display}`, w - 90, 190)
    c.fillText('MOTION', 45, 360)
    c.font = `600 64px ${f.sans}`
    c.fillText('with a job', 50, 486)
  })
  return { ...printCorner(sheet, projects), interfaces, motion }
}

export type Prints = ReturnType<typeof printCorner>
export type CityPrints = ReturnType<typeof printCity>
