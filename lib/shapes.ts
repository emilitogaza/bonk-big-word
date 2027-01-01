const POINTS = 120;

/**
 * A clip-path polygon that fills its box. `square` goes from 2 (round) towards a rectangle,
 * `lobes` is the number of waves around the edge and `depth` how deep they cut.
 * Every shape has the same number of points, so any shape can morph into any other.
 */
export function shape(square: number, lobes = 0, depth = 0) {
  const points = Array.from({ length: POINTS }, (_, i) => {
    const angle = (i / POINTS) * Math.PI * 2;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const edge = (Math.abs(cos) ** square + Math.abs(sin) ** square) ** (-1 / square);
    const radius = 50 * edge * (1 - depth + depth * Math.cos(lobes * angle));
    return `${(50 + radius * cos).toFixed(2)}% ${(50 + radius * sin).toFixed(2)}%`;
  });
  return `polygon(${points.join(",")})`;
}

export const wordShapes = [
  shape(2.6, 12, 0.035),
  shape(5),
  shape(3.2, 8, 0.05),
  shape(2.2, 16, 0.03),
  shape(4, 4, 0.05),
];

export const cookie = shape(2, 9, 0.06);
export const clover = shape(2, 4, 0.13);
export const sunny = shape(2, 8, 0.08);
export const scallop = shape(2, 12, 0.06);
export const burst = shape(2, 14, 0.06);
export const squircle = shape(5);
