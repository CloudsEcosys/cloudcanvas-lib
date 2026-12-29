/**
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * The voxel world: `levels` stacked square grids of `size` x `size` cells, each cell empty or one block of a named
 * type. Types are the caller's (`{ name: { color, alpha? } }`); the world holds no content of its own. Every change
 * goes through `setBlock`, which bumps `version` and says what was there before, so a host can record edits.
 * The plain form, for saving and loading, is `{ size, levels, types, blocks: [[level, x, y, type], ...] }`.
 */

/** The largest grid side, the most levels and the most types a world takes. */
export const VOXEL_LIMITS = /* @__PURE__ */ Object.freeze({ size: 256, levels: 64, types: 255 });

const whole = (value, low, high, name) => {
  const n = Number(value);
  if (!Number.isInteger(n) || n < low || n > high) throw new RangeError(`voxels: ${name} must be a whole number from ${low} to ${high}`);
  return n;
};

/** A copy of the types, each with a `#rrggbb` (or any tint) `color` and an optional `alpha` (0..1). */
function typesFrom(types) {
  const entries = Object.entries(types && typeof types === 'object' ? types : {});
  if (entries.length > VOXEL_LIMITS.types) throw new RangeError(`voxels: at most ${VOXEL_LIMITS.types} types`);
  return Object.fromEntries(entries.map(([name, type]) => [name, { color: String(type?.color ?? '#94a3b8'), ...(Number.isFinite(type?.alpha) ? { alpha: type.alpha } : {}) }]));
}

/** An empty world. @returns {{size: number, levels: number, types: object, names: string[], cells: Uint8Array, version: number}} */
export function createVoxelWorld({ size = 16, levels = 8, types = {} } = {}) {
  const [side, high] = [whole(size, 1, VOXEL_LIMITS.size, 'size'), whole(levels, 1, VOXEL_LIMITS.levels, 'levels')];
  const kept = typesFrom(types);
  return { size: side, levels: high, types: kept, names: ['', ...Object.keys(kept)], cells: new Uint8Array(side * side * high), version: 0 };
}

/** Whether a cell is inside the world. */
export function inVoxelWorld(world, level, x, y) {
  return [level, x, y].every(Number.isInteger) && level >= 0 && level < world.levels && x >= 0 && x < world.size && y >= 0 && y < world.size;
}

const indexOf = (world, level, x, y) => (level * world.size + y) * world.size + x;

/** The type of the block in a cell, or null (empty, or outside the world). */
export function blockAt(world, level, x, y) {
  return inVoxelWorld(world, level, x, y) ? world.names[world.cells[indexOf(world, level, x, y)]] || null : null;
}

/**
 * Put a block of `type` in a cell, or empty it (`type` null). An unknown type or a cell outside throws.
 * @returns {{changed: boolean, previous: string|null}}
 */
export function setBlock(world, level, x, y, type) {
  if (!inVoxelWorld(world, level, x, y)) throw new RangeError(`voxels: no cell ${level},${x},${y}`);
  const code = type === null || type === undefined ? 0 : world.names.indexOf(type);
  if (code < 0) throw new TypeError(`voxels: no block type "${type}"`);
  const at = indexOf(world, level, x, y);
  const previous = world.names[world.cells[at]] || null;
  if (world.cells[at] === code) return { changed: false, previous };
  world.cells[at] = code;
  world.version += 1;
  return { changed: true, previous };
}

/** Add a block type, or change its look. Bumps `version`, so a view draws it again. */
export function setVoxelType(world, name, type) {
  const key = String(name);
  if (!key) throw new TypeError('voxels: a type needs a name');
  if (!world.names.includes(key)) {
    if (world.names.length > VOXEL_LIMITS.types) throw new RangeError(`voxels: at most ${VOXEL_LIMITS.types} types`);
    world.names.push(key);
  }
  world.types[key] = typesFrom({ [key]: type })[key];
  world.version += 1;
  return world;
}

/** Every block, level by level, row by row: `{level, x, y, type}`. */
export function blocksOf(world) {
  const found = [];
  world.cells.forEach((code, at) => {
    if (code === 0) return;
    const x = at % world.size;
    const y = Math.floor(at / world.size) % world.size;
    found.push({ level: Math.floor(at / (world.size * world.size)), x, y, type: world.names[code] });
  });
  return found;
}

/** The world in its plain form, for saving: `{size, levels, types, blocks: [[level, x, y, type], ...]}`. */
export function voxelData(world) {
  return { size: world.size, levels: world.levels, types: typesFrom(world.types), blocks: blocksOf(world).map(({ level, x, y, type }) => [level, x, y, type]) };
}

/** A world from its plain form. Blocks outside the world or of an unknown type throw, naming the first. */
export function voxelWorldFrom(data) {
  const world = createVoxelWorld(data ?? {});
  for (const block of Array.isArray(data?.blocks) ? data.blocks : []) {
    const [level, x, y, type] = Array.isArray(block) ? block : [block?.level, block?.x, block?.y, block?.type];
    setBlock(world, level, x, y, type);
  }
  world.version = 0;
  return world;
}
