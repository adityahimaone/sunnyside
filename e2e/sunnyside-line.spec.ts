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
  await night.focus()
  await page.keyboard.press('Enter')
  await expect(night).toHaveAttribute('aria-pressed', 'true')
  await page.evaluate(() => window.scrollTo(0, window.innerHeight))
  await expect(night).toHaveAttribute('aria-pressed', 'true')
})
