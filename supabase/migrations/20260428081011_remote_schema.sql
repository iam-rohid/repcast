


SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;


COMMENT ON SCHEMA "public" IS 'standard public schema';



CREATE EXTENSION IF NOT EXISTS "pg_graphql" WITH SCHEMA "graphql";






CREATE EXTENSION IF NOT EXISTS "pg_stat_statements" WITH SCHEMA "extensions";






CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA "extensions";






CREATE EXTENSION IF NOT EXISTS "supabase_vault" WITH SCHEMA "vault";






CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA "extensions";






CREATE TYPE "public"."distance_unit_type" AS ENUM (
    'km',
    'mi',
    'm'
);


ALTER TYPE "public"."distance_unit_type" OWNER TO "postgres";


CREATE TYPE "public"."exercise_input_type" AS ENUM (
    'weight_reps',
    'reps_only',
    'duration',
    'distance_duration',
    'weight_duration'
);


ALTER TYPE "public"."exercise_input_type" OWNER TO "postgres";


CREATE TYPE "public"."force_type" AS ENUM (
    'pull',
    'push',
    'static'
);


ALTER TYPE "public"."force_type" OWNER TO "postgres";


CREATE TYPE "public"."level_type" AS ENUM (
    'beginner',
    'intermediate',
    'expert'
);


ALTER TYPE "public"."level_type" OWNER TO "postgres";


CREATE TYPE "public"."mechanic_type" AS ENUM (
    'compound',
    'isolation'
);


ALTER TYPE "public"."mechanic_type" OWNER TO "postgres";


CREATE TYPE "public"."muscle_type" AS ENUM (
    'abdominals',
    'hamstrings',
    'adductors',
    'quadriceps',
    'biceps',
    'shoulders',
    'chest',
    'middle_back',
    'calves',
    'glutes',
    'lower_back',
    'lats',
    'triceps',
    'traps',
    'forearms',
    'neck',
    'abductors'
);


ALTER TYPE "public"."muscle_type" OWNER TO "postgres";


CREATE TYPE "public"."weight_unit_type" AS ENUM (
    'kg',
    'lbs'
);


ALTER TYPE "public"."weight_unit_type" OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."handle_new_user"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
begin
  insert into public.profiles (id, display_name, image_url)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data->>'full_name',
      new.raw_user_meta_data->>'name',
      null
    ),
    coalesce(
      new.raw_user_meta_data->>'avatar_url',
      new.raw_user_meta_data->>'picture',
      null
    )
  );
  return new;
end;
$$;


ALTER FUNCTION "public"."handle_new_user"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."rls_auto_enable"() RETURNS "event_trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'pg_catalog'
    AS $$
DECLARE
  cmd record;
BEGIN
  FOR cmd IN
    SELECT *
    FROM pg_event_trigger_ddl_commands()
    WHERE command_tag IN ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
      AND object_type IN ('table','partitioned table')
  LOOP
     IF cmd.schema_name IS NOT NULL AND cmd.schema_name IN ('public') AND cmd.schema_name NOT IN ('pg_catalog','information_schema') AND cmd.schema_name NOT LIKE 'pg_toast%' AND cmd.schema_name NOT LIKE 'pg_temp%' THEN
      BEGIN
        EXECUTE format('alter table if exists %s enable row level security', cmd.object_identity);
        RAISE LOG 'rls_auto_enable: enabled RLS on %', cmd.object_identity;
      EXCEPTION
        WHEN OTHERS THEN
          RAISE LOG 'rls_auto_enable: failed to enable RLS on %', cmd.object_identity;
      END;
     ELSE
        RAISE LOG 'rls_auto_enable: skip % (either system schema or not in enforced list: %.)', cmd.object_identity, cmd.schema_name;
     END IF;
  END LOOP;
END;
$$;


ALTER FUNCTION "public"."rls_auto_enable"() OWNER TO "postgres";

SET default_tablespace = '';

SET default_table_access_method = "heap";


CREATE TABLE IF NOT EXISTS "public"."exercise_aliases" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "last_used_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "profile_id" "uuid" NOT NULL,
    "exercise_id" "uuid" NOT NULL,
    "alias" "text" NOT NULL,
    "use_count" integer DEFAULT 1 NOT NULL
);


ALTER TABLE "public"."exercise_aliases" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."exercises" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "slug" "text",
    "name" "text" NOT NULL,
    "force" "public"."force_type",
    "level" "public"."level_type" NOT NULL,
    "mechanic" "public"."mechanic_type",
    "equipment" "text",
    "primary_muscles" "text"[] NOT NULL,
    "secondary_muscles" "text"[] NOT NULL,
    "instructions" "text"[] NOT NULL,
    "category" "text" NOT NULL,
    "description" "text",
    "tips" "text"[],
    "profile_id" "uuid",
    "input_type" "public"."exercise_input_type" DEFAULT 'weight_reps'::"public"."exercise_input_type" NOT NULL
);


ALTER TABLE "public"."exercises" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."folders" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "profile_id" "uuid" NOT NULL,
    "name" "text" NOT NULL,
    "order" smallint NOT NULL
);


