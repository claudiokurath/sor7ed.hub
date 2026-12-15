import { BrandLogo } from "../_brand/BrandLogo";
import type { Metadata } from "next";
import "../_home/home.css";

export const metadata: Metadata = {
  title: "Privacy policy — SOR7ED and Links by SOR7ED",
  description: "How SOR7ED and the Links by SOR7ED app and extension handle account details, saved pages, WhatsApp messages and your data rights.",
  alternates: { canonical: "https://www.sor7ed.com/privacy-policy" },
};

export default function PrivacyPolicy() {
  return (
    <div className="s7">
      <a className="s7-skip" href="#main">Skip to privacy policy</a>
      <header className="s7-nav"><div className="s7-wrap s7-nav-inner"><a className="s7-brand" href="/" aria-label="SOR7ED home"><BrandLogo /></a></div></header>
      <main className="s7-wrap s7-policy" id="main">
        <p className="s7-eyebrow">Updated 11 December 2026</p>
        <h1 className="s7-h1">SOR7ED privacy policy</h1>
        <p className="s7-prose">SORTED LIMITED operates the SOR7ED Button at sor7ed.com. This notice covers the Button, its partner widget, the central account, and the Links by SOR7ED browser extension and mobile app. PlanetSorted is a separate content website with its own privacy notice. Account saving and WhatsApp delivery use the service described below. The public Button demonstration is a simulation that runs locally in your browser and does not send or save a message.</p>

<h2 className="s7-h2">The Tone Check</h2>
      <p className="s7-prose">When you choose Check the tone, your draft, selected goal and recipient category are sent through our server to OpenAI to generate suggestions. Nothing is sent to your recipient or WhatsApp. We do not save your draft or rewrites in your account, browser storage or our database, or include them in application logs. Your hosting provider processes the request in transit, and OpenAI may retain API data under its own processing and abuse-monitoring terms; this is not a promise of zero provider retention. We request that responses are not stored as saved API responses. We keep temporary keyed usage counters for rate limiting, without raw IP addresses or draft text. This tool is optional; avoid pasting sensitive personal details. <a href="https://platform.openai.com/docs/guides/your-data">OpenAI API data information</a>.</p>

              <h2 className="s7-h2">What we collect and why</h2>
        <ul className="s7-facts">
          <li><strong>Account and connection details:</strong> a WhatsApp number, account identifier, connection status and opt-out preference. Where Google sign-in is offered, we also receive your Google account ID, email address. These identify your account, connect the correct thread and protect access.</li>
          <li><strong>Pages you choose to save:</strong> the address, title, description and preview-image link provided by a participating website or captured after an explicit extension action. Saved items are associated with your account and, for partner saves, the originating website. Avoid saving confidential links, private documents or addresses containing access tokens.</li>
          <li><strong>Personal notes and tool results:</strong> optional notes and result snapshots you explicitly keep are stored with your account and included in your requested WhatsApp message (with a shortened result excerpt). They are excluded from public card previews and publisher analytics.</li>
          <li><strong>Delivery and connection records:</strong> message identifiers, send status, last inbound-message time and short-lived verification records. These support delivery, prevent duplicate or unauthorised actions and enforce WhatsApp's conversation rules. An accepted send is not confirmation that a message arrived.</li>
          <li><strong>Partner administration:</strong> team membership, invited email addresses, allowed domains, keys, quotas and usage records support website administration and abuse prevention.</li>
          <li><strong>Saved-link opens:</strong> older SOR7ED card links can record a continuation event against the saved item and originating website. New saved messages link directly to the original website and bypass this SOR7ED redirect tracking. Known preview crawlers are excluded from continuation counts. Any aggregated save and continuation reports are estimates; a continuation is not proof of a unique visitor or sale.</li>
          <li><strong>Technical records:</strong> hosting and API services may process IP addresses, browser information and request or error logs for delivery, security and troubleshooting.</li>
        </ul>

        <h2 className="s7-h2">Browser extension and public previews</h2>
        <p className="s7-prose">The extension reads the selected page&apos;s address, title, description and preview-image link only when you choose its toolbar or context-menu save action. This selected-page information is sent to SOR7ED to save the link to your account and request WhatsApp delivery. It does not continuously collect your browsing history or read other websites&apos; login cookies. You review the selected page and can add a note before confirming Keep. If needed, complete central sign-in or reconnect WhatsApp; a save already started resumes with the same frozen content. Temporary capture details and short-lived approval may be held in the SOR7ED tab&apos;s session storage. The extension does not receive your SOR7ED session token. New saved messages link directly to the original website. Older SOR7ED card links are shareable: anyone with one may see its preview and choose to open the original address. They are not a private document vault. SOR7ED may fetch public preview images without your website login cookies, fit suitable images into a consistent card, and use SOR7ED artwork when an image is unavailable or unsuitable. The image host can receive a request during this processing.</p>

        <h2 className="s7-h2">Links by SOR7ED mobile app</h2>
        <p className="s7-prose">The app accepts the web links you explicitly share to it. Choosing to save a shared link to your SOR7ED account sends its address and supplied page details to our account service and requests WhatsApp delivery under the connection rules described above. The Account tab displays the same hosted account and uses its protected browser session. The separate On device library stays on your device; signing in does not silently upload it. You can remove its local links within the app. App review access uses an isolated test account: its history is stored in the same account service, but WhatsApp delivery is disabled and shown as not sent.</p>

        <h2 className="s7-h2">Providers and sharing</h2>
        <p className="s7-prose">Meta's WhatsApp Cloud API processes the recipient number and message content to connect your thread and deliver requested messages. Your use of WhatsApp is also subject to Meta's own terms and privacy notices. Vercel hosts the web service and Neon provides the Button's Postgres database. Google processes sign-in where that option is enabled. The widget and marketing page use fonts hosted by SOR7ED; loading the widget does not request a font from Google. To limit false open counts, the service uses a keyed digest of the visitor network address to count at most one continuation of a saved link per address per day. These counts are estimates, not verified unique people.</p>
        <p className="s7-prose">The lean launch configuration does not use AI enrichment, a background reminder worker or separate image uploads. Card images are prepared by the Button service; source pictures are not stretched or enlarged. If full-mode AI enrichment is enabled, page titles and descriptions are sent to OpenAI to generate summaries and tags; preview content may also be fetched and images cached. We will update this notice before materially changing the processing described here. Service providers may process data outside the UK; applicable transfer safeguards must be in place where required. We may disclose information when legally required or necessary to protect the service and its users.</p>

        <h2 className="s7-h2">Contact relationship management</h2>
        <p className="s7-prose">We use HubSpot for contact and customer relationship management. It holds contact details used for that purpose. Where SOR7ED account or service status is copied into the CRM, it is a reference for relationship management; the SOR7ED account remains responsible for sign-in, saved history and WhatsApp opt-outs. A WhatsApp connection or a CRM status is not email marketing consent.</p>

        <h2 className="s7-h2">Chrome extension data and Limited Use</h2>
        <p className="s7-prose">Use of information received through the Chrome extension is limited to providing or improving its user-facing saving, account and WhatsApp-delivery features, in accordance with the <a href="https://developer.chrome.com/docs/webstore/program-policies/user-data">Chrome Web Store User Data Policy</a>, including its Limited Use requirements. We do not sell this data or use it for personalised advertising, unrelated marketing or determining creditworthiness. Transfers are limited to those necessary to provide the service, protect security, comply with law, or other transfers permitted by that policy. Human access is restricted to support, security and other circumstances permitted by the Limited Use requirements.</p>

        <h2 className="s7-h2">Legal bases and messages</h2>
        <p className="s7-prose">We process information needed to provide requested account, save and delivery functions to perform our service agreement with you. Security, duplicate prevention and proportionate usage reporting rely on legitimate interests, balanced against your rights. Legal record-keeping relies on legal obligations. Where consent is required for optional marketing or non-essential tracking, we will ask separately; connecting WhatsApp is not permission for unrelated marketing. Send STOP in the thread to pause messaging and START to resume. WhatsApp may require you to reopen the conversation before we can send another requested item.</p>

        <h2 className="s7-h2">Optional publisher return measurement</h2>
        <p className="s7-prose">Participating publishers may enable limited return measurement; it is off by default. New partner WhatsApp cards can then include an opaque reference on the original website URL, valid for seven days. The current SOR7ED widget removes that reference from the address bar and reports it only after a trusted interaction on a visible, focused page. A page load alone does not count. Reports contain the reference, publisher key and page origin/path, without query strings, phone numbers or account IDs. They do not set a visitor cookie or fingerprint your device. Do Not Track and Global Privacy Control suppress reports. Publishers must disclose their measurement and obtain consent where required. Records are retained for 30 days, subject to the daily cleanup interval, and their dashboard shows counts rather than a complete return-visit rate. Personal saves, extension captures and account-history links do not receive these references.</p>

        <h2 className="s7-h2">Storage, security and retention</h2>
        <p className="s7-prose">Account and saved-item records are kept while needed to provide your account and history. Successful inbound webhook receipts immediately remove message content. Failed inbound payloads are cleared after 24 hours by the daily retention job (up to one additional daily interval); hashes and retry receipts expire after eight days. Verification records expire according to their purpose; security, opt-out and legally required records may need to be retained separately. We limit access and use protected server-side credentials and session cookies. No online service can guarantee absolute security. Removing an item or account from SOR7ED does not remove messages already delivered to WhatsApp or copies held by recipients.</p>

        <h2 className="s7-h2">Your choices and rights</h2>
        <p className="s7-prose"><a href="/delete-account">Delete your account or individual saved links: step-by-step instructions</a>. These public instructions explain the account controls, the active data removed, and copies that remain in WhatsApp or on your device.</p>
        <p className="s7-prose">Your account controls let you remove saved history, edit supported profile details, pause messages and request account deletion. You can also request access, correction, erasure, restriction or portability of your personal data, object to processing based on legitimate interests and withdraw consent where it applies. We may need to verify your identity before acting. Contact SORTED LIMITED through the <a href="https://www.planetsorted.com/contact">contact page</a>, stating that your request concerns the Button. You can complain to the UK's <a href="https://ico.org.uk/make-a-complaint/">Information Commissioner's Office</a>.</p>
        <p className="s7-prose">We use essential session cookies to maintain sign-in. The public Button demo does not require an account. This service is intended for adults. Changes to this notice will be published here with an updated date.</p>
        <p className="s7-prose"><a href="/">← Back to SOR7ED</a></p>
      </main>
    </div>
  );
}
