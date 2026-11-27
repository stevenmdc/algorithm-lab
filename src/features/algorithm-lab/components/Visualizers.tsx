import {
  ArrowLeftRight,
  ChartNoAxesColumn,
  GitFork,
  Grid2X2,
  Layers2,
} from "lucide-react";
import { motion } from "motion/react";
import { pools, quotas, type MethodId } from "../algorithms/types";
import { simulations } from "../algorithms/monte-carlo";
import { format } from "./format";
import {
  GeneticPlot,
  QuickselectPlot,
  ReservoirPlot,
  SwarmPlot,
  WalkPlot,
  type VisualizerProps as Props,
} from "./SimulationPlots";

function halves(values: readonly number[]) {
  const middle = Math.ceil(values.length / 2);
  return [values.slice(0, middle), values.slice(middle)];
}

function PartitionTree({ state, reduced, speed }: Props) {
  const path = state.path;
  // Keep the current split and its parent on screen even near the leaf.
  const first = path[Math.max(0, path.length - 2)];
  const second = path.length > 1 ? path.at(-1) : undefined;
  const root = first ? [...first.left, ...first.right] : state.order;
  const children = first ? [first.left, first.right] : halves(root);
  const leaves = children.flatMap((group, index) => {
    if (second && index === Number(first.chosen === "right"))
      return [second.left, second.right];
    return group.length > 1 ? halves(group) : [[], []];
  });
  const groups = [root, ...children, ...leaves];
  const points = [
    [174, 26],
    [86, 99],
    [262, 99],
    [42, 172],
    [129, 172],
    [218, 172],
    [305, 172],
  ];
  const chosen = first ? (first.chosen === "left" ? 1 : 2) : -1;
  const leaf = second ? 2 * chosen + (second.chosen === "left" ? 1 : 2) : -1;
  const lit = (i: number) => i === 0 || i === chosen || i === leaf;
  return (
    <svg
      className="partition-tree"
      viewBox="0 0 348 200"
      aria-label="Arbre des partitions, bornes des groupes de candidats"
      role="img"
    >
      {points.slice(1).map(([x, y], i) => {
        if (!groups[i + 1].length) return null;
        const [px, py] = points[Math.floor(i / 2)];
        const mid = (y + py) / 2;
        return (
          <motion.path
            key={i}
            animate={{ pathLength: lit(i + 1) ? [0, 1] : 1 }}
            transition={{ duration: reduced ? 0 : 0.1 / speed }}
            d={`M ${px} ${py + 15} V ${mid - 4} Q ${px} ${mid} ${px + Math.sign(x - px) * 4} ${mid} H ${x - Math.sign(x - px) * 4} Q ${x} ${mid} ${x} ${mid + 4} V ${y - 15}`}
            className={lit(i + 1) ? "tree-link chosen" : "tree-link"}
          />
        );
      })}
      {groups.map((values, i) => {
        if (!values.length) return null;
        const [x, y] = points[i];
        const w = i === 0 ? 91 : i < 3 ? 79 : 72;
        const h = i === 0 ? 37 : i < 3 ? 33 : 29;
        return (
          <g
            key={i}
            className={`tree-node depth-${i === 0 ? 0 : i < 3 ? 1 : 2} ${lit(i) ? "chosen" : ""}`}
          >
            <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx="6" />
            <text x={x} y={y} textAnchor="middle" dominantBaseline="central">
              {values.length === 1
                ? format(values[0])
                : `${format(values[0])}–${format(values[values.length - 1])}`}
            </text>
            {i < 3 && <circle cx={x} cy={y + h / 2} r="2.6" />}
          </g>
        );
      })}
    </svg>
  );
}

function NumberPool({
  state,
  id,
  reduced,
  speed,
  shuffle,
}: Props & { shuffle?: boolean }) {
  const values = shuffle ? state.order : pools[state.pool];
  const available = pools[state.pool].length - state.result[state.pool].length;
  const selected = state.result[state.pool];
  const split = state.path.at(-1);
  const partition =
    state.frame?.kind === "quickselect" ? state.frame : undefined;
  return (
    <section className="plot pool-plot">
      <div className="plot-heading">
        <span>
          <Grid2X2 /> Pool de candidats
        </span>
        <small>
          {available} {state.pool === "stars" ? "étoiles" : "numéros"}
        </small>
      </div>
      <div className="number-grid" aria-label="Candidats">
        {values.map((value) => {
          const extracted = selected.includes(value);
          const focused = state.focus.includes(value);
          const retained = partition?.kept.includes(value);
          const discarded = partition?.discarded.includes(value);
          const pivot =
            partition && !partition.narrowed && partition.pivot === value;
          const upper =
            partition &&
            !partition.narrowed &&
            partition.higher.includes(value);
          let tone = state.focus.length ? "muted" : "";
          if (extracted) tone = "extracted";
          else if (retained) tone = "retained";
          else if (discarded) tone = "discarded";
          else if (pivot) tone = "pivot";
          else if (upper) tone = "upper";
          else if (focused) tone = "focused";
          const offset =
            !reduced && split
              ? split.left.includes(value)
                ? -2
                : split.right.includes(value)
                  ? 2
                  : 0
              : 0;
          return (
            <motion.span
              layout={shuffle && !reduced ? "position" : false}
              key={state.pool + value}
              id={`${id}-${state.pool}-${value}`}
              animate={{ x: offset }}
              transition={{
                duration: reduced ? 0 : (shuffle ? 0.16 : 0.08) / speed,
              }}
              className={`candidate ${tone}`}
            >
              {format(value)}
            </motion.span>
          );
        })}
      </div>
    </section>
  );
}

