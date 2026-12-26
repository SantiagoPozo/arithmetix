ALTER TABLE public.game_stats
ADD COLUMN IF NOT EXISTS current_level_score SMALLINT[]
NOT NULL DEFAULT ARRAY[0, 0, 0, 0, 0]::SMALLINT[];

DO $$
BEGIN
	IF NOT EXISTS (
		SELECT 1
		FROM pg_constraint
		WHERE conname = 'game_stats_current_level_score_len_chk'
			AND conrelid = 'public.game_stats'::regclass
	) THEN
		ALTER TABLE public.game_stats
			ADD CONSTRAINT game_stats_current_level_score_len_chk
			CHECK (array_length(current_level_score, 1) = 5);
	END IF;

	IF NOT EXISTS (
		SELECT 1
		FROM pg_constraint
		WHERE conname = 'game_stats_current_level_score_nonneg_chk'
			AND conrelid = 'public.game_stats'::regclass
	) THEN
		ALTER TABLE public.game_stats
			ADD CONSTRAINT game_stats_current_level_score_nonneg_chk
			CHECK (
				current_level_score[1] >= 0
				AND current_level_score[2] >= 0
				AND current_level_score[3] >= 0
				AND current_level_score[4] >= 0
				AND current_level_score[5] >= 0
			);
	END IF;
END;
$$;
