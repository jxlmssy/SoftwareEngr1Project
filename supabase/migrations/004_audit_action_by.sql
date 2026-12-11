-- Audit log: record who made the change instead of "system".
--
-- The backend writes through the service role key, so auth.uid() is always NULL
-- and every audit_log row was saved with action_by = 'system'. The backend now
-- sends the signed-in user's email in an "x-audit-user" request header; Supabase
-- (PostgREST) exposes request headers to SQL through current_setting('request.headers').
--
-- Run this once in the Supabase SQL editor. Rows already logged as 'system' stay as they are.

-- Who is acting: Supabase user (if any), else the backend's x-audit-user header,
-- else app.username (if set), else 'system'.
CREATE OR REPLACE FUNCTION public.audit_user() RETURNS text
LANGUAGE sql STABLE
SET search_path TO public
AS $$
    SELECT left(COALESCE(
        (SELECT email FROM public.app_users WHERE id = auth.uid()),
        NULLIF(current_setting('request.headers', true)::json ->> 'x-audit-user', ''),
        NULLIF(current_setting('app.username', true), ''),
        'system'
    ), 50);                                   -- audit_log.action_by is VARCHAR(50)
$$;

-- Same trigger as S2-DBA-05, but action_by now comes from audit_user()
CREATE OR REPLACE FUNCTION public.trg_audit_log()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO public
AS $function$
DECLARE
    v_action text;
BEGIN
    IF tg_op = 'INSERT' THEN
        v_action := 'ADD';
    ELSIF tg_op = 'DELETE' THEN
        v_action := 'DELETE';
    ELSE
        IF (old.is_deleted IS TRUE) AND (new.is_deleted IS NOT TRUE) THEN
            v_action := 'RESTORE';
        ELSIF (old.is_deleted IS NOT TRUE) AND (new.is_deleted IS TRUE) THEN
            v_action := 'DELETE';
        ELSE
            v_action := 'EDIT';
        END IF;
    END IF;

    INSERT INTO public.audit_log
    (
        table_name,
        action,
        record_key,
        old_values,
        new_values,
        action_by,
        action_at
    )
    VALUES
    (
        tg_table_name,
        v_action,
        'N/A',
        CASE WHEN tg_op IN ('UPDATE','DELETE') THEN to_jsonb(old) END,
        CASE WHEN tg_op IN ('INSERT','UPDATE') THEN to_jsonb(new) END,
        public.audit_user(),
        now()
    );

    RETURN COALESCE(new, old);
END;
$function$;
