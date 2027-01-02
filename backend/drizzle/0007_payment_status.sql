CREATE TYPE "public"."payment_rejection" AS ENUM('UTR_NOT_FOUND', 'AMOUNT_DIFFERENT', 'SCREENSHOT_UNCLEAR');--> statement-breakpoint
ALTER TABLE "clinics" ADD COLUMN "phone" text;--> statement-breakpoint
ALTER TABLE "payment_proofs" ADD COLUMN "rejection" "payment_rejection";