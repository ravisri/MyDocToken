CREATE TABLE "clinic_drafts" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"is_owner_doctor" boolean NOT NULL,
	"doctor_name" text NOT NULL,
	"address" text NOT NULL,
	"area" text NOT NULL,
	"city" text NOT NULL,
	"latitude" double precision,
	"longitude" double precision,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "clinic_drafts_location_check" CHECK (("clinic_drafts"."latitude" is null) = ("clinic_drafts"."longitude" is null))
);
--> statement-breakpoint
ALTER TABLE "clinic_drafts" ADD CONSTRAINT "clinic_drafts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;