/**
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * An endless voxel world: the ground split into square chunks of `chunk` x `chunk` cells, `levels` high, made on
 * first read by the caller's `generate` and kept in a least-recently-used store of at most `keep` chunks. A chunk
 * let go is made again the same way when it is read again, so `generate` must give the same blocks for the same
 * chunk every time (seeded by the chunk's coordinates, never by the order chunks are asked for). The person's
 * edits are kept apart from the chunks, per chunk, and laid over a chunk each time it is made, so letting a chunk
 * go never loses one. Types are the caller's, as in `world.js`; the world holds no content of its own.
 *
 *   const world = createChunkWorld({ chunk: 16, levels: 12, types, generate: (cx, cy, put, info) => { ... } });
 *   blockAtCell(world, 3, -40, 912);   setBlockAtCell(world, 3, -40, 912, 'stone');
 *
 * `put(level, x, y, type)` takes cells local to the chunk (0 .. chunk - 1); `info` is `{chunk, levels, seed}`.
 */
import { VOXEL_LIMITS } from './world.js';

/** The chunk side, the levels and how many chunks are kept by default. */
export const CHUNK_DEFAULTS = /* @__PURE__ */ Object.freeze({ chunk: 16, levels: 12, keep: 2048 });

/** The largest chunk side. */
export const MAX_CHUNK = 64;

const whole = (value, low, high, name) => {
  const n = Number(value);
  if (!Number.isInteger(n) || n < low || n > high) throw new RangeError(`voxels: ${name} must be a whole number from ${low} to ${high}`);
  return n;
};

/** The key of chunk `(cx, cy)`. */
export const chunkKey = (cx, cy) => `${cx},${cy}`;

/** The chunk holding cell `(x, y)`, and the cell's place in it. @returns {[number, number, number, number]} */
export function chunkOfCell(world, x, y) {
  const n = world.chunk;
  const [cx, cy] = [Math.floor(x / n), Math.floor(y / n)];
  return [cx, cy, x - cx * n, y - cy * n];
}

/** An empty endless world. `types` as `createVoxelWorld`'s; `generate(cx, cy, put, info)` fills a chunk. */
export function createChunkWorld({ chunk = CHUNK_DEFAULTS.chunk, levels = CHUNK_DEFAULTS.levels, types = {}, generate = null, seed = 0, keep = CHUNK_DEFAULTS.keep } = {}) {
  const entries = Object.entries(types && typeof types === 'object' ? types : {});
  if (entries.length > VOXEL_LIMITS.types) throw new RangeError(`voxels: at most ${VOXEL_LIMITS.types} types`);
  const kept = Object.fromEntries(entries.map(([name, type]) => [name, { color: String(type?.color ?? '#94a3b8'), ...(Number.isFinite(type?.alpha) ? { alpha: type.alpha } : {}) }]));
  if (generate !== null && typeof generate !== 'function') throw new TypeError('voxels: generate must be a function');
  return {
    chunked: true, chunk: whole(chunk, 1, MAX_CHUNK, 'chunk'), levels: whole(levels, 1, VOXEL_LIMITS.levels, 'levels'),
    types: kept, names: ['', ...Object.keys(kept)], seed: Number(seed) || 0, generate, keep: whole(keep, 1, 1 << 20, 'keep'),
    chunks: new Map(), edits: new Map(), version: 0
  };
}

/** A chunk's cells, made now if it is not kept, and marked as the most recently used. */
export function chunkAt(world, cx, cy) {
  const key = chunkKey(cx, cy);
  let found = world.chunks.get(key);
  if (found) world.chunks.delete(key);
  else found = makeChunk(world, cx, cy);
  world.chunks.set(key, found);
  if (world.chunks.size > world.keep) world.chunks.delete(world.chunks.keys().next().value);
  return found;
}

/** Whether a chunk is kept now (read without making it or touching its place). */
export const hasChunk = (world, cx, cy) => world.chunks.has(chunkKey(cx, cy));

const at = (world, level, lx, ly) => (level * world.chunk + ly) * world.chunk + lx;

/** A chunk from the generator, with the person's edits laid over it. */
function makeChunk(world, cx, cy) {
  const n = world.chunk;
  const chunk = { cx, cy, cells: new Uint8Array(n * n * world.levels), version: 0 };
  const put = (level, lx, ly, type) => {
    const code = world.names.indexOf(type);
    if (code > 0 && level >= 0 && level < world.levels && lx >= 0 && ly >= 0 && lx < n && ly < n) chunk.cells[at(world, level, lx, ly)] = code;
  };
  world.generate?.(cx, cy, put, { chunk: n, levels: world.levels, seed: world.seed });
  for (const [cell, code] of world.edits.get(chunkKey(cx, cy)) ?? []) chunk.cells[cell] = code;
  return chunk;
}

/** The type of the block in a cell, or null (empty, or outside the levels). Any whole `x`, `y` is a cell. */
export function blockAtCell(world, level, x, y) {
  if (!Number.isInteger(level) || level < 0 || level >= world.levels) return null;
  const [cx, cy, lx, ly] = chunkOfCell(world, x, y);
  return world.names[chunkAt(world, cx, cy).cells[at(world, level, lx, ly)]] || null;
}

/**
 * Put a block of `type` in a cell, or empty it (`type` null), and keep it as an edit. A cell outside the levels or
 * an unknown type throws. The chunk and any neighbour whose faces it changes get a new `version`.
 * @returns {{changed: boolean, previous: string|null}}
 */
export function setBlockAtCell(world, level, x, y, type) {
  if (![level, x, y].every(Number.isInteger) || level < 0 || level >= world.levels) throw new RangeError(`voxels: no cell ${level},${x},${y}`);
  const code = type === null || type === undefined ? 0 : world.names.indexOf(type);
  if (code < 0) throw new TypeError(`voxels: no block type "${type}"`);
  const [cx, cy, lx, ly] = chunkOfCell(world, x, y);
  const chunk = chunkAt(world, cx, cy);
  const cell = at(world, level, lx, ly);
  const previous = world.names[chunk.cells[cell]] || null;
  if (chunk.cells[cell] === code) return { changed: false, previous };
  chunk.cells[cell] = code;
  const key = chunkKey(cx, cy);
  if (!world.edits.has(key)) world.edits.set(key, new Map());
  world.edits.get(key).set(cell, code);
  for (const [dx, dy] of bordersOf(world, lx, ly)) {
    const near = world.chunks.get(chunkKey(cx + dx, cy + dy));
    if (near) near.version += 1;
  }
  chunk.version += 1;
  world.version += 1;
  return { changed: true, previous };
}

/** The neighbouring chunks a cell at `(lx, ly)` touches. */
function bordersOf(world, lx, ly) {
  const last = world.chunk - 1;
  return [[lx === 0, -1, 0], [lx === last, 1, 0], [ly === 0, 0, -1], [ly === last, 0, 1]].filter(([on]) => on).map(([, dx, dy]) => [dx, dy]);
}

/** The person's edits, for saving: `[[level, x, y, type or null], ...]`. */
export function chunkEdits(world) {
  const n = world.chunk;
  const found = [];
  for (const [key, cells] of world.edits) {
    const [cx, cy] = key.split(',').map(Number);
    for (const [cell, code] of cells) {
      const level = Math.floor(cell / (n * n));
      found.push([level, cx * n + (cell % n), cy * n + Math.floor(cell / n) % n, world.names[code] || null]);
    }
  }
  return found;
}
