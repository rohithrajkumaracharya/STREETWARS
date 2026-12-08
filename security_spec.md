# STREETWARS Security Specification (Phase 0)

## 1. Data Invariants
1. **Strict Admin Gate**: Only a verified Google account matching `iamstreetwars@gmail.com` (`request.auth.token.email == 'iamstreetwars@gmail.com' && request.auth.token.email_verified == true`) can write to `/products`, `/catalogMeta/seed`, `/storeConfig/payment`, or read/update/delete `/orders`.
2. **PII Isolation on Customer Orders**: Customer shipping addresses, phones, emails, and UTR numbers live in `/orders/{orderId}`. Guests can ONLY `create` an order with `status == 'pending_verification'`, valid 10-digit Indian mobile, valid 6-digit PIN code, and `totalAmount == subtotal + shippingFee`. All `get`, `list`, `update`, and `delete` operations on `/orders` are strictly restricted to `isStreetwarsAdmin()`.
3. **Zero Price Tampering / Timestamp Integrity**: `createdAt` and `updatedAt` MUST match `request.time`; `createdAt` is immutable on update; `totalAmount` MUST equal `subtotal + shippingFee`.
4. **Public Payment Settings**: `/storeConfig/payment` allows public `get` (only non-PII `upiId`, `payeeName`, `merchantNote`) and admin-only writes.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Create on /products**: Anonymous client attempts `create` on `/products/hack-1`.
2. **Non-Admin Verified Gmail on /products**: `customer@gmail.com` attempts `create/update/delete` on `/products`.
3. **Unverified Admin Email Spoof**: `token.email == 'iamstreetwars@gmail.com'` with `email_verified == false`.
4. **Guest Order List Scraping**: Unauthenticated or customer account calls `getDocs(collection(db, 'orders'))` -> DENIED (`allow list: if isStreetwarsAdmin()`).
5. **Guest Order Status Forgery**: Customer creates an order with `status: 'payment_verified'` -> DENIED (`incoming().status == 'pending_verification'`).
6. **Total Math Tampering**: Customer submits `subtotal: 3499, shippingFee: 0, totalAmount: 1` -> DENIED (`totalAmount == subtotal + shippingFee`).
7. **Shadow Ghost Field on Order**: Customer adds `adminOverride: true` to `/orders/{id}` -> DENIED (`hasOnly`).
8. **Invalid Indian Phone / Pincode**: Customer submits phone `'1234'` or pincode `'000000'` -> DENIED.
9. **XSS Image URL on /products**: Admin submits `frontImg: 'javascript:alert(1)'` -> DENIED.
10. **Non-Admin Payment Config Hijack**: Attacker tries to overwrite `/storeConfig/payment` with their own `upiId` -> DENIED (`isStreetwarsAdmin()`).
11. **Mutating Order Items or UTR After Creation**: Even admin updates can only affect `['status', 'updatedAt']` (`affectedKeys().hasOnly`).
12. **Client-Forged Timestamps**: Submitting static date strings instead of `serverTimestamp()`.
