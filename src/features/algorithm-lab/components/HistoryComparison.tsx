import { ChevronRight } from "lucide-react";
import { phases, pools, quotas, type Draw } from "../algorithms/types";
import { compareHistory, type HistoricalDraw } from "../history";
import { format } from "./format";

const percent = new Intl.NumberFormat("fr-FR", {
  style: "percent",
  maximumFractionDigits: 1,
});
const dateFormat = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "medium",
  timeZone: "UTC",
});

export function HistoryComparison({
  grid,
  history,
}: {
  grid: Draw;
  history: readonly HistoricalDraw[];
}) {
  const comparison = compareHistory(grid, history);
  const { total, best, winningDraws, firstDate, lastDate } = comparison;

  return (
    <details className="history-comparison">
      <summary>
        <ChevronRight size={14} aria-hidden="true" />
        Comparer aux {total} tirages
      </summary>
      <div className="history-content">
        {total > 0 ? (
          <>
            <p className="history-muted">
              Du {dateFormat.format(new Date(firstDate))} au{" "}
              {dateFormat.format(new Date(lastDate))}
            </p>
            <p>
              {winningDraws > 0
                ? `Cette grille aurait atteint un rang gagnant sur ${winningDraws} tirage${winningDraws === 1 ? "" : "s"} sur ${total}.`
                : "Cette grille n’aurait atteint aucun rang gagnant."}
            </p>
            {best && (
              <div className="history-best">
                <p>
                  Meilleur résultat · rang {best.rank} ·{" "}
                  <time dateTime={best.draw.date}>
                    {dateFormat.format(new Date(best.draw.date))}
                  </time>
                </p>
                {phases.map((pool) => (
                  <p className="history-values" key={pool}>
                    <span>{pool === "numbers" ? "Numéros" : "Étoiles"}</span>
                    {best.draw[pool].map((value) =>
                      grid[pool].includes(value) ? (
                        <mark key={value}>
                          {format(value)}
                          <span className="sr-only"> en commun</span>
                        </mark>
                      ) : (
                        <span key={value}>{format(value)}</span>
                      ),
                    )}
                  </p>
                ))}
              </div>
            )}
            {phases.map((pool) => (
              <div className="history-frequencies" key={pool}>
                <p>
                  <strong>{pool === "numbers" ? "Numéros" : "Étoiles"}</strong>
                  <span className="history-muted">
                    {percent.format(quotas[pool] / pools[pool].length)} au prochain tirage
                  </span>
                </p>
                <dl>
                  {comparison[pool].map(({ value, count }) => (
                    <div key={value}>
                      <dt>{format(value)}</dt>
                      <dd>
                        {count} sur {total} ({percent.format(count / total)})
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </>
        ) : (
          <p>Aucun tirage dans l’historique.</p>
        )}
        <p className="history-odds">
          5 numéros et 2 étoiles au prochain tirage ·{" "}
          <strong>1 chance sur 139 838 160</strong>
        </p>
      </div>
    </details>
  );
}
