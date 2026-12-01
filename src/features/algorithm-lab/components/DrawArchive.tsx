import { ChevronDown } from "lucide-react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { quickselect } from "../algorithms/extensions";
import { cryptoRandom } from "../algorithms/random";
import { nextDrawDate } from "../draw-schedule";
import type { HistoricalDraw } from "../history";
import { DrawValues } from "./DrawValues";

const pageSize = 25;
const dateFormat = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "full",
  timeZone: "UTC",
});

function NextDraw({ lastDraw }: { lastDraw?: string }) {
  const [date, setDate] = useState(() => nextDrawDate(new Date(), lastDraw));
  const [grid] = useState(() => {
    const { numbers, stars } = quickselect(cryptoRandom()).result;
    return {
      numbers: [...numbers].sort((a, b) => a - b),
      stars: [...stars].sort((a, b) => a - b),
    };
  });

  useEffect(() => {
    const refresh = () => setDate(nextDrawDate(new Date(), lastDraw));
    const timer = window.setInterval(refresh, 60_000);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, [lastDraw]);

  return (
    <section className="next-draw" aria-labelledby="next-draw-heading">
      <div>
        <h2 id="next-draw-heading">Prochain tirage</h2>
        <time dateTime={date}>{dateFormat.format(new Date(date))}</time>
      </div>
      <DrawValues draw={grid} />
    </section>
  );
}

export function DrawArchive({
  history,
  active,
}: {
  history: readonly HistoricalDraw[];
  active: boolean;
}) {
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const previousList = useRef<HTMLOListElement>(null);
  const firstAdded = useRef<number | null>(null);
  const [latest, ...previous] = useMemo(
    () => [...history].sort((a, b) => b.date.localeCompare(a.date)),
    [history],
  );
  const shown = Math.min(visibleCount, previous.length);

  useLayoutEffect(() => {
    if (firstAdded.current === null) return;
    const row = previousList.current?.children.item(firstAdded.current);
    if (row instanceof HTMLElement) row.focus();
    firstAdded.current = null;
  }, [visibleCount]);

  return (
    <main className="workspace draw-archive">
      <h1>Résultats EuroMillions</h1>
      {latest && (
        <section className="latest-draw" aria-labelledby="latest-draw-heading">
          <div>
            <h2 id="latest-draw-heading">Dernier tirage</h2>
            <time dateTime={latest.date}>
              {dateFormat.format(new Date(latest.date))}
            </time>
          </div>
          <DrawValues draw={latest} />
        </section>
      )}
      {active && <NextDraw lastDraw={latest?.date} />}
      {previous.length > 0 && (
        <section aria-labelledby="previous-draws-heading">
          <h2 id="previous-draws-heading">Tirages précédents</h2>
          <ol className="draw-list" ref={previousList} role="list">
            {previous.slice(0, shown).map((draw) => (
              <li className="draw-row" key={draw.date} tabIndex={-1}>
                <time dateTime={draw.date}>
                  {dateFormat.format(new Date(draw.date))}
                </time>
                <DrawValues draw={draw} />
              </li>
            ))}
          </ol>
          <div className="draw-pagination">
            <p role="status">
              {shown} sur {previous.length} tirages précédents
            </p>
            {shown < previous.length && (
              <button
                type="button"
                className="draw-more"
                onClick={() => {
                  firstAdded.current = shown;
                  setVisibleCount(shown + pageSize);
                }}
              >
                Afficher plus <ChevronDown size={16} aria-hidden="true" />
              </button>
            )}
          </div>
        </section>
      )}
      {!latest && <p>Aucun tirage dans l’historique.</p>}
    </main>
  );
}
