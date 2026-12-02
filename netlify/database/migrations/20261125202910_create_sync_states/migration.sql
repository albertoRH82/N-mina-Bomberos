CREATE TABLE "sync_states" (
	"id" text PRIMARY KEY,
	"data" text NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
