CREATE TABLE "tour_guide" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"photo" text DEFAULT '' NOT NULL,
	"title" text DEFAULT '' NOT NULL,
	"languages" text DEFAULT '' NOT NULL,
	"regions" text DEFAULT '' NOT NULL,
	"experience_years" integer,
	"summary" text DEFAULT '' NOT NULL,
	"bio" text DEFAULT '' NOT NULL,
	"en" jsonb,
	"visible" boolean DEFAULT true NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "tour_guide_slug_unique" UNIQUE("slug")
);
