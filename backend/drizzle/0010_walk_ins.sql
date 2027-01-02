CREATE TYPE "public"."payment_method" AS ENUM('CASH', 'UPI');--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN "paid_with" "payment_method";--> statement-breakpoint
-- Until now, only approved UPI payments set "paid_at".
UPDATE "bookings" SET "paid_with" = 'UPI' WHERE "paid_at" IS NOT NULL;
