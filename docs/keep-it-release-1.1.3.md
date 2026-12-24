# Keep It — app 1.1.3 and extensions 0.2.12

**Name:** Keep It  
**Subtitle and action:** Save to WhatsApp  
**Parent/account brand:** SOR7ED

These are update candidates for the existing listings, not new applications. No store upload or submission is part of preparation.

## Packages

- Chrome: `dist/Keep-It-Chrome-v0.2.12.zip` (historical generic filename also generated).
- Firefox desktop: `dist/Keep-It-Firefox-v0.2.12.zip`; AMO signs the uploaded update.
- Edge: `dist/Keep-It-Edge-v0.2.12.zip`.
- Safari: `dist/Keep-It-Safari-v0.2.12.zip` is WebExtension source; the Mac conversion kit requires Apple packaging/signing.
- App: `dist/Keep-It-App-v1.1.3-SOURCE-BUILD-KIT.zip` is source/build preparation, not a signed AAB, APK or IPA.

Rebuild with `npm run test:extension` and `npm run mobile:package`. The app kit includes the two hosted capture helpers used by its tests, so those tests also work after extraction. Node.js 22 and the locked dependencies are required for app typecheck/export.

## Changes

The original heart-centred Keep It SVG now supplies the app icon, splash artwork and all extension toolbar sizes. The display name, app Share menu, extension toolbar/context menu, store copy and package names use Keep It / Save to WhatsApp. The app also incorporates the current contrast and dependency updates made since 1.1.2 build 6. Current site changes are hosted and do not require a new app to appear.

Preserved: `com.sor7ed.mobile`, `com.sor7ed.mobile.share-extension`, Expo project `e8a6eb2d-c938-4b5f-b6ed-71aa52741509`, URL scheme `sor7ed`, Firefox ID `sor7ed-links@sor7ed.com`, and existing store/signing identities. No new extension permissions or member database. Local device links remain separate.

## Native build status

There is no Expo login/token available in this environment. No new native build has been started and no version code has been reserved. EAS production auto-increment must allocate a code newer than the last verified Android build 6. Use the existing project's signing credentials; do not replace the upload key. iOS/Safari also require Apple signing.

## Store copy

Use `mobile/store/listing.md` and `extension/STORE-LISTING.txt`. Update the existing store records. Changing the phone's installed display name requires the newly built app; changing store text alone does not rename an installed binary.

## Verification limits

Automated source/package tests and JavaScript exports do not prove physical-device Share menu behavior, Safari conversion, store approval or WhatsApp handset delivery. Follow `mobile/store/device-checks.md` and `extension/BROWSER-RELEASES.md` before publishing.
