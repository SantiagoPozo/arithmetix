import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowUp,
  faCalendarDays,
  faChartLine,
  faFaceFrown,
  faGamepad,
  faLayerGroup,
  faMedal,
  faTrophy,
} from "@fortawesome/free-solid-svg-icons";

import {
  GAME_ROUTES,
  getGamePath,
  getStatsGameId,
  type GameId,
} from "@/apps/games/routes";
import { nextChallenge as nextIntegerChallenge } from "@/apps/games/integerChallenges";
import { nextChallenge as nextOrderChallenge } from "@/apps/games/orderOperationsChallenges";
import { nextChallenge as nextEquationChallenge } from "@/apps/games/simpleEquationsChallenges";
import { GameHeader } from "@/apps/games/GameHeader";
import {
  getGameSessionStats,
  levelToTargetScore,
  recordGameSession,
  type GameSessionStats,
} from "@/apps/games/gameStats";
import { useAuth } from "@/auth/useAuth";
import { CloseButton } from "@/componentes/common/CloseButton";
import { Button } from "@/components/common/Button";
import { Container } from "@/components/common/Container";
import { Countdown } from "@/components/common/Countdown";
import {
  OperationsReport,
  type OperationAttempt,
} from "@/components/common/OperationsReport";
import { Scoreboard } from "@/components/common/Scoreboard";
import { MathExpression } from "@/components/math/MathExpression";
import { useI18n } from "@/i18n/useI18n";

import "./GamePracticePage.css";

interface GamePracticePageProps {
  locale: "es" | "en" | "fr" | "de" | "it";
  gameId: GameId;
  defaultRoundSeconds?: number;
}

interface SessionSummaryModalData {
  gamesPlayed: number;
  accumulatedScore: number;
  monthlyGamesPlayed: number;
  bestLevelScore: number;
  progression: "stage" | "stageLevel" | null;
}

const MIN_SECONDS = 5;
const MAX_SECONDS = 3600;
const DEFAULT_SECONDS = 60;

interface Challenge {
  expression: string;
  solution: number;
  pointValue: number;
}

function initialChallengeFor(gameId: GameId): Challenge {
  if (gameId === "equations") {
    return { expression: "x = 0", solution: 0, pointValue: 0 };
  }

  return { expression: "1 - 1", solution: 0, pointValue: 0 };
}

function nextChallengeFor(gameId: GameId, stage: number): Challenge {
  if (gameId === "integer") {
    return nextIntegerChallenge(stage);
  }

  if (gameId === "equations") {
    return nextEquationChallenge(stage);
  }

  return nextOrderChallenge(stage);
}

function normalizeAnswer(rawAnswer: string): string {
  return rawAnswer
    .trim()
    .replace(/^x\s*=\s*/i, "")
    .replace(",", ".");
}

