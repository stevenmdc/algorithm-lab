const parisClock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Paris",
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  minute: "numeric",
  hourCycle: "h23",
});

// FDJ's regular EuroMillions draw time is around 21:05 in metropolitan France.
const drawTime = 21 * 60 + 5;

export function nextDrawDate(now: Date, lastDraw?: string) {
  const { year, month, day, hour, minute } = Object.fromEntries(
    parisClock.formatToParts(now).map(({ type, value }) => [type, Number(value)]),
  );
  // Use UTC arithmetic for calendar dates after reading the Paris clock.
  const date = new Date(Date.UTC(year, month - 1, day));
  if (hour * 60 + minute >= drawTime) date.setUTCDate(date.getUTCDate() + 1);

  const lastDrawTime = lastDraw ? Date.parse(lastDraw) : NaN;
  if (lastDrawTime >= date.getTime()) {
    date.setTime(lastDrawTime);
    date.setUTCDate(date.getUTCDate() + 1);
  }

  while (date.getUTCDay() !== 2 && date.getUTCDay() !== 5) {
    date.setUTCDate(date.getUTCDate() + 1);
  }
  return date.toISOString().slice(0, 10);
}
