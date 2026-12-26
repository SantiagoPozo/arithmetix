# Progresión de los juegos

Las fórmulas de fase, nivel, objetivo y puntos están en `CLAUDE.md`. Aquí se detalla qué ocurre al terminar una partida.

## Qué se guarda

Tabla `game_stats`, una fila por usuario y juego:

| Columna | Contenido |
|---|---|
| `rank` | Posición del jugador; de ella se deriva todo lo demás |
| `current_level_score` | Puntuación de cada fase en el ciclo actual |
| `best_level_score` | Puntuaciones del mejor ciclo completo |
| `best_level_score_at` | Fecha de ese mejor ciclo |
| `high_score_per_stage` | Récord histórico de cada fase |
| `games_played` | Partidas jugadas |
| `monthly_stats`, `yearly_history` | Puntos y partidas por mes y por año |

Un **ciclo** son las cinco fases de un nivel.

## Al terminar una partida

La web llama a `record_game_session(p_user_id, p_game_id, p_score)`, que lo hace todo en un solo paso:

1. Comprueba que `p_user_id` es el usuario conectado. Si la puntuación es negativa, la trata como 0.
2. Si la puntuación alcanza el objetivo, suma 1 a `rank`.
3. Guarda la puntuación de la fase en `current_level_score`.
4. Si supera el récord de esa fase, actualiza `high_score_per_stage`.
5. Si se ha superado la fase 5, termina el ciclo: si la suma mejora la de `best_level_score`, la sustituye y anota la fecha. Después pone `current_level_score` a cero.
6. Suma la partida a `games_played` y a los totales del mes y del año.

La web no guarda la partida si no se ha respondido ninguna operación o si no hay sesión iniciada.
