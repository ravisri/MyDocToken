ALTER TYPE "public"."booking_event_kind" ADD VALUE 'MOVED';--> statement-breakpoint
ALTER TABLE "booking_events" ADD COLUMN "from_session_id" uuid;--> statement-breakpoint
ALTER TABLE "booking_events" ADD COLUMN "from_token" integer;--> statement-breakpoint
ALTER TABLE "booking_events" ADD CONSTRAINT "booking_events_from_session_id_sessions_id_fk" FOREIGN KEY ("from_session_id") REFERENCES "public"."sessions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "booking_events_from_session_id_idx" ON "booking_events" USING btree ("from_session_id");