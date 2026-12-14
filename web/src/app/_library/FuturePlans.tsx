import s from "./library.module.css";

export function FuturePlans({ publisher = false }: { publisher?: boolean }) {
  return <section className={s.panel} aria-labelledby="future-plans-heading">
    <p className={s.label}>What’s next · Not available to buy</p>
    <h2 id="future-plans-heading">Useful now. Room to grow.</h2>
    <details>
      <summary>See future paid-plan ideas</summary>
      <p>{publisher ? "Your current website allowance stays as shown above." : "Keep using your current save allowance."} There is no paid upgrade or checkout here yet.</p>
      <p>We’re exploring a future paid plan with unlimited saves, more card options, reminders and more tool-result formats. These are ideas for the roadmap, not benefits included today. Features, fair-use terms and pricing are still to be decided.</p>
      <a href="/links#library-guide">Make the most of what’s here today →</a>
    </details>
  </section>;
}
