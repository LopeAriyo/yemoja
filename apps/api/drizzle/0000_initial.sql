CREATE TABLE "sessions" (
	"id" text PRIMARY KEY NOT NULL,
	"timezone" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
