CREATE TABLE "partner_return_references" (
	"token" text PRIMARY KEY NOT NULL,
	"saved_item_id" uuid NOT NULL,
	"partner_id" uuid NOT NULL,
	"issued_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"returned_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "partners" ADD COLUMN "return_tracking_enabled" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "partner_return_references" ADD CONSTRAINT "partner_return_references_saved_item_id_saved_items_id_fk" FOREIGN KEY ("saved_item_id") REFERENCES "public"."saved_items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "partner_return_references" ADD CONSTRAINT "partner_return_references_partner_id_partners_id_fk" FOREIGN KEY ("partner_id") REFERENCES "public"."partners"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "partner_return_item_idx" ON "partner_return_references" USING btree ("saved_item_id");--> statement-breakpoint
CREATE INDEX "partner_return_partner_issued_idx" ON "partner_return_references" USING btree ("partner_id","issued_at");