export type Quaternion = { x: number; y: number; z: number; w: number };

export const fromYaw = (yaw: number): Quaternion => ({ x: 0, y: Math.sin(yaw / 2), z: 0, w: Math.cos(yaw / 2) });

// Spherical interpolation from `a` to `b` along the shortest arc, `t` in [0, 1].
export function slerp(a: Quaternion, b: Quaternion, t: number): Quaternion {
  let cos = a.x * b.x + a.y * b.y + a.z * b.z + a.w * b.w;
  const sign = cos < 0 ? -1 : 1;
  cos *= sign;

  let fromWeight = 1 - t;
  let toWeight = t * sign;
  // Nearly parallel: a linear blend is accurate and avoids dividing by ~0.
  if (cos < 0.9995) {
    const angle = Math.acos(cos);
    const sin = Math.sin(angle);
    fromWeight = Math.sin((1 - t) * angle) / sin;
    toWeight = (Math.sin(t * angle) / sin) * sign;
  }

  const x = a.x * fromWeight + b.x * toWeight;
  const y = a.y * fromWeight + b.y * toWeight;
  const z = a.z * fromWeight + b.z * toWeight;
  const w = a.w * fromWeight + b.w * toWeight;
  const length = Math.hypot(x, y, z, w);
  return { x: x / length, y: y / length, z: z / length, w: w / length };
}
