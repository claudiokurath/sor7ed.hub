# Keep It — desktop browser packages

Version **0.2.12**. All distributions share `extension/background.js`, the approved icons, the existing SOR7ED account and the production URL. There are no new permissions, all-sites grants, separate member databases, paid purchases or store submissions in this preparation.

| Browser | Build | Result | Publication |
| --- | --- | --- | --- |
| Firefox desktop 140+ | `npm run extension:package:firefox` | `dist/Keep-It-Firefox-v0.2.12.zip` | Mozilla AMO signs the uploaded package; the ZIP is not a signed XPI. |
| Microsoft Edge desktop | `npm run extension:package:edge` | `dist/Keep-It-Edge-v0.2.12.zip` | Upload to Microsoft Partner Center / Edge Add-ons. |
| Safari on macOS | `npm run extension:package:safari` | `dist/Keep-It-Safari-v0.2.12.zip` | Upload the source to Apple’s Safari Web Extension Packager, or convert with Xcode, then test and submit through App Store Connect. |

Chrome uses `dist/Keep-It-Chrome-v0.2.12.zip`; a `dist/send-to-sorted-extension.zip` compatibility copy is also generated. The Firefox ID remains `sor7ed-links@sor7ed.com`. Microsoft and Apple assign or register their own browser-specific identifiers; this does not change the existing Chrome extension ID or mobile app ID.

## Firefox

Upload the Firefox ZIP at https://addons.mozilla.org/developers/addon/submit/distribution. Use the exact public title **Keep It**, the shared store listing, and https://www.sor7ed.com/privacy-policy. Keep the existing Firefox add-on ID when updating an existing listing. The manifest declares `browsingActivity` and `websiteContent` transmitted to SOR7ED only for the page/link explicitly selected by the user. Firefox’s built-in consent is retained. Do not claim that no data leaves the browser.

For a temporary desktop test, extract the ZIP and load `manifest.json` through `about:debugging#/runtime/this-firefox`. Mozilla signing is needed for persistent normal installations. Firefox for Android is not prepared or claimed tested here.

## Edge

Upload the Edge ZIP at https://partner.microsoft.com/dashboard/microsoftedge/overview. For an existing listing use its **Packages** section; otherwise create a new Edge extension. The ZIP must contain `manifest.json` at its root; do not wrap it in an extra folder or upload a Firefox/Safari kit.

For a local test: extract the ZIP, open `edge://extensions`, enable Developer mode, choose **Load unpacked**, and select the extracted folder. Pin Keep It. No CRX, signing key or generated `key` field belongs in the submission ZIP. Partner Center handles signing/review.

## Safari: browser-based packaging

Apple’s current Safari Web Extension Packager supports packaging from any web browser without a Mac or Xcode. **Apple Developer Program membership is required**. No enrollment or purchase was performed here.

1. In https://appstoreconnect.apple.com, create or select the macOS app record for **Keep It**. Proposed bundle ID: `com.sor7ed.links.safari`; it is not registered by this preparation. Keep an existing Safari app’s registered ID if one already exists.
2. In **Users and Access → Xcode Cloud → Safari Web Extension Packager**, choose **Upload**. Supply the Safari ZIP’s complete extension contents (manifest, background script and icons) as requested by the uploader.
3. Review packaging warnings. Use TestFlight to test on macOS before App Store review. Supply the approved app icon and the shared privacy policy/store copy.
4. Submit only after real Safari tests pass. This ZIP alone is not an installable `.app`, signed package, App Store upload archive or existing Xcode project.

This is **desktop/macOS preparation only**. Safari iOS/iPadOS/visionOS browser actions and `windows.create` require a separate device-specific flow/test; the existing phone sharing app is a separate package.

## Safari: optional Mac/Xcode route

The downloadable Mac conversion kit contains `Extension/`, `Build-Safari.command`, the approved 1024px icon and these notes. On a Mac with full Xcode selected, run:

```sh
bash ./Build-Safari.command
```

The script prefers current `safari-web-extension-packager`, falls back to older `safari-web-extension-converter`, copies resources into a macOS-only Swift project, and requests no store submission or signing. Open the generated project, choose your signing team and review converter warnings. Use the included approved icon for the containing app’s AppIcon asset catalog. Run on your Mac, enable the extension in Safari Settings → Extensions and permit access to SOR7ED when prompted. Public distribution requires Apple signing and review. Do not replace the existing phone app’s bundle ID.

## Store answers and permissions

- **Website/homepage:** https://www.sor7ed.com/keepit
- **Privacy policy:** https://www.sor7ed.com/privacy-policy
- **Single purpose:** save an explicitly selected article, video, page or link to the user’s existing SOR7ED/WhatsApp account.
- **activeTab:** capture the selected page’s URL, title, description and public preview-image URL only after a toolbar click. The context-menu link action saves the selected link URL without capturing the parent page.
- **scripting:** read metadata from that selected tab and inject a short-lived matching capture approval only in the first-party SOR7ED save tab created by the click.
- **contextMenus:** provide the explicit page/link right-click save action.
- **Host access:** only `https://www.sor7ed.com/*`, to approve the matching save. No broad browsing-history permission, continuous monitoring, page-body collection, password collection or extension-side session-token storage.
- Account authentication is handled by the hosted SOR7ED account. A verified WhatsApp connection and sometimes reopening the conversation are required. “One press” describes the normal connected flow, not every first-time or expired-session flow. Provider acceptance is not a guaranteed delivery receipt.
- No paid extension feature, third-party advertising, or remotely hosted extension executable code is bundled. The separate hosted account UI is not an extension content script downloaded and evaluated as code.

Do not invent reviewer credentials. The extension’s real WhatsApp delivery requires a verified test account; the existing isolated app-review demo does not send WhatsApp messages and must not be described as testing actual delivery.

## Verification and release gates

`npm run test:extension` covers Chromium/Firefox API namespaces, origin and capture validation, toolbar/context actions, approval and popup close, badge recovery, package manifests/permissions/root layout and production-origin guards. Mozilla `web-ext lint` separately checks the Firefox distribution. Chromium tests exercise the shared Chromium code path, not an actual Microsoft Edge installation. Safari source/manifest/script checks do not replace Apple conversion or device testing.

Before publishing each browser: test toolbar and link-menu saves, sign-in/reconnect/return, expired WhatsApp conversation, rejected approval, retry, popup closure only after acceptance, badge recovery, restricted browser URLs, and preservation of the existing account. Do not claim supported browsers passed these real-provider tests when only mocks or Chromium were used.

Official references checked 10 December 2026:

- https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/background
- https://learn.microsoft.com/en-us/microsoft-edge/extensions/publish/publish-extension
- https://developer.apple.com/documentation/safariservices/packaging-a-web-extension-for-safari
- https://developer.apple.com/documentation/safariservices/packaging-and-distributing-safari-web-extensions-with-app-store-connect
