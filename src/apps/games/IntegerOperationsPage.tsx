import { GamePracticePage } from "@/apps/games/GamePracticePage";
import type { SupportedLanguage } from "@/i18n";

interface IntegerOperationsPageProps {
  locale: SupportedLanguage;
}

export function IntegerOperationsPage({ locale }: IntegerOperationsPageProps) {
  return (
    <GamePracticePage
      defaultRoundSeconds={11}
      gameId="integer"
      locale={locale}
    />
  );
}
