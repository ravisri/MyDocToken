CREATE TABLE "visits" (
	"booking_id" uuid PRIMARY KEY NOT NULL,
	"weight_kg" numeric(5, 2),
	"bp_upper" integer,
	"bp_lower" integer,
	"notes" text,
	"saved_at" timestamp with time zone NOT NULL,
	"saved_by" uuid,
	CONSTRAINT "visits_weight_check" CHECK ("visits"."weight_kg" between 1 and 250),
	CONSTRAINT "visits_bp_check" CHECK (("visits"."bp_upper" is null and "visits"."bp_lower" is null) or ("visits"."bp_upper" is not null and "visits"."bp_lower" is not null and "visits"."bp_upper" between 40 and 260 and "visits"."bp_lower" between 20 and 200 and "visits"."bp_upper" > "visits"."bp_lower")),
	CONSTRAINT "visits_not_empty_check" CHECK ("visits"."weight_kg" is not null or "visits"."bp_upper" is not null or "visits"."notes" is not null)
);
--> statement-breakpoint
ALTER TABLE "visits" ADD CONSTRAINT "visits_booking_id_bookings_id_fk" FOREIGN KEY ("booking_id") REFERENCES "public"."bookings"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "visits" ADD CONSTRAINT "visits_saved_by_users_id_fk" FOREIGN KEY ("saved_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;