ALTER TABLE "public"."folders" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."profiles" (
    "id" "uuid" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "display_name" "text",
    "image_url" "text",
    "preferred_weight_unit" "public"."weight_unit_type" DEFAULT 'kg'::"public"."weight_unit_type" NOT NULL,
    "preferred_distance_unit" "public"."distance_unit_type" DEFAULT 'km'::"public"."distance_unit_type" NOT NULL
);


ALTER TABLE "public"."profiles" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."template_exercise_sets" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "template_exercise_id" "uuid" NOT NULL,
    "order" smallint NOT NULL,
    "reps" smallint,
    "weight" real,
    "duration_sec" integer,
    "distance" real,
    "weight_unit" "public"."weight_unit_type",
    "distance_unit" "public"."distance_unit_type"
);


ALTER TABLE "public"."template_exercise_sets" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."template_exercises" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "template_id" "uuid" NOT NULL,
    "exercise_id" "uuid" NOT NULL,
    "order" smallint NOT NULL
);


ALTER TABLE "public"."template_exercises" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."templates" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "profile_id" "uuid" NOT NULL,
    "name" "text" NOT NULL,
    "description" "text",
    "folder_id" "uuid",
    "order" smallint NOT NULL
);


ALTER TABLE "public"."templates" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."workout_exercise_sets" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "workout_exercise_id" "uuid" NOT NULL,
    "order" smallint NOT NULL,
    "completed_at" timestamp with time zone,
    "reps" smallint,
    "weight" real,
    "distance" real,
    "duration_sec" integer,
    "weight_unit" "public"."weight_unit_type",
    "distance_unit" "public"."distance_unit_type"
);


ALTER TABLE "public"."workout_exercise_sets" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."workout_exercises" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "workout_id" "uuid" NOT NULL,
    "exercise_id" "uuid" NOT NULL,
    "notes" "text",
    "order" smallint NOT NULL
);


ALTER TABLE "public"."workout_exercises" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."workouts" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "profile_id" "uuid" NOT NULL,
    "notes" "text",
    "started_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "completed_at" timestamp with time zone,
    "template_id" "uuid"
);


ALTER TABLE "public"."workouts" OWNER TO "postgres";


ALTER TABLE ONLY "public"."exercise_aliases"
    ADD CONSTRAINT "exercise_aliases_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."exercises"
    ADD CONSTRAINT "exercises_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."exercises"
    ADD CONSTRAINT "exercises_slug_key" UNIQUE ("slug");



ALTER TABLE ONLY "public"."folders"
    ADD CONSTRAINT "folders_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."template_exercise_sets"
    ADD CONSTRAINT "template_exercise_sets_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."template_exercises"
    ADD CONSTRAINT "template_exercises_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."templates"
    ADD CONSTRAINT "templates_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."workout_exercise_sets"
    ADD CONSTRAINT "workout_exercise_sets_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."workout_exercises"
    ADD CONSTRAINT "workout_exercises_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."workouts"
    ADD CONSTRAINT "workouts_pkey" PRIMARY KEY ("id");



CREATE UNIQUE INDEX "exercise_aliases_unique_idx" ON "public"."exercise_aliases" USING "btree" ("profile_id", "exercise_id", "lower"("alias"));



CREATE UNIQUE INDEX "workouts_one_active_per_user_idx" ON "public"."workouts" USING "btree" ("profile_id") WHERE ("completed_at" IS NULL);



ALTER TABLE ONLY "public"."exercise_aliases"
    ADD CONSTRAINT "exercise_aliases_exercise_id_fkey" FOREIGN KEY ("exercise_id") REFERENCES "public"."exercises"("id") ON UPDATE CASCADE ON DELETE CASCADE;



ALTER TABLE ONLY "public"."exercise_aliases"
    ADD CONSTRAINT "exercise_aliases_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON UPDATE CASCADE ON DELETE CASCADE;



ALTER TABLE ONLY "public"."exercises"
    ADD CONSTRAINT "exercises_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON UPDATE CASCADE ON DELETE CASCADE;



ALTER TABLE ONLY "public"."folders"
    ADD CONSTRAINT "folders_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON UPDATE CASCADE ON DELETE CASCADE;



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_id_fkey" FOREIGN KEY ("id") REFERENCES "auth"."users"("id") ON UPDATE CASCADE ON DELETE CASCADE;



ALTER TABLE ONLY "public"."template_exercise_sets"
    ADD CONSTRAINT "template_exercise_sets_template_exercise_id_fkey" FOREIGN KEY ("template_exercise_id") REFERENCES "public"."template_exercises"("id") ON UPDATE CASCADE ON DELETE CASCADE;



ALTER TABLE ONLY "public"."template_exercises"
    ADD CONSTRAINT "template_exercises_exercise_id_fkey" FOREIGN KEY ("exercise_id") REFERENCES "public"."exercises"("id") ON UPDATE CASCADE ON DELETE CASCADE;



ALTER TABLE ONLY "public"."template_exercises"
    ADD CONSTRAINT "template_exercises_template_id_fkey" FOREIGN KEY ("template_id") REFERENCES "public"."templates"("id") ON UPDATE CASCADE ON DELETE CASCADE;



