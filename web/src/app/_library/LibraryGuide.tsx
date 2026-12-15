import s from "./library.module.css";

export function LibraryGuide() {
  return <section className={s.panel} aria-labelledby="library-guide-heading">
    <h2 id="library-guide-heading">Get more out of your library</h2>
    <p>Keep the useful page now. Come back when you have the time, energy or need.</p>
    <ul>
      <li>Pin your SOR7ED conversation in WhatsApp so it stays easy to find.</li>
      <li>Send <code>LIBRARY</code> in that chat to see your five most recent saved pages.</li>
      <li>Try <code>LIBRARY recipes</code>, or another keyword, to search your saved titles and descriptions.</li>
      <li>Your <a href="/account">SOR7ED account</a> keeps your recent history and lets you remove links or pause messages.</li>
    </ul>
    <p className={s.note}>No automatic reminders in the current lean version. If WhatsApp needs reconnecting, send the prepared message when prompted, then return to your save. Reply STOP to pause messages or START to resume.</p>
  </section>;
}
