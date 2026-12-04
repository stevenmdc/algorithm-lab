"use client";

import {
  Check,
  ChevronRight,
  Gauge,
  Info,
  Play,
  SkipForward,
  Square,
  Terminal,
} from "lucide-react";
import {
  AnimatePresence,
  LayoutGroup,
  MotionConfig,
  motion,
  useReducedMotion,
} from "motion/react";
import { useEffect, useId, useMemo, useState, useSyncExternalStore } from "react";
import { cryptoRandom } from "../algorithms/random";
import { methods } from "../algorithms/registry";
import { type MethodId } from "../algorithms/types";
import type { HistoricalDraw } from "../history";
import {
  createPlayer,
  defaultPlaybackSpeed,
  playbackSpeeds,
  type Playback,
  type PlaybackSpeed,
} from "../player";
import { AlgorithmSelect } from "./AlgorithmSelect";
import { sortValues } from "./format";
import { ResultDetails, ResultGrid } from "./ResultPanel";
import { visualizers } from "./Visualizers";

const statuses = {
  idle: "En attente",
  running: "En cours",
  completed: "Terminé",
  cancelled: "Arrêté",
  error: "Erreur",
};

function formatSpeed(speed: PlaybackSpeed) {
  return `×${speed.toString().replace(".", ",")}`;
}

function stepDescription(state: Playback, method: MethodId) {
  if (state.status === "completed") return "Grille générée";
  if (state.status === "cancelled") return "Simulation arrêtée";
  if (state.status === "error") return "Tirage indisponible. Réessayez.";
  if (state.status === "idle") return "Prêt à générer";
  if (method === "monte-carlo" && (state.batch?.processed ?? 0) < 512)
    return "Simulation des grilles";
  if (state.path.length) {
    const sizes = [
      state.order.length,
      ...state.path.map((split) => split[split.chosen].length),
    ];
    return sizes.join(" → ");
  }
  return state.pool === "stars"
    ? "Extraction des étoiles"
    : "Extraction des numéros";
}

