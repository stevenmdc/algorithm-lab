import { CircuitBoard, Dna, Focus, GitFork, ListFilter } from "lucide-react";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { pools, quotas } from "../algorithms/types";
import type { Playback, PlaybackSpeed } from "../player";
import { format } from "./format";

export type VisualizerProps = {
  state: Playback;
  id: string;
  reduced: boolean;
  speed: PlaybackSpeed;
};

function SimulationPlot({
  title,
  detail,
  children,
}: {
  title: ReactNode;
  detail?: string;
  children: ReactNode;
}) {
  return (
    <section className="plot">
      <div className="plot-heading">
        <span>{title}</span>
        {detail && <small>{detail}</small>}
      </div>
      {children}
    </section>
  );
}

const particles = Array.from({ length: 18 }, (_, i) => {
  const angle = i * 2.39996;
  const radius = 22 + ((i * 13) % 61);
  return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius };
});

export function SwarmPlot({ state, reduced, speed }: VisualizerProps) {
  const frame = state.frame?.kind === "swarm" ? state.frame : undefined;
  const target = frame?.target ?? 1;
  const columns = state.pool === "stars" ? 6 : 10;
  const rows = pools[state.pool].length / columns;
  const x = 174 + (((target - 1) % columns) - (columns - 1) / 2) * 30;
  const y = 100 + (Math.floor((target - 1) / columns) - (rows - 1) / 2) * 31;
  const spread = frame?.settled ? 0.16 : 0.48;
  const duration = reduced ? 0 : (frame?.settled ? 0.16 : 0.15) / speed;

  return (
    <SimulationPlot
      title={
        <>
          <Focus /> Champ de particules
        </>
      }
      detail={frame && `Cible ${format(target)}`}
    >
      <svg
        className="simulation-graphic"
        viewBox="0 0 348 200"
        aria-hidden="true"
      >
        {pools[state.pool].map((value) => (
          <circle
            key={value}
            className="simulation-node"
            cx={174 + (((value - 1) % columns) - (columns - 1) / 2) * 30}
            cy={100 + (Math.floor((value - 1) / columns) - (rows - 1) / 2) * 31}
            r="2"
          />
        ))}
        {frame && <circle className="swarm-target" cx={x} cy={y} r="14" />}
        {particles.map((particle, index) => (
          <motion.circle
            key={index}
            className="swarm-particle"
            r={index % 3 === 0 ? 3 : 2}
            initial={false}
            animate={{
              cx: frame ? x + particle.x * spread : 174 + particle.x * 1.65,
              cy: frame ? y + particle.y * spread : 100 + particle.y,
              opacity: frame ? 0.9 : 0.5,
            }}
            transition={{ duration, ease: "easeOut" }}
          />
        ))}
      </svg>
    </SimulationPlot>
  );
}

export function WalkPlot({ state, reduced, speed }: VisualizerProps) {
  const frame = state.frame?.kind === "walk" ? state.frame : undefined;
  const nodes = frame?.nodes ?? pools[state.pool];
  const path = frame?.path ?? [];
  const positions = nodes.map((value, i) => {
    const angle = (2 * Math.PI * i) / nodes.length - Math.PI / 2;
    return {
      value,
      x: 174 + 128 * Math.cos(angle),
      y: 100 + 78 * Math.sin(angle),
    };
  });
  const points = new Map(positions.map((point) => [point.value, point]));
  const trail = path.map((value) => points.get(value)!);
  const current = trail.at(-1);

  return (
    <SimulationPlot
      title={
        <>
          <CircuitBoard /> Réseau circulaire
        </>
      }
      detail={current && `Pas ${path.length - 1} · ${format(current.value)}`}
    >
      <svg
        className="simulation-graphic"
        viewBox="0 0 348 200"
        aria-hidden="true"
      >
        <ellipse className="walk-ring" cx="174" cy="100" rx="128" ry="78" />
        {positions.map(({ value, x, y }, index) => {
          const neighbor = positions[(index + 5) % positions.length];
          return (
            <line
              key={value}
              className="walk-edge"
              x1={x}
              y1={y}
              x2={neighbor.x}
              y2={neighbor.y}
            />
          );
        })}
        {positions.map(({ value, x, y }) => (
          <circle
            key={value}
            className="simulation-node"
            cx={x}
            cy={y}
            r="2.7"
          />
        ))}
        {trail.slice(1).map(({ x, y }, index) => (
          <motion.line
            key={index}
            className="walk-trail"
            x1={trail[index].x}
            y1={trail[index].y}
            x2={x}
            y2={y}
            initial={reduced ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: reduced ? 0 : 0.09 / speed }}
          />
        ))}
        {current && (
          <motion.circle
            className="walk-marker"
            r="5.5"
            initial={false}
            animate={{ cx: current.x, cy: current.y }}
            transition={{ duration: reduced ? 0 : 0.085 / speed }}
          />
        )}
      </svg>
    </SimulationPlot>
  );
}

