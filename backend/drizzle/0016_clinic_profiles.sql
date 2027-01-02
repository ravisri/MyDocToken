CREATE TYPE "public"."medical_council" AS ENUM('TELANGANA', 'ANDHRA_PRADESH', 'OTHER');--> statement-breakpoint
CREATE TABLE "clinic_certificates" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"type" text NOT NULL,
	"data" "bytea" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "clinic_drafts" ADD COLUMN "registration_number" text;--> statement-breakpoint
ALTER TABLE "clinic_drafts" ADD COLUMN "medical_council" "medical_council";--> statement-breakpoint
ALTER TABLE "clinic_drafts" ADD COLUMN "specialization" "specialization";--> statement-breakpoint
ALTER TABLE "clinic_drafts" ADD COLUMN "phone" text;--> statement-breakpoint
ALTER TABLE "clinic_drafts" ADD COLUMN "weekdays" integer[];--> statement-breakpoint
ALTER TABLE "clinic_drafts" ADD COLUMN "is_morning_open" boolean;--> statement-breakpoint
ALTER TABLE "clinic_drafts" ADD COLUMN "morning_start" time;--> statement-breakpoint
ALTER TABLE "clinic_drafts" ADD COLUMN "morning_end" time;--> statement-breakpoint
ALTER TABLE "clinic_drafts" ADD COLUMN "morning_tokens" integer;--> statement-breakpoint
ALTER TABLE "clinic_drafts" ADD COLUMN "is_evening_open" boolean;--> statement-breakpoint
ALTER TABLE "clinic_drafts" ADD COLUMN "evening_start" time;--> statement-breakpoint
ALTER TABLE "clinic_drafts" ADD COLUMN "evening_end" time;--> statement-breakpoint
ALTER TABLE "clinic_drafts" ADD COLUMN "evening_tokens" integer;--> statement-breakpoint
ALTER TABLE "clinic_drafts" ADD COLUMN "fee" integer;--> statement-breakpoint
ALTER TABLE "clinic_drafts" ADD COLUMN "payment_mode" "payment_mode";--> statement-breakpoint
ALTER TABLE "clinic_drafts" ADD COLUMN "upi_id" text;--> statement-breakpoint
ALTER TABLE "clinic_drafts" ADD COLUMN "sent_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "clinic_certificates" ADD CONSTRAINT "clinic_certificates_user_id_clinic_drafts_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."clinic_drafts"("user_id") ON DELETE cascade ON UPDATE no action;