CREATE TYPE "public"."block_reason" AS ENUM('CERTIFICATE_FAKE', 'CLINIC_NOT_FOUND', 'NOT_A_DOCTOR');--> statement-breakpoint
CREATE TYPE "public"."clinic_decision" AS ENUM('VERIFIED', 'SENT_BACK', 'BLOCKED', 'REOPENED');--> statement-breakpoint
CREATE TYPE "public"."sent_back_reason" AS ENUM('CERTIFICATE_UNCLEAR', 'REGISTRATION_WRONG', 'UPI_NAME_DIFFERENT', 'ADDRESS_INCOMPLETE');--> statement-breakpoint
CREATE TABLE "clinic_reviews" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"draft_user_id" uuid NOT NULL,
	"decision" "clinic_decision" NOT NULL,
	"sent_at" timestamp with time zone NOT NULL,
	"sent_back_reason" "sent_back_reason",
	"blocked_reason" "block_reason",
	"admin_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"undone_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "schedules" (
	"doctor_id" uuid NOT NULL,
	"weekday" integer NOT NULL,
	"type" "session_type" NOT NULL,
	"start_time" time NOT NULL,
	"end_time" time NOT NULL,
	"capacity" integer NOT NULL,
	CONSTRAINT "schedules_doctor_id_weekday_type_pk" PRIMARY KEY("doctor_id","weekday","type"),
	CONSTRAINT "schedules_weekday_check" CHECK ("schedules"."weekday" between 0 and 6)
);
--> statement-breakpoint
-- Free text until now, and only in sample data: nothing else could send a clinic back.
ALTER TABLE "clinic_drafts" ALTER COLUMN "sent_back_reason" SET DATA TYPE "public"."sent_back_reason" USING (CASE WHEN "sent_back_reason" IS NOT NULL THEN 'CERTIFICATE_UNCLEAR'::"public"."sent_back_reason" END);--> statement-breakpoint
ALTER TABLE "clinic_drafts" ADD COLUMN "blocked_reason" "block_reason";--> statement-breakpoint
ALTER TABLE "clinic_drafts" ADD COLUMN "blocked_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "clinic_drafts" ADD COLUMN "clinic_id" uuid;--> statement-breakpoint
ALTER TABLE "doctors" ADD COLUMN "registration_number" text;--> statement-breakpoint
ALTER TABLE "doctors" ADD COLUMN "medical_council" "medical_council";--> statement-breakpoint
ALTER TABLE "clinic_reviews" ADD CONSTRAINT "clinic_reviews_draft_user_id_clinic_drafts_user_id_fk" FOREIGN KEY ("draft_user_id") REFERENCES "public"."clinic_drafts"("user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "clinic_reviews" ADD CONSTRAINT "clinic_reviews_admin_id_users_id_fk" FOREIGN KEY ("admin_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "schedules" ADD CONSTRAINT "schedules_doctor_id_doctors_id_fk" FOREIGN KEY ("doctor_id") REFERENCES "public"."doctors"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "clinic_reviews_draft_created_idx" ON "clinic_reviews" USING btree ("draft_user_id","created_at");--> statement-breakpoint
ALTER TABLE "clinic_drafts" ADD CONSTRAINT "clinic_drafts_clinic_id_clinics_id_fk" FOREIGN KEY ("clinic_id") REFERENCES "public"."clinics"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "clinic_drafts" ADD CONSTRAINT "clinic_drafts_clinic_id_unique" UNIQUE("clinic_id");--> statement-breakpoint
ALTER TABLE "clinic_drafts" ADD CONSTRAINT "clinic_drafts_blocked_check" CHECK (("clinic_drafts"."blocked_reason" is null) = ("clinic_drafts"."blocked_at" is null));--> statement-breakpoint
ALTER TABLE "clinic_drafts" ADD CONSTRAINT "clinic_drafts_one_status_check" CHECK (num_nonnulls("clinic_drafts"."clinic_id", "clinic_drafts"."blocked_at", coalesce("clinic_drafts"."sent_at", "clinic_drafts"."sent_back_at")) <= 1);