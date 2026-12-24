import { expect, test, type Page } from '@playwright/test'

/** The end of the page: post a hard part, and find it solved. */
async function at(page: Page, screens: number, steps = 1) {
  await page.evaluate(
    async ([to, steps]) => {
      const el = document.getElementById('contact')!
      const from = -el.getBoundingClientRect().top / innerHeight
      for (let i = 1; i <= steps; i++) {
        const top = el.getBoundingClientRect().top + scrollY
        const now = from + ((to - from) * i) / steps
        scrollTo({ top: top + now * innerHeight, behavior: 'instant' })
        await new Promise((done) => setTimeout(done, 40))
      }
    },
    [screens, steps] as const,
  )
}
async function open(page: Page, built: 'live' | 'flat' = 'live') {
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('#contact [data-ready="true"]', {
    state: 'attached',
  })
  await at(page, 0.5)
  await page.waitForTimeout(400)
  await at(page, 1.35, 4)
  await expect(page.locator('#contact fieldset')).toBeAttached()
  await expect(
    page.locator(`#contact [data-built="${built}"]`).first(),
  ).toBeAttached({ timeout: 20_000 })
  await page.waitForTimeout(300)
}
/** The email link is caught, not followed. */
const catchMail = (page: Page) =>
  page.evaluate(() => {
    const kept = window as unknown as { mail: string }
    kept.mail = ''
    const nav = (window as unknown as { navigation: EventTarget }).navigation
    nav.addEventListener('navigate', (event) => {
      const { url } = (event as unknown as { destination: { url: string } })
        .destination
      if (!url.startsWith('mailto:')) return
      kept.mail = url
      event.preventDefault()
    })
  })
const noWebgl = (page: Page) =>
  page.addInitScript(() => {
    const real = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      kind: string,
      ...rest: unknown[]
    ) {
      return /webgl/.test(kind)
        ? null
        : (real as (...a: unknown[]) => unknown).call(this, kind, ...rest)
    } as typeof real
  })