function DivideVisualizer(props: Props) {
  return (
    <>
      <section className="plot diagram-plot">
        <div className="plot-heading">
          <span>
            <GitFork /> Arbre de partition
          </span>
        </div>
        <PartitionTree {...props} />
      </section>
      <NumberPool {...props} />
    </>
  );
}

function ShuffleVisualizer(props: Props) {
  const { state } = props;
  const swap = state.swap;
  return (
    <>
      <section className="plot diagram-plot">
        <div className="plot-heading">
          <span>
            <ArrowLeftRight /> Échange de positions
          </span>
        </div>
        <div className="swap-diagram">
          {[swap?.from, swap?.to].map((position, i) => (
            <div className="swap-side" key={i}>
              <span className="exchange-card">
                {position === undefined ? "··" : format(swap!.order[position])}
              </span>
              <small>Index {position ?? (i ? "j" : "i")}</small>
            </div>
          ))}
          <ArrowLeftRight className="swap-arrow" />
        </div>
      </section>
      <NumberPool {...props} shuffle />
    </>
  );
}

const occurrences = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });

function MonteVisualizer({ state, id, reduced, speed }: Props) {
  const counts =
    state.pool === "numbers"
      ? state.batch?.numberCounts
      : state.batch?.starCounts;
  const processed = state.batch?.processed ?? 0;
  const expected = (processed * quotas[state.pool]) / pools[state.pool].length;
  const max = Math.max(1, expected, ...(counts ?? []));
  return (
    <>
      <section className="plot simulation-plot">
        <div className="plot-heading">
          <span>
            <Layers2 /> Échantillonnage
          </span>
        </div>
        <div className="simulation-count">
          <strong>{processed}</strong>
          <span> / {simulations}</span>
          <small>grilles simulées</small>
        </div>
      </section>
      <section className="plot histogram-plot">
        <div className="plot-heading">
          <span>
            <ChartNoAxesColumn /> Fréquences observées
          </span>
          <small>{state.pool === "stars" ? "Étoiles" : "Numéros"}</small>
        </div>
        <div className="histogram">
          {pools[state.pool].map((value, i) => (
            <div className="bar-track" key={value}>
              <motion.div
                id={`${id}-${state.pool}-${value}`}
                title={`${format(value)} · ${counts?.[i] ?? 0} occurrences`}
                className={`bar ${state.result[state.pool].includes(value) ? "extracted" : state.focus.includes(value) ? "focused" : ""}`}
                initial={false}
                animate={{ scaleY: Math.max(0.018, (counts?.[i] ?? 0) / max) }}
                transition={{ duration: reduced ? 0 : 0.12 / speed }}
              />
            </div>
          ))}
          <motion.div
            className="histogram-reference"
            aria-hidden="true"
            initial={false}
            animate={{ bottom: `${(expected / max) * 100}%` }}
            transition={{ duration: reduced ? 0 : 0.12 / speed }}
          />
        </div>
        <div className="axis">
          <span>01</span>
          <span>{state.pool === "numbers" ? "25" : "06"}</span>
          <span>{pools[state.pool].length}</span>
        </div>
        <p className="histogram-key">
          Occurrences attendues par valeur · {occurrences.format(expected)}
        </p>
      </section>
    </>
  );
}

function withPool(Plot: React.ComponentType<Props>) {
  return function SimulationVisualizer(props: Props) {
    return (
      <>
        <Plot {...props} />
        <NumberPool {...props} />
      </>
    );
  };
}

export const visualizers = {
  "divide-conquer": DivideVisualizer,
  "fisher-yates": ShuffleVisualizer,
  "monte-carlo": MonteVisualizer,
  "particle-swarm": withPool(SwarmPlot),
  "random-walk": withPool(WalkPlot),
  genetic: withPool(GeneticPlot),
  reservoir: withPool(ReservoirPlot),
  quickselect: withPool(QuickselectPlot),
} satisfies Record<MethodId, React.ComponentType<Props>>;
