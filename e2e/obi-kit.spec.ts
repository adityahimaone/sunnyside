import { expect, test } from '@playwright/test'

/** The theme and type kit. It is a review page, so it needs a dev server. */
test.beforeEach(async ({ page }) => {
  const reply = await page.goto('/obi-test')
  test.skip(reply?.status() === 404, 'the kit is not built for production')
  await page.waitForTimeout(600)
})

for (const [width, height] of [
  [1440, 900],
  [390, 844],
]) {
  test(`the page behind the sleeves never shows at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    await page.waitForTimeout(300)
    const bare = await page.evaluate(async () => {
      const end = document.documentElement.scrollHeight - innerHeight
      const found: string[] = []
      for (let i = 0; i <= 160; i++) {
        scrollTo({ top: (end * i) / 160, behavior: 'instant' })
        await new Promise((r) => requestAnimationFrame(() => setTimeout(r)))
        // Edges, corners and the middle.
        for (const x of [1, innerWidth / 2, innerWidth - 2])
          for (let y = 1; y < innerHeight; y += innerHeight / 24) {
            const hit = document.elementFromPoint(x, y)
            if (!hit?.closest('[data-sleeve]'))
              found.push(`${Math.round(scrollY)}: ${x},${Math.round(y)}`)
          }
      }
      return found
    })
    // The very first sleeve has nothing before it.
    expect(bare).toEqual([])
  })
}

test('headings are read out whole, and once', async ({ page }) => {
  for (const name of [
    'I make the interface and the thing behind it.',
    'Small studies, made after hours.',
    'Work that shipped.',
    'What I reach for.',
    'Bring me the hard part.',
    'Keep screens obvious.',
  ])
    await expect(page.getByRole('heading', { name, exact: true })).toHaveCount(
      1,
    )
})

for (const width of [320, 390, 820, 1440]) {
  test(`every title fits at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.waitForTimeout(500)
    const wide = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('[data-ghost]')]
        .filter((el) => el.offsetWidth)
        .filter((el) => el.getBoundingClientRect().right > innerWidth + 1)
        .map((el) => el.textContent),
    )
    expect(wide).toEqual([])
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
    ).toBeLessThanOrEqual(0)
  })
}

test('a sound word answers a press, then goes', async ({ page }) => {
  await page.getByRole('button', { name: 'drop', exact: true }).focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('[data-sound="drop"]')).toHaveText('ガタン！')
  await expect(page.locator('[data-sound]')).toHaveCount(0)
})
