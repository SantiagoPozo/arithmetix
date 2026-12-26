# Errores y tareas pendientes

Lista de problemas encontrados. Al resolver uno, se pasa a «Resueltos» con la fecha.

## Pendientes

### Afectan al jugador

- [ ] **Divisiones no exactas en operaciones combinadas.** La fase 4 (y la 5, que la incluye) puede generar divisiones como 7 ÷ 3, que obligan a escribir unos seis decimales. Está en `src/apps/games/orderOperationsChallenges.ts`.

### Antes de publicar la clasificación

- [ ] **Puntuaciones inventadas.** La puntuación se calcula en el navegador, así que un usuario puede enviar la que quiera para sí mismo.
- [ ] **La clasificación es una página vacía** (`ClassificationPlaceholder` en `src/App.tsx`).

### Limpieza

- [ ] `game_stats.updated_at` no cambia al guardar una partida: conserva la fecha de creación de la fila.
- [ ] Unificar `src/componentes/` en `src/components/`.
- [ ] Sacar `supabase/.temp/` de Git: son archivos temporales de la herramienta de Supabase.
- [ ] Resolver los avisos de `npm run lint` (8 errores y 2 avisos el 2026-12-26). Con cuidado: algunos afectan al temporizador y al flujo de la partida.

## No es un error

- La ronda de enteros dura 11 segundos a propósito, para hacer pruebas. Revisarlo antes de publicar.

## Resueltos

- [x] **2026-12-26. Guardar partidas en nombre de otro usuario.** `record_game_session` no comprobaba quién la llamaba. Migración `20261226120000_secure_record_game_session.sql`, aplicada en Supabase. Confirmado jugando varias partidas con una cuenta real.
- [x] **2026-12-26. Faltaba la migración que crea las tablas.** Creada `20260701000000_initial_schema.sql` a partir de la base real y anotada en Supabase como ya aplicada, sin ejecutarla.
- [x] **2026-12-26. Las partidas con puntuación negativa no se guardaban.** Ahora se guardan como 0. Migración `20261226130000_save_negative_scores_as_zero.sql`, aplicada en Supabase. Confirmado jugando una partida con -8 puntos.
- [x] **2026-12-26. Puntuación acumulada duplicada.** La web sumaba los totales por mes y por año, que contienen las mismas partidas. Ahora suma solo los anuales. Confirmado jugando.
- [x] **2026-12-26. Trofeo con puntuación 0 o negativa.** Ahora aparece una cara triste. Confirmado jugando.
- [x] **2026-12-26. Informe de operaciones mal impreso.** Era demasiado ancho y, si era largo, se cortaba en la primera página. Ahora tiene columnas estrechas y continúa en las páginas siguientes. Confirmado en el navegador.
