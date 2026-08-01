import { GamePracticePage } from "@/apps/games/GamePracticePage";
import type { SupportedLanguage } from "@/i18n";

interface SimpleEquationsPageProps {
  locale: SupportedLanguage;
}

export function SimpleEquationsPage({ locale }: SimpleEquationsPageProps) {
  return (
    <GamePracticePage
      defaultRoundSeconds={60}
      gameId="equations"
      locale={locale}
    />
  );
}
