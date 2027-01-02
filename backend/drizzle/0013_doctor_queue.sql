ALTER TYPE "public"."booking_event_kind" ADD VALUE 'WAITED';--> statement-breakpoint
ALTER TABLE "booking_events" ADD COLUMN "call_id" uuid;--> statement-breakpoint
ALTER TABLE "booking_events" ADD COLUMN "is_emergency" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "doctors" ADD COLUMN "user_id" uuid;--> statement-breakpoint
ALTER TABLE "doctors" ADD CONSTRAINT "doctors_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "booking_events_call_id_idx" ON "booking_events" USING btree ("call_id");--> statement-breakpoint
CREATE UNIQUE INDEX "bookings_one_with_doctor_key" ON "bookings" USING btree ("session_id") WHERE "bookings"."queue_status" = 'WITH_DOCTOR' and "bookings"."status" = 'CONFIRMED';--> statement-breakpoint
ALTER TABLE "doctors" ADD CONSTRAINT "doctors_user_clinic_key" UNIQUE("user_id","clinic_id");