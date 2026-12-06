/**
 * The radius of each bubble, so its area stands in proportion to its size: the
 * largest size takes `maxRadius`, and a size a quarter of it half that radius.
 * A size of zero or less draws no bubble. Drawing size by radius instead would
 * make a value twice another look four times as large.
 *
 * @example
 * bubbleRadii([100, 25, 0], 20);  // [20, 10, 0]  // a quarter of the area is half the radius
 */
export function bubbleRadii(sizes: readonly number[], maxRadius: number): number[] {
  const largest = Math.max(0, ...sizes);
  if (largest === 0) return sizes.map(() => 0);

  return sizes.map((size) => (size > 0 ? maxRadius * Math.sqrt(size / largest) : 0));
}
