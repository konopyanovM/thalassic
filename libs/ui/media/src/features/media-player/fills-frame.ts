/**
 * Whether footage is near enough the shape of the frame it is shown in to fill
 * it, losing a sliver along two edges, rather than be shown whole between two
 * thin bars. Footage is seldom encoded at exactly the shape it is meant to be
 * seen at: an encoder rounds its size to the blocks it works in, so 1936×1072
 * stands for 16:9 and leaves hairline bars in a 16:9 frame. Footage of a shape
 * of its own, upright or square, is another matter and stays whole.
 *
 * Both shapes are width over height. The difference is measured against the
 * frame, so `tolerance` bounds how much of the footage can be cut away: at
 * `0.03`, no more than 3% of its width or of its height. `0` keeps everything
 * but an exact match whole. While either shape is unknown the answer is no.
 *
 * @example
 * fillsFrame(1936 / 1072, 16 / 9, 0.03); // true   1.6% wider than the frame
 * fillsFrame(1904 / 1088, 16 / 9, 0.03); // true   1.6% narrower
 * fillsFrame(4 / 3, 16 / 9, 0.03);       // false  25% narrower: a shape of its own
 * fillsFrame(1936 / 1072, 16 / 9, 0);    // false  no difference tolerated
 * fillsFrame(null, 16 / 9, 0.03);        // false  the footage's size is not in yet
 */
export const fillsFrame = (
  footageAspectRatio: number | null,
  frameAspectRatio: number | null,
  tolerance: number,
): boolean => {
  if (footageAspectRatio === null || frameAspectRatio === null) return false;
  return Math.abs(footageAspectRatio / frameAspectRatio - 1) <= tolerance;
};
