import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, rmSync, statSync } from 'node:fs'
import http from 'node:http'
import { extname, join, resolve } from 'node:path'

const BROWSER_CANDIDATES = [
  process.env.TASTE_UI_BROWSER,
  '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/usr/bin/google-chrome',
].filter(Boolean)

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.txt': 'text/plain; charset=utf-8',
}

export function findBrowserBinary() {
  for (const p of BROWSER_CANDIDATES) {
    if (existsSync(p)) return p
  }
  throw new Error('No headless Chromium/Chrome/Brave binary found. Set TASTE_UI_BROWSER env var.')
}

/**
 * Serves a local HTML file or dist/ directory over 127.0.0.1 (never file://).
 */
export async function serveStaticIfNeeded(target, rootDir) {
  if (/^https?:\/\//i.test(target)) {
    return { url: target, close: async () => {} }
  }

  const absTarget = resolve(target)
  const docRoot = rootDir ? resolve(rootDir) : existsSync(absTarget) && statSync(absTarget).isDirectory() ? absTarget : resolve(absTarget, '..')

  let urlPath = '/'
  if (existsSync(absTarget) && statSync(absTarget).isFile()) {
    const rel = absTarget.startsWith(docRoot) ? absTarget.slice(docRoot.length) : `/${absTarget.split('/').pop()}`
    urlPath = rel.startsWith('/') ? rel : `/${rel}`
  } else if (target.startsWith('/')) {
    urlPath = target
  }

  const server = http.createServer((req, res) => {
    const cleanUrl = decodeURIComponent((req.url || '/').split('?')[0])
    let filePath = join(docRoot, cleanUrl === '/' ? 'index.html' : cleanUrl)
    if (existsSync(filePath) && statSync(filePath).isDirectory()) {
      filePath = join(filePath, 'index.html')
    }
    if (!existsSync(filePath) && existsSync(`${filePath}.html`)) {
      filePath = `${filePath}.html`
    }
    if (!existsSync(filePath) || statSync(filePath).isDirectory()) {
      res.writeHead(404)
      res.end('Not found')
      return
    }
    const ext = extname(filePath).toLowerCase()
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' })
    res.end(readFileSync(filePath))
  })

  await new Promise((resolveListen, rejectListen) => {
    server.once('error', rejectListen)
    server.listen(0, '127.0.0.1', resolveListen)
  })
  const addr = server.address()
  return {
    url: `http://127.0.0.1:${addr.port}${urlPath}`,
    close: async () => new Promise((r) => server.close(r)),
  }
}

/**
 * Run a callback with a clean headless CDP browser session (auto-cleaned on exit).
 */
export async function withCdpSession(options, fn) {
  const browserPath = findBrowserBinary()
  const port = options?.port || 9300 + Math.floor(Math.random() * 500)
  const tmpDir = `/tmp/taste_ui_cdp_${Date.now()}_${Math.floor(Math.random() * 10000)}`
  mkdirSync(tmpDir, { recursive: true })

  const proc = spawn(
    browserPath,
    [
      '--headless=new',
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${tmpDir}`,
      '--hide-scrollbars',
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-gpu',
      '--allow-insecure-localhost',
      'about:blank',
    ],
    { stdio: 'ignore' },
  )

  let ws = null
  try {
    let wsUrl = null
    for (let i = 0; i < 45; i++) {
      try {
        const res = await fetch(`http://127.0.0.1:${port}/json/list`)
        if (res.ok) {
          const pages = await res.json()
          wsUrl = pages[0]?.webSocketDebuggerUrl
          if (wsUrl) break
        }
      } catch {}
      await new Promise((r) => setTimeout(r, 120))
    }
    if (!wsUrl) throw new Error('Timed out connecting to headless browser CDP endpoint')

    ws = new WebSocket(wsUrl)
    await new Promise((res, rej) => {
      ws.onopen = res
      ws.onerror = rej
    })

    let msgId = 1
    const pending = new Map()
    const consoleErrors = []
    const pageErrors = []

    ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data)
      if (msg.id && pending.has(msg.id)) {
        const { resolve: res, reject: rej } = pending.get(msg.id)
        pending.delete(msg.id)
        if (msg.error) rej(new Error(msg.error.message || JSON.stringify(msg.error)))
        else res(msg.result)
      } else if (msg.method === 'Runtime.exceptionThrown') {
        pageErrors.push(msg.params?.exceptionDetails?.text || 'Uncaught exception')
      } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params?.type === 'error') {
        consoleErrors.push((msg.params.args || []).map((a) => a.value ?? a.description ?? '').join(' '))
      }
    }

    const send = (method, params = {}) =>
      new Promise((res, rej) => {
        const id = msgId++
        pending.set(id, { resolve: res, reject: rej })
        ws.send(JSON.stringify({ id, method, params }))
      })

    await send('Page.enable')
    await send('Runtime.enable')
    await send('Network.enable')

    const session = {
      send,
      consoleErrors,
      pageErrors,
      async goto(url) {
        await send('Page.navigate', { url })
        for (let i = 0; i < 60; i++) {
          const ready = await session.evaluate('document.readyState')
          if (ready === 'complete') break
          await new Promise((r) => setTimeout(r, 80))
        }
        await session.evaluate('document.fonts ? document.fonts.ready.then(() => true) : true')
        await new Promise((r) => setTimeout(r, 180))
      },
      async setViewport({ width, height, mobile = false }) {
        await send('Emulation.setDeviceMetricsOverride', {
          width,
          height,
          deviceScaleFactor: 1,
          mobile,
        })
        await new Promise((r) => setTimeout(r, 80))
      },
      async emulateMedia({ colorScheme = 'light', reducedMotion = 'no-preference' } = {}) {
        await send('Emulation.setEmulatedMedia', {
          media: 'screen',
          features: [
            { name: 'prefers-color-scheme', value: colorScheme },
            { name: 'prefers-reduced-motion', value: reducedMotion },
          ],
        })
        await new Promise((r) => setTimeout(r, 80))
      },
      async evaluate(expr) {
        const res = await send('Runtime.evaluate', {
          expression: expr,
          returnByValue: true,
          awaitPromise: true,
        })
        if (res.exceptionDetails) {
          throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text)
        }
        return res.result?.value
      },
      async screenshotPng({ fullPage = false } = {}) {
        const params = { format: 'png' }
        if (fullPage) {
          const metrics = await send('Page.getLayoutMetrics')
          const cs = metrics.cssContentSize || metrics.contentSize
          params.clip = { x: 0, y: 0, width: cs.width, height: cs.height, scale: 1 }
          params.captureBeyondViewport = true
        }
        const { data } = await send('Page.captureScreenshot', params)
        return Buffer.from(data, 'base64')
      },
    }

    return await fn(session)
  } finally {
    try { ws?.close() } catch {}
    try { proc.kill('SIGKILL') } catch {}
    await new Promise((r) => setTimeout(r, 150))
    try { rmSync(tmpDir, { recursive: true, force: true }) } catch {}
  }
}
