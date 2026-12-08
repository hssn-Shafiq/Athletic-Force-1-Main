export const ADMIN_PERMISSIONS = [
  'insights:read',
  'products:read',
  'products:write',
  'collections:read',
  'collections:write',
  'inventory:read',
  'inventory:write',
  'models3d:read',
  'models3d:write',
  'orders:read',
  'orders:write',
  'invoices:read',
  'invoices:write',
  'contacts:read',
  'content:read',
  'content:write',
  'media:read',
  'media:write',
  'seo:read',
  'seo:write',
  'marketing:read',
  'marketing:write',
  'settings:read',
  'settings:write',
  'staff:read',
  'staff:write',
  'customers:read',
  'customers:write',
  'vendorStores:read',
  'vendorStores:write',
] as const;

export type AdminPermission = (typeof ADMIN_PERMISSIONS)[number];

const ADMIN_ROLES = [
  'superadmin',
  'manager',
  'sales_admin',
  'editor',
  'seo_specialist',
  'viewer',
] as const;

type AdminRole = (typeof ADMIN_ROLES)[number];

const ROLE_PERMISSIONS: Partial<Record<AdminRole, readonly AdminPermission[]>> = {
  manager: [
    'insights:read',
    'products:read', 'products:write',
    'collections:read', 'collections:write',
    'inventory:read', 'inventory:write',
    'models3d:read', 'models3d:write',
    'orders:read', 'orders:write',
    'invoices:read', 'invoices:write',
    'contacts:read',
    'content:read', 'content:write',
    'media:read', 'media:write',
    'seo:read', 'seo:write',
    'marketing:read', 'marketing:write',
  ],
  sales_admin: [
    'insights:read',
    'inventory:read', 'inventory:write',
    'orders:read', 'orders:write',
    'invoices:read', 'invoices:write',
    'contacts:read',
    'customers:read', 'customers:write',
    'vendorStores:read', 'vendorStores:write',
  ],
  editor: [
    'content:read', 'content:write',
    'media:read', 'media:write',
  ],
  seo_specialist: [
    'products:read', 'products:write',
    'collections:read', 'collections:write',
    'content:read', 'content:write',
    'media:read', 'media:write',
    'seo:read', 'seo:write',
  ],
  viewer: ['insights:read'],
};

export function isAdminRole(role: string): role is AdminRole {
  return ADMIN_ROLES.includes(role as AdminRole);
}

export function hasAdminPermission(
  roles: readonly string[],
  permission: AdminPermission,
): boolean {
  return roles.some((role) => {
    if (role === 'superadmin') return true;
    if (!isAdminRole(role)) return false;
    return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
  });
}

export function getAdminRoutePermission(pathname: string): AdminPermission | null {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (path === '/admin') return 'insights:read';

  if (path === '/admin/products') return 'products:read';
  if (path === '/admin/products/add' || /^\/admin\/products\/[^/]+\/edit$/.test(path)) {
    return 'products:write';
  }
  if (path === '/admin/collections') return 'collections:read';
  if (path === '/admin/inventory') return 'inventory:read';
  if (path === '/admin/orders' || path === '/admin/orders/requests' || /^\/admin\/orders\/[^/]+$/.test(path)) {
    return 'orders:read';
  }
  if (path === '/admin/invoices') return 'invoices:read';
  if (path === '/admin/contact-submissions') return 'contacts:read';
  if (path === '/admin/customers') return 'customers:read';
  if (path === '/admin/vendor-stores' || path === '/admin/vendor-stores/commissions' || /^\/admin\/vendor-stores\/[^/]+$/.test(path)) {
    return 'vendorStores:read';
  }
  if (path === '/admin/blog' || path === '/admin/blog/categories') return 'content:read';
  if (path === '/admin/blog/add' || /^\/admin\/blog\/edit\/[^/]+$/.test(path)) return 'content:write';
  if (path === '/admin/seo') return 'seo:read';
  if (path === '/admin/pages/home' || path === '/admin/pages/about' || /^\/admin\/pages\/legal\/[^/]+$/.test(path)) {
    return 'content:read';
  }
  if (path === '/admin/discounts' || path === '/admin/popups') return 'marketing:read';
  if (path === '/admin/3d-models') return 'models3d:read';
  if (path === '/admin/3d-models/add') return 'models3d:write';
  if (path === '/admin/settings' || path === '/admin/settings/shipping-tax' || path === '/admin/emails' || path === '/admin/nav-menu') {
    return 'settings:read';
  }
  if (path === '/admin/users') return 'staff:read';

  return null;
}
