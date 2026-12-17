CREATE TABLE "conversations" (
	"id" text PRIMARY KEY NOT NULL,
	"session_id" text NOT NULL,
	"title" text NOT NULL,
	"date" date NOT NULL,
	"state" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "entries" (
	"id" text PRIMARY KEY NOT NULL,
	"session_id" text NOT NULL,
	"date" date NOT NULL,
	"journal_id" text NOT NULL,
	"selections" jsonb NOT NULL,
	"note" text NOT NULL,
	"measures" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"moment" text,
	"helpful" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "journals" (
	"session_id" text NOT NULL,
	"template_id" text NOT NULL,
	"is_active" boolean NOT NULL,
	"hidden_options" jsonb NOT NULL,
	CONSTRAINT "journals_session_id_template_id_pk" PRIMARY KEY("session_id","template_id")
);
--> statement-breakpoint
CREATE TABLE "change_markers" (
	"id" text PRIMARY KEY NOT NULL,
	"session_id" text NOT NULL,
	"date" date NOT NULL,
	"kind" text NOT NULL,
	"action" text NOT NULL,
	"name" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "messages" (
	"id" text PRIMARY KEY NOT NULL,
	"conversation_id" text NOT NULL,
	"position" integer NOT NULL,
	"from" text NOT NULL,
	"text" text NOT NULL,
	"card" jsonb
);
--> statement-breakpoint
CREATE TABLE "pattern_mutes" (
	"session_id" text NOT NULL,
	"pattern_key" text NOT NULL,
	CONSTRAINT "pattern_mutes_session_id_pattern_key_pk" PRIMARY KEY("session_id","pattern_key")
);
--> statement-breakpoint
CREATE TABLE "period_days" (
	"period_id" text NOT NULL,
	"date" date NOT NULL,
	"flow" text NOT NULL,
	"collections" jsonb NOT NULL,
	"clots" boolean NOT NULL,
	CONSTRAINT "period_days_period_id_date_pk" PRIMARY KEY("period_id","date")
);
--> statement-breakpoint
CREATE TABLE "periods" (
	"id" text PRIMARY KEY NOT NULL,
	"session_id" text NOT NULL,
	"start_date" date NOT NULL,
	"end_date" date
);
--> statement-breakpoint
CREATE TABLE "reports" (
	"id" text PRIMARY KEY NOT NULL,
	"session_id" text NOT NULL,
	"from_date" date NOT NULL,
	"to_date" date NOT NULL,
	"sections" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" text PRIMARY KEY NOT NULL,
	"persona" jsonb NOT NULL,
	"timezone" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "suggestion_states" (
	"session_id" text NOT NULL,
	"key" text NOT NULL,
	"state" text NOT NULL,
	"until" date,
	CONSTRAINT "suggestion_states_session_id_key_pk" PRIMARY KEY("session_id","key")
);
--> statement-breakpoint
CREATE TABLE "tasks" (
	"id" text PRIMARY KEY NOT NULL,
	"session_id" text NOT NULL,
	"type" text NOT NULL,
	"title" text NOT NULL,
	"due_date" date NOT NULL,
	"recurrence" text NOT NULL,
	"status" text NOT NULL,
	"notes" text NOT NULL,
	"conversation_id" text
);
--> statement-breakpoint
CREATE TABLE "voice_notes" (
	"entry_id" text PRIMARY KEY NOT NULL,
	"transcript" text NOT NULL,
	"script_id" text
);
--> statement-breakpoint
ALTER TABLE "conversations" ADD CONSTRAINT "conversations_session_id_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "entries" ADD CONSTRAINT "entries_session_id_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "journals" ADD CONSTRAINT "journals_session_id_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "change_markers" ADD CONSTRAINT "change_markers_session_id_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_conversation_id_conversations_id_fk" FOREIGN KEY ("conversation_id") REFERENCES "public"."conversations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pattern_mutes" ADD CONSTRAINT "pattern_mutes_session_id_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "period_days" ADD CONSTRAINT "period_days_period_id_periods_id_fk" FOREIGN KEY ("period_id") REFERENCES "public"."periods"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "periods" ADD CONSTRAINT "periods_session_id_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reports" ADD CONSTRAINT "reports_session_id_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "suggestion_states" ADD CONSTRAINT "suggestion_states_session_id_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_session_id_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_conversation_id_conversations_id_fk" FOREIGN KEY ("conversation_id") REFERENCES "public"."conversations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "voice_notes" ADD CONSTRAINT "voice_notes_entry_id_entries_id_fk" FOREIGN KEY ("entry_id") REFERENCES "public"."entries"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "conversations_session_id_index" ON "conversations" USING btree ("session_id");--> statement-breakpoint
CREATE INDEX "entries_session_id_date_index" ON "entries" USING btree ("session_id","date");--> statement-breakpoint
CREATE INDEX "change_markers_session_id_index" ON "change_markers" USING btree ("session_id");--> statement-breakpoint
CREATE INDEX "messages_conversation_id_index" ON "messages" USING btree ("conversation_id");--> statement-breakpoint
CREATE INDEX "periods_session_id_index" ON "periods" USING btree ("session_id");--> statement-breakpoint
CREATE INDEX "reports_session_id_index" ON "reports" USING btree ("session_id");--> statement-breakpoint
CREATE INDEX "tasks_session_id_index" ON "tasks" USING btree ("session_id");