ALTER TABLE ONLY "public"."templates"
    ADD CONSTRAINT "templates_folder_id_fkey" FOREIGN KEY ("folder_id") REFERENCES "public"."folders"("id") ON UPDATE CASCADE ON DELETE SET NULL;



ALTER TABLE ONLY "public"."templates"
    ADD CONSTRAINT "templates_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON UPDATE CASCADE ON DELETE CASCADE;



ALTER TABLE ONLY "public"."workout_exercise_sets"
    ADD CONSTRAINT "workout_exercise_sets_workout_exercise_id_fkey" FOREIGN KEY ("workout_exercise_id") REFERENCES "public"."workout_exercises"("id") ON UPDATE CASCADE ON DELETE CASCADE;



ALTER TABLE ONLY "public"."workout_exercises"
    ADD CONSTRAINT "workout_exercises_exercise_id_fkey" FOREIGN KEY ("exercise_id") REFERENCES "public"."exercises"("id") ON UPDATE CASCADE ON DELETE CASCADE;



ALTER TABLE ONLY "public"."workout_exercises"
    ADD CONSTRAINT "workout_exercises_workout_id_fkey" FOREIGN KEY ("workout_id") REFERENCES "public"."workouts"("id") ON UPDATE CASCADE ON DELETE CASCADE;



ALTER TABLE ONLY "public"."workouts"
    ADD CONSTRAINT "workouts_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON UPDATE CASCADE ON DELETE CASCADE;



ALTER TABLE ONLY "public"."workouts"
    ADD CONSTRAINT "workouts_template_id_fkey" FOREIGN KEY ("template_id") REFERENCES "public"."templates"("id") ON UPDATE CASCADE ON DELETE SET NULL;



ALTER TABLE "public"."exercise_aliases" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."exercises" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "exercises_select_public_profile_or_own" ON "public"."exercises" FOR SELECT TO "authenticated" USING ((("profile_id" IS NULL) OR ("profile_id" = "auth"."uid"())));



ALTER TABLE "public"."folders" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "folders_delete_own" ON "public"."folders" FOR DELETE TO "authenticated" USING (("profile_id" = "auth"."uid"()));



CREATE POLICY "folders_insert_own" ON "public"."folders" FOR INSERT TO "authenticated" WITH CHECK (("profile_id" = "auth"."uid"()));



CREATE POLICY "folders_select_own" ON "public"."folders" FOR SELECT TO "authenticated" USING (("profile_id" = "auth"."uid"()));



CREATE POLICY "folders_update_own" ON "public"."folders" FOR UPDATE TO "authenticated" USING (("profile_id" = "auth"."uid"())) WITH CHECK (("profile_id" = "auth"."uid"()));



ALTER TABLE "public"."profiles" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "profiles_select_own" ON "public"."profiles" FOR SELECT TO "authenticated" USING (("id" = "auth"."uid"()));



CREATE POLICY "profiles_update_own" ON "public"."profiles" FOR UPDATE TO "authenticated" USING (("id" = "auth"."uid"())) WITH CHECK (("id" = "auth"."uid"()));



ALTER TABLE "public"."template_exercise_sets" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "template_exercise_sets_delete_own_templates" ON "public"."template_exercise_sets" FOR DELETE TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM ("public"."template_exercises" "te"
     JOIN "public"."templates" "t" ON (("t"."id" = "te"."template_id")))
  WHERE (("te"."id" = "template_exercise_sets"."template_exercise_id") AND ("t"."profile_id" = "auth"."uid"())))));



CREATE POLICY "template_exercise_sets_insert_own_templates" ON "public"."template_exercise_sets" FOR INSERT TO "authenticated" WITH CHECK ((EXISTS ( SELECT 1
   FROM ("public"."template_exercises" "te"
     JOIN "public"."templates" "t" ON (("t"."id" = "te"."template_id")))
  WHERE (("te"."id" = "template_exercise_sets"."template_exercise_id") AND ("t"."profile_id" = "auth"."uid"())))));



CREATE POLICY "template_exercise_sets_select_own_templates" ON "public"."template_exercise_sets" FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM ("public"."template_exercises" "te"
     JOIN "public"."templates" "t" ON (("t"."id" = "te"."template_id")))
  WHERE (("te"."id" = "template_exercise_sets"."template_exercise_id") AND ("t"."profile_id" = "auth"."uid"())))));



CREATE POLICY "template_exercise_sets_update_own_templates" ON "public"."template_exercise_sets" FOR UPDATE TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM ("public"."template_exercises" "te"
     JOIN "public"."templates" "t" ON (("t"."id" = "te"."template_id")))
  WHERE (("te"."id" = "template_exercise_sets"."template_exercise_id") AND ("t"."profile_id" = "auth"."uid"()))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM ("public"."template_exercises" "te"
     JOIN "public"."templates" "t" ON (("t"."id" = "te"."template_id")))
  WHERE (("te"."id" = "template_exercise_sets"."template_exercise_id") AND ("t"."profile_id" = "auth"."uid"())))));



ALTER TABLE "public"."template_exercises" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "template_exercises_delete_own_templates" ON "public"."template_exercises" FOR DELETE TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."templates" "t"
  WHERE (("t"."id" = "template_exercises"."template_id") AND ("t"."profile_id" = "auth"."uid"())))));



