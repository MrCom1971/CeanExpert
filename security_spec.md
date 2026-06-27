# Security Specification - 빌드월드 공장·창고 지붕외장연구소

## 1. Data Invariants
1. **Inquiry Access**: Users can only read and write their own inquiries (`userId` matching their `request.auth.uid`). No public read access is allowed.
2. **Cases Access**: Anyone can read cases (publicly readable). Only authorized users (e.g. verified admin email) can create, update, or delete cases.
3. **Articles Access**: Anyone can read articles (publicly readable). Only authorized users can create, update, or delete articles.
4. **Size restrictions**: All string inputs are constrained in length to prevent "Denial of Wallet" resource exhaustion attacks.
5. **No spoofing**: Users cannot create an inquiry with a `userId` that is not theirs.

## 2. The "Dirty Dozen" Payloads (Attempted malicious writes)

1. **Spoofed User ID on Creation**: Creating an inquiry where `userId` is "attacker_uid" but authenticated as "victim_uid".
2. **Read inquiries of another user**: Attempting to fetch an inquiry with a different `userId`.
3. **Admin role spoofing in Inquiry update**: Attempting to set `status` to "completed" by a non-admin contributor.
4. **Create inquiry with massive fields**: Submitting a name string of 1MB to exhaust Firestore storage.
5. **Inquiry creation without authentication**: Guest attempting to write an inquiry with a random userID.
6. **Malicious Case write**: Public user attempting to write a new portfolio case to `/cases/`.
7. **Malicious Case delete**: Public user attempting to delete an existing portfolio case from `/cases/`.
8. **Malicious Article write**: Public user attempting to write/edit a research article.
9. **Junk inquiryId injection**: Creating an inquiry with a 1.5KB document ID containing control characters.
10. **State short-circuiting**: Updating an inquiry's status directly from "submitted" to "completed" without proper authorization.
11. **Malicious list query**: Querying the entire inquiries collection without filtering by the authenticated user's ID.
12. **Tampering with immutable fields**: Attempting to alter `createdAt` on an existing inquiry.

## 3. The Test Runner Spec (Conceptual firestore.rules.test.ts)
The tests verify that:
- `get` and `list` operations on `/inquiries/{inquiryId}` return `PERMISSION_DENIED` unless `resource.data.userId == request.auth.uid`.
- `create` on `/inquiries/{inquiryId}` is permitted only when `request.auth.uid == request.resource.data.userId` and the payload has correct fields and types.
- `create`, `update`, `delete` on `/cases/{caseId}` and `/articles/{articleId}` return `PERMISSION_DENIED` for standard users, but allowed for the designated project administrator (`mr.com1971@gmail.com`).
