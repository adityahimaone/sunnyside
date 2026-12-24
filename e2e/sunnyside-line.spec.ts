import { expect, test } from '@playwright/test'

test('the headline is readable before the city loads', async ({ page }) => {
  await page.route('**/*.js', (route) => route.abort())
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})

test('the departures board opens at the platform and rides to a stop', async ({
  page,
}) => {
  await page.goto('/')
  const board = page.getByRole('navigation', { name: 'Departures' })
  await expect(board).toBeHidden()
  await page.evaluate(() => {
    const hero = document.getElementById('home')!
    window.scrollTo(0, hero.offsetHeight - 2 * window.innerHeight)
  })
  await expect(board).toBeVisible()
  // The board slides into place. Clicking before it rests makes Playwright
  // scroll the page about to retry, which hides the row it is looking for.
  const work = board.getByRole('link', { name: /^Work/ })
  let before = -1
  await expect
    .poll(async () => {
      const y = (await work.boundingBox())?.y ?? -2
      const rested = Math.abs(y - before) < 0.1
      before = y
      return rested
    })
    .toBe(true)
  await work.click()
  await expect
    .poll(() =>
      page.evaluate(
        () => document.getElementById('work')!.getBoundingClientRect().top,
      ),
    )
    .toBeLessThan(160)
  await expect(page).toHaveURL(/#work$/)
})

for (const [width, height] of [
  [320, 568],
  [390, 844],
  [820, 1180],
  [1440, 900],
]) {
  test(`nothing overflows sideways at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    const extra = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    )
    expect(extra).toBeLessThanOrEqual(0)
  })
}

test('reduced motion shows the headline and the board without the ride', async ({
  browser,
}) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await context.newPage()
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(
    page.getByRole('navigation', { name: 'Departures' }),
  ).toBeVisible()
  await context.close()
})

test('the hour can be picked and stays picked while scrolling', async ({
  page,
}) => {
  await page.goto('/')
  const hours = page.getByRole('group', { name: 'Time of day' })
  const night = hours.getByRole('button', { name: 'Night' })
  await expect(hours.getByRole('button', { name: 'Day' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  // The keys are in place from the first frame, and on once the city is.
  await expect(night).toBeEnabled()
  await night.focus()
  await page.keyboard.press('Enter')
  await expect(night).toHaveAttribute('aria-pressed', 'true')
  await page.evaluate(() => window.scrollTo(0, window.innerHeight))
  await expect(night).toHaveAttribute('aria-pressed', 'true')
})

for (const [width, height] of [
  [320, 568],
  [390, 844],
  [820, 1180],
  [1280, 720],
  [1440, 900],
]) {
  test(`the keys leave the name and the work link clear at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    const box = async (of: ReturnType<typeof page.locator>) =>
      (await of.boundingBox())!
    const name = page.getByRole('heading', { level: 1 })
    const work = page.locator('#home').getByRole('link', {
      name: 'See the work',
    })
    const keys = page.getByRole('group', { name: 'Time of day' }).locator('..')
    const all = [await box(name), await box(work), await box(keys)]
    for (const b of all) {
      expect(b.x).toBeGreaterThanOrEqual(0)
      expect(b.x + b.width).toBeLessThanOrEqual(width)
      expect(b.y + b.height).toBeLessThanOrEqual(height)
    }
    all.forEach((a, i) =>
      all.slice(i + 1).forEach((b) => {
        const apart =
          a.x + a.width <= b.x ||
          b.x + b.width <= a.x ||
          a.y + a.height <= b.y ||
          b.y + b.height <= a.y
        expect(apart).toBe(true)
      }),
    )
    // The letters themselves fit, not only their box.
    expect(
      await name.evaluate((el) => el.scrollWidth - el.clientWidth),
    ).toBeLessThanOrEqual(0)
  })
}

test('a place opens from the keyboard and gives focus back', async ({
  page,
}) => {
  await page.goto('/')
  const crossing = page.getByRole('button', {
    name: 'Look closer at The Crossing',
  })
  await crossing.focus()
  await page.keyboard.press('Enter')
  const back = page.getByRole('button', { name: 'Back to the city' })
  await expect(back).toBeFocused()
  await expect(
    page.getByRole('heading', { name: 'The Crossing' }),
  ).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(back).toHaveCount(0)
  await expect(crossing).toBeFocused()
})

test('a phone picks a place from the list', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })
  const page = await context.newPage()
  await page.goto('/')
  await page.locator('#home summary', { hasText: 'Places' }).tap()
  await page
    .locator('#home li')
    .getByRole('button', { name: 'The Crossing' })
    .tap()
  await expect(
    page.getByRole('button', { name: 'Back to the city' }),
  ).toBeVisible()
  await context.close()
})

test('hide leaves only the header and the way back', async ({ page }) => {
  await page.goto('/')
  const hide = page.getByRole('button', { name: 'Hide', exact: true })
  // By key: a test's click scrolls first, smoothly, and scrolling ends Hide.
  await expect(hide).toBeEnabled()
  await hide.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { level: 1 })).toBeHidden()
  await expect(page.getByRole('group', { name: 'Time of day' })).toBeHidden()
  await expect(
    page.getByRole('navigation', { name: 'Page chapters' }),
  ).toBeHidden()
  await page.getByRole('button', { name: 'Show', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})
