import s from "./save-preview.module.css";

export function PersonalNoteField({ note, onChange, locked = false }: { note: string; onChange: (value: string) => void; locked?: boolean }) {
  return <div className={s.noteField}>
    <label htmlFor="personal-note">Why I’m keeping this <span>· optional</span></label>
    <input id="personal-note" type="text" maxLength={160} value={note} disabled={locked} onChange={e => onChange(e.target.value)} aria-describedby="note-help" placeholder="For the weekend, for a decision, for later…" />
    <p id="note-help">One line, up to 160 characters. Kept in your account and included in your WhatsApp message.{locked ? " Your save has started; use a new save for a different note." : ""}</p>
  </div>;
}
