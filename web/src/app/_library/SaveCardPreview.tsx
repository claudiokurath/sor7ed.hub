import s from "./save-preview.module.css";

export function SaveCardPreview({ title, description, url, image, note, result }: { title: string; description?: string; url?: string; image?: string | null; note?: string | undefined; result?: string | undefined }) {
  let host = "Your requested resource";
  try { const parsed = new URL(url ?? ""); if (["https:","http:"].includes(parsed.protocol)) host = parsed.hostname; } catch {}
  let previewImage = "/static/sor7ed-card-fallback.png";
  try { const parsed = new URL(image ?? ""); if (parsed.protocol === "https:" && !parsed.username && !parsed.password) previewImage = parsed.href; } catch {}
  return <section className={s.preview} aria-label="WhatsApp card preview">
    <p className={s.label}>Your WhatsApp card · Preview, not sent</p>
    <div className={s.card}>
      <img src={previewImage} alt="" referrerPolicy="no-referrer" />
      <div className={s.copy}>
        <p className={s.host}>{host}</p>
        <h2>{title}</h2>
        {description ? <p className={s.description}>{description}</p> : null}
        {result ? <p className={s.description}><strong>Saved result:</strong> {result}</p> : null}
        {note ? <p className={s.description}><strong>For later:</strong> {note}</p> : null}
        <p className={s.destination}>{url || "The resource address is confirmed when you save."}</p>
      </div>
    </div>
    <p className={s.note}>A link back to the original page. WhatsApp uses a shortened excerpt of descriptions and results; the full saved result stays in your account. The final image and layout may differ; private pages may have no preview.</p>
  </section>;
}
