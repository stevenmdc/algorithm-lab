import test from "node:test";
import assert from "node:assert/strict";
import { createPlayer, defaultPlaybackSpeed, playbackSpeeds } from "../player.ts";
import { divideConquer } from "../algorithms/divide-conquer.ts";

const run = () => divideConquer(() => 0);

test("skip replays the same trace and invalidates pending callbacks", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const player = createPlayer();
  let calls = 0;
  const trace = run();
  const start = () => {
    calls++;
    return trace;
  };
  player.start(start, false);
  player.start(start, false);
  player.skip();
  const final = player.getSnapshot();
  assert.deepEqual(final.result, trace.result);
  assert.equal(final.status, "completed");
  assert.equal(final.progress, 100);
  assert.equal(final.skipped, true);
  t.mock.timers.tick(10000);
  assert.equal(player.getSnapshot(), final);
  assert.equal(calls, 1);
});

test("cancel, method resets and Strict Mode subscription remounts isolate sessions", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const player = createPlayer();
  let updates = 0;
  const subscribe = () => player.subscribe(() => updates++);
  const unsubscribe = subscribe();
  unsubscribe();
  player.dispose();
  const cleanup = subscribe();
  player.start(run, false);
  player.cancel();
  assert.equal(player.getSnapshot().status, "cancelled");
  player.start(run, false);
  player.reset();
  player.start(run, true);
  player.dispose();
  cleanup();
  const before = updates;
  t.mock.timers.tick(10000);
  assert.equal(updates, before);
  player.reset();
  assert.deepEqual(player.getSnapshot().result, { numbers: [], stars: [] });
});

test("RNG failure is recoverable", () => {
  const player = createPlayer();
  player.start(() => {
    throw Error();
  }, false);
  assert.equal(player.getSnapshot().status, "error");
  player.start(run, false);
  player.skip();
  assert.equal(player.getSnapshot().status, "completed");
});

test("playback rates scale the full timeline", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout", "Date"], now: 0 });
  t.mock.method(performance, "now", () => Date.now());
  for (const rate of playbackSpeeds) {
    const player = createPlayer();
    if (rate !== defaultPlaybackSpeed) player.setSpeed(rate);
    player.start(run, false);
    t.mock.timers.tick(4500 / rate - 1);
    assert.equal(player.getSnapshot().status, "running");
    t.mock.timers.tick(2);
    assert.equal(player.getSnapshot().status, "completed");
    assert.equal(player.getSnapshot().skipped, undefined);
    assert.deepEqual(player.getSnapshot().result, run().result);
  }
});

test("changing speed mid-run preserves progress and the original trace", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout", "Date"], now: 0 });
  t.mock.method(performance, "now", () => Date.now());
  const player = createPlayer();
  const trace = run();
  let calls = 0;
  player.setSpeed(0.5);
  player.start(() => {
    calls++;
    return trace;
  }, false);
  t.mock.timers.tick(2000);
  const before = player.getSnapshot();
  assert.ok(before.progress > 0);
  player.setSpeed(0.25);
  assert.equal(player.getSnapshot(), before);
  t.mock.timers.tick(13999);
  assert.equal(player.getSnapshot().status, "running");
  t.mock.timers.tick(2);
  assert.equal(player.getSnapshot().status, "completed");
  assert.deepEqual(player.getSnapshot().result, trace.result);
  assert.equal(calls, 1);
});
