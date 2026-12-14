import { expect, type Page, test } from '@playwright/test';
import { STATIONS } from '../../src/content/stations.ts';

const ready = (page: Page) => expect(page.locator('html')).toHaveClass(/ready/);
const station = (page: Page, name: string) =>
  page.getByRole('navigation', { name: 'Stations' }).getByRole('button', { name });

test.beforeEach(({ page }) => {
  page.on('pageerror', (error) => {
    throw error;
  });
});

test('walks to a station, opens its page and comes back @phone', async ({ page }) => {
  await page.goto('/');
  await ready(page);
  await page.getByRole('button', { name: 'Come in' }).click();
  await station(page, 'Code').click();

  // It takes a walk to get there, so nothing opens straight away.
  await expect(page.getByRole('dialog')).toBeHidden();
  const dialog = page.getByRole('dialog', { name: 'Code' });
  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL(/#code$/);
  await expect(dialog.getByRole('heading', { name: 'LazyRoom' })).toBeAttached();

  await dialog.getByRole('button', { name: 'Close' }).click();
  await expect(dialog).toBeHidden();
  await expect(page).not.toHaveURL(/#/);
});

test('opens every station from its own address', async ({ page }) => {
  for (const { id, title } of STATIONS) {
    await page.goto(`/?fresh=${id}#${id}`);
    await ready(page);
    await expect(page.getByRole('dialog', { name: title })).toBeVisible();
  }
  // That was all seven, so leaving ends the tour.
  await page.keyboard.press('Escape');
  await expect(page.getByRole('status')).toContainText('That’s the whole house!');
});

test('follows the back and forward buttons', async ({ page }) => {
  await page.goto('/');
  await ready(page);
  await page.getByRole('button', { name: 'Come in' }).click();
  await station(page, 'About').click();
  await expect(page.getByRole('dialog', { name: 'About me' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('dialog')).toBeHidden();
  await page.goForward();
  await expect(page.getByRole('dialog', { name: 'About me' })).toBeVisible();
});

test('can be played with the keyboard alone', async ({ page }) => {
  await page.goto('/');
  await ready(page);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Come in' })).toBeHidden();
  const label = page.locator('#label:not([hidden])');

  // The couch is right there.
  await expect(label).toHaveText('Couch');
  await page.keyboard.press('e');
  await expect(page.getByRole('status')).toContainText('Extremely comfortable.');
  await page.keyboard.press('Escape');

  // The cats are to the left.
  await page.keyboard.down('a');
  await expect(label).toHaveText('Cats');
  await page.keyboard.up('a');
  await page.keyboard.press('e');
  await expect(page.getByRole('dialog', { name: 'Cats' })).toBeVisible();
});

test('dismisses a message with the key or click that moves it along', async ({ page }) => {
  await page.goto('/');
  await ready(page);
  await page.getByRole('button', { name: 'Come in' }).click();
  const message = page.getByRole('status');
  const dismissals = [
    () => page.keyboard.press('e'),
    () => page.locator('#game').click({ position: { x: 200, y: 60 } }),
  ];
  for (const dismiss of dismissals) {
    await expect(page.locator('#label:not([hidden])')).toHaveText('Couch');
    await page.keyboard.press('e');
    await expect(message).toContainText('You could lose an afternoon in there.');
    await expect(message.locator('.unread')).toHaveCount(0);
    await dismiss();
    await expect(message).toBeHidden();
    await page.waitForTimeout(300);
    await expect(message).toBeHidden();
  }
});

test('forgets where it was walking when switched to the plain page', async ({ page }) => {
  await page.goto('/');
  await ready(page);
  await page.getByRole('button', { name: 'Come in' }).click();
  await station(page, 'About').click();
  await page.getByRole('button', { name: 'Plain page' }).click();
  await page.waitForTimeout(5000);
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.getByRole('heading', { name: 'About me' })).toBeVisible();
});

for (const [width, height] of [
  [320, 568],
  [740, 360],
] as const) {
  test(`fits the welcome on a ${width} by ${height} screen`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await ready(page);
    await expect(page.getByRole('heading', { name: 'Spencer Jenkins' })).toBeInViewport({
      ratio: 1,
    });
    await expect(page.getByRole('button', { name: 'Come in' })).toBeInViewport({ ratio: 1 });
  });
}

test('plays the piano from the keyboard', async ({ page }) => {
  await page.goto('/#music');
  await ready(page);
  const dialog = page.getByRole('dialog', { name: 'Music' });
  await expect(dialog).toBeVisible();
  const middleC = dialog.getByRole('button', { name: 'C', exact: true });
  await page.keyboard.down('a');
  await expect(middleC).toHaveClass(/down/);
  await page.keyboard.up('a');
  await expect(middleC).not.toHaveClass(/down/);
  await dialog.getByRole('button', { name: 'Play Last Streetcar Home' }).click();
  await expect(dialog.getByRole('button', { name: 'Stop Last Streetcar Home' })).toBeVisible();

  // The main sound button knows about it, and can turn it off.
  await dialog.getByRole('button', { name: 'Close' }).click();
  const sound = page.getByRole('button', { name: 'Sound' });
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
  await sound.click();
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
});

test('switches to the plain page and back @phone', async ({ page }) => {
  await page.goto('/');
  await ready(page);
  await page.getByRole('button', { name: 'Just read it' }).click();
  await expect(page.getByRole('heading', { name: 'remetro' })).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
  await page.getByRole('button', { name: 'Walk around the house instead' }).click();
  await expect(station(page, 'Cats')).toBeVisible();
});

test('falls back to the plain page without WebGL', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'About me' })).toBeVisible();
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('shows every page as a plain document', async ({ page }) => {
    await page.goto('/');
    for (const { title } of STATIONS) {
      await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
    }
  });
});

test.describe('with reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('skips the walking', async ({ page }) => {
    await page.goto('/');
    await ready(page);
    await page.getByRole('button', { name: 'Come in' }).click();
    await station(page, 'Music').click();
    await expect(page.getByRole('dialog', { name: 'Music' })).toBeVisible({ timeout: 1500 });
  });
});