CREATE POLICY "template_exercises_insert_own_templates" ON "public"."template_exercises" FOR INSERT TO "authenticated" WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."templates" "t"
  WHERE (("t"."id" = "template_exercises"."template_id") AND ("t"."profile_id" = "auth"."uid"())))));



CREATE POLICY "template_exercises_select_own_templates" ON "public"."template_exercises" FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."templates" "t"
  WHERE (("t"."id" = "template_exercises"."template_id") AND ("t"."profile_id" = "auth"."uid"())))));



CREATE POLICY "template_exercises_update_own_templates" ON "public"."template_exercises" FOR UPDATE TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."templates" "t"
  WHERE (("t"."id" = "template_exercises"."template_id") AND ("t"."profile_id" = "auth"."uid"()))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."templates" "t"
  WHERE (("t"."id" = "template_exercises"."template_id") AND ("t"."profile_id" = "auth"."uid"())))));



ALTER TABLE "public"."templates" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "templates_delete_own" ON "public"."templates" FOR DELETE TO "authenticated" USING (("profile_id" = "auth"."uid"()));



CREATE POLICY "templates_insert_own" ON "public"."templates" FOR INSERT TO "authenticated" WITH CHECK ((("profile_id" = "auth"."uid"()) AND (("folder_id" IS NULL) OR (EXISTS ( SELECT 1
   FROM "public"."folders" "f"
  WHERE (("f"."id" = "templates"."folder_id") AND ("f"."profile_id" = "auth"."uid"())))))));



CREATE POLICY "templates_select_own" ON "public"."templates" FOR SELECT TO "authenticated" USING (("profile_id" = "auth"."uid"()));



CREATE POLICY "templates_update_own" ON "public"."templates" FOR UPDATE TO "authenticated" USING ((("profile_id" = "auth"."uid"()) AND (("folder_id" IS NULL) OR (EXISTS ( SELECT 1
   FROM "public"."folders" "f"
  WHERE (("f"."id" = "templates"."folder_id") AND ("f"."profile_id" = "auth"."uid"()))))))) WITH CHECK ((("profile_id" = "auth"."uid"()) AND (("folder_id" IS NULL) OR (EXISTS ( SELECT 1
   FROM "public"."folders" "f"
  WHERE (("f"."id" = "templates"."folder_id") AND ("f"."profile_id" = "auth"."uid"())))))));



ALTER TABLE "public"."workout_exercise_sets" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "workout_exercise_sets_delete_own" ON "public"."workout_exercise_sets" FOR DELETE TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM ("public"."workout_exercises" "we"
     JOIN "public"."workouts" "w" ON (("w"."id" = "we"."workout_id")))
  WHERE (("we"."id" = "workout_exercise_sets"."workout_exercise_id") AND ("w"."profile_id" = "auth"."uid"())))));



CREATE POLICY "workout_exercise_sets_insert_own" ON "public"."workout_exercise_sets" FOR INSERT TO "authenticated" WITH CHECK ((EXISTS ( SELECT 1
   FROM ("public"."workout_exercises" "we"
     JOIN "public"."workouts" "w" ON (("w"."id" = "we"."workout_id")))
  WHERE (("we"."id" = "workout_exercise_sets"."workout_exercise_id") AND ("w"."profile_id" = "auth"."uid"())))));



CREATE POLICY "workout_exercise_sets_select_own" ON "public"."workout_exercise_sets" FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM ("public"."workout_exercises" "we"
     JOIN "public"."workouts" "w" ON (("w"."id" = "we"."workout_id")))
  WHERE (("we"."id" = "workout_exercise_sets"."workout_exercise_id") AND ("w"."profile_id" = "auth"."uid"())))));



CREATE POLICY "workout_exercise_sets_update_own" ON "public"."workout_exercise_sets" FOR UPDATE TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM ("public"."workout_exercises" "we"
     JOIN "public"."workouts" "w" ON (("w"."id" = "we"."workout_id")))
  WHERE (("we"."id" = "workout_exercise_sets"."workout_exercise_id") AND ("w"."profile_id" = "auth"."uid"()))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM ("public"."workout_exercises" "we"
     JOIN "public"."workouts" "w" ON (("w"."id" = "we"."workout_id")))
  WHERE (("we"."id" = "workout_exercise_sets"."workout_exercise_id") AND ("w"."profile_id" = "auth"."uid"())))));



ALTER TABLE "public"."workout_exercises" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "workout_exercises_delete_own" ON "public"."workout_exercises" FOR DELETE TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."workouts" "w"
  WHERE (("w"."id" = "workout_exercises"."workout_id") AND ("w"."profile_id" = "auth"."uid"())))));



CREATE POLICY "workout_exercises_insert_own" ON "public"."workout_exercises" FOR INSERT TO "authenticated" WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."workouts" "w"
  WHERE (("w"."id" = "workout_exercises"."workout_id") AND ("w"."profile_id" = "auth"."uid"())))));



CREATE POLICY "workout_exercises_select_own" ON "public"."workout_exercises" FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."workouts" "w"
  WHERE (("w"."id" = "workout_exercises"."workout_id") AND ("w"."profile_id" = "auth"."uid"())))));



