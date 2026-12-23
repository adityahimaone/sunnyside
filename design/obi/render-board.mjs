/**
 * Renders theme-board.html to theme-board.webp with the site's real fonts,
 * marker script and stickers, borrowed from a running /sunnyside page.
 *
 *   BROWSER=/path/to/chromium node design/obi/render-board.mjs
 */
import fs from 'node:fs'

import { chromium } from '@playwright/test'

const here = new URL('.', import.meta.url)
const size = { width: 1600, height: 1240 }
const browser = await chromium.launch({ executablePath: process.env.BROWSER })
const page = await browser.newPage({ viewport: size, reducedMotion: 'reduce' })
await page.goto(`${process.env.SITE ?? 'http://localhost:3000'}/sunnyside`)
await page.waitForTimeout(2500)
await page.evaluate(
  (html) => {
    const art = (label) =>
      document.querySelector(`svg[aria-label="${label}"]`)?.cloneNode(true)
    const kept = {
      smiley: art('Smiley sticker'),
      daisy: art('Daisy sticker'),
      hi: art('Hi sticker'),
      sun: art('The Sunnyside sun'),
    }
    const script = document
      .querySelector('[class*="miniHeadScript"]')
      .cloneNode(true)
    const tokens = getComputedStyle(document.querySelector('#parts'))
    const host = document.createElement('div')
    host.innerHTML = html
    for (const name of 'paper paper-hi paper-lo ink muted cobalt cobalt-wash tangerine butter pink mint sky display ui mono'.split(
      ' ',
    ))
      host.style.setProperty(`--${name}`, tokens.getPropertyValue(`--${name}`))
    document.body.replaceChildren(host)
    document.body.style.margin = '0'
    const place = (id, node, css) => {
      node.removeAttribute('class')
      node.style.cssText = css
      document.getElementById(id).append(node)
    }
    place('s1', script, 'width:100%;height:100%')
    for (const [name, x, y, turn] of [
      ['smiley', 0, 0, -10],
      ['daisy', 108, 8, 8],
      ['hi', 214, 0, 7],
      ['sun', 50, 112, 0],
    ])
      place(
        'st',
        kept[name].cloneNode(true),
        `position:absolute;left:${x}px;top:${y}px;width:96px;height:96px;rotate:${turn}deg;filter:drop-shadow(3px 4px 0 rgb(25 26 46/.16))`,
      )
    place('egg', kept.sun, 'width:100%;height:100%')
    const tones = [
      '#3d53d6',
      '#ff6a2b',
      '#ffd23f',
      '#ffb6e1',
      '#b7e4c7',
      '#a9c8ff',
    ]
    const pile = Array.from({ length: 15 }, (_, i) => {
      const row = i < 7 ? 0 : i < 13 ? 1 : 2
      const x = [24, 45, 130][row] + (i - [0, 7, 13][row]) * 43
      return `<g transform="translate(${x} ${[127, 91, 56][row]}) rotate(${i * 37})"><circle r="21" fill="#fffaf1" stroke="#191a2e" stroke-width="2.5"/><path d="M-21 0a21 21 0 0 0 42 0z" fill="${tones[i % 6]}" stroke="#191a2e" stroke-width="2.5"/></g>`
    }).join('')
    document.getElementById('caps').innerHTML =
      `<svg viewBox="0 0 306 150" width="100%" height="100%">${pile}</svg>`
  },
  fs.readFileSync(new URL('theme-board.html', here), 'utf8'),
)
await page.waitForTimeout(1000)
const png = await page.screenshot({ clip: { x: 0, y: 0, ...size } })
const webp = await page.evaluate(
  async (src) => {
    const image = new Image()
    image.src = src
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.width
    canvas.height = image.height
    canvas.getContext('2d').drawImage(image, 0, 0)
    return canvas.toDataURL('image/webp', 0.86)
  },
  `data:image/png;base64,${png.toString('base64')}`,
)
fs.writeFileSync(
  new URL('theme-board.webp', here),
  Buffer.from(webp.split(',')[1], 'base64'),
)
await browser.close()
