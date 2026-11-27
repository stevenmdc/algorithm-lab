import assert from "node:assert/strict";
import test from "node:test";
import { compareHistory } from "../history.ts";

const grid = { numbers: [1, 2, 3, 4, 5], stars: [1, 2] };

function historicalDraw(numbers, stars, date = "2026-04-14") {
  return {
    date,
    numbers: [...grid.numbers.slice(0, numbers), ...[6, 7, 8, 9, 10].slice(numbers)],
    stars: [...grid.stars.slice(0, stars), ...[3, 4].slice(stars)],
  };
}

test("history recognizes all 13 EuroMillions ranks in official order", () => {
  const matchesByRank = [
    [5, 2], [5, 1], [5, 0], [4, 2], [4, 1], [3, 2], [4, 0],
    [2, 2], [3, 1], [3, 0], [1, 2], [2, 1], [2, 0],
  ];
  for (const [index, [numbers, stars]] of matchesByRank.entries()) {
    const result = compareHistory(grid, [historicalDraw(numbers, stars)]);
    assert.equal(result.best?.rank, index + 1);
    assert.equal(result.winningDraws, 1);
  }
});

test("history handles a draw outside the prize ranks and an empty archive", () => {
  for (const history of [[], [historicalDraw(1, 1)]]) {
    const result = compareHistory(grid, history);
    assert.equal(result.winningDraws, 0);
    assert.equal(result.best, undefined);
    assert.equal(result.total, history.length);
  }
});

test("history updates coverage and counts, resolving rank ties by date", () => {
  const older = historicalDraw(3, 1, "2026-04-14");
  const newer = historicalDraw(3, 1, "2026-04-17");
  newer.numbers.reverse();
  newer.stars.reverse();
  const original = compareHistory(grid, [older]);
  const updated = compareHistory(grid, [newer, older]);

  assert.equal(updated.firstDate, older.date);
  assert.equal(updated.lastDate, newer.date);
  assert.equal(updated.best?.draw, newer);
  assert.equal(updated.total, original.total + 1);
  assert.equal(updated.winningDraws, original.winningDraws + 1);
  assert.deepEqual(updated.numbers.map(({ count }) => count), [2, 2, 2, 0, 0]);
  assert.deepEqual(updated.stars.map(({ count }) => count), [2, 0]);
});
