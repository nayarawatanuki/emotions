import type { MigrationInterface, QueryRunner } from 'typeorm';

export class PostgresBaseline1793520005000 implements MigrationInterface {
  readonly name = 'PostgresBaseline1793520005000';

  async up(runner: QueryRunner): Promise<void> {
    const options = runner.connection.options;
    if (options.type !== 'postgres' || !options.schema || !runner.isTransactionActive) {
      throw new Error('A migration requer um schema PostgreSQL e uma transação ativa.');
    }
    await runner.query(
      "SELECT set_config('search_path', quote_ident($1) || ', pg_catalog', true)",
      [options.schema],
    );
    await runner.query(baseline);
  }

  async down(): Promise<void> {
    throw new Error('O schema inicial deve ser revertido por restauração de backup.');
  }
}

const baseline = String.raw`
CREATE FUNCTION touch_updated_at() RETURNS trigger LANGUAGE plpgsql
SET search_path TO pg_catalog AS $body$
BEGIN
  NEW.updated_at := clock_timestamp();
  RETURN NEW;
END
$body$;

REVOKE ALL ON FUNCTION touch_updated_at() FROM PUBLIC;

CREATE TABLE "account_tokens" (
  "id" varchar(36) NOT NULL DEFAULT gen_random_uuid()::text,
  "created_at" timestamptz(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  "updated_at" timestamptz(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  "account_id" varchar(36) NOT NULL,
  "account_role" text NOT NULL DEFAULT 'professional' CHECK ("account_role" IN ('administrator','professional','child')),
  "issued_by_account_id" varchar(36) NOT NULL,
  "issued_by_role" text NOT NULL DEFAULT 'administrator' CHECK ("issued_by_role" IN ('administrator','professional','child')),
  "purpose" text NOT NULL CHECK ("purpose" IN ('activation','password_reset')),
  "token_digest" char(64) NOT NULL,
  "expires_at" timestamptz(6) NOT NULL,
  "consumed_at" timestamptz(6) DEFAULT NULL,
  "revoked_at" timestamptz(6) DEFAULT NULL,
  PRIMARY KEY ("id"),
  CONSTRAINT "uq_account_tokens_digest" UNIQUE ("token_digest"),
  CONSTRAINT "ck_account_tokens_digest_length" CHECK ((char_length("token_digest") = 64)),
  CONSTRAINT "ck_account_tokens_roles" CHECK (((("account_role" = 'professional') and ("issued_by_role" = 'administrator')) or (("account_role" = 'child') and ("issued_by_role" = 'professional') and ("purpose" = 'activation')))),
  CONSTRAINT "ck_account_tokens_times" CHECK ((("expires_at" > "created_at") and (("consumed_at" is null) or (("consumed_at" >= "created_at") and ("consumed_at" <= "expires_at"))) and (("revoked_at" is null) or ("revoked_at" >= "created_at")) and (("consumed_at" is null) or ("revoked_at" is null))))
);

ALTER TABLE "account_tokens" ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE "account_tokens" FROM PUBLIC;

CREATE TRIGGER "account_tokens_updated_at" BEFORE UPDATE ON "account_tokens" FOR EACH ROW WHEN (ROW(OLD."id", OLD."created_at", OLD."account_id", OLD."account_role", OLD."issued_by_account_id", OLD."issued_by_role", OLD."purpose", OLD."token_digest", OLD."expires_at", OLD."consumed_at", OLD."revoked_at") IS DISTINCT FROM ROW(NEW."id", NEW."created_at", NEW."account_id", NEW."account_role", NEW."issued_by_account_id", NEW."issued_by_role", NEW."purpose", NEW."token_digest", NEW."expires_at", NEW."consumed_at", NEW."revoked_at") AND OLD.updated_at IS NOT DISTINCT FROM NEW.updated_at) EXECUTE FUNCTION touch_updated_at();

CREATE TABLE "accounts" (
  "id" varchar(36) NOT NULL DEFAULT gen_random_uuid()::text,
  "created_at" timestamptz(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  "updated_at" timestamptz(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  "name" varchar(255) NOT NULL,
  "username" varchar(255) NOT NULL,
  "password_hash" varchar(255) DEFAULT NULL,
  "role" text NOT NULL CHECK ("role" IN ('administrator','professional','child')),
  "status" text NOT NULL DEFAULT 'pending' CHECK ("status" IN ('pending','active','suspended')),
  "last_signed_in_at" timestamptz(6) DEFAULT NULL,
  PRIMARY KEY ("id"),
  CONSTRAINT "uq_accounts_username" UNIQUE ("username"),
  CONSTRAINT "uq_accounts_id_role" UNIQUE ("id","role"),
  CONSTRAINT "ck_accounts_normalized_username" CHECK ((("username" COLLATE "C" = lower(trim("username")) COLLATE "C") and (char_length("username") > 0))),
  CONSTRAINT "ck_accounts_password_state" CHECK (((("password_hash" is null) and ("status" <> 'active')) or (("password_hash" is not null) and (char_length("password_hash") > 0))))
);

ALTER TABLE "accounts" ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE "accounts" FROM PUBLIC;

CREATE TRIGGER "accounts_updated_at" BEFORE UPDATE ON "accounts" FOR EACH ROW WHEN (ROW(OLD."id", OLD."created_at", OLD."name", OLD."username", OLD."password_hash", OLD."role", OLD."status", OLD."last_signed_in_at") IS DISTINCT FROM ROW(NEW."id", NEW."created_at", NEW."name", NEW."username", NEW."password_hash", NEW."role", NEW."status", NEW."last_signed_in_at") AND OLD.updated_at IS NOT DISTINCT FROM NEW.updated_at) EXECUTE FUNCTION touch_updated_at();

CREATE TABLE "activities" (
  "id" varchar(36) NOT NULL DEFAULT gen_random_uuid()::text,
  "created_at" timestamptz(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  "updated_at" timestamptz(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  "child_id" varchar(36) NOT NULL,
  "professional_id" varchar(36) NOT NULL,
  "name" varchar(255) NOT NULL,
  "emotion" varchar(255) NOT NULL,
  "image_file_id" varchar(36) NOT NULL,
  "status" text NOT NULL DEFAULT 'draft' CHECK ("status" IN ('draft','published','archived')),
  "support_image_file_id" varchar(36) DEFAULT NULL,
  "support_message" text,
  "archived_at" timestamptz(6) DEFAULT NULL,
  PRIMARY KEY ("id"),
  CONSTRAINT "uq_activities_id_owner" UNIQUE ("id","professional_id")
);

ALTER TABLE "activities" ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE "activities" FROM PUBLIC;

CREATE TRIGGER "activities_updated_at" BEFORE UPDATE ON "activities" FOR EACH ROW WHEN (ROW(OLD."id", OLD."created_at", OLD."child_id", OLD."professional_id", OLD."name", OLD."emotion", OLD."image_file_id", OLD."status", OLD."support_image_file_id", OLD."support_message", OLD."archived_at") IS DISTINCT FROM ROW(NEW."id", NEW."created_at", NEW."child_id", NEW."professional_id", NEW."name", NEW."emotion", NEW."image_file_id", NEW."status", NEW."support_image_file_id", NEW."support_message", NEW."archived_at") AND OLD.updated_at IS NOT DISTINCT FROM NEW.updated_at) EXECUTE FUNCTION touch_updated_at();

CREATE TABLE "activity_attempts" (
  "id" varchar(36) NOT NULL DEFAULT gen_random_uuid()::text,
  "created_at" timestamptz(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  "updated_at" timestamptz(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  "result_id" varchar(36) NOT NULL,
  "activity_id" varchar(36) NOT NULL,
  "selected_option_id" varchar(36) NOT NULL,
  "attempt_number" smallint NOT NULL CHECK ("attempt_number" BETWEEN 0 AND 255),
  "operation_id" varchar(36) NOT NULL,
  "started_at" timestamptz(6) NOT NULL,
  "answered_at" timestamptz(6) NOT NULL,
  "duration_seconds" numeric(20,0) NOT NULL CHECK ("duration_seconds" BETWEEN 0 AND 18446744073709551615),
  "timing_source" text NOT NULL CHECK ("timing_source" IN ('server_elapsed','client_active')),
  "is_correct" smallint NOT NULL,
  PRIMARY KEY ("id"),
  CONSTRAINT "uq_attempts_result_number" UNIQUE ("result_id","attempt_number"),
  CONSTRAINT "uq_attempts_operation" UNIQUE ("result_id","operation_id"),
  CONSTRAINT "ck_attempts_correct_boolean" CHECK (("is_correct" in (0,1))),
  CONSTRAINT "ck_attempts_dates" CHECK (("answered_at" >= "started_at")),
  CONSTRAINT "ck_attempts_number" CHECK (("attempt_number" between 1 and 3))
);

ALTER TABLE "activity_attempts" ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE "activity_attempts" FROM PUBLIC;

CREATE TRIGGER "activity_attempts_updated_at" BEFORE UPDATE ON "activity_attempts" FOR EACH ROW WHEN (ROW(OLD."id", OLD."created_at", OLD."result_id", OLD."activity_id", OLD."selected_option_id", OLD."attempt_number", OLD."operation_id", OLD."started_at", OLD."answered_at", OLD."duration_seconds", OLD."timing_source", OLD."is_correct") IS DISTINCT FROM ROW(NEW."id", NEW."created_at", NEW."result_id", NEW."activity_id", NEW."selected_option_id", NEW."attempt_number", NEW."operation_id", NEW."started_at", NEW."answered_at", NEW."duration_seconds", NEW."timing_source", NEW."is_correct") AND OLD.updated_at IS NOT DISTINCT FROM NEW.updated_at) EXECUTE FUNCTION touch_updated_at();

CREATE TABLE "activity_options" (
  "id" varchar(36) NOT NULL DEFAULT gen_random_uuid()::text,
  "created_at" timestamptz(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  "updated_at" timestamptz(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  "activity_id" varchar(36) NOT NULL,
  "position" smallint NOT NULL CHECK ("position" BETWEEN 0 AND 255),
  "label" varchar(255) NOT NULL,
  "is_correct" smallint NOT NULL DEFAULT '0',
  "correct_activity_id" varchar(36) GENERATED ALWAYS AS ((case when ("is_correct" = 1) then "activity_id" else NULL end)) STORED,
  PRIMARY KEY ("id"),
  CONSTRAINT "uq_options_activity_position" UNIQUE ("activity_id","position"),
  CONSTRAINT "uq_options_activity_id" UNIQUE ("activity_id","id"),
  CONSTRAINT "uq_options_one_correct" UNIQUE ("correct_activity_id"),
  CONSTRAINT "ck_options_correct_boolean" CHECK (("is_correct" in (0,1))),
  CONSTRAINT "ck_options_position" CHECK (("position" between 1 and 3))
);

ALTER TABLE "activity_options" ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE "activity_options" FROM PUBLIC;

CREATE TRIGGER "activity_options_updated_at" BEFORE UPDATE ON "activity_options" FOR EACH ROW WHEN (ROW(OLD."id", OLD."created_at", OLD."activity_id", OLD."position", OLD."label", OLD."is_correct") IS DISTINCT FROM ROW(NEW."id", NEW."created_at", NEW."activity_id", NEW."position", NEW."label", NEW."is_correct") AND OLD.updated_at IS NOT DISTINCT FROM NEW.updated_at) EXECUTE FUNCTION touch_updated_at();

CREATE TABLE "activity_results" (
  "id" varchar(36) NOT NULL DEFAULT gen_random_uuid()::text,
  "created_at" timestamptz(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  "updated_at" timestamptz(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  "activity_id" varchar(36) NOT NULL,
  "professional_id" varchar(36) NOT NULL,
  "sequence" bigint NOT NULL CHECK ("sequence" BETWEEN 0 AND 4294967295),
  "status" text NOT NULL DEFAULT 'ready' CHECK ("status" IN ('ready','in_progress','completed')),
  "started_at" timestamptz(6) DEFAULT NULL,
  "completed_at" timestamptz(6) DEFAULT NULL,
  "repeat_of_result_id" varchar(36) DEFAULT NULL,
  "reset_operation_id" varchar(36) DEFAULT NULL,
  "open_activity_id" varchar(36) GENERATED ALWAYS AS ((case when ("status" in ('ready','in_progress')) then "activity_id" else NULL end)) STORED,
  "outcome" text DEFAULT NULL CHECK ("outcome" IN ('correct','attempts_exhausted')),
  PRIMARY KEY ("id"),
  CONSTRAINT "uq_activity_results_id_activity" UNIQUE ("id","activity_id"),
  CONSTRAINT "uq_activity_results_sequence" UNIQUE ("activity_id","sequence"),
  CONSTRAINT "uq_activity_results_one_open" UNIQUE ("open_activity_id"),
  CONSTRAINT "uq_activity_results_reset_operation" UNIQUE ("activity_id","reset_operation_id"),
  CONSTRAINT "uq_activity_results_repeat_source" UNIQUE ("repeat_of_result_id"),
  CONSTRAINT "ck_activity_results_outcome" CHECK (((("status" = 'completed') and ("outcome" is not null)) or (("status" <> 'completed') and ("outcome" is null)))),
  CONSTRAINT "ck_activity_results_repeat" CHECK (((("sequence" = 1) and ("repeat_of_result_id" is null) and ("reset_operation_id" is null)) or (("sequence" > 1) and ("repeat_of_result_id" is not null) and ("reset_operation_id" is not null)))),
  CONSTRAINT "ck_activity_results_sequence" CHECK (("sequence" >= 1)),
  CONSTRAINT "ck_activity_results_timestamps" CHECK (((("status" = 'ready') and ("started_at" is null) and ("completed_at" is null)) or (("status" = 'in_progress') and ("started_at" is not null) and ("completed_at" is null)) or (("status" = 'completed') and ("started_at" is not null) and ("completed_at" is not null) and ("completed_at" >= "started_at"))))
);

ALTER TABLE "activity_results" ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE "activity_results" FROM PUBLIC;

CREATE TRIGGER "activity_results_updated_at" BEFORE UPDATE ON "activity_results" FOR EACH ROW WHEN (ROW(OLD."id", OLD."created_at", OLD."activity_id", OLD."professional_id", OLD."sequence", OLD."status", OLD."started_at", OLD."completed_at", OLD."repeat_of_result_id", OLD."reset_operation_id", OLD."outcome") IS DISTINCT FROM ROW(NEW."id", NEW."created_at", NEW."activity_id", NEW."professional_id", NEW."sequence", NEW."status", NEW."started_at", NEW."completed_at", NEW."repeat_of_result_id", NEW."reset_operation_id", NEW."outcome") AND OLD.updated_at IS NOT DISTINCT FROM NEW.updated_at) EXECUTE FUNCTION touch_updated_at();

CREATE TABLE "auth_rate_limits" (
  "id" varchar(36) NOT NULL DEFAULT gen_random_uuid()::text,
  "created_at" timestamptz(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  "updated_at" timestamptz(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  "scope" text NOT NULL CHECK ("scope" IN ('login_origin','login_origin_account','token_redemption')),
  "key_digest" char(64) NOT NULL,
  "window_started_at" timestamptz(6) NOT NULL,
  "window_expires_at" timestamptz(6) NOT NULL,
  "attempt_count" bigint NOT NULL DEFAULT '0' CHECK ("attempt_count" BETWEEN 0 AND 4294967295),
  "blocked_until" timestamptz(6) DEFAULT NULL,
  PRIMARY KEY ("id"),
  CONSTRAINT "uq_auth_rate_limits_scope_key" UNIQUE ("scope","key_digest"),
  CONSTRAINT "ck_auth_rate_limits_digest_length" CHECK ((char_length("key_digest") = 64)),
  CONSTRAINT "ck_auth_rate_limits_times" CHECK ((("window_expires_at" > "window_started_at") and (("blocked_until" is null) or ("blocked_until" >= "window_started_at"))))
);

ALTER TABLE "auth_rate_limits" ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE "auth_rate_limits" FROM PUBLIC;

CREATE TRIGGER "auth_rate_limits_updated_at" BEFORE UPDATE ON "auth_rate_limits" FOR EACH ROW WHEN (ROW(OLD."id", OLD."created_at", OLD."scope", OLD."key_digest", OLD."window_started_at", OLD."window_expires_at", OLD."attempt_count", OLD."blocked_until") IS DISTINCT FROM ROW(NEW."id", NEW."created_at", NEW."scope", NEW."key_digest", NEW."window_started_at", NEW."window_expires_at", NEW."attempt_count", NEW."blocked_until") AND OLD.updated_at IS NOT DISTINCT FROM NEW.updated_at) EXECUTE FUNCTION touch_updated_at();

CREATE TABLE "auth_sessions" (
  "id" varchar(36) NOT NULL DEFAULT gen_random_uuid()::text,
  "created_at" timestamptz(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  "updated_at" timestamptz(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  "account_id" varchar(36) NOT NULL,
  "session_digest" char(64) NOT NULL,
  "last_seen_at" timestamptz(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  "idle_expires_at" timestamptz(6) NOT NULL,
  "expires_at" timestamptz(6) NOT NULL,
  "revoked_at" timestamptz(6) DEFAULT NULL,
  PRIMARY KEY ("id"),
  CONSTRAINT "uq_auth_sessions_digest" UNIQUE ("session_digest"),
  CONSTRAINT "ck_auth_sessions_digest_length" CHECK ((char_length("session_digest") = 64)),
  CONSTRAINT "ck_auth_sessions_times" CHECK ((("last_seen_at" >= "created_at") and ("idle_expires_at" > "last_seen_at") and ("idle_expires_at" <= "expires_at") and ("expires_at" > "created_at") and (("revoked_at" is null) or ("revoked_at" >= "created_at"))))
);

ALTER TABLE "auth_sessions" ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE "auth_sessions" FROM PUBLIC;

CREATE TRIGGER "auth_sessions_updated_at" BEFORE UPDATE ON "auth_sessions" FOR EACH ROW WHEN (ROW(OLD."id", OLD."created_at", OLD."account_id", OLD."session_digest", OLD."last_seen_at", OLD."idle_expires_at", OLD."expires_at", OLD."revoked_at") IS DISTINCT FROM ROW(NEW."id", NEW."created_at", NEW."account_id", NEW."session_digest", NEW."last_seen_at", NEW."idle_expires_at", NEW."expires_at", NEW."revoked_at") AND OLD.updated_at IS NOT DISTINCT FROM NEW.updated_at) EXECUTE FUNCTION touch_updated_at();

CREATE TABLE "children" (
  "id" varchar(36) NOT NULL DEFAULT gen_random_uuid()::text,
  "created_at" timestamptz(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  "updated_at" timestamptz(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  "professional_id" varchar(36) NOT NULL,
  "account_id" varchar(36) NOT NULL,
  "account_role" text NOT NULL DEFAULT 'child' CHECK ("account_role" IN ('administrator','professional','child')),
  "treatment_active" smallint NOT NULL DEFAULT '0',
  "reported_level" varchar(255) DEFAULT NULL,
  "date_of_birth" date NOT NULL,
  "guardian_name" varchar(255) NOT NULL,
  "notes" text,
  "photo_file_id" varchar(36) DEFAULT NULL,
  "archived_at" timestamptz(6) DEFAULT NULL,
  PRIMARY KEY ("id"),
  CONSTRAINT "uq_children_account" UNIQUE ("account_id"),
  CONSTRAINT "uq_children_id_owner" UNIQUE ("id","professional_id"),
  CONSTRAINT "ck_children_role" CHECK (("account_role" = 'child')),
  CONSTRAINT "ck_children_treatment_boolean" CHECK (("treatment_active" in (0,1)))
);

ALTER TABLE "children" ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE "children" FROM PUBLIC;

CREATE TRIGGER "children_updated_at" BEFORE UPDATE ON "children" FOR EACH ROW WHEN (ROW(OLD."id", OLD."created_at", OLD."professional_id", OLD."account_id", OLD."account_role", OLD."treatment_active", OLD."reported_level", OLD."date_of_birth", OLD."guardian_name", OLD."notes", OLD."photo_file_id", OLD."archived_at") IS DISTINCT FROM ROW(NEW."id", NEW."created_at", NEW."professional_id", NEW."account_id", NEW."account_role", NEW."treatment_active", NEW."reported_level", NEW."date_of_birth", NEW."guardian_name", NEW."notes", NEW."photo_file_id", NEW."archived_at") AND OLD.updated_at IS NOT DISTINCT FROM NEW.updated_at) EXECUTE FUNCTION touch_updated_at();

CREATE TABLE "files" (
  "id" varchar(36) NOT NULL DEFAULT gen_random_uuid()::text,
  "created_at" timestamptz(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  "updated_at" timestamptz(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  "professional_id" varchar(36) NOT NULL,
  "storage_key" varchar(255) NOT NULL,
  "original_name" varchar(255) DEFAULT NULL,
  "media_type" varchar(100) NOT NULL,
  "size_bytes" numeric(20,0) NOT NULL CHECK ("size_bytes" BETWEEN 0 AND 18446744073709551615),
  "alternative_text" varchar(255) DEFAULT NULL,
  "archived_at" timestamptz(6) DEFAULT NULL,
  PRIMARY KEY ("id"),
  CONSTRAINT "uq_files_storage_key" UNIQUE ("storage_key"),
  CONSTRAINT "uq_files_id_owner" UNIQUE ("id","professional_id"),
  CONSTRAINT "ck_files_positive_size" CHECK (("size_bytes" > 0))
);

ALTER TABLE "files" ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE "files" FROM PUBLIC;

CREATE TRIGGER "files_updated_at" BEFORE UPDATE ON "files" FOR EACH ROW WHEN (ROW(OLD."id", OLD."created_at", OLD."professional_id", OLD."storage_key", OLD."original_name", OLD."media_type", OLD."size_bytes", OLD."alternative_text", OLD."archived_at") IS DISTINCT FROM ROW(NEW."id", NEW."created_at", NEW."professional_id", NEW."storage_key", NEW."original_name", NEW."media_type", NEW."size_bytes", NEW."alternative_text", NEW."archived_at") AND OLD.updated_at IS NOT DISTINCT FROM NEW.updated_at) EXECUTE FUNCTION touch_updated_at();

CREATE TABLE "professionals" (
  "id" varchar(36) NOT NULL DEFAULT gen_random_uuid()::text,
  "created_at" timestamptz(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  "updated_at" timestamptz(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  "account_id" varchar(36) NOT NULL,
  "account_role" text NOT NULL DEFAULT 'professional' CHECK ("account_role" IN ('administrator','professional','child')),
  "created_by_account_id" varchar(36) NOT NULL,
  "created_by_role" text NOT NULL DEFAULT 'administrator' CHECK ("created_by_role" IN ('administrator','professional','child')),
  "archived_at" timestamptz(6) DEFAULT NULL,
  PRIMARY KEY ("id"),
  CONSTRAINT "uq_professionals_account" UNIQUE ("account_id"),
  CONSTRAINT "ck_professionals_creator_role" CHECK (("created_by_role" = 'administrator')),
  CONSTRAINT "ck_professionals_role" CHECK (("account_role" = 'professional'))
);

ALTER TABLE "professionals" ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE "professionals" FROM PUBLIC;

CREATE TRIGGER "professionals_updated_at" BEFORE UPDATE ON "professionals" FOR EACH ROW WHEN (ROW(OLD."id", OLD."created_at", OLD."account_id", OLD."account_role", OLD."created_by_account_id", OLD."created_by_role", OLD."archived_at") IS DISTINCT FROM ROW(NEW."id", NEW."created_at", NEW."account_id", NEW."account_role", NEW."created_by_account_id", NEW."created_by_role", NEW."archived_at") AND OLD.updated_at IS NOT DISTINCT FROM NEW.updated_at) EXECUTE FUNCTION touch_updated_at();

CREATE TABLE "rewards" (
  "id" varchar(36) NOT NULL DEFAULT gen_random_uuid()::text,
  "created_at" timestamptz(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  "updated_at" timestamptz(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  "activity_id" varchar(36) NOT NULL,
  "professional_id" varchar(36) NOT NULL,
  "image_file_id" varchar(36) NOT NULL,
  "message" text NOT NULL,
  PRIMARY KEY ("id"),
  CONSTRAINT "uq_rewards_activity" UNIQUE ("activity_id")
);

ALTER TABLE "rewards" ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE "rewards" FROM PUBLIC;

CREATE TRIGGER "rewards_updated_at" BEFORE UPDATE ON "rewards" FOR EACH ROW WHEN (ROW(OLD."id", OLD."created_at", OLD."activity_id", OLD."professional_id", OLD."image_file_id", OLD."message") IS DISTINCT FROM ROW(NEW."id", NEW."created_at", NEW."activity_id", NEW."professional_id", NEW."image_file_id", NEW."message") AND OLD.updated_at IS NOT DISTINCT FROM NEW.updated_at) EXECUTE FUNCTION touch_updated_at();

CREATE TABLE "stored_image_bytes" (
  "file_id" varchar(36) NOT NULL,
  "image_bytes" bytea NOT NULL,
  PRIMARY KEY ("file_id"),
  CONSTRAINT "ck_stored_image_bytes_size" CHECK ((length("image_bytes") between 1 and 5242880))
);

ALTER TABLE "stored_image_bytes" ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE "stored_image_bytes" FROM PUBLIC;

CREATE INDEX "ix_account_tokens_account_purpose" ON "account_tokens" ("account_id","account_role","purpose");

CREATE INDEX "ix_account_tokens_issuer" ON "account_tokens" ("issued_by_account_id","issued_by_role");

CREATE INDEX "ix_account_tokens_expiry" ON "account_tokens" ("expires_at");

CREATE INDEX "ix_activities_child_owner" ON "activities" ("child_id","professional_id");

CREATE INDEX "ix_activities_image_owner" ON "activities" ("image_file_id","professional_id");

CREATE INDEX "ix_activities_support_owner" ON "activities" ("support_image_file_id","professional_id");

CREATE INDEX "ix_attempts_result_activity" ON "activity_attempts" ("result_id","activity_id");

CREATE INDEX "ix_attempts_activity_option" ON "activity_attempts" ("activity_id","selected_option_id");

CREATE INDEX "ix_activity_results_activity_owner" ON "activity_results" ("activity_id","professional_id");

CREATE INDEX "ix_activity_results_repeat_activity" ON "activity_results" ("repeat_of_result_id","activity_id");

CREATE INDEX "ix_auth_rate_limits_expiry" ON "auth_rate_limits" ("window_expires_at");

CREATE INDEX "ix_auth_rate_limits_blocked_until" ON "auth_rate_limits" ("blocked_until");

CREATE INDEX "ix_auth_sessions_account" ON "auth_sessions" ("account_id");

CREATE INDEX "ix_auth_sessions_expiry" ON "auth_sessions" ("expires_at");

CREATE INDEX "ix_auth_sessions_idle_expiry" ON "auth_sessions" ("idle_expires_at");

CREATE INDEX "ix_children_owner" ON "children" ("professional_id");

CREATE INDEX "ix_children_photo_owner" ON "children" ("photo_file_id","professional_id");

CREATE INDEX "fk_children_account_role" ON "children" ("account_id","account_role");

CREATE INDEX "ix_files_owner" ON "files" ("professional_id");

CREATE INDEX "ix_professionals_created_by" ON "professionals" ("created_by_account_id","created_by_role");

CREATE INDEX "fk_professionals_account_role" ON "professionals" ("account_id","account_role");

CREATE INDEX "ix_rewards_activity_owner" ON "rewards" ("activity_id","professional_id");

CREATE INDEX "ix_rewards_image_owner" ON "rewards" ("image_file_id","professional_id");

ALTER TABLE "account_tokens" ADD CONSTRAINT "fk_account_tokens_issuer" FOREIGN KEY ("issued_by_account_id", "issued_by_role") REFERENCES "accounts" ("id", "role") ON DELETE RESTRICT ON UPDATE RESTRICT;

ALTER TABLE "account_tokens" ADD CONSTRAINT "fk_account_tokens_professional" FOREIGN KEY ("account_id", "account_role") REFERENCES "accounts" ("id", "role") ON DELETE RESTRICT ON UPDATE RESTRICT;

ALTER TABLE "activities" ADD CONSTRAINT "fk_activities_child_owner" FOREIGN KEY ("child_id", "professional_id") REFERENCES "children" ("id", "professional_id") ON DELETE RESTRICT ON UPDATE RESTRICT;

ALTER TABLE "activities" ADD CONSTRAINT "fk_activities_image_owner" FOREIGN KEY ("image_file_id", "professional_id") REFERENCES "files" ("id", "professional_id") ON DELETE RESTRICT ON UPDATE RESTRICT;

ALTER TABLE "activities" ADD CONSTRAINT "fk_activities_support_owner" FOREIGN KEY ("support_image_file_id", "professional_id") REFERENCES "files" ("id", "professional_id") ON DELETE RESTRICT ON UPDATE RESTRICT;

ALTER TABLE "activity_attempts" ADD CONSTRAINT "fk_attempts_result_activity" FOREIGN KEY ("result_id", "activity_id") REFERENCES "activity_results" ("id", "activity_id") ON DELETE RESTRICT ON UPDATE RESTRICT;

ALTER TABLE "activity_attempts" ADD CONSTRAINT "fk_attempts_selected_option" FOREIGN KEY ("activity_id", "selected_option_id") REFERENCES "activity_options" ("activity_id", "id") ON DELETE RESTRICT ON UPDATE RESTRICT;

ALTER TABLE "activity_options" ADD CONSTRAINT "fk_options_activity" FOREIGN KEY ("activity_id") REFERENCES "activities" ("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

ALTER TABLE "activity_results" ADD CONSTRAINT "fk_activity_results_activity_owner" FOREIGN KEY ("activity_id", "professional_id") REFERENCES "activities" ("id", "professional_id") ON DELETE RESTRICT ON UPDATE RESTRICT;

ALTER TABLE "activity_results" ADD CONSTRAINT "fk_activity_results_repeat_activity" FOREIGN KEY ("repeat_of_result_id", "activity_id") REFERENCES "activity_results" ("id", "activity_id") ON DELETE RESTRICT ON UPDATE RESTRICT;

ALTER TABLE "auth_sessions" ADD CONSTRAINT "fk_auth_sessions_account" FOREIGN KEY ("account_id") REFERENCES "accounts" ("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

ALTER TABLE "children" ADD CONSTRAINT "fk_children_account_role" FOREIGN KEY ("account_id", "account_role") REFERENCES "accounts" ("id", "role") ON DELETE RESTRICT ON UPDATE RESTRICT;

ALTER TABLE "children" ADD CONSTRAINT "fk_children_photo_owner" FOREIGN KEY ("photo_file_id", "professional_id") REFERENCES "files" ("id", "professional_id") ON DELETE RESTRICT ON UPDATE RESTRICT;

ALTER TABLE "children" ADD CONSTRAINT "fk_children_professional" FOREIGN KEY ("professional_id") REFERENCES "professionals" ("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

ALTER TABLE "files" ADD CONSTRAINT "fk_files_professional" FOREIGN KEY ("professional_id") REFERENCES "professionals" ("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

ALTER TABLE "professionals" ADD CONSTRAINT "fk_professionals_account_role" FOREIGN KEY ("account_id", "account_role") REFERENCES "accounts" ("id", "role") ON DELETE RESTRICT ON UPDATE RESTRICT;

ALTER TABLE "professionals" ADD CONSTRAINT "fk_professionals_created_by_admin" FOREIGN KEY ("created_by_account_id", "created_by_role") REFERENCES "accounts" ("id", "role") ON DELETE RESTRICT ON UPDATE RESTRICT;

ALTER TABLE "rewards" ADD CONSTRAINT "fk_rewards_activity_owner" FOREIGN KEY ("activity_id", "professional_id") REFERENCES "activities" ("id", "professional_id") ON DELETE RESTRICT ON UPDATE RESTRICT;

ALTER TABLE "rewards" ADD CONSTRAINT "fk_rewards_image_owner" FOREIGN KEY ("image_file_id", "professional_id") REFERENCES "files" ("id", "professional_id") ON DELETE RESTRICT ON UPDATE RESTRICT;

ALTER TABLE "stored_image_bytes" ADD CONSTRAINT "fk_stored_image_bytes_file" FOREIGN KEY ("file_id") REFERENCES "files" ("id") ON DELETE RESTRICT ON UPDATE RESTRICT;
`;
