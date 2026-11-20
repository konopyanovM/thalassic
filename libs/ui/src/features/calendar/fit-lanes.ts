/**
 * How many event lanes fit a day's lane space: each lane `barHeight` tall, with `gap` between
 * two lanes and none after the last.
 *
 * @example
 * fitLanes(80, 24, 4) // 3 — three lanes and two gaps make exactly 80
 * fitLanes(79, 24, 4) // 2
 * fitLanes(23, 24, 4) // 0 — not even one lane
 */
export function fitLanes(available: number, barHeight: number, gap: number): number {
  return Math.max(0, Math.floor((available + gap) / (barHeight + gap)));
}
