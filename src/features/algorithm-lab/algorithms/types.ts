export type MethodId =
  | "divide-conquer"
  | "fisher-yates"
  | "monte-carlo"
  | "particle-swarm"
  | "random-walk"
  | "genetic"
  | "reservoir"
  | "quickselect";
export type PoolKind = "numbers" | "stars";
export type RandomInt = (maxExclusive: number) => number;
export type Draw = {
  readonly numbers: readonly number[];
  readonly stars: readonly number[];
};
export type SavedGrid = Draw & {
  readonly id: string;
  readonly generatedAt: string;
  readonly method: string;
};
export type Split = {
  left: readonly number[];
  right: readonly number[];
  chosen: "left" | "right";
};

export type SimulationFrame =
  | { kind: "swarm"; target: number; settled: boolean }
  | { kind: "walk"; nodes: readonly number[]; path: readonly number[] }
  | {
      kind: "genetic";
      parents: readonly (readonly number[])[];
      child: readonly number[];
      cut: number;
      mutatedIndex?: number;
    }
  | {
      kind: "reservoir";
      seen: number;
      value: number;
      slots: readonly number[];
      replacedIndex?: number;
    }
  | {
      kind: "quickselect";
      pivot: number;
      lower: readonly number[];
      higher: readonly number[];
      kept: readonly number[];
      discarded: readonly number[];
      narrowed: boolean;
    };

export type EventData =
  | { type: "init"; pool: PoolKind; candidates: readonly number[] }
  | { type: "phase"; pool: PoolKind }
  | ({ type: "split"; pool: PoolKind } & Split)
  | { type: "focus"; pool: PoolKind; candidates: readonly number[] }
  | { type: "frame"; frame: SimulationFrame; focus: readonly number[] }
  | {
      type: "swap";
      pool: PoolKind;
      from: number;
      to: number;
      order: readonly number[];
    }
  | {
      type: "batch";
      processed: number;
      total: number;
      numberCounts: readonly number[];
      starCounts: readonly number[];
    }
  | { type: "select"; pool: PoolKind; value: number; slot: number }
  | { type: "complete"; result: Draw };

export type AlgorithmEvent = Readonly<EventData & { durationMs: number }>;
export type AlgorithmTrace = {
  readonly events: readonly AlgorithmEvent[];
  readonly result: Draw;
};
export type AlgorithmDefinition = {
  id: MethodId;
  label: string;
  description: string;
  run: (rng: RandomInt) => AlgorithmTrace;
};

export const candidates = (size: number) =>
  Array.from({ length: size }, (_, i) => i + 1);
export const pools = {
  numbers: candidates(50),
  stars: candidates(12),
} as const;
export const quotas = { numbers: 5, stars: 2 } as const;
export const phases = ["numbers", "stars"] as const;

// Event durations describe time spent displaying each event. Keep seven flights readable.
export function finish(events: EventData[], result: Draw): AlgorithmTrace {
  const weights = {
    init: 0.6,
    phase: 0.4,
    split: 1,
    focus: 0.8,
    swap: 1.5,
    batch: 1.6,
    frame: 1.6,
  };
  const total = events.reduce(
    (sum, event) =>
      sum +
      (event.type in weights ? weights[event.type as keyof typeof weights] : 0),
    0,
  );
  const eventsWithTime = events.map((event) => ({
    ...event,
    durationMs:
      event.type === "select"
        ? 265
        : event.type === "complete"
          ? 0
          : (weights[event.type] / total) * (4500 - 7 * 265),
  }));
  return {
    events: [...eventsWithTime, { type: "complete", result, durationMs: 0 }],
    result,
  };
}
