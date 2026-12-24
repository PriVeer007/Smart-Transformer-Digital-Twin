import { expect, test } from '@playwright/test'

test('overview scenario updates shared telemetry', async ({ page }) => {
  await page.goto('/')
  await expect(
    page.getByRole('heading', { name: 'Smart Transformer' }),
  ).toBeVisible()
  await page.getByRole('button', { name: /Overload/ }).click()
  await expect(page.getByText('125.0')).toBeVisible()
  await expect(page.getByText('Attention operating condition')).toBeVisible()
})

test('navigation opens 3D explorer and electrical analysis', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: '3D Explorer' }).click()
  await expect(
    page.getByRole('heading', { name: '3D Engineering Explorer' }),
  ).toBeVisible()
  await expect(page.locator('canvas')).toBeVisible({ timeout: 20_000 })

  await page.getByRole('button', { name: 'Electrical' }).click()
  await expect(
    page.getByRole('heading', { name: 'Electrical Analysis' }),
  ).toBeVisible()
  await expect(page.getByText('Turns ratio')).toBeVisible({ timeout: 10_000 })
})

test('timed simulation starts and advances telemetry', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Simulation' }).click()
  await expect(
    page.getByRole('heading', { name: 'Timed Simulation' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Start simulation' }).click()
  await expect(page.getByText('Simulation live')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Pause simulation' })).toBeVisible()
})

test('glass surfaces and intricate 3D scene initialize', async ({ page }) => {
  await page.goto('/')
  const sidebar = page.locator('.sidebar')
  await expect(sidebar).toBeVisible()
  const backdrop = await sidebar.evaluate(
    (element) => getComputedStyle(element).backdropFilter,
  )
  expect(backdrop).not.toBe('none')

  await page.getByRole('button', { name: '3D Explorer' }).click()
  await expect(page.locator('canvas')).toBeVisible({ timeout: 20_000 })
  await expect(
    page.getByRole('heading', { name: 'Laminated magnetic core' }),
  ).toBeVisible()
})

test('3D model enters immersive full screen and theme toggles', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('button', { name: '3D Explorer' }).click()
  await expect(page.locator('canvas')).toBeVisible({ timeout: 20_000 })

  await page.getByRole('button', { name: 'Enter full screen' }).click()
  await expect(
    page.getByRole('button', { name: 'Exit full screen' }),
  ).toBeVisible()

  await page.getByRole('button', { name: 'Exit full screen' }).click()
  await expect(
    page.getByRole('button', { name: 'Enter full screen' }),
  ).toBeVisible()

  const themeButton = page.locator('.theme-toggle')
  const before = await page.locator('html').getAttribute('data-theme')
  await themeButton.click()
  await expect(page.locator('html')).not.toHaveAttribute(
    'data-theme',
    before ?? '',
  )
})

test('reference assumptions update shared model and simulation includes 3D', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Reference' }).click()
  const powerInput = page.getByLabel('Rated apparent power')
  await powerInput.fill('1500')
  await expect(page.getByText('1500 VA')).toBeVisible()

  await page.getByRole('button', { name: 'Simulation' }).click()
  await expect(page.locator('canvas')).toBeVisible({ timeout: 20_000 })
  await expect(page.getByText('Simulation clock')).toBeVisible()
})

test('health analysis report opens in a separate window', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Simulation' }).click()
  const popupPromise = page.waitForEvent('popup')
  await page.getByRole('button', { name: 'Health report' }).click()
  const popup = await popupPromise
  await expect(popup).toHaveTitle('Transformer Health Analysis Report')
  await expect(popup.getByText('Transformer Health Analysis')).toBeVisible()
})
