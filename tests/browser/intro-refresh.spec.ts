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
  await expect(page.getByRole('heading', { name: 'What do you wanna do?' })).toBeInViewport()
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
  await expect(comic).toBeVisible()
  await comic.getByRole('link', { name: '2023' }).press('Enter')
  await expect(page).toHaveURL(/#bio-comic-2023$/)
  await expect(page.locator('#bio-comic-2023')).toBeInViewport()
  await toggle.press('Space')
  await expect(comic).toBeHidden()
})

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test(`refresh returns to the intro at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await page.goto('/?intro-test=1')
    await page.locator('.portal-explore').click()
    await page.getByRole('link', { name: 'Business', exact: true }).click()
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
    await expect(page.getByRole('heading', { name: 'What do you wanna do?' })).toBeInViewport()
    await page.evaluate(() => history.replaceState(null, '', location.pathname + location.search))
    await page.reload()
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
    await expect(page.locator('.portal-explore')).toBeVisible()
    await expect(page.locator('.portal-explore')).toBeInViewport()
  })
}

test('Explore can be linked directly and Play a game opens Vico’s Quest', async ({ page }) => {
  await page.goto('/#explore')
  await expect(page.getByRole('heading', { name: 'What do you wanna do?' })).toBeInViewport()
  await page.getByRole('link', { name: 'Play a game', exact: true }).click()
  await expect(page).toHaveURL(/game.html$/)
})
