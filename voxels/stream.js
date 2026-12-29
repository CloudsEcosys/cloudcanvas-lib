/**
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * Streaming an endless world (`./chunks.js`): which chunks to show around a view, meshed a few at a time inside a
 * time budget so moving never stalls a frame, and a warm cache so coming back costs nothing.
 *
 *   - Shown: the chunks within `radius` (chunks) of the view's centre that touch the visible rectangle, nearest
 *     first, and those ahead of the way the view is moving before those behind it.
 *   - Warm: meshed but not shown. First the chunks within the radius the camera is not looking at (a turn brings
 *     them in), then a ring `warm` chunks wide past the radius, ahead of the movement. They are meshed with what
 *     budget is left once every shown chunk is current.
 *   - Kept: a meshed chunk stays until it is past `radius + warm`, or the cache passes `cap` (least recently shown
 *     goes first). The chunk data has its own store (`keep`, in the world).
 *   - Current: a chunk is meshed again when its blocks change (its `version`) or the look does (level, others,
 *     tone, cell). Until it is, the old meshes are shown, so a step of level never shows holes.
 *
 * Pure: no DOM, no GPU. `update` answers what to draw; the caller draws it (`./endless.js`).
 */
import { chunkAt, chunkKey } from './chunks.js';
import { chunkMeshes } from './geometry.js';

/** Chunks shown around the centre, the warm ring past them, ms of meshing per update, and meshed chunks kept. */
export const STREAM_DEFAULTS = /* @__PURE__ */ Object.freeze({ radius: 6, warm: 3, budget: 6, cap: 400 });

/** How much moving toward a chunk brings it forward, in chunks of distance per unit of heading. */
const AHEAD = 0.75;

const positive = (value, fallback) => (Number.isFinite(value) && value >= 0 ? value : fallback);

/** The stream's options from the caller's, each held to a sane value. */
export function streamOptions(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  return {
    radius: Math.max(1, Math.round(positive(o.radius, STREAM_DEFAULTS.radius))),
    warm: Math.round(positive(o.warm, STREAM_DEFAULTS.warm)),
    budget: positive(o.budget, STREAM_DEFAULTS.budget),
    cap: Math.max(1, Math.round(positive(o.cap, STREAM_DEFAULTS.cap)))
  };
}

/** Whether chunk `(cx, cy)` touches `rect` (`[minX, minY, maxX, maxY]` cells; null is everywhere). */
const touches = (rect, n, cx, cy) => !rect || (cx * n < rect[2] && (cx + 1) * n > rect[0] && cy * n < rect[3] && (cy + 1) * n > rect[1]);

/**
 * The chunks around the centre chunk `[ccx, ccy]` out to `reach`, with their distance and rank (lower is sooner):
 * `[{cx, cy, d, rank}]`, ranked.
 */
export function chunksAround([ccx, ccy], reach, heading = [0, 0]) {
  const found = [];
  for (let dy = -reach; dy <= reach; dy += 1) {
    for (let dx = -reach; dx <= reach; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d <= reach + 0.5) found.push({ cx: ccx + dx, cy: ccy + dy, d, rank: d - AHEAD * (dx * heading[0] + dy * heading[1]) });
    }
  }
  return found.sort((a, b) => a.rank - b.rank);
}

/** A unit heading from the last centre to this one, or the last heading when the view barely moved. */
function headingOf(last, centre, was) {
  if (!last) return was;
  const [dx, dy] = [centre[0] - last[0], centre[1] - last[1]];
  const length = Math.hypot(dx, dy);
  return length > 0.01 ? [dx / length, dy / length] : was;
}

/** A stream over `world`. @returns {{options: object, meshed: Map, update: Function, clear: Function}} */
export function createVoxelStream(world, options = {}) {
  const o = streamOptions(options);
  const meshed = new Map();
  const state = { last: null, heading: [0, 0], shown: new Set(), tick: 0 };
  const lookKey = ({ level, others, vary, cell }) => `${level}|${others}|${vary}|${cell}`;
  const current = (entry, key, look) => entry && entry.look === key && entry.version === chunkAt(world, entry.cx, entry.cy).version;
  const mesh = (cx, cy, look, key) => {
    const version = chunkAt(world, cx, cy).version;
    const meshes = chunkMeshes(world, cx, cy, look);
    meshed.set(chunkKey(cx, cy), { cx, cy, look: key, version, meshes, used: state.tick });
  };

  /**
   * Bring the stream up to the view. `centre` is `[x, y]` cells; `rect` the visible cells (`[minX, minY, maxX,
   * maxY]`, or null); `look` is `{level, others, vary, cell}`; `now` a clock in ms (performance.now).
   * @returns {{chunks: object[], changed: boolean, pending: boolean, made: number}} what to draw, nearest first
   */
  function update({ centre, rect = null, look, now = () => performance.now() }) {
    const n = world.chunk;
    const started = now();
    state.tick += 1;
    state.heading = headingOf(state.last, centre, state.heading);
    state.last = centre;
    const key = lookKey(look);
    const around = chunksAround([Math.floor(centre[0] / n), Math.floor(centre[1] / n)], o.radius + o.warm, state.heading);
    const shown = around.filter((c) => c.d <= o.radius + 0.5 && touches(rect, n, c.cx, c.cy));
    const turnable = around.filter((c) => c.d <= o.radius + 0.5 && !touches(rect, n, c.cx, c.cy));
    const ahead = around.filter((c) => c.d > o.radius + 0.5 && c.rank < c.d);
    let made = 0;
    let pending = false;
    const order = [...shown, ...turnable, ...ahead];
    for (let i = 0; i < order.length; i += 1) {
      const c = order[i];
      if (current(meshed.get(chunkKey(c.cx, c.cy)), key, look)) continue;
      // One shown chunk is always made, so a view never waits on the clock alone.
      if (!(made === 0 && i < shown.length) && now() - started >= o.budget) {
        pending = true;
        break;
      }
      mesh(c.cx, c.cy, look, key);
      made += 1;
    }
    const chunks = shown.map((c) => meshed.get(chunkKey(c.cx, c.cy))).filter(Boolean);
    for (const entry of chunks) entry.used = state.tick;
    evict(meshed, o, n, centre);
    const changed = chunks.length !== state.shown.size || chunks.some((entry) => !state.shown.has(entry));
    state.shown = new Set(chunks);
    return { chunks, changed, pending, made };
  }

  return { options: o, meshed, update, clear: () => { meshed.clear(); state.shown = new Set(); } };
}

/** Let go of meshed chunks past `radius + warm`, then the least recently shown past `cap`. */
function evict(meshed, o, n, centre) {
  const [ccx, ccy] = [Math.floor(centre[0] / n), Math.floor(centre[1] / n)];
  const reach = o.radius + o.warm + 0.5;
  for (const [key, entry] of meshed) if (Math.hypot(entry.cx - ccx, entry.cy - ccy) > reach) meshed.delete(key);
  if (meshed.size <= o.cap) return;
  const oldest = [...meshed].sort((a, b) => a[1].used - b[1].used).slice(0, meshed.size - o.cap);
  for (const [key] of oldest) meshed.delete(key);
}
