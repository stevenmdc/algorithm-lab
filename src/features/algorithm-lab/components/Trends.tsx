import { ChevronDown } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { phases } from "../algorithms/types";
import { summarizeFrequencies, type HistoricalDraw } from "../history";
import { format } from "./format";

const dateFormat = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "medium",
  timeZone: "UTC",
});
const percentFormat = new Intl.NumberFormat("fr-FR", {
  style: "percent",
  maximumFractionDigits: 1,
});
const numberPreview = 10;

export function Trends({ history }: { history: readonly HistoricalDraw[] }) {
  const id = useId();
  const [showAll, setShowAll] = useState(false);
  const frequencies = useMemo(() => summarizeFrequencies(history), [history]);
  const { firstDate, lastDate, total, numbers, stars } = frequencies;
  const maxCount = Math.max(numbers[0].count, stars[0].count);
  const scale = total ? Math.ceil((maxCount / total) * 20) / 20 : 0;

  return (
    <main className="workspace trends">
      <h1>Tendance EuroMillions</h1>
      {total ? (
        <>
          <p className="trends-period">
            {total} tirages du {dateFormat.format(new Date(firstDate))} au{" "}
            {dateFormat.format(new Date(lastDate))}
          </p>
          <p className="trends-scale">
            Part des tirages, de 0 à {percentFormat.format(scale)}
          </p>
          <div className="trends-grid">
            {phases.map((pool) => {
              const isNumbers = pool === "numbers";
              const entries = frequencies[pool];
              const visible =
                isNumbers && !showAll ? entries.slice(0, numberPreview) : entries;
              return (
                <section
                  key={pool}
                  className={`trends-card trends-${pool}`}
                  aria-labelledby={`${id}-${pool}-heading`}
                >
                  <div className="trends-card-heading">
                    <h2 id={`${id}-${pool}-heading`}>
                      {isNumbers ? "Numéros" : "Étoiles"}
                    </h2>
                    {isNumbers && (
                      <button
                        type="button"
                        className="trends-more"
                        aria-controls={`${id}-${pool}-list`}
                        aria-expanded={showAll}
                        onClick={() => setShowAll(!showAll)}
                      >
                        {showAll
                          ? `Afficher les ${numberPreview} premiers`
                          : `Afficher les ${entries.length} numéros`}
                        <ChevronDown size={16} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                  <dl className="trends-list" id={`${id}-${pool}-list`}>
                    {visible.map(({ value, count }) => {
                      const share = count / total;
                      return (
                        <div className="trend-row" key={value}>
                          <dt>{format(value)}</dt>
                          <dd>
                            <span className="trend-track" aria-hidden="true">
                              <span style={{ width: `${(share / scale) * 100}%` }} />
                            </span>
                            <span className="trend-share">
                              {percentFormat.format(share)}
                              <span className="sr-only"> · {count} tirages</span>
                            </span>
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                </section>
              );
            })}
          </div>
        </>
      ) : (
        <p>Aucun tirage dans l’historique.</p>
      )}
    </main>
  );
}
