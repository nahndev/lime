// Signed difference from one angle to another, in (-π, π].
export const shortestAngle = (from: number, to: number) =>
  Math.atan2(Math.sin(to - from), Math.cos(to - from));
