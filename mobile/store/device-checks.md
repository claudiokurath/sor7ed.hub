# Release device verification

These checks require the installed native build. A JavaScript export or generated manifest cannot confirm them.

- Android: share one public test page from Chrome and another app, with SOR7ED closed and already open.
- iPhone: enable Links by SOR7ED under Share → More if necessary; test Safari and another app.
- Complete WhatsApp sign-in inside the app, return, and confirm the same share continues.
- Confirm one account save and one WhatsApp message for the selected link, with the real delivery receipt.
- Close and reopen the app; confirm the account session and saved item persist.
- Share a second link; confirm it does not reuse the first capture or duplicate its message.
- Try offline/retry, unsupported content, sign-out and Android Back.
- Confirm legacy On device links remain separate and are not silently uploaded.

Store submission also requires genuine device screenshots and the account owner's final store privacy and age-rating declarations. Store review is separate from EAS build completion.
