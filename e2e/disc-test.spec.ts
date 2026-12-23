import { expect, test, type Page } from '@playwright/test'

/** The CD machine's look test. It is a review page, so it needs a dev server. */
const open = async (page: Page, mode = 'live') => {
  const reply = await page.goto('/disc-test')
  test.skip(reply?.status() === 404, 'the look test is not in production')
  await expect(page.locator(`[data-mode=${mode}]`)).toBeVisible({
    timeout: 20_000,
  })
}
const cd = (page: Page, code: string) =>
  page.getByRole('button', { name: new RegExp(`^${code},`) })

test('press, drop, take it from the slot, and it opens', async ({ page }) => {
  await open(page)
  await cd(page, 'B3').click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByRole('status')).toHaveText('Kanon is in the outlet')
  await page.getByRole('button', { name: /Push the flap/ }).click()
  await expect(page.getByRole('dialog', { name: 'Kanon' })).toBeVisible()
  await expect(page.locator('dialog')).toHaveAttribute('data-stage', 'open')
  await page.getByRole('button', { name: 'Close' }).click()
  await expect(page.locator('dialog')).toHaveCount(0)
  // The shelf is full again and the next one can be bought.
  await cd(page, 'D2').click()
  await expect(page.getByRole('status')).toHaveText(/is in the outlet/)
})

test('all of it works from the keyboard', async ({ page }) => {
  await open(page)
  await cd(page, 'A1').focus()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('ArrowRight')
  await expect(cd(page, 'B2')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(
    page.getByRole('button', { name: /Push the flap/ }),
  ).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('dialog')).toHaveCount(0)
  await expect(cd(page, 'B2')).toBeFocused()
})

test('focus on a hidden CD does not scroll the machine away', async ({
  page,
}) => {
  await open(page)
  await page.getByRole('button', { name: 'Look at the shelves' }).click()
  await cd(page, 'D4').focus()
  expect(
    await page.locator('[data-mode=live]').evaluate((el) => el.scrollTop),
  ).toBe(0)
})

test('with reduced motion a CD opens at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page)
  await cd(page, 'A2').click()
  await expect(page.locator('dialog')).toHaveAttribute('data-stage', 'open')
})

test('without WebGL every CD is still there to open', async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      kind: string,
      ...rest: unknown[]
    ) {
      return kind.startsWith('webgl')
        ? null
        : (get as (...a: unknown[]) => unknown).call(this, kind, ...rest)
    } as typeof get
  })
  await open(page, 'flat')
  await cd(page, 'C1').click()
  await expect(page.getByRole('dialog')).toBeVisible()
})
