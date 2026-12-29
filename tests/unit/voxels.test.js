/**
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * Voxels: the world holds typed blocks and says what each edit replaced; its plain form loads back the same; the
 * geometry keeps only faces a viewer can see, by level and tier, turned about the centre, in mesh parts the GPU
 * port maps onto the blit (cells across, px up); a host point lands on the cell under it on a raised floor, through
 * a tilted camera; a mounted world draws as the blit's parts, edits by click and by its controller, and tells its
 * host; the trait does the same from a spec and sends `cc-voxels`.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { blit } from 'cloudcanvas';
import { Camera } from 'cloudcanvas/kernel';
import { runFrame } from 'cloudcanvas/testing';
import { gpu } from '../../plugins/gpu.js';
import {
  FADED_ALPHA, MAX_FACES, VOXELS_EVENT, blockAt, blocksOf, createVoxelWorld, levelPlaneParts, mountVoxels, quadMeshes,
  setBlock, setVoxelType, turnCell, unprojectAt, unturnCell, voxelData, voxelFaces, voxelMeshParts, voxelWorldFrom, voxels, voxelsOf
} from '../../voxels/index.js';
import { coreScene } from '../helpers/core-scene.js';

const TYPES = { stone: { color: '#808080' }, water: { color: '#3366cc', alpha: 0.7 } };
const world3 = () => createVoxelWorld({ size: 3, levels: 3, types: TYPES });
const sides = (world, options) => voxelFaces(world, options).flatMap(({ tier, type, faces }) => faces.map((f) => `${tier}:${type}:${f.join(',')}`));

test('world - blocks by cell and type; each edit says what it replaced and bumps the version', () => {
  const world = world3();
  assert.deepEqual(world.names, ['', 'stone', 'water']);
  assert.deepEqual(setBlock(world, 1, 2, 0, 'stone'), { changed: true, previous: null });
  assert.equal(blockAt(world, 1, 2, 0), 'stone');
  assert.equal(world.version, 1);
  assert.deepEqual(setBlock(world, 1, 2, 0, 'stone'), { changed: false, previous: 'stone' }, 'the same block again is no change');
  assert.deepEqual(setBlock(world, 1, 2, 0, null), { changed: true, previous: 'stone' });
  assert.equal(blockAt(world, 1, 2, 0), null);
  assert.equal(blockAt(world, 9, 0, 0), null, 'outside reads as empty');
  assert.throws(() => setBlock(world, 0, 3, 0, 'stone'), RangeError);
  assert.throws(() => setBlock(world, 0, 0, 0, 'lava'), /no block type "lava"/);
  assert.throws(() => createVoxelWorld({ size: 0 }), RangeError);
  setVoxelType(world, 'lava', { color: '#ff4400' });
  assert.equal(setBlock(world, 0, 0, 0, 'lava').changed, true);
});

test('world - the plain form saves every block and loads back the same world', () => {
  const world = world3();
  setBlock(world, 0, 1, 1, 'stone');
  setBlock(world, 2, 0, 2, 'water');
  const data = voxelData(world);
  assert.deepEqual(data, { size: 3, levels: 3, types: TYPES, blocks: [[0, 1, 1, 'stone'], [2, 0, 2, 'water']] });
  const again = voxelWorldFrom(JSON.parse(JSON.stringify(data)));
  assert.deepEqual(blocksOf(again), blocksOf(world));
  assert.equal(again.version, 0, 'a loaded world starts unedited');
  assert.throws(() => voxelWorldFrom({ ...data, blocks: [[0, 5, 0, 'stone']] }), /no cell 0,5,0/);
});

test('geometry - quarter turns about the centre, and back', () => {
  assert.deepEqual(turnCell(0, 0, 1, 3), [2, 0]);
  assert.deepEqual(turnCell(0, 0, 2, 3), [2, 2]);
  for (let turn = -1; turn < 6; turn += 1) {
    for (const [x, y] of [[0, 0], [2, 1], [1, 2]]) assert.deepEqual(unturnCell(...turnCell(x, y, turn, 3), turn, 3), [x, y]);
  }
});

test('geometry - only faces nothing hides: a lone block shows five, a block on top takes the lower one\'s top', () => {
  const world = world3();
  setBlock(world, 0, 1, 1, 'stone');
  assert.equal(sides(world, { level: 2 }).length, 5, 'top and four sides; never the bottom');
  setBlock(world, 1, 1, 1, 'stone');
  const faces = sides(world, { level: 2 });
  assert.equal(faces.length, 9);
  assert.ok(!faces.includes('solid:stone:1,1,0,0'), 'the lower top is hidden');
});

test('geometry - above the active level: faded, hidden or shown; a faded block hides nothing below it', () => {
  const world = world3();
  setBlock(world, 0, 1, 1, 'stone');
  setBlock(world, 1, 1, 1, 'stone');
  assert.ok(sides(world, { level: 0, others: 'faded' }).includes('solid:stone:1,1,0,0'), 'the floor\'s top shows under a faded block');
  assert.ok(sides(world, { level: 0, others: 'faded' }).some((face) => face.startsWith('faded:stone:1,1,1')));
  assert.equal(sides(world, { level: 0, others: 'hidden' }).length, 5);
  assert.equal(sides(world, { level: 0, others: 'shown' }).length, 9);
});

test('geometry - a see-through block hides only its own kind: the ground shows under water', () => {
  const world = world3();
  setBlock(world, 0, 0, 0, 'stone');
  setBlock(world, 1, 0, 0, 'water');
  setBlock(world, 1, 1, 0, 'water');
  const faces = sides(world, { level: 2 });
  assert.ok(faces.includes('solid:stone:0,0,0,0'), 'the stone top under water');
  assert.ok(!faces.includes('solid:water:0,0,1,1'), 'water against water has no wall between');
});

test('geometry - parts map cells across and px up, coloured by tier; the floor, its lines and the hovered cell', () => {
  const world = world3();
  setBlock(world, 1, 0, 0, 'stone');
  setBlock(world, 2, 2, 2, 'stone');
  const parts = voxelMeshParts(world, { level: 1, others: 'faded', turn: 0, cell: 10 });
  assert.equal(parts.length, 2);
  assert.deepEqual(parts[0].viewBox, [0, 0, 3, 3]);
  const zs = new Set(Array.from(parts[0].mesh.vertices).filter((_, i) => i % 6 === 2));
  assert.deepEqual([...zs].sort((a, b) => a - b), [10, 20], 'level 1 spans 10 to 20 px');
  assert.equal(parts[1].color[3], FADED_ALPHA);
  const toned = voxelMeshParts(world, { level: 2, others: 'faded', turn: 0, cell: 10, vary: 0.2 });
  assert.deepEqual(toned.map((part) => +part.color[0].toFixed(3)).sort(), [0.452, 0.552], 'neighbouring tones: 10% darker, 10% lighter');
  const floor = levelPlaneParts(world, { level: 1, cell: 10, hover: [2, 0] });
  assert.equal(floor.length, 3, 'wash, lines, hover');
  assert.ok(floor.every((part) => part.lit === false));
  assert.equal(quadMeshes(Array.from({ length: MAX_FACES + 1 }, () => ({ corners: [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]], normal: [0, 0, 1] }))).length, 2, 'split to keep 16-bit indices');
});

test('pick - a point on a raised floor projects and comes back under a tilted camera', () => {
  const camera = new Camera({ x: 30, y: -20, scale: 1.5, perspective: 900 });
  Object.assign(camera, { rotateX: 35, rotateY: -20 });
  const rect = { width: 800, height: 600 };
  const z = 40;
  const at = camera.project(120, 75, rect, z);
  const back = unprojectAt(camera, at.x, at.y, rect, z);
  assert.ok(Math.abs(back.x - 120) < 1e-6 && Math.abs(back.y - 75) < 1e-6, JSON.stringify(back));
});

/** A gpu root whose backend keeps the last frame. */
async function gpuScene(t) {
  const scene = coreScene(t);
  const frames = [];
  const backend = { kind: 'recorder', depthRange: 'minus-one-to-one', texture() {}, dropTexture() {}, mesh() {}, dropMesh() {}, draw: (frame) => frames.push(frame), read: async () => ({}), destroy() {} };
  await gpu(scene.app, { backend: async () => backend }).ready;
  return { ...scene, last: () => frames.at(-1) };
}

