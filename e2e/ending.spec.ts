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
  if (built === 'live')
    await expect(page.locator('#contact [data-built="live"]')).toHaveCount(2, {
      timeout: 20_000,
    })
  await page.waitForTimeout(300)
}
const cardOf = (page: Page) =>
  page.getByRole('form', { name: 'Write to Aditya' })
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
  test(`write a card and post it at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await open(page)
    await catchMail(page)
    const card = cardOf(page)
    await card.getByLabel('Your message').fill('Forty buttons, all blue.')
    await card.getByLabel('From').fill('Sam')
    await card.getByRole('button', { name: 'Post it' }).click()
    const mail = await page.evaluate(
      () => (window as unknown as { mail: string }).mail,
    )
    const url = new URL(mail)
    expect(url.searchParams.get('subject')).toBe(
      'The hard part: Forty buttons, all blue',
    )
    expect(url.searchParams.get('body')).toContain('Forty buttons, all blue.')
    await expect(page.getByText('Ready in your email app.')).toBeVisible()
    await expect(card).toHaveCount(0)
    // It leaves on the first train.
    await at(page, 4.1, 14)
    await expect(
      page.locator('#contact [data-on="true"] svg').first(),
    ).toBeAttached()
    await at(page, 1.35, 10)
    await page.getByRole('button', { name: 'Write another' }).click()
    await expect(card.getByLabel('Your message')).toHaveValue('')
    await expect(card.getByLabel('Your message')).toBeFocused()
  })
}

test('all of it from the keyboard, and nothing written is lost', async ({
  page,
}) => {
  await open(page)
  await catchMail(page)
  const box = cardOf(page).getByLabel('Your message')
  await box.focus()
  await page.keyboard.type('Rows that lie.')
  await at(page, 4.1, 6)
  await at(page, 1.35, 6)
  await expect(box).toHaveValue('Rows that lie.')
  await box.focus()
  await page.keyboard.press('Tab')
  await page.keyboard.type('Sam')
  await page.keyboard.press('Enter')
  await expect(page.getByText('Ready in your email app.')).toBeVisible()
})

test('copy keeps the address, the subject and the words', async ({
  browser,
}) => {
  const context = await browser.newContext({
    permissions: ['clipboard-read', 'clipboard-write'],
  })
  const page = await context.newPage()
  await open(page)
  const card = cardOf(page)
  await card.getByLabel('Your message').fill('Nice trains.')
  await card.getByRole('button', { name: 'Copy' }).click()
  await expect(card.getByRole('status')).toContainText('Copied')
  const text = await page.evaluate(() => navigator.clipboard.readText())
  expect(text).toMatch(/@[\s\S]*Hi Aditya[\s\S]*Nice trains\./)
  await context.close()
})

test('trains run without a letter when nothing was posted', async ({
  page,
}) => {
  await open(page)
  await at(page, 4.1, 14)
  const train = page.locator('#contact [class*="train"]').first()
  const x = async () => (await train.boundingBox())!.x
  const from = await x()
  await expect.poll(x).toBeGreaterThan(from + 100)
  await expect(train.locator('[data-on]')).toHaveAttribute('data-on', 'false')
})

test('a morning found by jumping there is complete', async ({ page }) => {
  await open(page)
  await at(page, 4.2)
  await page.waitForTimeout(600)
  await page.locator('#contact canvas').nth(1).screenshot()
  await expect(page.locator('#contact [data-awake="true"]')).toBeAttached()
  await at(page, 1.35)
  await expect(page.locator('#contact [data-awake="false"]')).toBeAttached()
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
  await catchMail(page)
  const card = cardOf(page)
  await card.getByLabel('Your message').fill('Hello')
  await card.getByRole('button', { name: 'Post it' }).click()
  await expect(page.getByText('Ready in your email app.')).toBeVisible()
  await at(page, 4.3, 6)
  await expect(
    page.getByRole('contentinfo').getByRole('link', { name: 'Email' }),
  ).toBeVisible()
})

test('with reduced motion both halves follow each other', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const card = cardOf(page)
  await card.getByLabel('Your message').fill('Hello')
  const foot = page.getByRole('contentinfo')
  await foot.scrollIntoViewIfNeeded()
  await expect(foot).toBeInViewport()
  const [a, b] = [(await card.boundingBox())!, (await foot.boundingBox())!]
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