CREATE POLICY "workout_exercises_update_own" ON "public"."workout_exercises" FOR UPDATE TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."workouts" "w"
  WHERE (("w"."id" = "workout_exercises"."workout_id") AND ("w"."profile_id" = "auth"."uid"()))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."workouts" "w"
  WHERE (("w"."id" = "workout_exercises"."workout_id") AND ("w"."profile_id" = "auth"."uid"())))));



ALTER TABLE "public"."workouts" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "workouts_delete_own" ON "public"."workouts" FOR DELETE TO "authenticated" USING (("profile_id" = "auth"."uid"()));



CREATE POLICY "workouts_insert_own" ON "public"."workouts" FOR INSERT TO "authenticated" WITH CHECK (("profile_id" = "auth"."uid"()));



CREATE POLICY "workouts_select_own" ON "public"."workouts" FOR SELECT TO "authenticated" USING (("profile_id" = "auth"."uid"()));



CREATE POLICY "workouts_update_own" ON "public"."workouts" FOR UPDATE TO "authenticated" USING (("profile_id" = "auth"."uid"())) WITH CHECK (("profile_id" = "auth"."uid"()));





ALTER PUBLICATION "supabase_realtime" OWNER TO "postgres";


GRANT USAGE ON SCHEMA "public" TO "postgres";
GRANT USAGE ON SCHEMA "public" TO "anon";
GRANT USAGE ON SCHEMA "public" TO "authenticated";
GRANT USAGE ON SCHEMA "public" TO "service_role";

























































































































































GRANT ALL ON FUNCTION "public"."handle_new_user"() TO "anon";
GRANT ALL ON FUNCTION "public"."handle_new_user"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."handle_new_user"() TO "service_role";



GRANT ALL ON FUNCTION "public"."rls_auto_enable"() TO "anon";
GRANT ALL ON FUNCTION "public"."rls_auto_enable"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."rls_auto_enable"() TO "service_role";


















GRANT ALL ON TABLE "public"."exercise_aliases" TO "anon";
GRANT ALL ON TABLE "public"."exercise_aliases" TO "authenticated";
GRANT ALL ON TABLE "public"."exercise_aliases" TO "service_role";



GRANT ALL ON TABLE "public"."exercises" TO "anon";
GRANT ALL ON TABLE "public"."exercises" TO "authenticated";
GRANT ALL ON TABLE "public"."exercises" TO "service_role";



GRANT ALL ON TABLE "public"."folders" TO "anon";
GRANT ALL ON TABLE "public"."folders" TO "authenticated";
GRANT ALL ON TABLE "public"."folders" TO "service_role";



GRANT ALL ON TABLE "public"."profiles" TO "anon";
GRANT ALL ON TABLE "public"."profiles" TO "authenticated";
GRANT ALL ON TABLE "public"."profiles" TO "service_role";



GRANT ALL ON TABLE "public"."template_exercise_sets" TO "anon";
GRANT ALL ON TABLE "public"."template_exercise_sets" TO "authenticated";
GRANT ALL ON TABLE "public"."template_exercise_sets" TO "service_role";



GRANT ALL ON TABLE "public"."template_exercises" TO "anon";
GRANT ALL ON TABLE "public"."template_exercises" TO "authenticated";
GRANT ALL ON TABLE "public"."template_exercises" TO "service_role";



GRANT ALL ON TABLE "public"."templates" TO "anon";
GRANT ALL ON TABLE "public"."templates" TO "authenticated";
GRANT ALL ON TABLE "public"."templates" TO "service_role";



GRANT ALL ON TABLE "public"."workout_exercise_sets" TO "anon";
GRANT ALL ON TABLE "public"."workout_exercise_sets" TO "authenticated";
GRANT ALL ON TABLE "public"."workout_exercise_sets" TO "service_role";



GRANT ALL ON TABLE "public"."workout_exercises" TO "anon";
GRANT ALL ON TABLE "public"."workout_exercises" TO "authenticated";
GRANT ALL ON TABLE "public"."workout_exercises" TO "service_role";



GRANT ALL ON TABLE "public"."workouts" TO "anon";
GRANT ALL ON TABLE "public"."workouts" TO "authenticated";
GRANT ALL ON TABLE "public"."workouts" TO "service_role";









ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "service_role";



































drop extension if exists "pg_net";

drop policy "template_exercise_sets_delete_own_templates" on "public"."template_exercise_sets";

drop policy "template_exercise_sets_insert_own_templates" on "public"."template_exercise_sets";

drop policy "template_exercise_sets_select_own_templates" on "public"."template_exercise_sets";

drop policy "template_exercise_sets_update_own_templates" on "public"."template_exercise_sets";

drop policy "template_exercises_delete_own_templates" on "public"."template_exercises";

drop policy "template_exercises_insert_own_templates" on "public"."template_exercises";

drop policy "template_exercises_select_own_templates" on "public"."template_exercises";

drop policy "template_exercises_update_own_templates" on "public"."template_exercises";

drop policy "templates_insert_own" on "public"."templates";

drop policy "templates_update_own" on "public"."templates";

