import { pgTable, text, uuid } from "drizzle-orm/pg-core";

// A write contract for the existing saved_items table, not another database
// table or migration. Drizzle INSERT normally names every column in its
// table model, even omitted values. Keep optional analytics columns out of
// the save path; let the database supply IDs, timestamps and other defaults.
export const saveActionInsertTable = pgTable("saved_items", {
  userId: uuid("user_id").notNull(),
  partnerId: uuid("partner_id"),
  url: text("url").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  imageUrl: text("image_url"),
  idempotencyKey: text("idempotency_key"),
  requestHash: text("request_hash"),
  deliveryStatus: text("delivery_status").notNull(),
  source: text("source"),
  sourceHost: text("source_host"),
});