for (const [width, height] of [
  [1440, 860],
  [390, 844],
]) {
  test(`pick, write and post at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await open(page)
    await catchMail(page)
    await page.getByRole('radio', { name: 'A design system' }).click()
    const slip = page.getByRole('form', { name: /A design system/ })
    await expect(slip).toBeVisible()
    if (width < 760)
      await expect(page.locator('[data-the-sun]')).toHaveAttribute(
        'data-form',
        'hidden',
      )
    await slip.getByLabel(/in the way/).fill('Forty buttons, all blue.')
    await slip.getByLabel(/Your name/).fill('Sam')
    await slip.getByRole('button', { name: 'Post it' }).click()
    await expect(slip.getByRole('status')).toContainText('Ready in your email')
    const mail = await page.evaluate(
      () => (window as unknown as { mail: string }).mail,
    )
    const url = new URL(mail)
    expect(url.searchParams.get('subject')).toBe(
      'The hard part: a design system',
    )
    expect(url.searchParams.get('body')).toContain('Forty buttons, all blue.')
    // And it comes back solved.
    await at(page, 4.3, 14)
    const solved = page.getByRole('button', {
      name: 'A design system, in the morning',
    })
    await expect(solved).toBeVisible()
    await solved.click()
    await expect(page.locator('#contact')).toContainText(
      'component libraries teams can maintain',
    )
  })
}

test('all of it from the keyboard, and nothing written is lost', async ({
  page,
}) => {
  await open(page)
  await page.getByRole('radio', { name: 'Messy data' }).focus()
  await page.keyboard.press('Space')
  const slip = page.getByRole('form', { name: /Messy data/ })
  const box = slip.getByLabel(/in the way/)
  await expect(box).toBeFocused()
  await page.keyboard.type('Rows that lie.')
  await page.keyboard.press('Escape')
  await expect(slip).toHaveCount(0)
  await expect(page.getByRole('radio', { name: 'Messy data' })).toBeFocused()
  await at(page, 4.3, 6)
  await at(page, 1.35, 6)
  await page.getByRole('radio', { name: 'Motion' }).click()
  await expect(
    page.getByRole('form', { name: /Motion/ }).getByLabel(/in the way/),
  ).toHaveValue('Rows that lie.')
})

test('copy keeps the address, the subject and the words', async ({
  browser,
}) => {
  const context = await browser.newContext({
    permissions: ['clipboard-read', 'clipboard-write'],
  })
  const page = await context.newPage()
  await open(page)
  await page.getByRole('button', { name: 'Just say hi' }).click()
  const slip = page.getByRole('form')
  await slip.getByLabel('Your message').fill('Nice trains.')
  await slip.getByRole('button', { name: 'Copy' }).click()
  await expect(slip.getByRole('status')).toContainText('Copied')
  const text = await page.evaluate(() => navigator.clipboard.readText())
  expect(text).toMatch(/@[\s\S]*Hi Aditya[\s\S]*Nice trains\./)
  await context.close()
})

test('the cube is there for someone who posts nothing, both ways', async ({
  page,
}) => {
  await open(page)
  const solved = page.getByRole('button', { name: 'A rescue, in the morning' })
  await at(page, 4.3, 14)
  await expect(solved).toBeVisible()
  await at(page, 1.35, 10)
  await expect(solved).toBeHidden()
  await at(page, 4.3, 14)
  await expect(solved).toBeVisible()
})

for (const width of [320, 390, 820, 1440]) {
  test(`the links are in reach and uncovered at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 })
    await open(page)
    await at(page, 4.4, 8)
    await page.waitForTimeout(2500)
    // The dev server's own badge lies over the corner.
    await page.addStyleTag({ content: 'nextjs-portal { display: none }' })
    const foot = page.getByRole('contentinfo')
    const links = foot.locator('a, button')
    expect(await links.count()).toBeGreaterThanOrEqual(9)
    const bad = await links.evaluateAll((all) =>
      all
        .filter((el) => {
          const b = el.getBoundingClientRect()
          const top = document.elementFromPoint(
            b.x + b.width / 2,
            b.y + b.height / 2,
          )
          return (
            b.left < 0 ||
            b.right > innerWidth ||
            b.bottom > innerHeight ||
            b.height < 44 ||
            !(top && (el.contains(top) || top.contains(el)))
          )
        })
        .map((el) => el.textContent),
    )
    expect(bad).toEqual([])
  })
}

test('without WebGL everything still works, drawn flat', async ({ page }) => {
  await noWebgl(page)
  await open(page, 'flat')
  await page.getByRole('radio', { name: 'Motion' }).click()
  await expect(page.getByRole('form', { name: /Motion/ })).toBeVisible()
  await at(page, 4.3, 6)
  await expect(
    page.getByRole('contentinfo').getByRole('link', { name: 'Email' }),
  ).toBeVisible()
})

test('with reduced motion both halves follow each other', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const slip = page.getByRole('form', { name: /A rescue/ })
  // The page may still be waking up: pressing again has to work.
  await expect(async () => {
    await page.getByRole('radio', { name: 'A rescue' }).click()
    await expect(slip).toBeVisible({ timeout: 800 })
  }).toPass()
  const foot = page.getByRole('contentinfo')
  await foot.scrollIntoViewIfNeeded()
  await expect(foot).toBeInViewport()
  const [a, b] = [(await slip.boundingBox())!, (await foot.boundingBox())!]
  expect(a.y + a.height).toBeLessThan(b.y)
})

test('titles fit with reduced motion too', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect
    .poll(() =>
      page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('h2 [data-live]')]
          .filter((el) => el.offsetWidth)
          .filter((el) => el.getBoundingClientRect().right > innerWidth)
          .map((el) => el.textContent),
      ),
    )
    .toEqual([])
})
