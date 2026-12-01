import { phases, pools, type Draw } from "./algorithms/types.ts";

export type HistoricalDraw = Draw & { readonly date: string };

export function summarizeFrequencies(history: readonly HistoricalDraw[]) {
  let firstDate = history[0]?.date ?? "";
  let lastDate = firstDate;
  const counts = {
    numbers: pools.numbers.map(() => 0),
    stars: pools.stars.map(() => 0),
  };

  for (const draw of history) {
    if (draw.date < firstDate) firstDate = draw.date;
    if (draw.date > lastDate) lastDate = draw.date;
    for (const pool of phases) {
      for (const value of draw[pool]) {
        counts[pool][value - 1]++;
      }
    }
  }

  function rank(frequencies: number[]) {
    return frequencies
      .map((count, index) => ({ value: index + 1, count }))
      .sort((a, b) => b.count - a.count || a.value - b.value);
  }

  return {
    firstDate,
    lastDate,
    total: history.length,
    numbers: rank(counts.numbers),
    stars: rank(counts.stars),
  };
}

// Rows index the number of matching numbers, columns the matching stars.
// EuroMillions regulation, section 4.2.3.3.
const ranks = [
  [0, 0, 0],
  [0, 0, 11],
  [13, 12, 8],
  [10, 9, 6],
  [7, 5, 4],
  [3, 2, 1],
];

export function compareHistory(grid: Draw, history: readonly HistoricalDraw[]) {
  let winningDraws = 0;
  let best: { rank: number; draw: HistoricalDraw } | undefined;
  let firstDate = history[0]?.date ?? "";
  let lastDate = firstDate;
  const numbers = grid.numbers.map((value) => ({ value, count: 0 }));
  const stars = grid.stars.map((value) => ({ value, count: 0 }));

  for (const draw of history) {
    if (draw.date < firstDate) firstDate = draw.date;
    if (draw.date > lastDate) lastDate = draw.date;

    const matchingNumbers = numbers.filter(({ value }) =>
      draw.numbers.includes(value),
    );
    const matchingStars = stars.filter(({ value }) =>
      draw.stars.includes(value),
    );
    for (const entry of matchingNumbers) entry.count++;
    for (const entry of matchingStars) entry.count++;

    const rank = ranks[matchingNumbers.length][matchingStars.length];
    if (rank === 0) continue;

    winningDraws++;
    if (
      !best ||
      rank < best.rank ||
      (rank === best.rank && draw.date > best.draw.date)
    ) {
      best = { rank, draw };
    }
  }

  return {
    total: history.length,
    winningDraws,
    best,
    firstDate,
    lastDate,
    numbers,
    stars,
  };
}
