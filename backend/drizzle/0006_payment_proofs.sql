CREATE TYPE "public"."screenshot_store" AS ENUM('DATABASE', 'EXTERNAL');--> statement-breakpoint
CREATE TABLE "payment_proofs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"booking_id" uuid NOT NULL,
	"utr" text NOT NULL,
	"screenshot_store" "screenshot_store" NOT NULL,
	"screenshot_key" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "payment_proofs_utr_check" CHECK ("payment_proofs"."utr" ~ '^[0-9]{12}$')
);
--> statement-breakpoint
CREATE TABLE "payment_screenshots" (
	"key" text PRIMARY KEY NOT NULL,
	"data" "bytea" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "payment_proofs" ADD CONSTRAINT "payment_proofs_booking_id_bookings_id_fk" FOREIGN KEY ("booking_id") REFERENCES "public"."bookings"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "payment_proofs_booking_id_idx" ON "payment_proofs" USING btree ("booking_id");--> statement-breakpoint
CREATE INDEX "payment_proofs_utr_idx" ON "payment_proofs" USING btree ("utr");