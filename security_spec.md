# Security Specification — Weihnachtsbasar SGG 9c

## 1. Data Invariants
1. **Public Catalog Integrity (`/prints/{printId}`)**:
   - Visitors may read (`get`, `list`) only documents where `resource.data.isPublic == true`.
   - Only verified Admin users (`isAdmin()`) may `create`, `update`, or `delete` documents in `/prints/{printId}`.
   - Document IDs must match `^[a-zA-Z0-9_\-]+$` with length `<= 128`.
   - All strings have explicit `.size()` bounds; `colors` array is bounded to `1..8` entries with first element type-checked; `priceCents` must be an integer between `50` and `20000`; `imageUrl` must be empty, a trusted local `/src/assets/images/...` path, or an `https://` URL (no `javascript:` or base64 data URIs).
   - `createdBy` must equal `request.auth.uid` on `create` and remain immutable on `update`.
   - `createdAt` must equal `request.time` on `create` and remain immutable on `update`; `updatedAt` must equal `request.time` on both `create` and `update`.
2. **Admin Account Isolation (`/admins/{adminId}`)**:
   - Contains PII (`email`). Non-admins can NEVER `list` `/admins` or `get` another admin's document.
   - A verified signed-in user may only `get` their own single lookup doc (`/admins/$(normalizedEmailId())` or `/admins/$(request.auth.uid)`) to verify whether they hold admin status without leaking any other admin emails.
   - Only verified Admins (`isAdmin()`) may `list`, `create`, or `delete` admin records. Updates to `/admins/{adminId}` are blocked (immutable admin entries; remove and re-add instead).
   - Bootstrapped primary admin `eidconstantin12@gmail.com` requires `request.auth.token.email_verified == true`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Be Rejected)
1. **Unauthenticated Create on `/prints/hack1`**: Unauthenticated client attempts to add a 3D print item -> `PERMISSION_DENIED`.
2. **Non-Admin Authenticated Create on `/prints/hack2`**: Regular signed-in user (not in `/admins` and not bootstrapped email) attempts to create a print -> `PERMISSION_DENIED`.
3. **Unverified Admin Email Spoof**: Token has `email: "eidconstantin12@gmail.com"` with `email_verified: false` -> `PERMISSION_DENIED`.
4. **Shadow / Ghost Field Injection**: Admin attempts to create `/prints/p1` with extra unexpected key `featured: true` -> `PERMISSION_DENIED` (`hasOnly` rejects).
5. **Identity Spoofing (`createdBy` mismatch)**: Admin creates `/prints/p2` with `createdBy: "someone-else-uid"` -> `PERMISSION_DENIED`.
6. **Client Timestamp Forgery**: Admin creates `/prints/p3` with backdated `createdAt` not equal to `request.time` -> `PERMISSION_DENIED`.
7. **Immutable Field Tampering on Update**: Admin updates `/prints/p1` trying to change `createdAt` or `createdBy` -> `PERMISSION_DENIED`.
8. **XSS / Unsafe Image Protocol (`javascript:` or `data:`)**: Admin submits `imageUrl: "javascript:alert(1)"` or huge base64 `data:image/png;base64,...` -> `PERMISSION_DENIED` (regex rejects).
9. **Resource Exhaustion / Oversized String**: Admin submits `description` with 5000 characters or `colors` with 20 entries -> `PERMISSION_DENIED`.
10. **ID Poisoning**: Admin attempts write to `/prints/bad id with spaces!` or 200-char ID -> `PERMISSION_DENIED` (`isValidId` rejects).
11. **PII Scraping on `/admins`**: Regular authenticated user attempts `list` on `/admins` or `get` on `/admins/other_user_gmail_com` -> `PERMISSION_DENIED`.
12. **Self-Privilege Escalation**: Regular authenticated user attempts to create `/admins/{ownNormalizedEmailId}` to make themselves admin -> `PERMISSION_DENIED`.