export function GamePracticePage({
  locale,
  gameId,
  defaultRoundSeconds = DEFAULT_SECONDS,
}: GamePracticePageProps) {
  const { t } = useI18n(["games"]);
  const { isAuthenticated, profile } = useAuth();

  const [activeSeconds, setActiveSeconds] = useState(defaultRoundSeconds);
  const [runId, setRunId] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [answer, setAnswer] = useState("");
  const [challenge, setChallenge] = useState<Challenge>(
    initialChallengeFor(gameId),
  );
  const [sessionStats, setSessionStats] = useState<GameSessionStats | null>(
    null,
  );
  const [summaryModalData, setSummaryModalData] =
    useState<SessionSummaryModalData | null>(null);
  const [preRoundCountdown, setPreRoundCountdown] = useState<number | null>(
    null,
  );
  const [operations, setOperations] = useState<OperationAttempt[]>([]);
  const [isOperationsReportVisible, setIsOperationsReportVisible] =
    useState(false);
  const answerInputRef = useRef<HTMLInputElement | null>(null);
  const statsGameId = getStatsGameId(gameId);

  useEffect(() => {
    if (!isAuthenticated || !profile) {
      setSessionStats(null);
      return;
    }

    let isCancelled = false;

    void getGameSessionStats(profile.id, statsGameId)
      .then((data) => {
        if (!isCancelled) {
          setSessionStats(data);
        }
      })
      .catch((error) => {
        console.error(
          "No se pudieron cargar las estadísticas del juego.",
          error,
        );
      });

    return () => {
      isCancelled = true;
    };
  }, [isAuthenticated, profile, statsGameId]);

  const pageTitleKey = `games:pages.${gameId}.title`;
  const pageSubtitleKey = `games:pages.${gameId}.subtitle`;
  const toggleSignLabel = locale === "es" ? "Cambiar signo" : "Toggle sign";
  const visibleSessionStats = sessionStats ?? {
    rank: 1,
    stage: 1,
    level: 1,
    targetScore: 10,
    bestLevelScore: 0,
    currentLevelScore: [0, 0, 0, 0, 0],
    highScorePerStage: [0, 0, 0, 0, 0],
    gamesPlayed: 0,
    accumulatedScore: 0,
    monthlyGamesPlayed: 0,
  };
  const currentStage = visibleSessionStats.stage;
  const pageDate = useMemo(
    () =>
      new Date().toLocaleDateString(locale === "es" ? "es-ES" : "en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
    [locale],
  );

  const startRound = () => {
    const safeSeconds = Math.min(
      MAX_SECONDS,
      Math.max(MIN_SECONDS, defaultRoundSeconds),
    );

    setActiveSeconds(safeSeconds);
    setRunId((current) => current + 1);
    setIsRunning(true);
    setScore(0);
    setCorrectCount(0);
    setWrongCount(0);
    setOperations([]);
    setAnswer("");
    setChallenge(nextChallengeFor(gameId, currentStage));

    requestAnimationFrame(() => {
      answerInputRef.current?.focus();
    });
  };

  const requestRoundStart = () => {
    setSummaryModalData(null);
    setIsOperationsReportVisible(false);
    setPreRoundCountdown(3);
  };

  useEffect(() => {
    if (preRoundCountdown === null) {
      return;
    }

    if (preRoundCountdown <= 0) {
      setPreRoundCountdown(null);
      startRound();
      return;
    }

    const timer = window.setTimeout(() => {
      setPreRoundCountdown((current) =>
        current === null ? null : current - 1,
      );
    }, 1000);

    return () => {
      window.clearTimeout(timer);
    };
  }, [preRoundCountdown]);

  const handleRoundComplete = () => {
    const finalScore = score;
    const interactions = correctCount + wrongCount;
    const previousRank = visibleSessionStats.rank;
    const previousStage = visibleSessionStats.stage;
    const previousLevel = visibleSessionStats.level;
    const targetScoreForStage = levelToTargetScore(previousLevel);

    setIsRunning(false);

    if (!isAuthenticated || !profile) {
      return;
    }

    if (interactions <= 0) {
      return;
    }

    void recordGameSession(profile.id, statsGameId, finalScore)
      .then(() => getGameSessionStats(profile.id, statsGameId))
      .then((latestStats) => {
        if (!latestStats) {
          return;
        }

        const clearedStage = finalScore >= targetScoreForStage;
        const advancedRank = latestStats.rank > previousRank;
        const didLevelUp =
          clearedStage &&
          previousStage === 5 &&
          latestStats.level > previousLevel;
        const didStageUp =
          clearedStage &&
          advancedRank &&
          (didLevelUp || latestStats.stage !== previousStage);
        const progression: SessionSummaryModalData["progression"] = didLevelUp
          ? "stageLevel"
          : didStageUp
            ? "stage"
            : null;

        setSessionStats(latestStats);
        setSummaryModalData({
          gamesPlayed: latestStats.gamesPlayed,
          accumulatedScore: latestStats.accumulatedScore,
          monthlyGamesPlayed: latestStats.monthlyGamesPlayed,
          bestLevelScore: latestStats.bestLevelScore,
          progression,
        });
      })
      .catch((error) => {
        console.error("No se pudo guardar la puntuación de la partida.", error);
      });
  };

  const handleSubmitAnswer = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isRunning) {
      return;
    }

    const parsedAnswer = Number.parseFloat(normalizeAnswer(answer));

    if (Number.isNaN(parsedAnswer)) {
      return;
    }

    const isCorrect = Math.abs(parsedAnswer - challenge.solution) < 0.000001;
    const scoreDelta = isCorrect ? challenge.pointValue : -2;

    setOperations((current) => [
      ...current,
      {
        expression: challenge.expression,
        submittedAnswer: parsedAnswer,
        expectedAnswer: challenge.solution,
        isCorrect,
        scoreDelta,
      },
    ]);

    if (isCorrect) {
      setScore((current) => current + challenge.pointValue);
      setCorrectCount((current) => current + 1);
    } else {
      setScore((current) => current - 2);
      setWrongCount((current) => current + 1);
    }

    setAnswer("");
    setChallenge(nextChallengeFor(gameId, currentStage));
  };

  const toggleOperationsReport = () => {
    setIsOperationsReportVisible((current) => !current);
  };

  const handlePrintOperations = () => {
    window.print();
  };

  const handleCloseOperationsReport = () => {
    setIsOperationsReportVisible(false);
  };

  const handleShowOperationsFromSummary = () => {
    setSummaryModalData(null);
    setIsOperationsReportVisible(true);
  };

  const handleToggleAnswerSign = () => {
    setAnswer((currentAnswer) => {
      if (!currentAnswer) {
        return "-";
      }

      return currentAnswer.startsWith("-")
        ? currentAnswer.slice(1)
        : `-${currentAnswer}`;
    });

    requestAnimationFrame(() => {
      answerInputRef.current?.focus();
    });
  };

  return (
    <div
      className={["game-page", isRunning ? "game-page--compact-mobile" : null]
        .filter(Boolean)
        .join(" ")}
    >
      <GameHeader locale={locale} />

      <main>
        <header className="game-page__title-block">
          <h1>{t(pageTitleKey)}</h1>
          <p>{t(pageSubtitleKey)}</p>
        </header>

        <section className="game-page__grid">
          <Container className="game-page__info-and-control" variant="soft">
            <Scoreboard
              actionDisabled={isRunning || preRoundCountdown !== null}
              actionLabel={
                isOperationsReportVisible
                  ? t("games:operations.hideButton")
                  : t("games:operations.showButton")
              }
              correctCount={correctCount}
              correctLabel={t("games:scoreboard.correct")}
              level={visibleSessionStats.level}
              levelLabel={t("games:scoreboard.level")}
              onAction={toggleOperationsReport}
              score={score}
              scoreLabel={t("games:scoreboard.score")}
              stage={visibleSessionStats.stage}
              stageLabel={t("games:scoreboard.stage")}
              title={t("games:scoreboard.title")}
              wrongCount={wrongCount}
              wrongLabel={t("games:scoreboard.wrong")}
            />

            <div className="game-page__start-controls">
              <Countdown
                key={runId}
                isRunning={isRunning}
                onComplete={handleRoundComplete}
                seconds={activeSeconds}
              />

              <Button
                disabled={preRoundCountdown !== null}
                onClick={requestRoundStart}
              >
                {t("games:timer.start")}
              </Button>
            </div>
          </Container>

          <Container className="game-page__workspace">
            <MathExpression
              className="game-page__formula"
              expression={challenge.expression}
            />

            <form
              className="game-page__answer-form"
              onSubmit={handleSubmitAnswer}
            >
              <Button
                aria-label={toggleSignLabel}
                className="game-page__sign-toggle"
                disabled={!isRunning}
                onClick={handleToggleAnswerSign}
                type="button"
                variant="secondary"
              >
                +/-
              </Button>
              <input
                aria-label={t("games:workspace.answerLabel")}
                autoCapitalize="off"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                className="game-page__input"
                disabled={!isRunning}
                id="challenge-answer"
                ref={answerInputRef}
                onChange={(event) => setAnswer(event.target.value)}
                placeholder={t("games:workspace.answerPlaceholder")}
                value={answer}
              />
              <Button
                className="game-page__submit-button"
                disabled={!isRunning}
                id="challenge-submit"
                type="submit"
              >
                {t("games:workspace.submit")}
              </Button>
            </form>

            {isOperationsReportVisible && (
              <OperationsReport
                onClose={handleCloseOperationsReport}
                onPrint={handlePrintOperations}
                operations={operations}
              />
            )}
          </Container>
        </section>
      </main>

      <footer className="game-page__footer">
        <nav
          aria-label={t("games:navigation.label")}
          className="game-page__footer-links"
        >
          {GAME_ROUTES.map((route) => (
            <Link
              className="game-page__footer-link"
              to={getGamePath(locale, route.id)}
              key={route.id}
            >
              {t(route.labelKey)}
            </Link>
          ))}
        </nav>
        <span>&copy; {t("games:footer.copyright")} </span>
        <a
          href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es"
          rel="noreferrer"
          target="_blank"
        >
          {t("games:footer.license")}
        </a>
        <span>{pageDate}</span>
      </footer>

      {preRoundCountdown !== null && (
        <div aria-live="assertive" className="game-page__prestart-overlay">
          <span className="game-page__prestart-value">{preRoundCountdown}</span>
        </div>
      )}

      {summaryModalData && (
        <div className="game-page__summary-modal-backdrop" role="presentation">
          <section
            aria-label={t("games:summary.ariaLabel")}
            className="game-page__summary-modal"
            role="dialog"
          >
            <CloseButton
              ariaLabel={t("games:summary.close")}
              className="game-page__summary-close"
              onClick={() => setSummaryModalData(null)}
            />
            <p className="game-page__summary-lead">
              <FontAwesomeIcon
                aria-hidden="true"
                className="game-page__summary-icon"
                icon={score <= 0 ? faFaceFrown : faTrophy}
              />
              <strong>{t("games:summary.lead", { score })}</strong>
              {summaryModalData.progression === "stage" && (
                <span className="game-page__summary-progress">
                  <FontAwesomeIcon
                    aria-hidden="true"
                    className="game-page__summary-progress-icon"
                    icon={faArrowUp}
                  />
                  {t("games:summary.stageUp")}
                </span>
              )}
              {summaryModalData.progression === "stageLevel" && (
                <span className="game-page__summary-progress">
                  {t("games:summary.stageAndLevelUp")}
                  <FontAwesomeIcon
                    aria-hidden="true"
                    className="game-page__summary-progress-icon"
                    icon={faArrowUp}
                  />
                  <FontAwesomeIcon
                    aria-hidden="true"
                    className="game-page__summary-progress-icon"
                    icon={faMedal}
                  />
                </span>
              )}
            </p>

            <p className="game-page__summary-session-title">
              {t("games:scoreboard.session.title")}
            </p>

            <ul className="game-page__summary-list">
              <li className="game-page__summary-item">
                <FontAwesomeIcon
                  aria-hidden="true"
                  className="game-page__summary-icon"
                  icon={faGamepad}
                />
                <span>
                  {t("games:summary.gamesPlayed")}{" "}
                  <strong>{summaryModalData.gamesPlayed}</strong>
                </span>
              </li>
              <li className="game-page__summary-item">
                <FontAwesomeIcon
                  aria-hidden="true"
                  className="game-page__summary-icon"
                  icon={faChartLine}
                />
                <span>
                  {t("games:summary.accumulatedScore")}{" "}
                  <strong>{summaryModalData.accumulatedScore}</strong>
                </span>
              </li>
              <li className="game-page__summary-item">
                <FontAwesomeIcon
                  aria-hidden="true"
                  className="game-page__summary-icon"
                  icon={faCalendarDays}
                />
                <span>
                  {t("games:summary.monthlyGamesPlayed")}{" "}
                  <strong>{summaryModalData.monthlyGamesPlayed}</strong>
                </span>
              </li>
              <li className="game-page__summary-item">
                <FontAwesomeIcon
                  aria-hidden="true"
                  className="game-page__summary-icon"
                  icon={faTrophy}
                />
                <span>
                  {t("games:summary.highScore")}{" "}
                  <strong>{summaryModalData.bestLevelScore}</strong>
                </span>
              </li>
              <li className="game-page__summary-item">
                <FontAwesomeIcon
                  aria-hidden="true"
                  className="game-page__summary-icon"
                  icon={faLayerGroup}
                />
                <span>
                  {t("games:scoreboard.session.levelStage", {
                    level: visibleSessionStats.level,
                    stage: visibleSessionStats.stage,
                  })}
                </span>
              </li>
            </ul>
            <div className="game-page__summary-actions">
              <Button onClick={requestRoundStart}>
                {t("games:summary.playAgain")}
              </Button>
              <Button
                onClick={handleShowOperationsFromSummary}
                variant="secondary"
              >
                {t("games:operations.showButton")}
              </Button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
