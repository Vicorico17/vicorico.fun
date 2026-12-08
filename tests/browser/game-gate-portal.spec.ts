import { test, expect } from '@playwright/test'

for (const width of [1280, 390]) {
  test(`castle unlock reveals a portal without blocking entry at ${width}px`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', message => { if (message.type() === 'error' && /shader|webgl/i.test(message.text())) errors.push(message.text()) })
    await page.setViewportSize({ width, height: 850 })
    await page.route('**/cv-game.js*', async route => {
      const response = await route.fetch()
      await route.fulfill({ response, body: await response.text() + '\nwindow.__gateTest = { state, castleObjects, mobs, updateCastles, updateDiscoveryTrigger, render, camera, buildingColliders };' })
    })
    await page.goto('/game.html')
    await page.locator('[data-game-start]').click()
    const result = await page.evaluate(() => {
      const { state, castleObjects, mobs, updateCastles, render, camera, buildingColliders } = (window as any).__gateTest
      const item = castleObjects[0]
      state.player.x = item.x
      state.player.z = item.z + 10
      const closed = !item.gateGlow.visible
      const noBars = item.gate.children.every((child: any) => !child.isInstancedMesh)
      const seal = item.gateSeal.name === "castle-door-seal"
      mobs.filter((mob: any) => mob.userData.castleIndex === 0).forEach((mob: any) => { mob.userData.alive = false; mob.visible = false })
      item.nodes.forEach((node: any) => { node.userData.active = false; node.visible = false })
      updateCastles(0.4)
      const halfway = item.gateProgress
      updateCastles(0.5)
      const portal = item.gateGlow
      camera.position.set(item.x + 5, 6, item.z + 13)
      camera.lookAt(item.x, 1.5, item.z + 3)
      render()
      const positions = Array.from(portal.userData.sparks.geometry.attributes.position.array) as number[]
      return { closed, noBars, seal, sealFade: item.gateSeal.userData.veil.material.uniforms.uReveal.value, halfway, open: item.gateProgress, doorHidden: !item.gate.visible,
        visible: portal.visible, strength: portal.userData.veil.material.uniforms.uReveal.value,
        finite: positions.every(Number.isFinite), count: positions.length / 3,
        effectIsNotCollider: !buildingColliders.includes(portal) }
    })
    expect(result.closed && result.noBars && result.seal).toBe(true)
    expect(result.sealFade).toBe(0)
    expect(result.halfway).toBeGreaterThan(0)
    expect(result.halfway).toBeLessThan(1)
    expect(result.open).toBe(1)
    expect(result.doorHidden && result.visible && result.finite && result.effectIsNotCollider).toBe(true)
    expect(result.strength).toBe(1)
    expect(result.count).toBeLessThanOrEqual(36)
    await page.screenshot({ path: `output/gate-portal-${width}.png` })

    await page.evaluate(() => {
      const { state, castleObjects, updateDiscoveryTrigger } = (window as any).__gateTest
      state.player.z = castleObjects[0].z
      updateDiscoveryTrigger()
    })
    const powers = page.getByRole('dialog', { name: 'Choose a power' })
    await expect(powers.getByRole('button')).toHaveCount(3)
    const icons = await powers.locator('.artifact-emblem use').evaluateAll(nodes => nodes.map(node => node.getAttribute('href')))
    expect(icons).toEqual(['#power-bolt', '#power-dash', '#power-drone'])
    await expect(powers.getByRole('button', { name: 'Agent Companion' })).toContainText('Masscall')
    await powers.screenshot({ path: `output/game-powers-${width}.png` })
    if (width > 400) {
      await expect(powers.getByRole('button', { name: 'Inference Boost' })).toBeFocused()
      await page.keyboard.press('ArrowRight')
      await expect(powers.getByRole('button', { name: 'Private Vault' })).toBeFocused()
      await page.keyboard.press('Enter')
    } else {
      await powers.getByRole('button', { name: 'Agent Companion' }).click()
    }
    await expect(powers).toBeHidden()
    const build = await page.evaluate(() => {
      const { state } = (window as any).__gateTest
      return { phase: state.phase, chosen: state.collected, dash: state.abilities.dash, next: state.unlockedIndex }
    })
    expect(build).toEqual({
      phase: 'play',
      chosen: [{ castleId: 'ai', artifactId: width > 400 ? 'private-ai' : 'agent-workflows' }],
      dash: true,
      next: 1,
    })
    await page.keyboard.press('Tab')
    await expect(page.getByRole('button', { name: 'Back to the quest' })).toBeFocused()
    const project = width > 400 ? 'Neo Labs' : 'Masscall'
    const projectDetails = page.locator('[data-cv-upgrades] details').filter({ hasText: project })
    await projectDetails.locator('summary').press('Enter')
    await expect(projectDetails.getByRole('link')).toBeVisible()
    expect(errors).toEqual([])
  })
}
