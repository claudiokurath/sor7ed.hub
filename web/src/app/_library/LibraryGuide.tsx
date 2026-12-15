import s from "./library.module.css";
export function LibraryGuide() {
  return <section id="library-guide" className={s.panel} aria-labelledby="library-guide-heading">
    <h2 id="library-guide-heading">Make the most of your library</h2>
    <p>Keep the useful bit close so you can return to it when you’re ready. Less hunting, less pressure.</p>
    <ul><li>Pin your SOR7ED conversation in WhatsApp if that helps.</li>
      <li>Send <strong>LIBRARY</strong> in that chat for your five most recent saves. Add a word, such as <strong>LIBRARY recipes</strong>, to search.</li>
      <li><a href="/account#recent-saves">Show me recent saves →</a></li>
      <li>Send <strong>STOP</strong> to pause messages, or <strong>START</strong> to resume your preference.</li></ul>
    <p className={s.note}>Automatic reminders are not available in lean mode. You choose when to return. If WhatsApp needs reconnecting, send the prepared message when prompted, then return to your save.</p>
  </section>;
}
