/** A six-digit hex colour, the form theme colours are written in. */
const HEX = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i;

/**
 * A colour at a given opacity. A hex colour becomes `rgba()`; any other form is
 * mixed with transparency in CSS, which canvas reads in every current engine.
 *
 * @example
 * withAlpha('#257de0', 0.16);  // 'rgba(37, 125, 224, 0.16)'
 */
export function withAlpha(color: string, alpha: number): string {
  const hex = HEX.exec(color.trim());
  if (!hex) return `color-mix(in srgb, ${color} ${alpha * 100}%, transparent)`;

  const [, red, green, blue] = hex;
  return `rgba(${parseInt(red, 16)}, ${parseInt(green, 16)}, ${parseInt(blue, 16)}, ${alpha})`;
}
