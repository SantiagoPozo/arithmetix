-- ============================================================
-- Progression refactor: introduce rank as single source of truth
-- and replace high_score with array-based best_level_score.
-- ============================================================

-- 1. rank: the single integer that encodes a player's position in the
--    progression ladder. Derived variables (stage, level, targetScore)
--    are computed in application code and never stored.
ALTER TABLE public.game_stats
ADD COLUMN IF NOT EXISTS rank INTEGER NOT NULL DEFAULT 1;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'game_stats_rank_positive_chk'
      AND conrelid = 'public.game_stats'::regclass
  ) THEN
    ALTER TABLE public.game_stats
    ADD CONSTRAINT game_stats_rank_positive_chk CHECK (rank >= 1);
  END IF;
END;
$$;

-- 2. best_level_score: the current record for a full 5-stage cycle.
--    Replaces the scalar high_score column for ranking purposes.
ALTER TABLE public.game_stats
ADD COLUMN IF NOT EXISTS best_level_score SMALLINT[]
NOT NULL DEFAULT ARRAY[0, 0, 0, 0, 0]::SMALLINT[];

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'game_stats_best_level_score_len_chk'
      AND conrelid = 'public.game_stats'::regclass
  ) THEN
    ALTER TABLE public.game_stats
    ADD CONSTRAINT game_stats_best_level_score_len_chk
    CHECK (array_length(best_level_score, 1) = 5);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'game_stats_best_level_score_nonneg_chk'
      AND conrelid = 'public.game_stats'::regclass
  ) THEN
    ALTER TABLE public.game_stats
    ADD CONSTRAINT game_stats_best_level_score_nonneg_chk
    CHECK (
      best_level_score[1] >= 0 AND best_level_score[2] >= 0 AND
      best_level_score[3] >= 0 AND best_level_score[4] >= 0 AND
      best_level_score[5] >= 0
    );
  END IF;
END;
$$;

-- 3. best_level_score_at: timestamp of when the best cycle record was set.
ALTER TABLE public.game_stats
ADD COLUMN IF NOT EXISTS best_level_score_at TIMESTAMPTZ;

-- 4. high_score_per_stage: independent per-stage historical record,
--    regardless of which level (cycle) it was achieved in.
ALTER TABLE public.game_stats
ADD COLUMN IF NOT EXISTS high_score_per_stage SMALLINT[]
NOT NULL DEFAULT ARRAY[0, 0, 0, 0, 0]::SMALLINT[];

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'game_stats_high_score_per_stage_len_chk'
      AND conrelid = 'public.game_stats'::regclass
  ) THEN
    ALTER TABLE public.game_stats
    ADD CONSTRAINT game_stats_high_score_per_stage_len_chk
    CHECK (array_length(high_score_per_stage, 1) = 5);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'game_stats_high_score_per_stage_nonneg_chk'
      AND conrelid = 'public.game_stats'::regclass
  ) THEN
    ALTER TABLE public.game_stats
    ADD CONSTRAINT game_stats_high_score_per_stage_nonneg_chk
    CHECK (
      high_score_per_stage[1] >= 0 AND high_score_per_stage[2] >= 0 AND
      high_score_per_stage[3] >= 0 AND high_score_per_stage[4] >= 0 AND
      high_score_per_stage[5] >= 0
    );
  END IF;
END;
$$;

