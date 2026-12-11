import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.route('https://**/*', route => route.abort())
  await page.emulateMedia({ reducedMotion: 'reduce' })
})

test('Vico is interactive before Explore appears and the chooser supports keyboard navigation', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-08T10:00:00Z') })
  await page.clock.pauseAt(new Date('2026-12-08T10:00:01Z'))
  await page.goto('/')

  await expect(page.locator('.text-flip-trigger')).toBeVisible()
  await expect(page.locator('.portal-explore')).toBeHidden()
  await expect(page.locator('.portal-socials')).toBeHidden()
  await expect(page.locator('#liquid-navbar-root')).toBeHidden()
  await expect(page.locator('#proof')).toBeHidden()
  await page.locator('.text-flip-trigger').press('Enter')
  await expect(page.locator('[data-title-themes]')).toHaveAttribute('data-title-theme', 'titanium')

  await page.clock.fastForward(2499)
  await expect(page.locator('.portal-explore')).toBeHidden()
  await page.clock.fastForward(1)
  await expect(page.locator('.portal-explore')).toBeVisible()
  await expect(page.locator('#explore')).toBeHidden()

  await page.keyboard.press('Tab')
  await expect(page.locator('.portal-explore')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#explore$/)
  await expect(page.locator('#explore')).toBeFocused()
  await expect(page.getByRole('heading', { name: 'what you wanna do' })).toBeInViewport()
  await page.keyboard.press('Tab')
  const bio = page.getByRole('link', { name: 'Bio & history' })
  await expect(bio).toBeFocused()
  await bio.press('Enter')
  await expect(page).toHaveURL(/#about$/)
  await expect(page.locator('#about-title')).toBeInViewport()

  const toggle = page.getByText('See the Vico comics', { exact: true })
  const comic = page.getByRole('region', { name: 'The path so far' })
  await expect(comic).toBeHidden()
  await toggle.press('Enter')
  const reader = page.getByRole('dialog', { name: 'The path so far' })
  await expect(reader).toBeVisible()
  await expect(comic).toBeVisible()
  await comic.getByRole('link', { name: '2023' }).press('Enter')
  await expect(page).toHaveURL(/#bio-comic-2023$/)
  await expect(page.locator('#bio-comic-2023')).toBeInViewport()
  await page.keyboard.press('Escape')
  await expect(comic).toBeHidden()
  await expect(toggle).toBeFocused()
})

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test(`refresh returns to the intro at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await page.goto('/?intro-test=1')
    await page.locator('.portal-explore').click()
    await page.getByRole('link', { name: 'Business', exact: true }).click()
    await expect(page).toHaveURL(/#chapters$/)
    await expect(page.locator('#chapters-title')).toBeInViewport()
    await page.getByRole('link', { name: 'Latest Builds' }).click()
    await expect(page).toHaveURL(/#proof$/)
    await expect(page.locator('#proof-title')).toBeInViewport()
    await expect(page.locator('.github-live-card').first()).toHaveClass(/is-current/)

    await page.reload()
    await expect(page).toHaveURL('/?intro-test=1')
    await expect(page.locator('html')).toHaveClass(/explore-pending/)
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
    await expect(page.locator('.portal-explore')).toBeVisible()
    await expect(page.locator('.portal-explore')).toBeInViewport()

    await page.locator('.portal-explore').click()
    await expect(page.getByRole('heading', { name: 'what you wanna do' })).toBeInViewport()
    await page.evaluate(() => history.replaceState(null, '', location.pathname + location.search))
    await page.reload()
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
    await expect(page.locator('.portal-explore')).toBeVisible()
    await expect(page.locator('.portal-explore')).toBeInViewport()
  })
}

test('Explore can be linked directly and Play a game opens Vico’s Quest', async ({ page }) => {
  await page.goto('/#explore')
  await expect(page.getByRole('heading', { name: 'what you wanna do' })).toBeInViewport()
  await page.getByRole('link', { name: 'Play a game', exact: true }).click()
  await expect(page).toHaveURL(/game.html$/)
})

test('Explore opens while the background portfolio code is still downloading', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => {
    window.requestIdleCallback = (callback) => {
      Object.assign(window, { warmPortfolioForTest: callback })
      return 1
    }
  })

  let release = () => {}
  const gate = new Promise<void>(resolve => { release = resolve })
  let loading = false
  await page.route(/\/assets\/site-[^/]+\.js$/, async route => {
    loading = true
    await gate
    await route.continue()
  })

  try {
    await page.goto('/')
    await page.locator('.text-flip-trigger').press('Enter')
    await expect(page.locator('[data-title-themes]')).toHaveAttribute('data-title-theme', 'titanium')
    expect(loading).toBe(false)
    await page.waitForFunction(() => 'warmPortfolioForTest' in window)
    await page.evaluate(() => (window as unknown as { warmPortfolioForTest: () => void }).warmPortfolioForTest())
    await expect.poll(() => loading).toBe(true)

    await page.locator('.portal-explore').click()
    await expect(page).toHaveURL(/#explore$/)
    await expect(page.getByRole('heading', { name: 'what you wanna do' })).toBeInViewport()
    await expect(page.locator('.nimbus-nav')).toHaveCount(0)
    release()
    await expect(page.locator('.nimbus-nav')).toBeVisible()
  } finally {
    release()
  }
})

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test(`the comic changes scenes inside a pinned frame at ${viewport.width}px`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.setViewportSize(viewport)
    await page.goto('/#about')
    await page.getByText('See the Vico comics', { exact: true }).click()
    const reader = page.getByRole('dialog', { name: 'The path so far' })
    await expect(reader).toBeVisible()
    const bounds = await reader.boundingBox()
    expect(bounds).toEqual({ x: 0, y: 0, ...viewport })
    const stage = page.locator('.bio-comic-stage')
    const current = stage.locator('[aria-current="location"]')
    const desk = stage.locator('.bio-comic-inset-desk')
    const first = page.locator('#bio-comic-2010')
    const step = await first.evaluate(el => {
      el.scrollIntoView({ behavior: 'instant', block: 'start' })
      return el.getBoundingClientRect().height
    })
    await expect(current).toHaveText('2010')
    await expect(desk).toHaveCSS('opacity', '0')
    await page.mouse.move(viewport.width / 2, viewport.height / 2)
    await page.mouse.wheel(0, Math.round(step * .62))
    await expect(desk).toHaveCSS('opacity', '1')
    await expect.poll(async () => Math.round((await stage.boundingBox())!.y)).toBe(60)
    await page.mouse.wheel(0, Math.round(step * .45))
    await expect(current).toHaveText('2015')
    await expect(stage.getByRole('heading', { name: 'First sustainable revenue-generating business' })).toBeVisible()
    await expect(stage.locator('.is-current .bio-comic-caption p')).toHaveCSS('animation-name', 'comic-lettering')
    await page.mouse.wheel(0, -Math.round(step * .65))
    await expect(current).toHaveText('2010')
    await stage.getByRole('link', { name: '2023' }).click()
    await expect(page).toHaveURL(/#bio-comic-2023$/)
    await expect(current).toHaveText('2023')

    await page.goto('/?direct-comic=1#bio-comic-2023')
    await expect(current).toHaveText('2023')
    await reader.getByRole('button', { name: 'Close comic' }).click()
    await expect(page).toHaveURL(/#about$/)
    await expect(reader).toBeHidden()
  })
}
