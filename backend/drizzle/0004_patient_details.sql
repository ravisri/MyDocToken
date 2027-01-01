CREATE TYPE "public"."problem" AS ENUM('FEVER', 'COUGH_COLD', 'PAIN', 'FOLLOW_UP');--> statement-breakpoint
CREATE TYPE "public"."relation" AS ENUM('SELF', 'MOTHER', 'FATHER', 'WIFE', 'HUSBAND', 'SON', 'DAUGHTER', 'OTHER');--> statement-breakpoint
CREATE TABLE "family_members" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"relation" "relation",
	"name" text NOT NULL,
	"age" integer NOT NULL,
	"phone" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN "hold_extended_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN "family_member_id" uuid;--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN "patient_name" text;--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN "patient_age" integer;--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN "patient_phone" text;--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN "problems" "problem"[] DEFAULT '{}' NOT NULL;--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN "note" text;--> statement-breakpoint
ALTER TABLE "family_members" ADD CONSTRAINT "family_members_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "family_members_user_id_idx" ON "family_members" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "family_members_one_self_per_user_key" ON "family_members" USING btree ("user_id") WHERE "family_members"."relation" = 'SELF';--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_family_member_id_family_members_id_fk" FOREIGN KEY ("family_member_id") REFERENCES "public"."family_members"("id") ON DELETE set null ON UPDATE no action;