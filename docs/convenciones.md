# Convenciones

Rescatado del plan inicial y ajustado a cómo es hoy el proyecto.

## Decisiones de partida

- Se puede navegar y jugar sin iniciar sesión.
- Estética minimalista, con pocas animaciones: 2 o 3 por página, y con un propósito.
- CSS ligero, sin librería de estilos, adaptado a móvil y escritorio.

## Nombres en el código

| Elemento | Estilo | Ejemplo |
|---|---|---|
| Carpetas y rutas web | kebab-case | `operaciones-enteros` |
| Componentes de React | PascalCase | `GameHeader` |
| Tipos e interfaces | PascalCase | `GameSessionStats` |
| Variables, funciones y utilidades | camelCase | `rankToStage` |
| Hooks | camelCase con `use` | `useAuth` |
| Constantes globales | UPPER_SNAKE_CASE | `GAME_ROUTES` |
| Funciones que responden a un evento | prefijo `handle` | `handleSubmitAnswer` |
| Valores verdadero/falso | prefijo `is`, `has`, `can` o `should` | `isRunning` |

No se usa `any` en TypeScript.

## Textos (i18n)

- Un archivo por idioma y tema: `src/i18n/locales/<idioma>/<tema>.json`. Temas actuales: `common`, `games` y `landing`.
- Claves con significado, separadas por puntos: `landing:hero.title`.
- Plurales con los sufijos de i18next: `entries_one`, `entries_other`.
- Variables con nombre claro: `score`, `count`, `playerName`.

## Base de datos

- Tablas y columnas en snake_case; tablas nuevas, en plural.
- Clave principal: `id`. Referencias a otra tabla: `<entidad>_id`.
- Fechas: `created_at` y `updated_at`.

## Juegos

- Cada juego tiene un único identificador de estadísticas (`statsGameId` en `src/apps/games/routes.ts`). No se cambia una vez publicado, porque el progreso guardado depende de él.
