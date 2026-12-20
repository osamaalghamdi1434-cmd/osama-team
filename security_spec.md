# Security Specification — مركز أسامة الشخصي

## 1. Data Invariants
1. Every document under `/users/{userId}/...` belongs strictly to `userId` and is unreadable and unwritable by any other user or unauthenticated caller.
2. All `ownerId` fields must strictly equal `request.auth.uid` on `create` and stay immutable on `update`.
3. All `id` path variables and document IDs must match `^[a-zA-Z0-9_-]+$` and be <= 128 characters (`skillId` <= 100 chars).
4. All writes require verified identity (`request.auth.token.email_verified == true`).
5. All timestamps (`createdAt`, `updatedAt`) must strictly equal server `request.time`.
6. No email, phone, or PII fields are stored in `/users/{userId}` or any subcollection.
7. List queries are strictly bound to `userId == request.auth.uid && resource.data.ownerId == request.auth.uid`.
8. Arrays (`tags`, `defaultRoutes`) are strictly bounded (`<= 10` and `<= 15`) with first-element string type guard when non-empty.

## 2. The "Dirty Dozen" Attack Payloads
1. **Cross-tenant read**: Authenticated user B reads `/users/userA/records/rec-1` -> DENIED.
2. **Owner spoofing**: User A creates `/users/userA/records/rec-2` with `ownerId: "userB"` -> DENIED.
3. **Unverified email write**: User A with `email_verified: false` writes to `/users/userA/inbox/note-1` -> DENIED.
4. **Shadow field injection**: User A creates a record with extra field `isAdmin: true` -> DENIED (`hasOnly`).
5. **Immutable field mutation**: User A updates `ownerId` or `createdAt` on an existing skill -> DENIED.
6. **Client timestamp forgery**: User A passes a past/future `createdAt` instead of `request.time` -> DENIED.
7. **ID poisoning**: User A creates `/users/userA/records/<150-char string with spaces>` -> DENIED (`isValidId`).
8. **Payload exhaustion**: User A writes a 50,000-character `content` string (> 30,000 max) -> DENIED.
9. **Unbounded array injection**: User A sends `tags` with 25 items (> 10 max) -> DENIED.
10. **Invalid enum injection**: User A writes `section: "admin"` outside allowed enum -> DENIED.
11. **Terminal status tampering**: User A updates an `archived` inbox note -> DENIED.
12. **Blanket list scraping**: User B attempts `list` on `/users/userA/skills` -> DENIED.
