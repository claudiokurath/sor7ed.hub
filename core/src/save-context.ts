import { and, eq } from "drizzle-orm";
import { db } from "./client.js";
import { savedItemContext, savedItems } from "./schema.js";

export const RESULT_TOOLS = {
  "adhd-tax-calculator": { title: "ADHD Tax Calculator result", url: "https://www.planetsorted.com/tools/adhd-tax-calculator" },
  "decision-paralysis-solver": { title: "Decision Paralysis Solver result", url: "https://www.planetsorted.com/tools/decision-paralysis-solver" },
} as const;
export type ToolSlug = keyof typeof RESULT_TOOLS;
export type SaveContext = { note?: string | undefined; toolResult?: { slug: ToolSlug; text: string } | undefined };

export function contextValues(savedItemId: string, context: SaveContext) {
  return { savedItemId, note: context.note || null, toolSlug: context.toolResult?.slug ?? null, toolResult: context.toolResult?.text ?? null };
}

export async function readOwnSaveContext(userId: string, itemId: string): Promise<SaveContext> {
  const [row] = await db.select({ note: savedItemContext.note, slug: savedItemContext.toolSlug, text: savedItemContext.toolResult })
    .from(savedItems).innerJoin(savedItemContext, eq(savedItemContext.savedItemId, savedItems.id))
    .where(and(eq(savedItems.userId, userId), eq(savedItems.id, itemId)));
  return { note: row?.note ?? undefined, toolResult: row?.slug && row.text && row.slug in RESULT_TOOLS
    ? { slug: row.slug as ToolSlug, text: row.text } : undefined };
}
