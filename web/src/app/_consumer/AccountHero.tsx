/** Temporary media surface until the owner's Account film is available. */
export default function AccountHero() {
  return <section className="ref-column ref-video" aria-label="Account video placeholder">
    <div className="ref-image-card ref-account-video-placeholder">
      <img src="/design-system/assets/tangle.png" alt="" width="1024" height="1024" />
      <p>Account video</p>
      <span>Video placeholder</span>
    </div>
  </section>;
}