function Tiles({
  values,
  count,
  cut,
  changed,
  reduced,
  speed,
}: {
  values: readonly number[];
  count: number;
  cut?: number;
  changed?: number;
  reduced: boolean;
  speed: PlaybackSpeed;
}) {
  return (
    <div className="simulation-tiles">
      {Array.from({ length: count }, (_, index) => (
        <div
          className={`simulation-tile ${index === changed ? "changed" : cut !== undefined && index < cut ? "inherited" : ""}`}
          key={index}
        >
          <motion.span
            key={values[index]}
            initial={
              values[index] === undefined || reduced
                ? false
                : { opacity: 0, y: -6 }
            }
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduced ? 0 : 0.14 / speed }}
          >
            {values[index] === undefined ? "–" : format(values[index])}
          </motion.span>
        </div>
      ))}
    </div>
  );
}

export function GeneticPlot({ state, reduced, speed }: VisualizerProps) {
  const frame = state.frame?.kind === "genetic" ? state.frame : undefined;
  const count = quotas[state.pool];
  const stage =
    frame?.mutatedIndex !== undefined
      ? "Mutation"
      : frame?.child.length
        ? "Croisement"
        : "Parents";
  return (
    <SimulationPlot
      title={
        <>
          <Dna /> Évolution neutre
        </>
      }
      detail={stage}
    >
      <div className="simulation-stack">
        <div>
          <span>Parent A</span>
          <Tiles
            values={frame?.parents[0] ?? []}
            count={count}
            cut={frame?.cut}
            reduced={reduced}
            speed={speed}
          />
        </div>
        <div>
          <span>Parent B</span>
          <Tiles
            values={frame?.parents[1] ?? []}
            count={count}
            reduced={reduced}
            speed={speed}
          />
        </div>
        <div>
          <span>Enfant</span>
          <Tiles
            values={frame?.child ?? []}
            count={count}
            cut={frame?.cut}
            changed={frame?.mutatedIndex}
            reduced={reduced}
            speed={speed}
          />
        </div>
      </div>
    </SimulationPlot>
  );
}

export function ReservoirPlot({ state, reduced, speed }: VisualizerProps) {
  const frame = state.frame?.kind === "reservoir" ? state.frame : undefined;
  const total = pools[state.pool].length;
  const seen = frame?.seen ?? 0;
  const action =
    frame?.replacedIndex !== undefined
      ? `Remplace la case ${frame.replacedIndex + 1}`
      : frame
        ? seen <= quotas[state.pool]
          ? "Ajout au réservoir"
          : "Candidat écarté"
        : "Candidat entrant";

  return (
    <SimulationPlot
      title={
        <>
          <ListFilter /> Réservoir
        </>
      }
      detail={`${seen} / ${total}`}
    >
      <div className="reservoir-flow">
        <div className="reservoir-input">
          <Tiles
            values={frame ? [frame.value] : []}
            count={1}
            reduced={reduced}
            speed={speed}
          />
          <span>{action}</span>
        </div>
        <Tiles
          values={frame?.slots ?? []}
          count={quotas[state.pool]}
          changed={frame?.replacedIndex}
          reduced={reduced}
          speed={speed}
        />
        <div className="reservoir-track" aria-hidden="true">
          <motion.i
            initial={false}
            animate={{ scaleX: seen / total }}
            transition={{ duration: reduced ? 0 : 0.12 / speed }}
          />
        </div>
      </div>
    </SimulationPlot>
  );
}

export function QuickselectPlot({ state, reduced, speed }: VisualizerProps) {
  const frame = state.frame?.kind === "quickselect" ? state.frame : undefined;
  const total = pools[state.pool].length;
  const segments = frame?.narrowed
    ? [
        { label: "Retenus", count: frame.kept.length, tone: "kept" },
        {
          label: "Restants",
          count: total - frame.kept.length - frame.discarded.length,
          tone: "pivot",
        },
        { label: "Écartés", count: frame.discarded.length, tone: "discarded" },
      ]
    : [
        {
          label: "Sous le pivot",
          count: frame?.lower.length ?? 0,
          tone: "kept",
        },
        { label: "Pivot", count: frame ? 1 : 0, tone: "pivot" },
        {
          label: "Au-dessus",
          count: frame?.higher.length ?? 0,
          tone: "discarded",
        },
      ];

  return (
    <SimulationPlot
      title={
        <>
          <GitFork /> Partition par priorité
        </>
      }
      detail={frame && `Pivot ${format(frame.pivot)}`}
    >
      <div className="quickselect-flow">
        <div className="quickselect-bar" aria-hidden="true">
          {segments.map(({ count, tone }) => (
            <motion.i
              key={tone}
              className={tone}
              initial={false}
              animate={{ flexGrow: count }}
              transition={{ duration: reduced ? 0 : 0.1 / speed }}
            />
          ))}
        </div>
        <div className="quickselect-summary">
          {segments.map(({ label, count, tone }) => (
            <span className={tone} key={label}>
              <strong>{count}</strong>
              {label}
            </span>
          ))}
        </div>
      </div>
    </SimulationPlot>
  );
}
