/**
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * `voxels/stream.js`: the chunks shown around a view, nearest and ahead first, meshed within a time budget, kept
 * warm past the view so coming back makes nothing, let go past the warm ring or the cap.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createChunkWorld, setBlockAtCell } from '../../voxels/chunks.js';
import { chunksAround, createVoxelStream, streamOptions } from '../../voxels/stream.js';

const TYPES = { stone: { color: '#7d8794' } };
const flat = (cx, cy, put, { chunk }) => {
  for (let y = 0; y < chunk; y += 1) for (let x = 0; x < chunk; x += 1) put(0, x, y, 'stone');
};
const LOOK = { level: 1, others: 'faded', vary: 0, cell: 10 };
const world = () => createChunkWorld({ chunk: 4, levels: 2, types: TYPES, generate: flat });
/** A clock that moves `step` ms each time it is read. */
const clock = (step) => { let t = 0; return () => (t += step); };

test('stream - shows the chunks within the radius, nearest first, and meshes them all with time to spare', () => {
  const stream = createVoxelStream(world(), { radius: 1, warm: 0 });
  const out = stream.update({ centre: [2, 2], look: LOOK, now: clock(0) });
  assert.equal(out.chunks.length, 9);
  assert.deepEqual([out.chunks[0].cx, out.chunks[0].cy], [0, 0], 'the centre chunk first');
  assert.ok(out.chunks[0].meshes.length > 0 && out.changed && !out.pending);
  const again = stream.update({ centre: [2.5, 2], look: LOOK, now: clock(0) });
  assert.deepEqual([again.made, again.changed], [0, false], 'a still view makes nothing and changes nothing');
});

test('stream - out of budget, one shown chunk is still made and the rest wait; the visible rectangle trims', () => {
  const stream = createVoxelStream(world(), { radius: 1, warm: 0, budget: 5 });
  const out = stream.update({ centre: [2, 2], look: LOOK, now: clock(10) });
  assert.deepEqual([out.made, out.pending, out.chunks.length], [1, true, 1]);
  let rounds = 1;
  while (stream.update({ centre: [2, 2], look: LOOK, now: clock(10) }).pending) rounds += 1;
  assert.equal(rounds + 1, 9, 'one chunk a round until all nine are made');
  const seen = createVoxelStream(world(), { radius: 1, warm: 0 }).update({ centre: [2, 2], rect: [0, 0, 3, 3], look: LOOK, now: clock(0) });
  assert.equal(seen.chunks.length, 1, 'only the chunk the camera sees is shown');
});

test('stream - warm: chunks ahead of the movement are made early, and stepping back makes nothing', () => {
  const stream = createVoxelStream(world(), { radius: 1, warm: 2 });
  const first = stream.update({ centre: [2, 2], look: LOOK, now: clock(0) }).chunks;
  stream.update({ centre: [6, 2], look: LOOK, now: clock(0) });
  assert.ok(stream.meshed.has('4,1'), 'three chunks out along the heading, already meshed');
  assert.ok(!stream.meshed.has('-2,1'), 'nothing is made early behind');
  const back = stream.update({ centre: [2, 2], look: LOOK, now: clock(0) }).chunks;
  assert.ok(back.length === 9 && back.every((entry) => first.includes(entry)), 'back where it was: the same meshes, none made again');
});

test('stream - a new look or an edit makes chunks again, showing the old meshes until then; the far and the extra go', () => {
  const w = world();
  const stream = createVoxelStream(w, { radius: 1, warm: 0, budget: 5, cap: 9 });
  while (stream.update({ centre: [2, 2], look: LOOK, now: clock(0) }).pending);
  const out = stream.update({ centre: [2, 2], look: { ...LOOK, level: 0 }, now: clock(10) });
  assert.deepEqual([out.made, out.chunks.length], [1, 9], 'one remade, all nine still shown');
  setBlockAtCell(w, 1, 1, 1, 'stone');
  const edited = stream.meshed.get('0,0');
  stream.update({ centre: [2, 2], look: { ...LOOK, level: 0 }, now: clock(0) });
  assert.notEqual(stream.meshed.get('0,0'), edited, 'the edited chunk is meshed again');
  stream.update({ centre: [402, 2], look: LOOK, now: clock(0) });
  assert.ok(!stream.meshed.has('0,0') && stream.meshed.size <= 9, 'the old view is let go');
});

test('stream - options are held to sane values; the ring is a disc, ranked toward the heading', () => {
  assert.deepEqual(streamOptions({ radius: -3, warm: 'x', budget: Infinity, cap: 0 }), { radius: 6, warm: 3, budget: 6, cap: 1 });
  const ring = chunksAround([0, 0], 2, [1, 0]);
  assert.equal(ring.length, 21, 'the corners past the radius are left out');
  assert.deepEqual([ring[0].cx, ring[0].cy], [0, 0]);
  assert.ok(ring.findIndex((c) => c.cx === 2 && c.cy === 0) < ring.findIndex((c) => c.cx === -2 && c.cy === 0), 'ahead before behind');
});
