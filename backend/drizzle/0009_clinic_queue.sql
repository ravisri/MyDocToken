CREATE TYPE "public"."queue_status" AS ENUM('NOT_ARRIVED', 'CHECKED_IN', 'WITH_DOCTOR', 'SKIPPED', 'RETURNED', 'NO_SHOW', 'DONE');--> statement-breakpoint
CREATE TABLE "booking_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"booking_id" uuid NOT NULL,
	"from_status" "queue_status" NOT NULL,
	"to_status" "queue_status" NOT NULL,
	"from_turns_to_wait" integer NOT NULL,
	"staff_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN "paid_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN "queue_status" "queue_status" DEFAULT 'NOT_ARRIVED' NOT NULL;--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN "turns_to_wait" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "booking_events" ADD CONSTRAINT "booking_events_booking_id_bookings_id_fk" FOREIGN KEY ("booking_id") REFERENCES "public"."bookings"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "booking_events" ADD CONSTRAINT "booking_events_staff_id_users_id_fk" FOREIGN KEY ("staff_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "booking_events_booking_id_idx" ON "booking_events" USING btree ("booking_id");--> statement-breakpoint
-- Payments that the clinic approved before this column existed.
UPDATE "bookings" SET "paid_at" = "payment_proofs"."reviewed_at" FROM "payment_proofs" WHERE "payment_proofs"."booking_id" = "bookings"."id" AND "payment_proofs"."reviewed_at" IS NOT NULL AND "payment_proofs"."rejection" IS NULL AND "bookings"."status" IN ('CONFIRMED', 'COMPLETED');
