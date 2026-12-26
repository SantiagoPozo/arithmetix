# Arithmetix

Math practice games for secondary-school students. Built with React + TypeScript + Vite and backed by Supabase.

## Stack

- **React 19** + **TypeScript** (strict) — feature-first `src/apps/` layout
- **Vite** — dev server + production build
- **react-i18next** — locale dictionaries under `src/i18n/locales/<locale>/<namespace>.json`
- **Supabase** — auth (Google OAuth), user profiles, and game progression storage

## Development

```bash
npm install
npm run dev       # start dev server
npm run build     # type-check + production build
npm run lint      # ESLint
```

Path alias `@/` resolves to `src/`.

## Progression System

Each user's position in a game is stored as a single integer `rank` (≥ 1) in the `game_stats` table. All other progression variables are **derived in code, never stored**:

| Variable                     | Formula                          |
| ---------------------------- | -------------------------------- |
| `stage` (1–5)                | `rank % 5 === 0 ? 5 : rank % 5`  |
| `level` (cycle, starts at 1) | `Math.floor((rank - 1) / 5) + 1` |
| `targetScore`                | `8 + 2 * level`                  |

A round is **cleared** when `score ≥ targetScore`. On a clear, `rank` increments by 1.  
Completing stage 5 (rank increment where old `rank % 5 === 0`) ends a full cycle: `current_level_score` is compared against `best_level_score`, updated if improved, then reset to `[0,0,0,0,0]`.

### Points per challenge

| Stage template origin | Points                        |
| --------------------- | ----------------------------- |
| Stage 1 or 2          | 2                             |
| Stage 3               | 3                             |
| Stage 4               | 4                             |
| Stage 5 (mixed)       | inherits from origin template |

### Relevant DB columns (`game_stats`)

| Column                 | Type        | Description                                       |
| ---------------------- | ----------- | ------------------------------------------------- |
| `rank`                 | integer     | Source of truth for progression                   |
| `current_level_score`  | smallint[5] | Score per stage in the current cycle              |
| `best_level_score`     | smallint[5] | Best historic cycle (sum = all-time cycle record) |
| `best_level_score_at`  | timestamptz | When the best cycle was set                       |
| `high_score_per_stage` | smallint[5] | All-time record per individual stage              |

The `record_game_session(p_user_id, p_game_id, p_score)` RPC runs the full evaluation transactionally on the server.

## Supabase Migrations

Migrations live in `supabase/migrations/`. Apply them via the Supabase dashboard SQL editor or `supabase db push` (requires Docker).

## i18n

Locale files: `src/i18n/locales/<locale>/<namespace>.json`  
Supported locales: `es`, `en`, `fr`, `de`, `it`  
Namespaces: `common`, `games`, `landing`

## Project structure reference

See [docs/structure-arithmetixOrg.md](docs/structure-arithmetixOrg.md) for the full app catalogue and SEO URL plan.
