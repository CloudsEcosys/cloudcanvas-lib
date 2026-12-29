/**
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * `voxels/endless.js` through `mountVoxels`: an endless world on a gpu blit follows the root's camera, is edited
 * anywhere on the host (not only on the blit's box), and an inactive one draws and hears nothing.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { runFrame } from 'cloudcanvas/testing';
import { gpu } from '../../plugins/gpu.js';
import { blockAtCell, createChunkWorld, mountVoxels } from '../../voxels/index.js';
import { coreScene } from '../helpers/core-scene.js';

const TYPES = { stone: { color: '#7d8794' }, sand: { color: '#d6c38c' } };
const flat = (cx, cy, put, { chunk }) => {
  for (let y = 0; y < chunk; y += 1) for (let x = 0; x < chunk; x += 1) put(0, x, y, 'stone');
};

/** A gpu root whose backend keeps every frame and the meshes it holds. */
async function gpuScene(t) {
  const scene = coreScene(t);
  const [frames, held] = [[], new Set()];
  const backend = {
    kind: 'recorder', depthRange: 'minus-one-to-one', texture() {}, dropTexture() {},
    mesh: (id) => held.add(id), dropMesh: (id) => held.delete(id), draw: (frame) => frames.push(frame), read: async () => ({}), destroy() {}
  };
  await gpu(scene.app, { backend: async () => backend }).ready;
  const meshes = () => (frames.at(-1)?.batches ?? []).filter((batch) => 'mesh' in batch).map((batch) => batch.mesh);
  return { ...scene, meshes, held };
}

const click = (el, x, y, button = 0) => {
  el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: x, clientY: y, button, pointerId: 1 }));
  el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: x, clientY: y, button, pointerId: 1 }));
};

test('endless - draws the chunks around the camera, and a camera far away draws others', async (t) => {
  const { app, root, meshes } = await gpuScene(t);
  const b = app.blit({ x: 0, y: 0, w: 40, h: 40, port: 'gpu' });
  const world = createChunkWorld({ chunk: 4, levels: 2, types: TYPES, generate: flat });
  const view = mountVoxels(b, { world, level: 1, cell: 10, stream: { radius: 1, warm: 0 } });
  runFrame(root, 1);
  const near = meshes();
  assert.ok(near.length > 0, 'mesh batches on the gpu port');
  root.camera.panBy(-4000, 0);
  runFrame(root, 1);
  runFrame(root, 1);
  assert.ok(meshes().length > 0 && meshes().every((id) => !near.includes(id)), 'the chunks shown far off are others');
  view.destroy();
});

test('endless - a click past the blit\'s box edits that cell; inactive, nothing is drawn or heard', async (t) => {
  const { app, host, root, meshes } = await gpuScene(t);
  const b = app.blit({ x: 0, y: 0, w: 40, h: 40, port: 'gpu' });
  const world = createChunkWorld({ chunk: 4, levels: 2, types: TYPES, generate: flat });
  const edits = [];
  const view = mountVoxels(b, { world, level: 1, cell: 10, type: 'sand', stream: { radius: 2 }, onChange: (edit) => edits.push(edit) });
  runFrame(root, 1);
  click(host, 125, 15);
  assert.equal(blockAtCell(world, 1, 12, 1), 'sand', 'cell (12, 1), outside the 40 px box');
  click(host, 125, 15, 2);
  assert.equal(blockAtCell(world, 1, 12, 1), null);
  assert.deepEqual(edits.map(({ x, y, type }) => [x, y, type]), [[12, 1, 'sand'], [12, 1, null]]);
  view.rotate(1);
  assert.equal(view.turn, 0, 'an endless world has no quarter turns');

  view.setActive(false);
  runFrame(root, 1);
  assert.deepEqual(meshes(), [], 'nothing drawn');
  click(host, 125, 15);
  assert.equal(blockAtCell(world, 1, 12, 1), null, 'nothing heard');
  view.setActive(true);
  runFrame(root, 1);
  assert.ok(meshes().length > 0, 'drawn again');
  assert.throws(() => view.load(createChunkWorld({ chunk: 4 }).chunks), TypeError, 'a world of another kind');
  view.destroy();
});
