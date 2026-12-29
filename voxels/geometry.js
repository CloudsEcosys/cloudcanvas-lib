/**
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * A voxel world as GPU mesh parts: the faces a viewer can see, one mesh per block type, for `gpuContent` on a
 * `gpu` root (`../plugins/gpu.js`). The parts map grid units onto the blit's box through `viewBox`, so x and y
 * are cells and z is px (the board's depth, toward the viewer): level `n` spans `n * cell` to `(n + 1) * cell`.
 * Lighting, depth testing and the camera's tilt, pan and zoom are the GPU port's own.
 *
 * What is drawn depends on the active `level`: the levels at and below it are solid; those above are `faded`,
 * `hidden` or `shown` (solid too). A face is left out when a block that hides it sits against it; a block of a
 * see-through type (alpha below 1) hides only its own kind, so the ground shows under water. Bottom faces are
 * never drawn: the camera stays above the plane. `turn` turns the grid by quarter turns about its centre. `vary`
 * (0..1) lightens and darkens neighbouring blocks by turns, so a flat stretch still reads as blocks.
 *
 * An endless world (`./chunks.js`) is meshed a chunk at a time (`chunkMeshes`), in cells local to the chunk, so a
 * chunk's meshes do not depend on where it is and can be kept and drawn again; faces on its edges read the
 * neighbouring chunks.
 */
import { parseTint } from '../plugins/gpu.js';
import { blockAtCell } from './chunks.js';
import { blockAt } from './world.js';

/** How the levels above the active one are drawn. */
export const VOXEL_OTHERS = /* @__PURE__ */ Object.freeze(['faded', 'hidden', 'shown']);

/** How much neighbouring blocks differ in tone by default (0: not at all). */
export const VARY = 0.06;

/** The alpha of a faded level's blocks. */
export const FADED_ALPHA = 0.16;

/** Faces per mesh: four vertices each, so indices fit 16 bits. */
export const MAX_FACES = 16384;

/** The five faces drawn, by the step to the neighbour that would hide each. */
const SIDES = /* @__PURE__ */ Object.freeze([[0, 0, 1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]]);

/** A cell turned `turn` quarter turns about the grid's centre. */
export function turnCell(x, y, turn, size) {
  const [t, m] = [((Math.round(turn) % 4) + 4) % 4, size - 1];
  return [[x, y], [m - y, x], [m - x, m - y], [y, m - x]][t];
}

/** A turned cell back to the world's own. */
export function unturnCell(x, y, turn, size) {
  return turnCell(x, y, 4 - (((Math.round(turn) % 4) + 4) % 4), size);
}

/** How a level is drawn under the options: 'solid', 'faded' or null (not at all). */
export function tierOf(z, { level, others }) {
  if (z <= level || others === 'shown') return 'solid';
  return others === 'faded' ? 'faded' : null;
}

const clear = (world, type) => (world.types[type]?.alpha ?? 1) < 1;

/** How a grid's drawn cells map to the world's, and how a world cell is read: the finite world's own, turned. */
function finiteReader(world, turn) {
  return { toWorld: (vx, vy) => unturnCell(vx, vy, turn, world.size), read: (z, x, y) => blockAt(world, z, x, y) };
}

/** Whether the block in a neighbouring cell hides the face of a block of `type` in tier `tier`. */
function hides(world, options, type, tier, [vx, vy, z]) {
  const [x, y] = options.toWorld(vx, vy);
  const other = options.read(z, x, y);
  if (!other || (other !== type && clear(world, other))) return false;
  return tier === 'faded' || tierOf(z, options) === 'solid';
}

/**
 * The faces to draw, grouped by tier, type and tone: `[{tier, type, tone, faces: [[vx, vy, z, side], ...]}]`,
 * solid groups first. `vx, vy` are turned cells; `side` indexes the five drawn faces (top, +x, -x, +y, -y); `tone`
 * is -1 or 1 by the world cell's parity when `vary` is on, else 0.
 */
export function voxelFaces(world, { level = world.levels - 1, others = 'faded', turn = 0, vary = 0 } = {}) {
  return facesOf(world, { level, others, turn, vary, side: world.size, ...finiteReader(world, turn) });
}

/** The faces of a `side` x `side` grid of drawn cells, read through `options.toWorld` and `options.read`. */
function facesOf(world, options) {
  const groups = new Map();
  for (let z = 0; z < world.levels; z += 1) {
    const tier = tierOf(z, options);
    if (tier) collectLevel(world, options, z, tier, groups);
  }
  return [...groups.values()].sort((a, b) => (a.tier === b.tier ? 0 : a.tier === 'solid' ? -1 : 1));
}

/** One level's visible faces into `groups`. */
function collectLevel(world, options, z, tier, groups) {
  const n = options.side;
  for (let at = 0; at < n * n; at += 1) addBlock(world, options, [at % n, Math.floor(at / n), z], tier, groups);
}

/** One drawn cell's visible faces into `groups`, if it holds a block. */
function addBlock(world, options, [vx, vy, z], tier, groups) {
  const [x, y] = options.toWorld(vx, vy);
  const type = options.read(z, x, y);
  if (!type) return;
  const tone = options.vary ? ((x + y + z) % 2 ? 1 : -1) : 0;
  const key = `${tier}:${type}:${tone}`;
  if (!groups.has(key)) groups.set(key, { tier, type, tone, faces: [] });
  const faces = groups.get(key).faces;
  SIDES.forEach(([dx, dy, dz], side) => {
    if (!hides(world, options, type, tier, [vx + dx, vy + dy, z + dz])) faces.push([vx, vy, z, side]);
  });
}

