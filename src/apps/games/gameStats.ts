import { supabase } from "@/supabase";

interface PeriodStats {
  accumulated_score?: number;
  games_played?: number;
}

interface RawGameStats {
  rank: number;
  games_played: number;
  current_level_score: number[];
  best_level_score: number[];
  best_level_score_at: string | null;
  high_score_per_stage: number[];
  monthly_stats: Record<string, PeriodStats> | null;
  yearly_history: Record<string, PeriodStats> | null;
}

/** stage 1–5 derived from rank: the active phase within the current level. */
export function rankToStage(rank: number): number {
  return rank % 5 === 0 ? 5 : rank % 5;
}

/** level (cycle index, starts at 1) derived from rank. */
export function rankToLevel(rank: number): number {
  return Math.floor((rank - 1) / 5) + 1;
}

/** minimum score required to clear the current stage. */
export function levelToTargetScore(level: number): number {
  return 8 + 2 * level;
}

export interface GameSessionStats {
  /** Raw progression counter stored in DB — source of truth. */
  rank: number;
  /** Derived: active stage 1–5 within the current cycle. */
  stage: number;
  /** Derived: current difficulty cycle (starts at 1). */
  level: number;
  /** Derived: score needed to pass the current stage. */
  targetScore: number;
  /** Sum of best_level_score — shown as the all-time cycle record. */
  bestLevelScore: number;
  /** Per-stage scores of the current in-progress cycle (5 elements). */
  currentLevelScore: number[];
  /** All-time individual record per stage, regardless of cycle (5 elements). */
  highScorePerStage: number[];
  gamesPlayed: number;
  accumulatedScore: number;
  monthlyGamesPlayed: number;
}

function currentMonthKey(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");

  return `${now.getFullYear()}-${month}`;
}

function sumAccumulatedByPeriod(
  periods: Record<string, PeriodStats> | null,
): number {
  if (!periods) {
    return 0;
  }

  return Object.values(periods).reduce((total, period) => {
    const accumulated = Number(period.accumulated_score ?? 0);
    return total + (Number.isFinite(accumulated) ? accumulated : 0);
  }, 0);
}

export async function recordGameSession(
  userId: string,
  gameId: string,
  score: number,
) {
  const { error } = await supabase.rpc("record_game_session", {
    p_user_id: userId,
    p_game_id: gameId,
    p_score: score,
  });

  if (error) {
    throw error;
  }
}

export async function getGameSessionStats(
  userId: string,
  gameId: string,
): Promise<GameSessionStats | null> {
  const { data, error } = await supabase
    .from("game_stats")
    .select(
      "rank, games_played, current_level_score, best_level_score, best_level_score_at, high_score_per_stage, monthly_stats, yearly_history",
    )
    .eq("user_id", userId)
    .eq("game_id", gameId)
    .maybeSingle<RawGameStats>();

  if (error) {
    throw error;
  }

  if (!data) {
    console.log("[gameStats] No stats found", { userId, gameId });
    return null;
  }

  const rank = Number.isFinite(data.rank)
    ? Math.max(1, Math.floor(data.rank))
    : 1;
  const stage = rankToStage(rank);
  const level = rankToLevel(rank);

  const toSafeArray = (arr: number[] | null | undefined): number[] =>
    Array.isArray(arr) && arr.length === 5
      ? arr.map((v) => (Number.isFinite(Number(v)) ? Number(v) : 0))
      : [0, 0, 0, 0, 0];

  const currentLevelScore = toSafeArray(data.current_level_score);
  const bestLevelScoreArr = toSafeArray(data.best_level_score);
  const highScorePerStage = toSafeArray(data.high_score_per_stage);

  const stats: GameSessionStats = {
    rank,
    stage,
    level,
    targetScore: levelToTargetScore(level),
    bestLevelScore: bestLevelScoreArr.reduce((sum, v) => sum + v, 0),
    currentLevelScore,
    highScorePerStage,
    gamesPlayed: data.games_played,
    // Each game is stored in both the monthly and the yearly totals: add only one.
    accumulatedScore: sumAccumulatedByPeriod(data.yearly_history),
    monthlyGamesPlayed: Number(
      data.monthly_stats?.[currentMonthKey()]?.games_played ?? 0,
    ),
  };

  console.log("[gameStats] Fetched session stats", {
    userId,
    gameId,
    stats,
    raw: data,
  });

  return stats;
}
