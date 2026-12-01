import {
  pools,
  type AlgorithmEvent,
  type AlgorithmTrace,
  type Draw,
  type PoolKind,
  type SimulationFrame,
  type Split,
} from "./algorithms/types.ts";

export const playbackSpeeds = [0.25, 0.5, 1, 2] as const;
export type PlaybackSpeed = (typeof playbackSpeeds)[number];
export const defaultPlaybackSpeed = 0.5;

export type Playback = {
  status: "idle" | "running" | "completed" | "cancelled" | "error";
  pool: PoolKind;
  order: readonly number[];
  focus: readonly number[];
  path: readonly Split[];
  frame?: SimulationFrame;
  batch?: Extract<AlgorithmEvent, { type: "batch" }>;
  swap?: Extract<AlgorithmEvent, { type: "swap" }>;
  result: Draw;
  progress: number;
  session: number;
  skipped?: true;
};

function initial(session: number): Playback {
  return {
    status: "idle",
    pool: "numbers",
    order: pools.numbers,
    focus: [],
    path: [],
    result: { numbers: [], stars: [] },
    progress: 0,
    session,
  };
}

function apply(state: Playback, e: AlgorithmEvent): Playback {
  switch (e.type) {
    case "phase":
      return {
        ...state,
        pool: e.pool,
        order: pools[e.pool],
        focus: [],
        path: [],
        swap: undefined,
        frame: undefined,
      };
    case "init":
      return { ...state, order: e.candidates, focus: [], path: [] };
    case "split":
      return { ...state, path: [...state.path, e], focus: e[e.chosen] };
    case "focus":
      return { ...state, focus: e.candidates };
    case "frame":
      return { ...state, frame: e.frame, focus: e.focus };
    case "swap":
      return {
        ...state,
        order: e.order,
        swap: e,
        focus: [e.order[e.from], e.order[e.to]],
      };
    case "batch":
      return { ...state, batch: e };
    case "select":
      return {
        ...state,
        focus: [e.value],
        result: {
          ...state.result,
          [e.pool]: [...state.result[e.pool], e.value],
        },
      };
    case "complete":
      return { ...state, status: "completed", progress: 100, result: e.result };
  }
}

export function createPlayer() {
  let session = 0;
  let state = initial(session);
  let trace: AlgorithmTrace | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let speed: PlaybackSpeed = defaultPlaybackSpeed;
  let updateRate: (() => void) | undefined;
  const listeners = new Set<() => void>();
  function publish(next: Playback) {
    state = next;
    listeners.forEach((listener) => listener());
  }
  function invalidate() {
    session++;
    clearTimeout(timer);
    trace = undefined;
    updateRate = undefined;
  }
  function reset(status: Playback["status"] = "idle") {
    invalidate();
    publish({ ...initial(session), status });
  }
  return {
    getSnapshot: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    reset,
    dispose: invalidate,
    cancel: () => reset("cancelled"),
    setSpeed(nextSpeed: PlaybackSpeed) {
      if (speed === nextSpeed) return;
      speed = nextSpeed;
      updateRate?.();
    },
    start(makeTrace: () => AlgorithmTrace, reduced: boolean) {
      if (trace) return;
      invalidate();
      const id = session;
      try {
        const run = makeTrace();
        trace = run;
        let index = 0;
        let elapsed = 0;
        let next: Playback = { ...initial(id), status: "running" };
        const total = run.events.reduce(
          (sum, event) => sum + event.durationMs,
          0,
        );
        const motionFactor = reduced ? 0.075 : 1;
        let rate = speed / motionFactor;
        let clockAnchor = performance.now();
        let traceAnchor = 0;
        const traceTime = (now: number) =>
          traceAnchor + (now - clockAnchor) * rate;
        function tick() {
          if (id !== session) return;
          const position = traceTime(performance.now());
          while (index < run.events.length && elapsed <= position) {
            const event = run.events[index++];
            next = apply(next, event);
            if (event.type !== "complete")
              next.progress = Math.min(99, Math.floor((100 * elapsed) / total));
            elapsed += event.durationMs;
          }
          if (index === run.events.length) {
            trace = undefined;
            updateRate = undefined;
          } else {
            timer = setTimeout(
              tick,
              Math.max(
                1,
                Math.ceil((elapsed - traceTime(performance.now())) / rate),
              ),
            );
          }
          if (next !== state) publish(next);
        }
        updateRate = () => {
          clearTimeout(timer);
          const now = performance.now();
          traceAnchor = traceTime(now);
          clockAnchor = now;
          rate = speed / motionFactor;
          tick();
        };
        tick();
      } catch {
        reset("error");
      }
    },
    skip() {
      if (!trace) return;
      const run = trace;
      invalidate();
      publish({ ...run.events.reduce(apply, initial(session)), skipped: true });
    },
  };
}
