import { Check, Clipboard, Crosshair } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { phases, type Draw, type MethodId } from "../algorithms/types";
import type { HistoricalDraw } from "../history";
import { format } from "./format";
import { HistoryComparison } from "./HistoryComparison";

export function ResultGrid({
  grid,
  animateValues,
}: {
  grid: Draw;
  animateValues: boolean;
}) {
  return (
    <div className="result-grid">
      <div className="result-title">
        <span>
          <Crosshair size={14} /> Grille extraite
        </span>
      </div>
      <div className="result-line">
        {phases.map((pool) => (
          <div
            className={`slots ${pool}`}
            key={pool}
            role="group"
            aria-label={pool === "stars" ? "Étoiles" : "Numéros"}
          >
            {grid[pool].map((value, index) => {
              const position = index + (pool === "stars" ? grid.numbers.length : 0);
              const delay = position * 0.095;
              return (
                <motion.span
                  className="result-value"
                  key={value}
                  initial={animateValues ? { opacity: 0, scale: 0.55 } : false}
                  animate={
                    animateValues ? { opacity: 1, scale: [0.55, 1.14, 1] } : undefined
                  }
                  transition={{
                    opacity: { delay, duration: 0.12 },
                    scale: {
                      delay,
                      duration: 0.3,
                      times: [0, 0.58, 1],
                      ease: ["easeOut", "easeInOut"],
                    },
                  }}
                >
                  {format(value)}
                </motion.span>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ResultDetails({
  method,
  history,
  grid,
  onSaved,
}: {
  method: MethodId;
  history: readonly HistoricalDraw[];
  grid: Draw;
  onSaved: () => void;
}) {
  const [copied, setCopied] = useState("");
  const [saveStatus, setSaveStatus] = useState<"saving" | "saved" | "error">("saving");
  const [saveAttempt, setSaveAttempt] = useState(0);
  const resultId = useRef<string>(null);

  useEffect(() => {
    let current = true;
    async function save() {
      try {
        resultId.current ??= crypto.randomUUID();
        const { numbers, stars } = grid;
        const response = await fetch("/api/results", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: resultId.current, method, numbers, stars }),
          keepalive: true,
        });
        if (!response.ok) throw new Error("Could not save result");
        onSaved();
        if (current) setSaveStatus("saved");
      } catch {
        if (current) setSaveStatus("error");
      }
    }
    void save();
    return () => { current = false; };
  }, [method, grid, saveAttempt, onSaved]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(
        `${grid.numbers.map(format).join(" ")}  ★ ${grid.stars.map(format).join(" ")}`,
      );
      setCopied("Grille copiée");
    } catch {
      setCopied("Copie indisponible");
    }
  }

  return (
    <div className="result-details">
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
      <HistoryComparison grid={grid} history={history} />
      <span className="sr-only" role="status">
        {copied}
      </span>
    </div>
  );
}
