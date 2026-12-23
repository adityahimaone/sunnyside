import { expect, test, type Page } from '@playwright/test'

/** The gachapon's look test. It is a review page, so it needs a dev server. */
const open = async (page: Page, mode = 'live') => {
  const reply = await page.goto('/gacha-test')
  test.skip(reply?.status() === 404, 'the look test is not in production')
  await expect(page.locator(`[data-mode=${mode}]`)).toBeVisible({
    timeout: 20_000,
  })
}
const handle = (page: Page) =>
  page.getByRole('button', { name: /^Turn the handle/ })
const door = (page: Page) =>
  page.getByRole('button', { name: /^Open the door/ })

/** Hold the handle and go round by `turns`. */
const drag = async (page: Page, turns: number) => {
  const box = (await handle(page).boundingBox())!
  const [x, y, r] = [
    box.x + box.width / 2,
    box.y + box.height / 2,
    box.width * 0.35,
  ]
  await page.mouse.move(x, y - r)
  await page.mouse.down()
  const steps = Math.ceil(Math.abs(turns) * 40)
  for (let i = 1; i <= steps; i++) {
    const a = -Math.PI / 2 + (i / steps) * turns * Math.PI * 2
    await page.mouse.move(x + Math.cos(a) * r, y + Math.sin(a) * r)
  }
  await page.mouse.up()
}

test('half a turn gives nothing, a whole one gives a capsule', async ({
  page,
}) => {
  await open(page)
  await page.waitForTimeout(800)
  await drag(page, -0.6)
  await expect(page.locator('[data-quarter="0"]')).toBeVisible()
  await drag(page, 0.52)
  await expect(page.locator('[data-quarter="2"]')).toBeVisible()
  await page.waitForTimeout(500)
  await expect(page.locator('[data-phase=idle]')).toBeVisible()
  await drag(page, 0.6)
  await door(page).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(page.locator('dialog')).toHaveAttribute('data-stage', 'open')
})

test('all of it works from the keyboard', async ({ page }) => {
  await open(page)
  await handle(page).focus()
  await page.keyboard.press('Enter')
  await expect(door(page)).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('dialog')).toHaveAttribute('data-stage', 'open')
  await page.keyboard.press('Escape')
  await expect(page.locator('dialog')).toHaveCount(0)
  await expect(handle(page)).toBeFocused()
})

test('no repeats in a series, and the list has them all', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page)
  await page.getByRole('button', { name: 'Stone & linen' }).click()
  const inside = Number(
    (await handle(page).getAttribute('aria-label'))!.match(/(\d+) inside/)![1],
  )
  const names = new Set<string>()
  for (let i = 0; i < inside; i++) {
    await handle(page).click()
    names.add(await page.locator('#slip-title').innerText())
    await page.keyboard.press('Escape')
  }
  expect(names.size).toBe(inside)
  const count = page.getByRole('button', { name: /of \d+ found/ })
  const all = Number((await count.innerText()).match(/of (\d+)/)![1])
  await count.click()
  await expect(
    page
      .getByRole('dialog', { name: 'The whole collection' })
      .getByRole('link'),
  ).toHaveCount(all)
})

test('no name is cut off in the slip or the list, at any width', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const width of [320, 390, 900, 1440]) {
    await page.setViewportSize({ width, height: 860 })
    await open(page)
    for (const [name, draws] of [
      ['Glass', 10],
      ['Paper', 8],
      ['Street', 5],
      ['Stone & linen', 4],
    ] as const) {
      await page.getByRole('button', { name, exact: true }).click()
      for (let i = 0; i < draws; i++) {
        await handle(page).click()
        const title = page.locator('#slip-title')
        const wide = await title.evaluate(
          (el) => el.scrollWidth - el.clientWidth,
        )
        expect(
          wide,
          `${await title.innerText()} at ${width}px`,
        ).toBeLessThanOrEqual(1)
        await page.keyboard.press('Escape')
      }
    }
    await page.getByRole('button', { name: /of \d+ found/ }).click()
    const over = await page
      .locator('dialog h3 span, dialog li a')
      .evaluateAll((all) =>
        all
          .filter(
            (el) =>
              el.scrollWidth > el.clientWidth + 1 ||
              el.getBoundingClientRect().right >
                el.closest('section')!.getBoundingClientRect().right + 1,
          )
          .map((el) => el.textContent),
      )
    expect(over, `${width}px`).toEqual([])
  }
})

test('without WebGL there is still a capsule to draw', async ({ page }) => {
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
  await handle(page).click()
  await expect(page.getByRole('dialog')).toBeVisible()
})
