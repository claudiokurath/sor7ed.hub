type CardCopy = { title: string; url: string; description?: string | null | undefined; note?: string | undefined; toolResult?: string | undefined };
const line = (value: string, max: number) => Array.from(value.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim()).slice(0, max).join("");

/** Existing source text and explicitly supplied context only; never AI enrichment. */
export function cardBody(card: CardCopy): string {
  const host = new URL(card.url).hostname.replace(/^www\./, "");
  const parts = [line(card.title, 200) || host];
  if (card.description?.trim()) parts.push(line(card.description, 160));
  if (card.toolResult) parts.push(`Saved result: ${line(card.toolResult, 180)}`);
  if (card.note) parts.push(`For later: ${line(card.note, 160)}`);
  parts.push(host);
  return Array.from(parts.join("\n\n")).slice(0, 1000).join("");
}
