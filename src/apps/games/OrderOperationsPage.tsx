import { GamePracticePage } from "@/apps/games/GamePracticePage";
import type { SupportedLanguage } from "@/i18n";

interface OrderOperationsPageProps {
  locale: SupportedLanguage;
}

export function OrderOperationsPage({ locale }: OrderOperationsPageProps) {
  return (
    <GamePracticePage defaultRoundSeconds={60} gameId="order" locale={locale} />
  );
}
