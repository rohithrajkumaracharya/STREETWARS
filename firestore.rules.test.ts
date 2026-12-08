/**
 * Adversarial "Dirty Dozen" Security Rules Verification Matrix for STREETWARS Catalog.
 * Intended for validation against Firebase Rules Unit Testing when emulator is present.
 */

export const DIRTY_DOZEN_CASES = [
  {
    name: '01. Unauthenticated create on /products/{id} must fail',
    auth: null,
    op: 'create',
    path: 'products/unauth-tee',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '02. Non-admin verified Gmail account create on /products/{id} must fail',
    auth: { uid: 'cust-1', token: { email: 'customer@gmail.com', email_verified: true } },
    op: 'create',
    path: 'products/cust-tee',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '03. Unverified iamstreetwars@gmail.com email spoof must fail',
    auth: { uid: 'spoof-1', token: { email: 'iamstreetwars@gmail.com', email_verified: false } },
    op: 'create',
    path: 'products/spoof-tee',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '04. Non-admin update on existing product price must fail',
    auth: { uid: 'cust-1', token: { email: 'customer@gmail.com', email_verified: true } },
    op: 'update',
    path: 'products/sw-tee',
    payload: { price: 1 },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '05. Non-admin delete on product must fail',
    auth: { uid: 'cust-1', token: { email: 'customer@gmail.com', email_verified: true } },
    op: 'delete',
    path: 'products/sw-tee',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '06. Shadow ghost field injection on admin create must fail (hasOnly guard)',
    auth: { uid: 'admin-1', token: { email: 'iamstreetwars@gmail.com', email_verified: true } },
    op: 'create',
    path: 'products/ghost-tee',
    payload: { isFeaturedHack: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '07. Disallowed category injection (jackets) must fail',
    auth: { uid: 'admin-1', token: { email: 'iamstreetwars@gmail.com', email_verified: true } },
    op: 'create',
    path: 'products/jacket-1',
    payload: { category: 'jackets' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '08. XSS image URL scheme (javascript:) must fail',
    auth: { uid: 'admin-1', token: { email: 'iamstreetwars@gmail.com', email_verified: true } },
    op: 'create',
    path: 'products/xss-tee',
    payload: { frontImg: 'javascript:alert(1)' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '09. Path variable ID poisoning (oversized or invalid chars) must fail',
    auth: { uid: 'admin-1', token: { email: 'iamstreetwars@gmail.com', email_verified: true } },
    op: 'create',
    path: `products/${'x'.repeat(150)}`,
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Client-forged timestamp (non-serverTimestamp) must fail',
    auth: { uid: 'admin-1', token: { email: 'iamstreetwars@gmail.com', email_verified: true } },
    op: 'create',
    path: 'products/time-tee',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Mutating immutable createdAt on update must fail',
    auth: { uid: 'admin-1', token: { email: 'iamstreetwars@gmail.com', email_verified: true } },
    op: 'update',
    path: 'products/sw-tee',
    payload: { createdAt: 'request.time' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Writing to any unmodeled collection (/users, /admins) must fail',
    auth: { uid: 'admin-1', token: { email: 'iamstreetwars@gmail.com', email_verified: true } },
    op: 'create',
    path: 'admins/admin-1',
    expected: 'PERMISSION_DENIED',
  },
] as const;
