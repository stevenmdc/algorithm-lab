import { Check, Clipboard, Crosshair, Star } from "lucide-react";
import { animate } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { phases, quotas, type MethodId, type PoolKind } from "../algorithms/types";
import type { Playback, PlaybackSpeed } from "../player";
import type { HistoricalDraw } from "../history";
import { format } from "./format";
import { HistoryComparison } from "./HistoryComparison";

function ResultValue({
  value,
  source,
  fly,
  speed,
}: {
  value: number;
  source: string;
  fly: boolean;
  speed: PlaybackSpeed;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const flight = useRef<ReturnType<typeof animate> | null>(null);
  useLayoutEffect(() => {
    const element = ref.current;
    const origin = document.getElementById(source)?.getBoundingClientRect();
    if (!fly || !element || !origin?.width || !origin.height) return;
    const target = element.getBoundingClientRect();
    const x = origin.left + origin.width / 2 - target.left - target.width / 2;
    const y = origin.top + origin.height / 2 - target.top - target.height / 2;
    const animation = animate(
      element,
      { x: [x, 0], y: [y, 0], scale: [0.86, 1] },
      { duration: 0.245, ease: [0.25, 0.7, 0.28, 1] },
    );
    flight.current = animation;
    const finish = () => {
      animation.complete();
    };
    window.addEventListener("resize", finish);
    return () => {
      window.removeEventListener("resize", finish);
      animation.cancel();
      flight.current = null;
    };
  }, [source, fly]);
  useLayoutEffect(() => {
    if (flight.current) flight.current.speed = speed;
  }, [source, fly, speed]);
  return (
    <span className="result-value" ref={ref}>
      {format(value)}
    </span>
  );
}

export function ResultPanel({
  method,
  history,
  state,
  id,
  reduced,
  speed,
}: {
  method: MethodId;
  history: readonly HistoricalDraw[];
  state: Playback;
  id: string;
  reduced: boolean;
  speed: PlaybackSpeed;
}) {
  const [copied, setCopied] = useState("");
  const [saveStatus, setSaveStatus] = useState<"saving" | "saved" | "error">("saving");
  const [saveAttempt, setSaveAttempt] = useState(0);
  const resultId = useRef<string>(null);
  const complete = state.status === "completed";
  const total = state.result.numbers.length + state.result.stars.length;

  useEffect(() => {
    if (!complete) return;
    let current = true;
    async function save() {
      try {
        resultId.current ??= crypto.randomUUID();
        const { numbers, stars } = state.result;
        const response = await fetch("/api/results", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: resultId.current, method, numbers, stars }),
          keepalive: true,
        });
        if (!response.ok) throw new Error("Could not save result");
        if (current) setSaveStatus("saved");
      } catch {
        if (current) setSaveStatus("error");
      }
    }
    void save();
    return () => { current = false; };
  }, [complete, method, state.result, saveAttempt]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(
        `${state.result.numbers.map(format).join(" ")}  ★ ${state.result.stars.map(format).join(" ")}`,
      );
      setCopied("Grille copiée");
    } catch {
      setCopied("Copie indisponible");
    }
  }
  function slots(pool: PoolKind) {
    return (
      <div
        className={`slots ${pool}`}
        aria-label={pool === "stars" ? "Étoiles" : "Numéros"}
      >
        {Array.from({ length: quotas[pool] }, (_, i) => {
          const value = state.result[pool][i];
          return (
            <div className="slot" key={i}>
              {value !== undefined ? (
                <ResultValue
                  value={value}
                  source={`${id}-${pool}-${value}`}
                  fly={!reduced && !complete}
                  speed={speed}
                />
              ) : (
                <span aria-hidden="true">
                  {pool === "stars" ? <Star size={15} /> : "–"}
                </span>
              )}
            </div>
          );
        })}
      </div>
    );
  }
  return (
    <div className="results">
      <div className="result-title">
        <span>
          <Crosshair size={14} /> Grille extraite
        </span>
        <small>{total} / 7</small>
      </div>
      <div className="result-line">
        {slots(phases[0])}
        <i />
        {slots(phases[1])}
      </div>
      {complete && (
        <>
          <div className="result-actions">
            <span className="history-muted" role="status">
              {saveStatus === "saving" ? "Enregistrement…" :
                saveStatus === "saved" ? "Grille enregistrée" : "Échec de l’enregistrement"}
            </span>
            {saveStatus === "error" && (
              <button type="button" className="copy" onClick={() => {
                setSaveStatus("saving");
                setSaveAttempt((attempt) => attempt + 1);
              }}>
                Réessayer
              </button>
            )}
            <button type="button" className="copy" onClick={copy} aria-label="Copier la grille">
              {copied === "Grille copiée" ? <Check /> : <Clipboard />}
              {copied || "Copier"}
            </button>
          </div>
          <HistoryComparison grid={state.result} history={history} />
        </>
      )}
      <span className="sr-only" role="status">
        {copied}
      </span>
    </div>
  );
}