/** One face's four corners, as `[x, y, z]` with z in px. */
function cornersOf([vx, vy, z, side], cell) {
  const [z0, z1] = [z * cell, (z + 1) * cell];
  if (side === 0) return [[vx, vy, z1], [vx + 1, vy, z1], [vx + 1, vy + 1, z1], [vx, vy + 1, z1]];
  if (side === 1 || side === 2) {
    const x = side === 1 ? vx + 1 : vx;
    return [[x, vy, z0], [x, vy + 1, z0], [x, vy + 1, z1], [x, vy, z1]];
  }
  const y = side === 3 ? vy + 1 : vy;
  return [[vx, y, z0], [vx + 1, y, z0], [vx + 1, y, z1], [vx, y, z1]];
}

/** Quads as meshes of interleaved `[x, y, z, nx, ny, nz]` vertices, at most `MAX_FACES` each. */
export function quadMeshes(quads) {
  const meshes = [];
  for (let start = 0; start < quads.length; start += MAX_FACES) {
    const chunk = quads.slice(start, start + MAX_FACES);
    const vertices = new Float32Array(chunk.length * 24);
    const indices = new Uint16Array(chunk.length * 6);
    chunk.forEach(({ corners, normal }, q) => {
      corners.forEach((corner, k) => vertices.set([...corner, ...normal], (q * 4 + k) * 6));
      indices.set([0, 1, 2, 0, 2, 3].map((i) => q * 4 + i), q * 6);
    });
    meshes.push({ vertices, indices });
  }
  return meshes;
}

/** A type's colour for a tier, as `[r, g, b, a]`, lightened or darkened by `tone * vary / 2`. */
export function colorOf(world, type, tier, tone = 0, vary = 0) {
  const k = 1 + (tone * vary) / 2;
  const [r, g, b] = parseTint(world.types[type]?.color).map((channel) => Math.min(1, channel * k));
  const alpha = world.types[type]?.alpha ?? 1;
  return [r, g, b, tier === 'faded' ? Math.min(alpha, FADED_ALPHA) : alpha];
}

/** The blocks as `gpuContent` parts: one lit mesh (or more) per tier, type and tone, solid ones first. `cell` is px. */
export function voxelMeshParts(world, { level, others, turn, cell, vary = 0 }) {
  const viewBox = [0, 0, world.size, world.size];
  return voxelFaces(world, { level, others, turn, vary }).flatMap(({ tier, type, tone, faces }) => {
    const quads = faces.map((face) => ({ corners: cornersOf(face, cell), normal: SIDES[face[3]] }));
    return quadMeshes(quads).map((mesh) => ({ mesh, color: colorOf(world, type, tier, tone, vary), lit: true, viewBox }));
  });
}

/**
 * One chunk of an endless world as meshes in cells local to it (z in px, `cell` px a level): `[{mesh, color}]`,
 * solid ones first. Draw each with `viewBox: [-cx * chunk, -cy * chunk, ...]` to put it in place.
 */
export function chunkMeshes(world, cx, cy, { level = world.levels - 1, others = 'faded', vary = 0, cell }) {
  const [x0, y0] = [cx * world.chunk, cy * world.chunk];
  const options = {
    level, others, vary, side: world.chunk,
    toWorld: (vx, vy) => [x0 + vx, y0 + vy], read: (z, x, y) => blockAtCell(world, z, x, y)
  };
  return facesOf(world, options).flatMap(({ tier, type, tone, faces }) => {
    const quads = faces.map((face) => ({ corners: cornersOf(face, cell), normal: SIDES[face[3]] }));
    return quadMeshes(quads).map((mesh) => ({ mesh, color: colorOf(world, type, tier, tone, vary) }));
  });
}

/** A flat quad over cells `[x0, y0]` to `[x1, y1]` at height `z` px, facing the viewer. */
const flat = (x0, y0, x1, y1, z) => ({ corners: [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], normal: [0, 0, 1] });

/**
 * The active level's plane as parts: a wash over the grid, its lines, and the `hover` cell (`[vx, vy]`, turned)
 * lit up, just above the level's floor. `color` is any tint; `line` is the lines' width in cells. `area`
 * (`[x0, y0, x1, y1]` cells, the whole grid by default) and `viewBox` place it on an endless world.
 */
export function levelPlaneParts(world, { level, cell, color = '#34d399', hover = null, line = 0.05, area = null, viewBox = null }) {
  const [r, g, b] = parseTint(color);
  const [x0, y0, x1, y1] = area ?? [0, 0, world.size, world.size];
  const z = level * cell;
  const box = viewBox ?? [0, 0, world.size, world.size];
  const lines = [];
  for (let i = x0; i <= x1; i += 1) lines.push(flat(i - line / 2, y0, i + line / 2, y1, z + 0.5));
  for (let i = y0; i <= y1; i += 1) lines.push(flat(x0, i - line / 2, x1, i + line / 2, z + 0.5));
  const parts = [
    { mesh: quadMeshes([flat(x0, y0, x1, y1, z + 0.25)])[0], color: [r, g, b, 0.1], lit: false, viewBox: box },
    ...quadMeshes(lines).map((mesh) => ({ mesh, color: [r, g, b, 0.35], lit: false, viewBox: box }))
  ];
  if (hover) parts.push(hoverPart(hover, { z, color, viewBox: box }));
  return parts;
}

/** The lit cell `[vx, vy]` just above the floor at height `z` px. */
export function hoverPart(hover, { z, color = '#34d399', viewBox }) {
  const [r, g, b] = parseTint(color);
  return { mesh: quadMeshes([flat(hover[0], hover[1], hover[0] + 1, hover[1] + 1, z + 0.75)])[0], color: [r, g, b, 0.45], lit: false, viewBox };
}
