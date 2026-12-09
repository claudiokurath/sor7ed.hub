# Links by SOR7ED: store reviewer access

Google Play reviewers can open **Account → App review access** on the hosted sign-in page, or https://www.sor7ed.com/review. Enter the separately supplied reusable username and password. No phone, WhatsApp, Google login, OTP or expiring invitation is required. The existing native app already permits this first-party navigation, so this hosted change does not require a native rebuild.

This is an explicit demo account, not customer authentication. Its real central-account library supports saving OS-shared links, history, profile changes, removal, account deletion and sign-out. External WhatsApp delivery is suppressed and honestly recorded as skipped; review notices explain this. Reviewers must be told this in the Play Console instructions. Normal accounts keep the existing WhatsApp verification and delivery rules. This does not claim that a demo replaces testing real WhatsApp delivery or guarantees store approval.

## Configuration

Configure only on the API production project:

- `REVIEW_ACCESS_USER_ID`: a newly generated random UUIDv4, never a customer ID.
- `REVIEW_ACCESS_USERNAME`: the review username.
- `REVIEW_ACCESS_PASSWORD_HASH`: lowercase SHA-256 of a generated high-entropy password (at least 128 random bits). Never commit the password or hash.

All three values are required; incomplete configuration disables login. The password has no scheduled expiry. Password rotation or removing configuration invalidates existing review sessions; sessions themselves last 24 hours and can be renewed by signing in again. Login is same-origin, rate-limited through the existing shared store, and creates only the dedicated ID at an undeliverable `@app-review.invalid` address. It refuses IDs attached to a phone, Google identity or publisher membership. No customer can be selected by credentials or request fields.

Signed review sessions are restricted server-side to their own consumer library routes. Phone linking, publisher creation/membership/invites and publisher saves are blocked. Review accounts never claim a verified phone or active WhatsApp window. The normal owner-scoped queries enforce library isolation. Account deletion removes test history; the next credential login recreates only this isolated account.

## Play Console instructions

Name: `Links by SOR7ED app review`

Supply the generated username and password in the credential fields. Suggested access instructions (under 500 characters):

> Open the Account tab, then App review access (or https://www.sor7ed.com/review). Enter the supplied credentials; no WhatsApp or one-time code is needed. This isolated demo supports OS sharing, saved history, profile changes and deletion. Saves are stored in its review library; external WhatsApp delivery is disabled and shown as not sent. After testing deletion, sign in again with the same credentials. Native On device links work without sign-in.

Do not describe this account as receiving actual WhatsApp messages. Exercise the app's physical-device share and return behavior before submission.