drop policy "workout_exercise_sets_delete_own" on "public"."workout_exercise_sets";

drop policy "workout_exercise_sets_insert_own" on "public"."workout_exercise_sets";

drop policy "workout_exercise_sets_select_own" on "public"."workout_exercise_sets";

drop policy "workout_exercise_sets_update_own" on "public"."workout_exercise_sets";

drop policy "workout_exercises_delete_own" on "public"."workout_exercises";

drop policy "workout_exercises_insert_own" on "public"."workout_exercises";

drop policy "workout_exercises_select_own" on "public"."workout_exercises";

drop policy "workout_exercises_update_own" on "public"."workout_exercises";

alter table "public"."exercise_aliases" drop constraint "exercise_aliases_exercise_id_fkey";

alter table "public"."exercise_aliases" drop constraint "exercise_aliases_profile_id_fkey";

alter table "public"."exercises" drop constraint "exercises_profile_id_fkey";

alter table "public"."folders" drop constraint "folders_profile_id_fkey";

alter table "public"."template_exercise_sets" drop constraint "template_exercise_sets_template_exercise_id_fkey";

alter table "public"."template_exercises" drop constraint "template_exercises_exercise_id_fkey";

alter table "public"."template_exercises" drop constraint "template_exercises_template_id_fkey";

alter table "public"."templates" drop constraint "templates_folder_id_fkey";

alter table "public"."templates" drop constraint "templates_profile_id_fkey";

alter table "public"."workout_exercise_sets" drop constraint "workout_exercise_sets_workout_exercise_id_fkey";

alter table "public"."workout_exercises" drop constraint "workout_exercises_exercise_id_fkey";

alter table "public"."workout_exercises" drop constraint "workout_exercises_workout_id_fkey";

alter table "public"."workouts" drop constraint "workouts_profile_id_fkey";

alter table "public"."workouts" drop constraint "workouts_template_id_fkey";

alter table "public"."exercises" alter column "force" set data type public.force_type using "force"::text::public.force_type;

alter table "public"."exercises" alter column "input_type" set default 'weight_reps'::public.exercise_input_type;

alter table "public"."exercises" alter column "input_type" set data type public.exercise_input_type using "input_type"::text::public.exercise_input_type;

alter table "public"."exercises" alter column "level" set data type public.level_type using "level"::text::public.level_type;

alter table "public"."exercises" alter column "mechanic" set data type public.mechanic_type using "mechanic"::text::public.mechanic_type;

alter table "public"."profiles" alter column "preferred_distance_unit" set default 'km'::public.distance_unit_type;

alter table "public"."profiles" alter column "preferred_distance_unit" set data type public.distance_unit_type using "preferred_distance_unit"::text::public.distance_unit_type;

alter table "public"."profiles" alter column "preferred_weight_unit" set default 'kg'::public.weight_unit_type;

alter table "public"."profiles" alter column "preferred_weight_unit" set data type public.weight_unit_type using "preferred_weight_unit"::text::public.weight_unit_type;

alter table "public"."template_exercise_sets" alter column "distance_unit" set data type public.distance_unit_type using "distance_unit"::text::public.distance_unit_type;

alter table "public"."template_exercise_sets" alter column "weight_unit" set data type public.weight_unit_type using "weight_unit"::text::public.weight_unit_type;

alter table "public"."workout_exercise_sets" alter column "distance_unit" set data type public.distance_unit_type using "distance_unit"::text::public.distance_unit_type;

alter table "public"."workout_exercise_sets" alter column "weight_unit" set data type public.weight_unit_type using "weight_unit"::text::public.weight_unit_type;

alter table "public"."exercise_aliases" add constraint "exercise_aliases_exercise_id_fkey" FOREIGN KEY (exercise_id) REFERENCES public.exercises(id) ON UPDATE CASCADE ON DELETE CASCADE not valid;

alter table "public"."exercise_aliases" validate constraint "exercise_aliases_exercise_id_fkey";

alter table "public"."exercise_aliases" add constraint "exercise_aliases_profile_id_fkey" FOREIGN KEY (profile_id) REFERENCES public.profiles(id) ON UPDATE CASCADE ON DELETE CASCADE not valid;

alter table "public"."exercise_aliases" validate constraint "exercise_aliases_profile_id_fkey";

alter table "public"."exercises" add constraint "exercises_profile_id_fkey" FOREIGN KEY (profile_id) REFERENCES public.profiles(id) ON UPDATE CASCADE ON DELETE CASCADE not valid;

alter table "public"."exercises" validate constraint "exercises_profile_id_fkey";

alter table "public"."folders" add constraint "folders_profile_id_fkey" FOREIGN KEY (profile_id) REFERENCES public.profiles(id) ON UPDATE CASCADE ON DELETE CASCADE not valid;

alter table "public"."folders" validate constraint "folders_profile_id_fkey";

alter table "public"."template_exercise_sets" add constraint "template_exercise_sets_template_exercise_id_fkey" FOREIGN KEY (template_exercise_id) REFERENCES public.template_exercises(id) ON UPDATE CASCADE ON DELETE CASCADE not valid;