const click = (el, x, y, button = 0) => {
  el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: x, clientY: y, button, pointerId: 1 }));
  el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: x, clientY: y, button, pointerId: 1 }));
};

test('mount - draws as the blit\'s parts; a click places on the active level, a right-click empties; the host hears', async (t) => {
  const { app, root, last } = await gpuScene(t);
  const b = app.blit({ x: 0, y: 0, w: 30, h: 30, port: 'gpu' });
  const world = world3();
  setBlock(world, 0, 0, 0, 'stone');
  const [edits, views] = [[], []];
  const view = mountVoxels(b, { world, level: 0, onChange: (edit) => edits.push(edit), onView: (v) => views.push(v) });
  runFrame(root, 1);
  assert.ok(last().batches.some((batch) => 'mesh' in batch), 'mesh parts on the gpu port');
  view.step(1);
  assert.equal(view.level, 1);
  click(b.el, 25, 15);
  assert.equal(blockAt(world, 1, 2, 1), 'stone', 'the cell under the pointer, on level 1');
  click(b.el, 25, 15, 2);
  assert.equal(blockAt(world, 1, 2, 1), null);
  assert.deepEqual(edits.map(({ level, x, y, type }) => [level, x, y, type]), [[1, 2, 1, 'stone'], [1, 2, 1, null]]);
  view.rotate(1);
  click(b.el, 5, 5);
  assert.equal(blockAt(world, 1, ...unturnCell(0, 0, 1, 3)), 'stone', 'a turned view places in the world\'s own cell');
  view.step(9);
  assert.equal(view.level, 2, 'clamped to the top level');
  assert.deepEqual(views.at(-1), { level: 2, others: 'faded', turn: 1, type: 'stone' });
  view.destroy();
});

test('voxels trait - a world from the spec; its edits are cc-voxels events; voxelsOf reaches its controller', async (t) => {
  blit.use({ voxels });
  const { app } = await gpuScene(t);
  const b = app.blit({ x: 0, y: 0, w: 30, h: 30, port: 'gpu', voxels: { size: 3, levels: 2, types: TYPES, blocks: [[0, 0, 0, 'stone']] } });
  const heard = [];
  b.el.addEventListener(VOXELS_EVENT, (event) => heard.push(event.detail));
  const view = voxelsOf(b.el);
  assert.equal(blockAt(view.world, 0, 0, 0), 'stone');
  view.place(1, 1, 1, 'water');
  assert.deepEqual(heard, [{ level: 1, x: 1, y: 1, type: 'water', previous: null }]);
});
