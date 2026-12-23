import { test, expect, type Page } from '@playwright/test'

/**
 * The landing page is one night's story: the hero city, then a scene for each
 * chapter, with the sun passing through all of them. See `plan.md`.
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
  await page.waitForLoadState('networkidle').catch(() => {})
}

test('the scenes are in story order', async ({ page }) => {
  await open(page)
  const ids = await page.evaluate(() =>
    Array.from(document.querySelectorAll('main section[id]'), (s) => s.id),
  )
  expect(ids).toEqual([
    'home',
    'about',
    'showcase',
    'work',
    'skills',
    'contact',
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
    ['work', 0.4],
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

test('buy a release, take it, read it, and write about it', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await open(page)
  await visit(page, 'work', 0.4)

  const kanon = page.getByRole('button', { name: /^B3, Kanon/ })
  await kanon.click()
  await page.getByRole('button', { name: 'Take Kanon from the slot' }).click()

  const popup = page.getByRole('dialog', { name: 'Kanon' })
  await expect(popup).toBeVisible()
  await expect(
    popup.getByRole('link', { name: 'Read the notes →' }),
  ).toHaveAttribute('href', '/projects/kanon')
  await page.keyboard.press('Escape')
  await expect(popup).toBeHidden()
  await expect(kanon).toBeFocused()

  await expect(page.getByRole('button', { name: /receipt/ })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Email me' })).toHaveAttribute(
    'href',
    /Kanon/,
  )
})

test('the machine works from the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await open(page)
  await visit(page, 'work', 0.4)

  await page.getByRole('button', { name: /^A1,/ }).focus()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowDown')
  const b2 = page.getByRole('button', { name: /^B2,/ })
  await expect(b2).toBeFocused()
  // Enter buys; Enter again on the same shelf shows it at once.
  await page.keyboard.press('Enter')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
})

test('a capsule opens a design system, and the card lists them all', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await open(page)
  await visit(page, 'work', 0.76)

  await page.getByRole('button', { name: /upper handle/ }).click()
  const popup = page.getByRole('dialog')
  await expect(popup.getByRole('link', { name: /Open the case/ })).toBeVisible()
  await popup.getByRole('button', { name: 'Close' }).click()

  const card = page.getByRole('button', { name: /See the whole collection/ })
  await expect(card).toContainText(/1 \/ \d+/)
  await card.click()
  const total = Number((await card.textContent())!.match(/\/ (\d+)/)![1])
  await expect(page.getByRole('dialog').getByRole('link')).toHaveCount(total)
})

test('reduced motion takes the joins out and keeps the shop', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page)
  for (const join of await page.locator('[data-join]').all())
    await expect(join).toBeHidden()
  await visit(page, 'work')
  await page.getByRole('button', { name: /^A2,/ }).click()
  await expect(
    page.getByRole('button', { name: /Take .* from the slot/ }),
  ).toBeVisible()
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
