import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

async function mockUser(page: Page, roles: string[]) {
  await page.route('**/api/auth/me', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      user: {
        _id: 'test-user',
        name: 'Role Test',
        email: 'role-test@example.invalid',
        roles,
      },
    }),
  }));
  await page.route('**/api/orders/admin/insights**', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      ok: true,
      metrics: { totalRevenue: 0, totalOrders: 0 },
      chartData: [],
      topProducts: [],
      recentOrders: [],
    }),
  }));
  await page.route('**/api/orders/admin/notifications**', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ ok: true, pendingCount: 0, details: {}, recentOrders: [], recentContactSubmissions: [] }),
  }));
}

test('Viewer sees Insights only and cannot directly open Products', async ({ page }) => {
  await mockUser(page, ['viewer']);
  await page.goto('/admin', { waitUntil: 'domcontentloaded' });

  await expect(page.getByRole('link', { name: 'Insights' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Products/ })).toHaveCount(0);
  await expect(page.getByText('Tactical Notifications')).toHaveCount(0);

  await page.goto('/admin/products', { waitUntil: 'domcontentloaded' });
  await expect(page.getByText('Access Denied')).toBeVisible();
});

test('Sales Admin cannot directly open global Settings', async ({ page }) => {
  await mockUser(page, ['sales_admin']);
  await page.goto('/admin/settings', { waitUntil: 'domcontentloaded' });

  await expect(page.getByText('Access Denied')).toBeVisible();
});

test('Superadmin can directly open global Settings', async ({ page }) => {
  await mockUser(page, ['superadmin']);
  await page.route('**/api/admin/settings/shipping-tax', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      ok: true,
      settings: {
        shippingRate: 0,
        freeShippingThreshold: 0,
        taxRate: 0,
        taxLabel: 'Tax',
        taxEnabled: false,
      },
    }),
  }));

  await page.goto('/admin/settings/shipping-tax', { waitUntil: 'domcontentloaded' });

  await expect(page).toHaveURL(/\/admin\/settings\/shipping-tax$/);
  await expect(page.getByText('Access Denied')).toHaveCount(0);
});

test('Vendor-only users are redirected out of the admin area', async ({ page }) => {
  await mockUser(page, ['vendor']);
  await page.goto('/admin', { waitUntil: 'domcontentloaded' });

  await expect(page).toHaveURL(/\/account$/);
});