alter table "public"."template_exercise_sets" validate constraint "template_exercise_sets_template_exercise_id_fkey";

alter table "public"."template_exercises" add constraint "template_exercises_exercise_id_fkey" FOREIGN KEY (exercise_id) REFERENCES public.exercises(id) ON UPDATE CASCADE ON DELETE CASCADE not valid;

alter table "public"."template_exercises" validate constraint "template_exercises_exercise_id_fkey";

alter table "public"."template_exercises" add constraint "template_exercises_template_id_fkey" FOREIGN KEY (template_id) REFERENCES public.templates(id) ON UPDATE CASCADE ON DELETE CASCADE not valid;

alter table "public"."template_exercises" validate constraint "template_exercises_template_id_fkey";

alter table "public"."templates" add constraint "templates_folder_id_fkey" FOREIGN KEY (folder_id) REFERENCES public.folders(id) ON UPDATE CASCADE ON DELETE SET NULL not valid;

alter table "public"."templates" validate constraint "templates_folder_id_fkey";

alter table "public"."templates" add constraint "templates_profile_id_fkey" FOREIGN KEY (profile_id) REFERENCES public.profiles(id) ON UPDATE CASCADE ON DELETE CASCADE not valid;

alter table "public"."templates" validate constraint "templates_profile_id_fkey";

alter table "public"."workout_exercise_sets" add constraint "workout_exercise_sets_workout_exercise_id_fkey" FOREIGN KEY (workout_exercise_id) REFERENCES public.workout_exercises(id) ON UPDATE CASCADE ON DELETE CASCADE not valid;

alter table "public"."workout_exercise_sets" validate constraint "workout_exercise_sets_workout_exercise_id_fkey";

alter table "public"."workout_exercises" add constraint "workout_exercises_exercise_id_fkey" FOREIGN KEY (exercise_id) REFERENCES public.exercises(id) ON UPDATE CASCADE ON DELETE CASCADE not valid;

alter table "public"."workout_exercises" validate constraint "workout_exercises_exercise_id_fkey";

alter table "public"."workout_exercises" add constraint "workout_exercises_workout_id_fkey" FOREIGN KEY (workout_id) REFERENCES public.workouts(id) ON UPDATE CASCADE ON DELETE CASCADE not valid;

alter table "public"."workout_exercises" validate constraint "workout_exercises_workout_id_fkey";

alter table "public"."workouts" add constraint "workouts_profile_id_fkey" FOREIGN KEY (profile_id) REFERENCES public.profiles(id) ON UPDATE CASCADE ON DELETE CASCADE not valid;

alter table "public"."workouts" validate constraint "workouts_profile_id_fkey";

alter table "public"."workouts" add constraint "workouts_template_id_fkey" FOREIGN KEY (template_id) REFERENCES public.templates(id) ON UPDATE CASCADE ON DELETE SET NULL not valid;

alter table "public"."workouts" validate constraint "workouts_template_id_fkey";


  create policy "template_exercise_sets_delete_own_templates"
  on "public"."template_exercise_sets"
  as permissive
  for delete
  to authenticated
using ((EXISTS ( SELECT 1
   FROM (public.template_exercises te
     JOIN public.templates t ON ((t.id = te.template_id)))
  WHERE ((te.id = template_exercise_sets.template_exercise_id) AND (t.profile_id = auth.uid())))));



  create policy "template_exercise_sets_insert_own_templates"
  on "public"."template_exercise_sets"
  as permissive
  for insert
  to authenticated
with check ((EXISTS ( SELECT 1
   FROM (public.template_exercises te
     JOIN public.templates t ON ((t.id = te.template_id)))
  WHERE ((te.id = template_exercise_sets.template_exercise_id) AND (t.profile_id = auth.uid())))));



  create policy "template_exercise_sets_select_own_templates"
  on "public"."template_exercise_sets"
  as permissive
  for select
  to authenticated
using ((EXISTS ( SELECT 1
   FROM (public.template_exercises te
     JOIN public.templates t ON ((t.id = te.template_id)))
  WHERE ((te.id = template_exercise_sets.template_exercise_id) AND (t.profile_id = auth.uid())))));



  create policy "template_exercise_sets_update_own_templates"
  on "public"."template_exercise_sets"
  as permissive
  for update
  to authenticated
using ((EXISTS ( SELECT 1
   FROM (public.template_exercises te
     JOIN public.templates t ON ((t.id = te.template_id)))
  WHERE ((te.id = template_exercise_sets.template_exercise_id) AND (t.profile_id = auth.uid())))))
with check ((EXISTS ( SELECT 1
   FROM (public.template_exercises te
     JOIN public.templates t ON ((t.id = te.template_id)))
  WHERE ((te.id = template_exercise_sets.template_exercise_id) AND (t.profile_id = auth.uid())))));



  create policy "template_exercises_delete_own_templates"
  on "public"."template_exercises"
  as permissive
  for delete
  to authenticated
using ((EXISTS ( SELECT 1
   FROM public.templates t
  WHERE ((t.id = template_exercises.template_id) AND (t.profile_id = auth.uid())))));



  create policy "template_exercises_insert_own_templates"
  on "public"."template_exercises"
  as permissive
  for insert
  to authenticated
