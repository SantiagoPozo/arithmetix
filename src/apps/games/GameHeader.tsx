import type { MouseEvent } from "react";
import { Link } from "react-router-dom";

import { GameHeaderLocaleSelector } from "@/apps/games/GameHeaderLocaleSelector";
import { useAuth } from "@/auth/useAuth";
import type { SupportedLanguage } from "@/i18n";
import { useI18n } from "@/i18n/useI18n";

interface GameHeaderProps {
  locale: SupportedLanguage;
}

function getAuthPath(locale: SupportedLanguage) {
  return `/${locale}/auth`;
}

function getProfilePath(locale: SupportedLanguage) {
  return locale === "es" ? `/${locale}/perfil` : `/${locale}/profile`;
}

export function GameHeader({ locale }: GameHeaderProps) {
  const { t } = useI18n(["common"]);
  const { hasProfile, isAuthenticated, profile, signOut } = useAuth();
  const homePath = `/${locale}`;
  const authPath = getAuthPath(locale);
  const profilePath = getProfilePath(locale);

  const handleSignOut = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    void signOut();
  };

  return (
    <header className="game-page__header">
      <Link className="game-page__title-link" to={homePath}>
        <span className="game-page__brand">{t("common:brand.name")}</span>
      </Link>

      <div className="game-page__header-right">
        <GameHeaderLocaleSelector locale={locale} />
        {isAuthenticated ? (
          <nav className="game-page__auth-links">
            {hasProfile && profile?.alias ? (
              <Link className="game-page__auth-link" to={profilePath}>
                {profile.alias}
              </Link>
            ) : null}
            <a
              className="game-page__auth-link"
              href={homePath}
              onClick={handleSignOut}
            >
              {t("common:actions.signOut")}
            </a>
          </nav>
        ) : (
          <nav className="game-page__auth-links">
            <Link className="game-page__auth-link" to={authPath}>
              {t("common:actions.loginOrRegister")}
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