export function AlgorithmLab({
  history,
  onGridSaved,
}: {
  history: readonly HistoricalDraw[];
  onGridSaved: () => void;
}) {
  const id = useId();
  const reduced = !!useReducedMotion();
  const [active, setActive] = useState<MethodId>("divide-conquer");
  const [speed, setSpeed] = useState<PlaybackSpeed>(defaultPlaybackSpeed);
  const [player] = useState(createPlayer);
  const state = useSyncExternalStore(
    player.subscribe,
    player.getSnapshot,
    player.getSnapshot,
  );
  useEffect(() => player.dispose, [player]);
  const method = methods.find((item) => item.id === active)!;
  const Visualizer = visualizers[active];
  const running = state.status === "running";
  const complete = state.status === "completed";
  const result = complete ? state.result : null;
  const grid = useMemo(() => result && {
    numbers: sortValues(result.numbers),
    stars: sortValues(result.stars),
  }, [result]);
  const statusText = stepDescription(state, active);
  function select(next: MethodId) {
    if (next === active) return;
    player.reset();
    setActive(next);
  }
  const announcement = grid
    ? `Grille générée. Numéros ${grid.numbers.join(", ")}. Étoiles ${grid.stars.join(", ")}.`
    : running
      ? state.pool === "stars"
        ? "Extraction des étoiles"
        : "Simulation démarrée"
      : statusText;

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup id={id}>
        <main className="workspace">
          <div className="stage">
            <div className="stage-bar">
              <AlgorithmSelect
                active={active}
                onChange={select}
                panelId={`${id}-panel`}
              />
              <span className={`state-tag ${state.status}`}>
                <b />
                {statuses[state.status]}
              </span>
            </div>
            <section
              id={`${id}-panel`}
              aria-label={method.label}
              aria-describedby={`${id}-description`}
            >
              <p id={`${id}-description`} className="sr-only">
                {method.description}
              </p>
              <div className="visual-frame">
                <AnimatePresence initial={false} mode="wait">
                  <motion.div
                    className="visuals"
                    key={active}
                    initial={{ opacity: 0, y: reduced ? 0 : 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reduced ? 0 : 0.12 }}
                  >
                    <Visualizer
                      state={state}
                      reduced={reduced}
                      speed={speed}
                    />
                  </motion.div>
                </AnimatePresence>
              </div>
              <div className="legend" aria-hidden="true">
                <span>
                  <i />
                  Disponible
                </span>
                <span>
                  <i />
                  Actif
                </span>
                <span>
                  <i />
                  Extrait
                </span>
              </div>
              <div className="stage-bottom">
                {(running || complete) && (
                  <motion.div
                    className="progress-block"
                    initial={reduced ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.16 }}
                  >
                    <div className="progress-title">
                      <span>
                        <Terminal size={15} /> Progression
                      </span>
                      <small>{state.progress} %</small>
                    </div>
                    <div
                      role="progressbar"
                      aria-label="Progression du calcul"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={state.progress}
                      className="progress-track"
                    >
                      <motion.i
                        key={state.session}
                        initial={false}
                        animate={{ scaleX: state.progress / 100 }}
                        transition={{
                          duration: reduced || complete ? 0 : 0.12 / speed,
                          ease: "easeOut",
                        }}
                      />
                    </div>
                    <div className="step">
                      {complete ? <Check /> : <ChevronRight />}
                      {statusText}
                    </div>
                  </motion.div>
                )}
                {grid && (
                  <ResultGrid
                    key={`grid-${state.session}`}
                    grid={grid}
                    animateValues={!reduced && !state.skipped}
                  />
                )}
                {state.status === "error" && <p className="step">{statusText}</p>}
                <div className="controls">
                  <button
                    type="button"
                    className="speed-toggle"
                    popoverTarget={`${id}-speed`}
                    aria-label={`Vitesse de lecture ${formatSpeed(speed)}`}
                  >
                    <Gauge size={15} aria-hidden="true" />
                    {formatSpeed(speed)}
                  </button>
                  <div
                    className="speed-picker"
                    id={`${id}-speed`}
                    popover="auto"
                    role="group"
                    aria-label="Choisir la vitesse de lecture"
                  >
                    {playbackSpeeds.map((rate) => (
                      <button
                        key={rate}
                        type="button"
                        aria-pressed={speed === rate}
                        popoverTarget={`${id}-speed`}
                        popoverTargetAction="hide"
                        onClick={() => {
                          setSpeed(rate);
                          player.setSpeed(rate);
                        }}
                      >
                        {formatSpeed(rate)}
                      </button>
                    ))}
                  </div>
                  <div className="run-actions">
                    {running ? (
                      <>
                        <button className="generate" onClick={player.cancel}>
                          <Square size={14} /> Arrêter
                        </button>
                        <button
                          className="skip"
                          onClick={player.skip}
                          aria-label="Passer l’animation"
                        >
                          <SkipForward size={14} /> Passer
                        </button>
                      </>
                    ) : (
                      <button
                        className="generate"
                        onClick={() =>
                          player.start(
                            () => method.run(cryptoRandom()),
                            reduced,
                          )
                        }
                      >
                        <Play fill="currentColor" size={15} /> Générer une
                        grille
                      </button>
                    )}
                  </div>
                </div>
                {grid && (
                  <ResultDetails
                    key={`details-${state.session}`}
                    method={active}
                    history={history}
                    grid={grid}
                    onSaved={onGridSaved}
                  />
                )}
              </div>
            </section>
          </div>
          <p className="note">
            <Info size={13} />
            Sélection aléatoire, sans avantage prédictif.
          </p>
          <div role="status" aria-live="polite" className="sr-only">
            {announcement}
          </div>
        </main>
      </LayoutGroup>
    </MotionConfig>
  );
}
