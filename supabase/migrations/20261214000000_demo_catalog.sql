BEGIN;

CREATE OR REPLACE FUNCTION public.emotions_demo_catalog(version text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    source_schema text;
    catalog jsonb;
BEGIN
    source_schema := CASE version
        WHEN 'legacy' THEN 'emotions_legacy'
        WHEN 'tcc' THEN 'emotions_tcc'
    END;
    IF source_schema IS NULL THEN
        RAISE EXCEPTION 'Invalid demo version' USING ERRCODE = '22023';
    END IF;

    EXECUTE pg_catalog.format($query$
        WITH profiles AS (
            SELECT k.id, k.name, k."user", k.photo, k.treatment, k.rate, k.birth, k.parent, k.note
            FROM %1$I.kids AS k
            WHERE (k."user", k.name) IN (
                ('crianca-demo', 'Criança'), ('demo-ana', 'Ana'),
                ('demo-bia', 'Bia'), ('demo-clara', 'Clara'),
                ('demo-joao', 'João'), ('demo-theo', 'Theo')
            )
        ),
        activities AS (
            SELECT a.id, a.kid_id, a.name, a.emotion, a.response1, a.response2, a.response3,
                   a.image, a.image_description, a.status
            FROM profiles AS p JOIN %1$I.activities AS a ON a.kid_id = p.id
        ),
        rewards AS (
            SELECT r.id, r.activity_id, r.photo, r.message
            FROM activities AS a JOIN %1$I.rewards AS r ON a.id = r.activity_id
        ),
        results AS (
            SELECT r.id, r.activity_id, r.response, r.tries, r.time
            FROM activities AS a JOIN %1$I.results AS r ON a.id = r.activity_id
        )
        SELECT pg_catalog.jsonb_build_object(
            'profiles', coalesce((SELECT pg_catalog.jsonb_agg(p ORDER BY p.id) FROM profiles p), '[]'::jsonb),
            'activities', coalesce((SELECT pg_catalog.jsonb_agg(a ORDER BY a.id) FROM activities a), '[]'::jsonb),
            'rewards', coalesce((SELECT pg_catalog.jsonb_agg(r ORDER BY r.id) FROM rewards r), '[]'::jsonb),
            'results', coalesce((SELECT pg_catalog.jsonb_agg(r ORDER BY r.id) FROM results r), '[]'::jsonb)
        )
    $query$, source_schema) INTO catalog;

    RETURN catalog;
END;
$$;

REVOKE ALL ON FUNCTION public.emotions_demo_catalog(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.emotions_demo_catalog(text) TO service_role;

COMMIT;
