# Arithmetix

Juegos de cálculo mental para secundaria. React 19 + TypeScript + Vite, con Supabase (auth, perfiles, progreso). Se juega sin cuenta; el login solo sirve para guardar el progreso.

## Comandos

- `npm run dev`: servidor de desarrollo
- `npm run build`: comprobación de tipos + build
- `npm run lint`: ESLint

No hay tests automáticos: valida los cambios con `build` y `lint`.

## Arquitectura

- `src/App.tsx`: todas las rutas, bajo `/:locale/`. `ProfileCompletionGate` envía al onboarding a quien tiene sesión pero no perfil.
- `src/apps/<sección>/`: páginas (`landing`, `games`, `auth`, `profile`).
- `src/apps/games/GamePracticePage.tsx`: pantalla y lógica de partida compartidas por todos los juegos. Cada juego aporta una página mínima y un `*Challenges.ts` con `nextChallenge(stage)`.
- `src/apps/games/routes.ts`: registro de juegos (slug, etiqueta, `statsGameId`).
- `src/apps/games/gameStats.ts`: fórmulas de progresión y acceso a `game_stats`.
- `src/auth/`: `AuthProvider` y `useAuth()`, sesión y perfil.
- `src/components/`: UI compartida. No añadas nada a `src/componentes/` (carpeta duplicada por error).
- `src/types/database.ts`: tipos generados desde Supabase; no editar a mano.
- `supabase/migrations/`: cambios de esquema, siempre como migración nueva.

El alias `@/` apunta a `src/`.

## Reglas del juego

- `game_stats.rank` (≥ 1) es la única fuente de verdad. Fase, nivel y objetivo se derivan en código y nunca se guardan:
  - fase (1-5): `rank % 5 === 0 ? 5 : rank % 5`
  - nivel: `Math.floor((rank - 1) / 5) + 1`
  - objetivo: `8 + 2 * nivel`
- Superar el objetivo (`score >= objetivo`) sube `rank` en 1. Lo evalúa el servidor en la RPC `record_game_session`; si cambian las fórmulas, hay que cambiar también la RPC.
- Acierto: 2 puntos (fases 1 y 2), 3 (fase 3), 4 (fase 4). La fase 5 mezcla las anteriores y cada reto conserva sus puntos. Fallo: -2.
- Arrays por fase: índice 1-5 en PostgreSQL, 0-4 en JavaScript.

## Convenciones

- TypeScript estricto, sin `any`.
- Componentes en PascalCase; hooks y utilidades en camelCase; rutas en kebab-case; SQL en snake_case.
- CSS propio junto a cada componente, sin framework de UI.
- Ningún texto visible escrito en el código: usa i18n y añade cada clave en los cinco idiomas (`es`, `en`, `fr`, `de`, `it`), en `src/i18n/locales/<idioma>/<namespace>.json`. Español es el idioma por defecto.

## Más contexto

- `docs/pendientes.md`: errores conocidos y tareas. Consúltalo antes de corregir algo; anota ahí los problemas nuevos y marca los resueltos.
- `docs/structure-arithmetixOrg.md`: catálogo de juegos previstos y propuesta de URL y SEO.
- `docs/convenciones.md`: nombres en código, textos y base de datos.
- `docs/progresion.md`: qué se guarda y qué ocurre al terminar una partida.
