-- Creates or updates the read-only login the AI service (unify-recommendation)
-- uses. It can read what recommendations need and nothing else: no names, email
-- addresses, phone numbers, password hashes, messages, review texts or
-- applicant details.
--
-- `npm run setup:production` runs this file and sets the password. To run it by
-- hand, use psql as the owner of the tables, then set a password with
-- `\password unify_recommender`. Running it again is safe and resets the grants.

BEGIN;

DO $$ BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'unify_recommender') THEN
    CREATE ROLE unify_recommender LOGIN CONNECTION LIMIT 20;
  END IF;
  EXECUTE format('GRANT CONNECT ON DATABASE %I TO unify_recommender', current_database());
END $$;

-- A second line of defence. The grants below are what actually limits the role.
ALTER ROLE unify_recommender SET default_transaction_read_only = on;
ALTER ROLE unify_recommender SET statement_timeout = '60s';
ALTER ROLE unify_recommender SET idle_in_transaction_session_timeout = '60s';

GRANT USAGE ON SCHEMA public TO unify_recommender;

-- Start from nothing, so that grants removed from this file also go away.
-- This covers column grants too.
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM unify_recommender;

GRANT SELECT ("id", "role", "isActive", "isDemo", "createdAt")
  ON "Users" TO unify_recommender;

GRANT SELECT ON "StudentPreferences" TO unify_recommender;

GRANT SELECT (
  "id", "name", "description", "location", "isApproved",
  "createdAt", "updatedAt", "deletedAt"
) ON "Universities" TO unify_recommender;

GRANT SELECT ON "Courses" TO unify_recommender;

GRANT SELECT (
  "id", "studentId", "courseId", "status",
  "createdAt", "updatedAt", "deletedAt"
) ON "Applications" TO unify_recommender;

GRANT SELECT ("studentId", "universityId", "rating", "createdAt", "updatedAt")
  ON "Reviews" TO unify_recommender;

GRANT SELECT ("studentId", "universityId", "createdAt")
  ON "Favorites" TO unify_recommender;

GRANT SELECT ("studentId", "universityId", "createdAt")
  ON "Chats" TO unify_recommender;

GRANT SELECT ON "SearchHistory" TO unify_recommender;

COMMIT;
