CREATE TYPE "public"."booking_status" AS ENUM('HELD', 'PAYMENT_PENDING', 'PAYMENT_REJECTED', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'EXPIRED', 'RELEASED');--> statement-breakpoint
CREATE TABLE "bookings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"ref_number" integer GENERATED ALWAYS AS IDENTITY (sequence name "bookings_ref_number_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 2001 CACHE 1),
	"session_id" uuid NOT NULL,
	"user_id" uuid,
	"token_number" integer NOT NULL,
	"status" "booking_status" NOT NULL,
	"fee" integer NOT NULL,
	"estimated_at" timestamp with time zone NOT NULL,
	"hold_expires_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "bookings_ref_number_unique" UNIQUE("ref_number"),
	CONSTRAINT "bookings_session_token_key" UNIQUE("session_id","token_number"),
	CONSTRAINT "bookings_hold_expires_check" CHECK ("bookings"."status" <> 'HELD' or "bookings"."hold_expires_at" is not null)
);
--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_session_id_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."sessions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "bookings_user_id_idx" ON "bookings" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "bookings_one_hold_per_user_key" ON "bookings" USING btree ("user_id") WHERE "bookings"."status" = 'HELD';