with check ((EXISTS ( SELECT 1
   FROM public.templates t
  WHERE ((t.id = template_exercises.template_id) AND (t.profile_id = auth.uid())))));



  create policy "template_exercises_select_own_templates"
  on "public"."template_exercises"
  as permissive
  for select
  to authenticated
using ((EXISTS ( SELECT 1
   FROM public.templates t
  WHERE ((t.id = template_exercises.template_id) AND (t.profile_id = auth.uid())))));



  create policy "template_exercises_update_own_templates"
  on "public"."template_exercises"
  as permissive
  for update
  to authenticated
using ((EXISTS ( SELECT 1
   FROM public.templates t
  WHERE ((t.id = template_exercises.template_id) AND (t.profile_id = auth.uid())))))
with check ((EXISTS ( SELECT 1
   FROM public.templates t
  WHERE ((t.id = template_exercises.template_id) AND (t.profile_id = auth.uid())))));



  create policy "templates_insert_own"
  on "public"."templates"
  as permissive
  for insert
  to authenticated
with check (((profile_id = auth.uid()) AND ((folder_id IS NULL) OR (EXISTS ( SELECT 1
   FROM public.folders f
  WHERE ((f.id = templates.folder_id) AND (f.profile_id = auth.uid())))))));



  create policy "templates_update_own"
  on "public"."templates"
  as permissive
  for update
  to authenticated
using (((profile_id = auth.uid()) AND ((folder_id IS NULL) OR (EXISTS ( SELECT 1
   FROM public.folders f
  WHERE ((f.id = templates.folder_id) AND (f.profile_id = auth.uid())))))))
with check (((profile_id = auth.uid()) AND ((folder_id IS NULL) OR (EXISTS ( SELECT 1
   FROM public.folders f
  WHERE ((f.id = templates.folder_id) AND (f.profile_id = auth.uid())))))));



  create policy "workout_exercise_sets_delete_own"
  on "public"."workout_exercise_sets"
  as permissive
  for delete
  to authenticated
using ((EXISTS ( SELECT 1
   FROM (public.workout_exercises we
     JOIN public.workouts w ON ((w.id = we.workout_id)))
  WHERE ((we.id = workout_exercise_sets.workout_exercise_id) AND (w.profile_id = auth.uid())))));



  create policy "workout_exercise_sets_insert_own"
  on "public"."workout_exercise_sets"
  as permissive
  for insert
  to authenticated
with check ((EXISTS ( SELECT 1
   FROM (public.workout_exercises we
     JOIN public.workouts w ON ((w.id = we.workout_id)))
  WHERE ((we.id = workout_exercise_sets.workout_exercise_id) AND (w.profile_id = auth.uid())))));



  create policy "workout_exercise_sets_select_own"
  on "public"."workout_exercise_sets"
  as permissive
  for select
  to authenticated
using ((EXISTS ( SELECT 1
   FROM (public.workout_exercises we
     JOIN public.workouts w ON ((w.id = we.workout_id)))
  WHERE ((we.id = workout_exercise_sets.workout_exercise_id) AND (w.profile_id = auth.uid())))));



  create policy "workout_exercise_sets_update_own"
  on "public"."workout_exercise_sets"
  as permissive
  for update
  to authenticated
using ((EXISTS ( SELECT 1
   FROM (public.workout_exercises we
     JOIN public.workouts w ON ((w.id = we.workout_id)))
  WHERE ((we.id = workout_exercise_sets.workout_exercise_id) AND (w.profile_id = auth.uid())))))
with check ((EXISTS ( SELECT 1
   FROM (public.workout_exercises we
     JOIN public.workouts w ON ((w.id = we.workout_id)))
  WHERE ((we.id = workout_exercise_sets.workout_exercise_id) AND (w.profile_id = auth.uid())))));



  create policy "workout_exercises_delete_own"
  on "public"."workout_exercises"
  as permissive
  for delete
  to authenticated
using ((EXISTS ( SELECT 1
   FROM public.workouts w
  WHERE ((w.id = workout_exercises.workout_id) AND (w.profile_id = auth.uid())))));



  create policy "workout_exercises_insert_own"
  on "public"."workout_exercises"
  as permissive
  for insert
  to authenticated
with check ((EXISTS ( SELECT 1
   FROM public.workouts w
  WHERE ((w.id = workout_exercises.workout_id) AND (w.profile_id = auth.uid())))));



  create policy "workout_exercises_select_own"
  on "public"."workout_exercises"
  as permissive
  for select
  to authenticated
using ((EXISTS ( SELECT 1
   FROM public.workouts w
  WHERE ((w.id = workout_exercises.workout_id) AND (w.profile_id = auth.uid())))));



  create policy "workout_exercises_update_own"
  on "public"."workout_exercises"
  as permissive
  for update
  to authenticated
using ((EXISTS ( SELECT 1
   FROM public.workouts w
  WHERE ((w.id = workout_exercises.workout_id) AND (w.profile_id = auth.uid())))))
with check ((EXISTS ( SELECT 1
   FROM public.workouts w
  WHERE ((w.id = workout_exercises.workout_id) AND (w.profile_id = auth.uid())))));


CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


