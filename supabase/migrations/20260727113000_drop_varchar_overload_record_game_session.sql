-- Remove ambiguous overload that conflicts with PostgREST RPC resolution.
-- Keep only: public.record_game_session(UUID, TEXT, INTEGER)

DROP FUNCTION IF EXISTS public.record_game_session(UUID, VARCHAR, INTEGER);

-- Ensure execute grant remains on the canonical signature.
GRANT EXECUTE ON FUNCTION public.record_game_session(UUID, TEXT, INTEGER)
TO authenticated;
