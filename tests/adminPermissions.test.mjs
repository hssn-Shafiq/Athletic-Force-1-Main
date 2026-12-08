import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getAdminRoutePermission,
  hasAdminPermission,
  isAdminRole,
} from '../src/admin/adminPermissions.ts';

test('Viewer can only access the Insights route', () => {
  assert.equal(getAdminRoutePermission('/admin'), 'insights:read');
  assert.equal(hasAdminPermission(['viewer'], getAdminRoutePermission('/admin')), true);
  const productsPermission = getAdminRoutePermission('/admin/products');
  assert.equal(productsPermission, 'products:read');
  assert.equal(hasAdminPermission(['viewer'], productsPermission), false);
  assert.equal(getAdminRoutePermission('/admin/products/add'), 'products:write');
});

test('nested and dynamic admin routes map to their role capabilities', () => {
  assert.equal(getAdminRoutePermission('/admin/orders/requests'), 'orders:read');
  assert.equal(getAdminRoutePermission('/admin/orders/65f000000000000000000001'), 'orders:read');
  assert.equal(getAdminRoutePermission('/admin/products/65f000000000000000000001/edit'), 'products:write');
  assert.equal(getAdminRoutePermission('/admin/blog/edit/65f000000000000000000001'), 'content:write');
  assert.equal(getAdminRoutePermission('/admin/pages/legal/privacy'), 'content:read');
  assert.equal(getAdminRoutePermission('/admin/vendor-stores/commissions'), 'vendorStores:read');
});

test('every implemented admin page has an explicit route permission', () => {
  const routes = [
    '/admin',
    '/admin/3d-models',
    '/admin/3d-models/add',
    '/admin/blog',
    '/admin/blog/add',
    '/admin/blog/categories',
    '/admin/blog/edit/65f000000000000000000001',
    '/admin/collections',
    '/admin/contact-submissions',
    '/admin/customers',
    '/admin/discounts',
    '/admin/emails',
    '/admin/inventory',
    '/admin/invoices',
    '/admin/nav-menu',
    '/admin/orders',
    '/admin/orders/65f000000000000000000001',
    '/admin/orders/requests',
    '/admin/pages/about',
    '/admin/pages/home',
    '/admin/pages/legal/privacy',
    '/admin/popups',
    '/admin/products',
    '/admin/products/65f000000000000000000001/edit',
    '/admin/products/add',
    '/admin/seo',
    '/admin/settings',
    '/admin/settings/shipping-tax',
    '/admin/users',
    '/admin/vendor-stores',
    '/admin/vendor-stores/65f000000000000000000001',
    '/admin/vendor-stores/commissions',
  ];

  for (const route of routes) {
    assert.notEqual(getAdminRoutePermission(route), null, `Missing permission for ${route}`);
  }
});

test('unknown paths and Vendor-only users fail closed', () => {
  assert.equal(getAdminRoutePermission('/admin/not-mapped'), null);
  assert.equal(isAdminRole('vendor'), false);
  assert.equal(hasAdminPermission(['vendor'], 'insights:read'), false);
  assert.equal(hasAdminPermission(['vendor', 'sales_admin'], 'orders:read'), true);
});
