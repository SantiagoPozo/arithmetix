import { Button } from "@/components/common/Button";
import { MathExpression } from "@/components/math/MathExpression";
import { CloseButton } from "@/componentes/common/CloseButton";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faPrint } from "@fortawesome/free-solid-svg-icons";
import { useI18n } from "@/i18n/useI18n";

import "./OperationsReport.css";

export interface OperationAttempt {
  expression: string;
  submittedAnswer: number;
  expectedAnswer: number;
  isCorrect: boolean;
  scoreDelta: number;
}

interface OperationsReportProps {
  operations: OperationAttempt[];
  onPrint: () => void;
  onClose: () => void;
}

export function OperationsReport({
  operations,
  onPrint,
  onClose,
}: OperationsReportProps) {
  const { t } = useI18n(["games"]);
  const reportSectionId = "operations-report";
  const reportTitleId = `${reportSectionId}-title`;

  return (
    <div className="operations-report__backdrop" role="presentation">
      <section
        aria-labelledby={reportTitleId}
        aria-modal="true"
        className="operations-report"
        id={reportSectionId}
        role="dialog"
      >
        <div className="operations-report__header">
          <h3 className="operations-report__title" id={reportTitleId}>
            {t("games:operations.title")}
          </h3>
          <div className="operations-report__actions">
            <Button
              aria-label={t("games:operations.printAriaLabel")}
              onClick={onPrint}
              size="md"
              variant="secondary"
            >
              <FontAwesomeIcon aria-hidden="true" icon={faPrint} />
            </Button>
            <CloseButton
              ariaLabel={t("games:summary.close")}
              className="operations-report__close-button"
              onClick={onClose}
            />
          </div>
        </div>

        {operations.length === 0 ? (
          <p className="operations-report__empty">
            {t("games:operations.empty")}
          </p>
        ) : (
          <div className="operations-report__table-wrap">
            <table className="operations-report__table">
              <thead>
                <tr>
                  <th>{t("games:operations.columns.expression")}</th>
                  <th>{t("games:operations.columns.submitted")}</th>
                  <th>{t("games:operations.columns.expected")}</th>
                  <th>{t("games:operations.columns.points")}</th>
                </tr>
              </thead>
              <tbody>
                {operations.map((operation, index) => (
                  <tr key={`${operation.expression}-${index}`}>
                    <td>
                      <MathExpression
                        block={false}
                        className="operations-report__expression"
                        expression={operation.expression}
                      />
                    </td>
                    <td>
                      <span className="operations-report__submitted-answer">
                        {operation.submittedAnswer}
                        {operation.isCorrect && (
                          <FontAwesomeIcon
                            aria-label={t("games:operations.correctAriaLabel")}
                            className="operations-report__check"
                            icon={faCheck}
                          />
                        )}
                      </span>
                    </td>
                    <td>{operation.expectedAnswer}</td>
                    <td
                      className={
                        operation.scoreDelta >= 0
                          ? "operations-report__score-delta operations-report__score-delta--positive"
                          : "operations-report__score-delta operations-report__score-delta--negative"
                      }
                    >
                      {operation.scoreDelta >= 0
                        ? `+${operation.scoreDelta}`
                        : operation.scoreDelta}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
