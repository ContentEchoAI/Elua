-- Lock down public.rls_auto_enable().
--
-- rls_auto_enable() is the function behind the "ensure_rls" event trigger, which
-- turns on row level security for new tables in the public schema. It is
-- SECURITY DEFINER, and the Supabase security advisor flagged that the anon and
-- authenticated roles could execute it through /rest/v1/rpc/rls_auto_enable.
--
-- The app never calls this function from the client or the server. Event triggers
-- fire regardless of EXECUTE grants, so removing these grants does not stop
-- ensure_rls from enabling RLS on new tables. postgres (owner) and service_role
-- keep EXECUTE.
--
-- To undo: GRANT EXECUTE ON FUNCTION public.rls_auto_enable() TO PUBLIC, anon, authenticated;

REVOKE EXECUTE ON FUNCTION public.rls_auto_enable() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.rls_auto_enable() FROM anon;
REVOKE EXECUTE ON FUNCTION public.rls_auto_enable() FROM authenticated;
