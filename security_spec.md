# Security Specification & Dirty Dozen Audit

## 1. Data Invariants
1. **User Identity Isolation**: A user document at `/users/{userId}` can only be created, updated, and read by the authenticated user matching `userId` (`request.auth.uid == userId`) or by the verified store owner (`ishworrajbanshi49@gmail.com` with `email_verified == true`). Blanket reads/lists of PII (`email`) are forbidden.
2. **Order Ownership & State Integrity**: An order at `/orders/{orderId}` can only be created by an authenticated, email-verified user with `userId == request.auth.uid`, `status == 'Pending'`, `price > 0`, and `createdAt == request.time`. Customers cannot approve, reject, or delete their own orders, nor modify another user's orders.
3. **Terminal State Locking**: Once an order reaches `Completed` or `Rejected`, no non-admin user can mutate it; only the verified store owner can transition status or clean up orders.
4. **Store Configuration Protection**: `/settings/{docId}` (`storeConfig`) allows `get` reads for storefront display, while `list`, `create`, `update`, and `delete` are strictly restricted to the verified store owner.
5. **Strict Boundary & Key Enforcement**: Every document ID matches `^[a-zA-Z0-9_\\-]+$` (max 128 chars), every string has explicit `.size()` bounds, and every create/update strictly validates `hasAll` / `hasOnly` / `affectedKeys().hasOnly()`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Identity Spoofing on Order Create**: Authenticated user `uidA` sends `{ userId: "uidB", status: "Pending", ... }` -> DENIED (`userId != request.auth.uid`).
2. **State Shortcutting on Order Create**: Authenticated user `uidA` sends `{ userId: "uidA", status: "Completed", ... }` -> DENIED (`status != 'Pending'`).
3. **Self-Approval Order Update**: Authenticated user `uidA` updates `/orders/ord1` setting `{ status: "Completed" }` -> DENIED (customer cannot update orders).
4. **Shadow / Ghost Field Injection on Order Create**: User sends all valid order fields plus `{ isAdminApproved: true }` -> DENIED (`keys().hasOnly(...)`).
5. **Email Spoofing Admin Bypass**: Attacker authenticates with unverified token `{ email: "ishworrajbanshi49@gmail.com", email_verified: false }` trying to list `/orders` -> DENIED (`email_verified == true` required).
6. **PII Blanket Read on `/users`**: Authenticated user `uidA` runs `getDoc('/users/uidB')` or unfiltered `getDocs('/users')` -> DENIED (`uid` mismatch and not admin).
7. **Resource Poisoning via Giant ID**: User tries `setDoc('/orders/' + 'a'.repeat(500), ...)` -> DENIED (`isValidId` max 128 chars).
8. **Payload Bloat on Screenshot**: User uploads 2MB string in `screenshot` -> DENIED (`screenshot.size() <= 350000`).
9. **Timestamp Forgery on Order Create**: User sends `createdAt: Timestamp(2020-01-01)` -> DENIED (`createdAt == request.time`).
10. **Immutable Field Mutation**: Owner or user tries to mutate `createdAt` or `userId` on update -> DENIED (`incoming().userId == existing().userId && incoming().createdAt == existing().createdAt`).
11. **Negative / Zero Price Manipulation**: User sends `{ price: -500 }` on order create -> DENIED (`price is number && price > 0`).
12. **Unauthorized Config Tampering**: Non-admin user attempts `setDoc('/settings/storeConfig', { esewaNumber: "9800000000" })` -> DENIED (admin-only write).
