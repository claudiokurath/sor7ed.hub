CREATE TABLE IF NOT EXISTS "webhook_inbox" (
	"event_key" text PRIMARY KEY NOT NULL,
	"payload_hash" text NOT NULL,
	"payload" jsonb,
	"status" text DEFAULT 'pending' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_attempt_at" timestamp with time zone,
	"processed_at" timestamp with time zone
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "webhook_inbox_status_created_idx" ON "webhook_inbox" USING btree ("status","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "partner_members_user_idx" ON "partner_members" USING btree ("user_id");