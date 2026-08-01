import "./Scoreboard.css";

interface ScoreboardProps {
  title: string;
  scoreLabel: string;
  correctLabel: string;
  wrongLabel: string;
  levelLabel: string;
  stageLabel: string;
  score: number;
  correctCount: number;
  wrongCount: number;
  level: number;
  stage: number;
  actionLabel?: string;
  onAction?: () => void;
  actionDisabled?: boolean;
}

export function Scoreboard({
  title,
  scoreLabel,
  correctLabel,
  wrongLabel,
  levelLabel,
  stageLabel,
  score,
  correctCount,
  wrongCount,
  level,
  stage,
}: ScoreboardProps) {
  return (
    <section aria-label={title} className="scoreboard">
      <div className="scoreboard__grid">
        <article className="scoreboard__stat scoreboard__stat--correct">
          <span className="scoreboard__label">{correctLabel}</span>
          <strong className="scoreboard__value">{correctCount}</strong>
        </article>

        <article className="scoreboard__stat scoreboard__stat--wrong">
          <span className="scoreboard__label">{wrongLabel}</span>
          <strong className="scoreboard__value">{wrongCount}</strong>
        </article>

        <article className="scoreboard__stat scoreboard__stat--score">
          <span className="scoreboard__label">{scoreLabel}</span>
          <strong className="scoreboard__value">{score}</strong>
        </article>
      </div>
      <div className="scoreboard__progress">
        <p className="scoreboard__progress-item scoreboard__progress-item--level">
          <span className="scoreboard__progress-label">{levelLabel}:</span>
          <span className="scoreboard__progress-value">{level}</span>
        </p>
        <p className="scoreboard__progress-item scoreboard__progress-item--stage">
          <span className="scoreboard__progress-label">{stageLabel}:</span>
          <span className="scoreboard__progress-value">{stage}</span>
        </p>
      </div>
    </section>
  );
}
