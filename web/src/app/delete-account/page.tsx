import type { Metadata } from 'next';
import { BrandLogo } from '../_brand/BrandLogo';
import '../_home/home.css';

export const metadata: Metadata = {
  title: 'Delete your account or saved links — Links by SOR7ED',
  description: 'How to delete your Links by SOR7ED account and saved history, or remove individual saved links while keeping your account.',
  alternates: { canonical: 'https://www.sor7ed.com/delete-account' },
};

export default function DeleteAccountInstructions() {
  return <div className="s7">
    <a className="s7-skip" href="#main">Skip to deletion instructions</a>
    <header className="s7-nav"><a className="s7-brand" href="/" aria-label="SOR7ED home"><BrandLogo /></a></header>
    <main className="s7-wrap s7-policy" id="main">
      <p className="s7-eyebrow">Links by SOR7ED</p>
      <h1 className="s7-h1">Delete your account or saved links</h1>
      <p className="s7-prose">These instructions apply to the Links by SOR7ED mobile app and your central SOR7ED account, also used by the browser extension and Button. You can use a web browser without the app installed.</p>

      <h2 className="s7-h2">Delete your account and history</h2>
      <ol className="s7-facts">
        <li>Open <a href="/account">your SOR7ED account</a>, or the Account tab in the app.</li>
        <li>If asked, sign in with the WhatsApp number associated with the account.</li>
        <li>Scroll to Edit profile and choose <strong>Delete account</strong>.</li>
        <li>Confirm that you want to permanently delete the account and saved history.</li>
      </ol>
      <p className="s7-prose">After confirmation, the account profile, its linked sign-in identity and its owned saved history are removed from the active account database. There is no additional waiting period for these active records. If your account belongs to a website team, you must first remove or transfer that membership as instructed on screen.</p>
      <p className="s7-prose">Deleting the account does not remove messages already delivered to WhatsApp, copies kept by recipients, or links saved only in the app&apos;s On device tab. You control those copies: remove WhatsApp messages in WhatsApp and device-only links in On device. Security, opt-out and any legally required records are subject to the separate retention requirements described in our <a href="/privacy-policy">privacy policy</a>; this account control does not promise their immediate removal.</p>

      <h2 className="s7-h2" id="saved-links">Remove saved links without deleting your account</h2>
      <ol className="s7-facts">
        <li>Open <a href="/account">your SOR7ED account</a> and sign in if asked.</li>
        <li>Find the saved page in Recent history.</li>
        <li>Choose <strong>Remove</strong> and confirm. Your account and other saved pages remain available.</li>
      </ol>
      <p className="s7-prose">This removes that saved page from your account history. It does not recall a WhatsApp message or delete a separate device-only copy.</p>
      <p className="s7-prose">If you cannot sign in, use our <a href="https://www.planetsorted.com/contact">contact page</a> to request account or data deletion. State that your request concerns Links by SOR7ED. We will need to verify ownership before deleting account data; do not send a sign-in code.</p>
      <p className="s7-prose"><a href="/account">Open your account →</a></p>
    </main>
  </div>;
}
