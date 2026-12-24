import { expect, test, type Page } from '@playwright/test'
import { HIDDEN } from '../features/landing-page/journey/stops'

/** What each sleeve's object does when you touch it. */
async function at(page: Page, id: string, screens: number) {
  for (let i = 0; i < 2; i++) {
    await page.evaluate(
      ([id, screens]) =>
        window.scrollTo({
          top:
            document.getElementById(id as string)!.getBoundingClientRect().top +
            window.scrollY +
            (screens as number) * window.innerHeight,
          behavior: 'instant',
        }),
      [id, screens] as const,
    )
    await page.waitForTimeout(450)
  }
}
async function open(page: Page) {
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('#outro [data-ready="true"]', {
    state: 'attached',
  })
}

test('the train stops at the job I have now', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 860 })
  await open(page)
  await at(page, 'about', 3)
  const sign = page.locator('#about li').filter({ hasText: 'you are here' })
  await expect(sign).toContainText('Fast 8')
  const box = (await sign.boundingBox())!
  expect(Math.abs(box.x + box.width / 2 - (84 + 1356 / 2))).toBeLessThan(30)
})

test('a study opens from the keyboard and gives focus back', async ({
  page,
}) => {
  test.skip(HIDDEN.includes('showcase'), 'Show & tell is hidden')
  await page.setViewportSize({ width: 1440, height: 860 })
  await open(page)
  await at(page, 'showcase', 1.8)
  const name = page.getByRole('button', { name: 'Peel Here', exact: true })
  await name.focus()
  await page.keyboard.press('Enter')
  const sheet = page.getByRole('dialog', { name: 'Peel Here' })
  await expect(sheet).toBeVisible()
  const pink = sheet.getByRole('button', { name: 'Pink', exact: true })
  await pink.click()
  await expect(pink).toHaveAttribute('aria-pressed', 'true')
  await sheet.getByRole('button', { name: /Type Tray/ }).click()
  await expect(page.getByRole('dialog', { name: 'Type Tray' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(
    page.getByRole('button', { name: 'Type Tray', exact: true }),
  ).toBeFocused()
})

for (const [width, height] of [
  [1440, 860],
  [390, 844],
  [320, 640],
]) {
  test(`the lunch is open and in reach at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await open(page)
    await at(page, 'skills', 2.4)
    const pieces = page.locator('#skills li button')
    await expect(pieces).toHaveCount(19)
    // Every piece can be hit: nothing lies over its middle.
    const covered = await pieces.evaluateAll((all) =>
      all
        .filter((el) => {
          const r = el.getBoundingClientRect()
          const hit = document.elementFromPoint(
            r.x + r.width / 2,
            r.y + r.height / 2,
          )
          return !el.contains(hit)
        })
        .map((el) => el.textContent),
    )
    expect(covered).toEqual([])
    const go = page.getByRole('button', { name: 'Go', exact: true })
    await go.click()
    await expect(go).toHaveAttribute('data-eaten', 'true')
    await expect(go).toHaveAttribute('data-eaten', 'false', { timeout: 5000 })
  })
}

test('copying the email stamps the postcard', async ({ browser }) => {
  const context = await browser.newContext({
    permissions: ['clipboard-read', 'clipboard-write'],
  })
  const page = await context.newPage()
  await open(page)
  await at(page, 'contact', 0.9)
  await page.getByRole('button', { name: 'Copy email' }).click()
  await expect(page.locator('#contact [role="status"]')).toHaveText(
    'Email address copied to the clipboard',
  )
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    '@',
  )
  await context.close()
})

test('a sticker on the back cover moves', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 860 })
  await open(page)
  await at(page, 'outro', 1.35)
  const heart = page.getByRole('button', { name: 'Heart sticker' })
  const from = (await heart.boundingBox())!
  await page.mouse.move(from.x + 20, from.y + 20)
  await page.mouse.down()
  await page.mouse.move(from.x - 180, from.y + 60, { steps: 6 })
  await page.mouse.up()
  const to = (await heart.boundingBox())!
  expect(to.x).toBeLessThan(from.x - 150)
  await heart.focus()
  await page.keyboard.press('ArrowRight')
  await expect
    .poll(async () => (await heart.boundingBox())!.x)
    .toBeGreaterThan(to.x + 10)
})
