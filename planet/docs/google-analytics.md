# Optional Planet website analytics

Owner-supplied measurement ID: `G-TQLRJZ4HCW` (14 December 2026). This public ID
belongs to the Planet website property. It is separate from the Chrome Web Store
property and does not measure extension installs or central-library saves.

`components/GoogleAnalytics.tsx` is mounted from the Planet root layout. It loads
Google's tag only after the visitor explicitly allows analytics. No denied-consent
Google tag or cookieless ping is loaded. Essential-only is equally accessible.
The footer's Analytics preferences control reopens the choice. Choices are stored
locally for 180 days. Withdrawal disables the tag, expires accessible GA cookies
on the host/apex domains and reloads to remove the running script. Other tabs
reload when the preference changes. Storage failures leave analytics off.

Only production Planet hostnames and an allowlist of public information,
catalogue and preview pages are eligible. Auth, accounts, quizzes, native member
tools, embeds and protocols are excluded. Preview/local hosts are excluded.
App/access/search query parameters and all fragments exclude a page. Allowed UTM
parameters are stripped from our page-view location. Events use a fixed public
title and blank referrer; no user IDs, phone numbers, email, answers, notes or tool
results are supplied by this integration. Google signals, advertising storage,
ad user data and advertising personalisation are disabled.

The initial Google configuration records one page view. Subsequent public client
navigation follows the stream's enhanced-measurement browser-history setting;
we do not emit duplicate manual page views. Before history changes, the guard
disables Google collection for excluded destinations and updates eligible public
locations. Property-level enhanced measurement settings cannot be verified from
the code; no new forms, site-search or outbound-click configuration is enabled
by this change.

Test installation at `https://www.planetsorted.com/tools` or `/privacy` after
allowing analytics. The Planet root redirects to SOR7ED, so testing only the root
will not find this tag. Wait for Realtime/DebugView to confirm a real visit;
blocked cookies, extensions or declined consent can legitimately prevent it.
The cookie and privacy pages describe this new optional processing.

No SOR7ED homepage layout, central authentication, member database, webhook,
WhatsApp delivery or extension package is changed. The separate shared-helper
repair restores two removed files that the account screen still imported.
