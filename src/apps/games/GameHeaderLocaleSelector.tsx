import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "@/auth/useAuth";
import { SUPPORTED_LANGUAGES, type SupportedLanguage } from "@/i18n";
import { useI18n } from "@/i18n/useI18n";

interface GameHeaderLocaleSelectorProps {
  locale: SupportedLanguage;
}

export function GameHeaderLocaleSelector({
  locale,
}: GameHeaderLocaleSelectorProps) {
  const { t } = useI18n(["common"]);
  const { isAuthenticated, updatePreferredLocale } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const buildPathForLocale = (nextLocale: SupportedLanguage): string => {
    const hasLocalePrefix = /^\/[a-z]{2}(?=\/|$)/.test(location.pathname);
    const pathname = hasLocalePrefix
      ? location.pathname.replace(/^\/[a-z]{2}(?=\/|$)/, `/${nextLocale}`)
      : `/${nextLocale}${location.pathname}`;

    return `${pathname}${location.search}${location.hash}`;
  };

  const handleSelectLocale = async (nextLocale: SupportedLanguage) => {
    const targetPath = buildPathForLocale(nextLocale);

    if (isAuthenticated) {
      try {
        await updatePreferredLocale(nextLocale);
      } catch (error) {
        console.error("No se pudo guardar el idioma preferido.", error);
      }
    }

    setIsOpen(false);
    navigate(targetPath);
  };

  const availableLanguages = SUPPORTED_LANGUAGES.filter(
    (language) => language !== locale,
  );

  return (
    <>
      <div className="game-page__locale-links">
        <button
          aria-expanded={isOpen}
          aria-haspopup="dialog"
          aria-label={t("common:language.label")}
          className="game-page__auth-link game-page__locale-trigger"
          onClick={() => setIsOpen((current) => !current)}
          title={t("common:language.label")}
          type="button"
        >
          {locale.toUpperCase()}
        </button>
        {isOpen ? (
          <div className="game-page__locale-overlay" role="presentation">
            <section
              aria-label={t("common:language.label")}
              className="game-page__locale-panel"
              role="dialog"
            >
              {availableLanguages.map((language) => (
                <button
                  className="game-page__locale-option"
                  key={language}
                  onClick={() => void handleSelectLocale(language)}
                  type="button"
                >
                  {language.toUpperCase()}
                </button>
              ))}
            </section>
          </div>
        ) : null}
      </div>
    </>
  );
}
