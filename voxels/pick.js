/**
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * From a point on the host to a cell of a voxel world, through the root's camera. The camera's own `unproject`
 * finds the canvas plane (z = 0); a level's floor is the plane raised by `level * cell` px, so the same solve is
 * made with the raise folded into the camera's projection (`Camera#projected`).
 */

/** Below this the point is behind the viewer. */
const NEAR_W = 1e-6;

/** A host point back to the plane at height `z` px; null when the ray misses it. @returns {{x: number, y: number}|null} */
export function unprojectAt(camera, sx, sy, hostRect = {}, z = 0) {
  const m = camera.projected(hostRect);
  const [m12, m13, m15] = [m[12] + m[8] * z, m[13] + m[9] * z, m[15] + m[11] * z];
  const a = m[0] - sx * m[3];
  const b = m[4] - sx * m[7];
  const c = m[1] - sy * m[3];
  const d = m[5] - sy * m[7];
  const det = a * d - b * c;
  if (Math.abs(det) < 1e-12) return null;
  const e = sx * m15 - m12;
  const f = sy * m15 - m13;
  const x = (e * d - b * f) / det;
  const y = (a * f - e * c) / det;
  return m[3] * x + m[7] * y + m15 > NEAR_W ? { x, y } : null;
}

/**
 * The turned cell `[vx, vy]` on a level's floor under a host point, or null off the grid. `box` is the blit's
 * box on the canvas; `cell` is px per cell. A null `size` is an endless world: every cell is on it.
 */
export function cellUnder(camera, hostRect, box, { size, level, cell }, sx, sy) {
  const point = unprojectAt(camera, sx, sy, hostRect, level * cell);
  if (!point) return null;
  const [vx, vy] = [Math.floor((point.x - box.x) / cell), Math.floor((point.y - box.y) / cell)];
  if (size === null) return [vx, vy];
  return vx >= 0 && vy >= 0 && vx < size && vy < size ? [vx, vy] : null;
}
