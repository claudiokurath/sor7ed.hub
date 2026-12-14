CREATE TABLE "saved_item_context" (
	"saved_item_id" uuid PRIMARY KEY NOT NULL,
	"note" text,
	"tool_slug" text,
	"tool_result" text,
	CONSTRAINT "saved_context_note_length" CHECK ("saved_item_context"."note" IS NULL OR char_length("saved_item_context"."note") <= 160),
	CONSTRAINT "saved_context_result_length" CHECK ("saved_item_context"."tool_result" IS NULL OR char_length("saved_item_context"."tool_result") <= 2000),
	CONSTRAINT "saved_context_tool_pair" CHECK (("saved_item_context"."tool_slug" IS NULL AND "saved_item_context"."tool_result" IS NULL) OR ("saved_item_context"."tool_slug" IS NOT NULL AND "saved_item_context"."tool_slug" IN ('adhd-tax-calculator','decision-paralysis-solver') AND "saved_item_context"."tool_result" IS NOT NULL))
);
--> statement-breakpoint
ALTER TABLE "saved_item_context" ADD CONSTRAINT "saved_item_context_saved_item_id_saved_items_id_fk" FOREIGN KEY ("saved_item_id") REFERENCES "public"."saved_items"("id") ON DELETE cascade ON UPDATE no action;