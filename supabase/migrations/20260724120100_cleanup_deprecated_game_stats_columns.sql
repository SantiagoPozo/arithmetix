-- ============================================================
-- Cleanup: remove deprecated columns from game_stats table
--
-- Removed columns:
--   - high_score (replaced by best_level_score array + sum)
--   - recent_history (replaced by monthly_stats / yearly_history)
--   - level (moved to profiles; now derived from rank in app code)
-- ============================================================

-- Remove deprecated columns from game_stats (if they exist)
ALTER TABLE public.game_stats
DROP COLUMN IF EXISTS high_score CASCADE;

ALTER TABLE public.game_stats
DROP COLUMN IF EXISTS recent_history CASCADE;

-- Index cleanup: idx_game_stats_leaderboard may reference dropped high_score
-- Supabase will handle index cleanup automatically if it was dependent.
