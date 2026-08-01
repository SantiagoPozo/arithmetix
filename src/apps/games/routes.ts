export type GameId = "integer" | "equations" | "order";

export interface GameRouteDefinition {
  id: GameId;
  slug: string;
  labelKey: string;
  statsGameId: string;
}

export const GAME_ROUTES: GameRouteDefinition[] = [
  {
    id: "integer",
    slug: "operaciones-enteros",
    labelKey: "landing:featured.integer",
    statsGameId: "integer-operations",
  },
  {
    id: "equations",
    slug: "ecuaciones-simples",
    labelKey: "landing:featured.equations",
    statsGameId: "simple-equations",
  },
  {
    id: "order",
    slug: "orden-operaciones",
    labelKey: "landing:featured.order",
    statsGameId: "order-operations",
  },
];

export function getStatsGameId(id: GameId): string {
  const gameRoute = GAME_ROUTES.find((route) => route.id === id);

  return gameRoute?.statsGameId ?? id;
}

export function getGamePath(
  locale: "es" | "en" | "fr" | "de" | "it",
  id: GameId,
): string {
  const gameRoute = GAME_ROUTES.find((route) => route.id === id);

  if (!gameRoute) {
    return `/${locale}`;
  }

  return `/${locale}/${gameRoute.slug}`;
}