-- ============================================================
-- record_game_session: transactional RPC called at round end.
--
-- Derivation rules (PG arrays are 1-based; stage maps directly):
--   stage        = CASE WHEN rank % 5 = 0 THEN 5 ELSE rank % 5 END
--   level        = FLOOR((rank - 1) / 5) + 1
--   target_score = 8 + 2 * level
--
-- Evaluation steps:
--   1. If score >= target_score → rank += 1 (stage passed)
--   2. current_level_score[stage] := score
--   3. If score > high_score_per_stage[stage] → update it
--   4. If stage was 5 AND rank was incremented (cycle complete):
--        - Compare sum(current_level_score) vs sum(best_level_score)
--        - If better → overwrite best_level_score + update best_level_score_at
--        - Always reset current_level_score to [0,0,0,0,0]
--   5. Always increment games_played and update period stats (monthly/yearly).
-- ============================================================
CREATE OR REPLACE FUNCTION public.record_game_session(
  p_user_id UUID,
  p_game_id TEXT,
  p_score  INTEGER
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_rank                 INTEGER;
  v_stage                INTEGER;
  v_level                INTEGER;
  v_target_score         INTEGER;
  v_passed               BOOLEAN;
  v_new_rank             INTEGER;
  v_current_level_score  SMALLINT[];
  v_best_level_score     SMALLINT[];
  v_high_score_per_stage SMALLINT[];
  v_current_sum          INTEGER;
  v_best_sum             INTEGER;
  v_is_cycle_complete    BOOLEAN;
  v_month_key            TEXT;
  v_year_key             TEXT;
  v_monthly_stats        JSONB;
  v_yearly_history       JSONB;
BEGIN
  -- Guarantee row existence without clobbering existing data
  INSERT INTO public.game_stats (user_id, game_id)
  VALUES (p_user_id, p_game_id)
  ON CONFLICT (user_id, game_id) DO NOTHING;

  -- Acquire row lock and read current state atomically
  SELECT
    rank,
    current_level_score,
    best_level_score,
    high_score_per_stage,
    COALESCE(monthly_stats,  '{}'::JSONB),
    COALESCE(yearly_history, '{}'::JSONB)
  INTO
    v_rank,
    v_current_level_score,
    v_best_level_score,
    v_high_score_per_stage,
    v_monthly_stats,
    v_yearly_history
  FROM public.game_stats
  WHERE user_id = p_user_id AND game_id = p_game_id
  FOR UPDATE;

  -- Derive progression state from rank
  v_stage        := CASE WHEN v_rank % 5 = 0 THEN 5 ELSE v_rank % 5 END;
  v_level        := FLOOR((v_rank - 1) / 5) + 1;
  v_target_score := 8 + 2 * v_level;

  -- Step 1: determine if this stage was cleared
  v_passed   := p_score >= v_target_score;
  v_new_rank := v_rank + CASE WHEN v_passed THEN 1 ELSE 0 END;

  -- Step 2: record this session's score in the current-cycle array
  v_current_level_score[v_stage] := p_score::SMALLINT;

  -- Step 3: update per-stage all-time record if improved
  IF p_score > COALESCE(v_high_score_per_stage[v_stage], 0) THEN
    v_high_score_per_stage[v_stage] := p_score::SMALLINT;
  END IF;

  -- Step 4: cycle-completion check (was stage 5 and cleared it)
  v_is_cycle_complete := v_passed AND v_stage = 5;

  -- Update period stats (used by frontend for accumulated score display)
  v_month_key := TO_CHAR(NOW() AT TIME ZONE 'UTC', 'YYYY-MM');
  v_year_key  := TO_CHAR(NOW() AT TIME ZONE 'UTC', 'YYYY');

  v_monthly_stats := JSONB_SET(
    v_monthly_stats,
    ARRAY[v_month_key],
    JSONB_BUILD_OBJECT(
      'accumulated_score',
        COALESCE((v_monthly_stats -> v_month_key ->> 'accumulated_score')::INTEGER, 0) + p_score,
      'games_played',
        COALESCE((v_monthly_stats -> v_month_key ->> 'games_played')::INTEGER, 0) + 1
    ),
    TRUE
  );

  v_yearly_history := JSONB_SET(
    v_yearly_history,
    ARRAY[v_year_key],
    JSONB_BUILD_OBJECT(
      'accumulated_score',
        COALESCE((v_yearly_history -> v_year_key ->> 'accumulated_score')::INTEGER, 0) + p_score,
      'games_played',
        COALESCE((v_yearly_history -> v_year_key ->> 'games_played')::INTEGER, 0) + 1
    ),
    TRUE
  );

  IF v_is_cycle_complete THEN
    v_current_sum :=
      COALESCE(v_current_level_score[1], 0) + COALESCE(v_current_level_score[2], 0) +
      COALESCE(v_current_level_score[3], 0) + COALESCE(v_current_level_score[4], 0) +
      COALESCE(v_current_level_score[5], 0);
    v_best_sum :=
      COALESCE(v_best_level_score[1], 0) + COALESCE(v_best_level_score[2], 0) +
      COALESCE(v_best_level_score[3], 0) + COALESCE(v_best_level_score[4], 0) +
      COALESCE(v_best_level_score[5], 0);

    IF v_current_sum > v_best_sum THEN
      UPDATE public.game_stats SET
        rank                 = v_new_rank,
        current_level_score  = ARRAY[0, 0, 0, 0, 0]::SMALLINT[],
        best_level_score     = v_current_level_score,
        best_level_score_at  = NOW() AT TIME ZONE 'UTC',
        high_score_per_stage = v_high_score_per_stage,
        games_played         = games_played + 1,
        monthly_stats        = v_monthly_stats,
        yearly_history       = v_yearly_history
      WHERE user_id = p_user_id AND game_id = p_game_id;
    ELSE
      UPDATE public.game_stats SET
        rank                 = v_new_rank,
        current_level_score  = ARRAY[0, 0, 0, 0, 0]::SMALLINT[],
        high_score_per_stage = v_high_score_per_stage,
        games_played         = games_played + 1,
        monthly_stats        = v_monthly_stats,
        yearly_history       = v_yearly_history
      WHERE user_id = p_user_id AND game_id = p_game_id;
    END IF;
  ELSE
    UPDATE public.game_stats SET
      rank                 = v_new_rank,
      current_level_score  = v_current_level_score,
      high_score_per_stage = v_high_score_per_stage,
      games_played         = games_played + 1,
      monthly_stats        = v_monthly_stats,
      yearly_history       = v_yearly_history
    WHERE user_id = p_user_id AND game_id = p_game_id;
  END IF;
END;
$$;

-- Grant execute to authenticated users (function runs as owner via SECURITY DEFINER)
GRANT EXECUTE ON FUNCTION public.record_game_session(UUID, TEXT, INTEGER)
TO authenticated;
