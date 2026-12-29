/**
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * `voxels/chunks.js`: an endless world made a chunk at a time by a seeded generator, kept in a bounded store, with
 * the person's edits kept apart so a chunk let go and made again still has them.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  blockAtCell, chunkAt, chunkEdits, chunkOfCell, createChunkWorld, hasChunk, setBlockAtCell
} from '../../voxels/chunks.js';

const TYPES = { stone: { color: '#7d8794' }, grass: { color: '#5f9e4f' } };

/** Stone on level 0 everywhere; grass on level 1 at a chunk's first cell when its coordinates add up even. */
const ground = (cx, cy, put, { chunk }) => {
  for (let y = 0; y < chunk; y += 1) for (let x = 0; x < chunk; x += 1) put(0, x, y, 'stone');
  if ((cx + cy) % 2 === 0) put(1, 0, 0, 'grass');
};

test('chunks - any whole cell, negatives included, reads through the generator; outside the levels is empty', () => {
  const world = createChunkWorld({ chunk: 4, levels: 3, types: TYPES, generate: ground });
  assert.deepEqual(chunkOfCell(world, -1, 9), [-1, 2, 3, 1]);
  assert.equal(blockAtCell(world, 0, -1000, 77), 'stone');
  assert.equal(blockAtCell(world, 1, -8, 8), 'grass', 'chunk (-2, 2) adds up even');
  assert.equal(blockAtCell(world, 1, -4, 8), null, 'chunk (-1, 2) adds up odd');
  assert.equal(blockAtCell(world, 3, 0, 0), null, 'above the top level');
  assert.equal(blockAtCell(world, -1, 0, 0), null, 'below the ground');
});

test('chunks - the store keeps at most `keep` chunks; one let go is made again with the person\'s edits on it', () => {
  const world = createChunkWorld({ chunk: 4, levels: 2, types: TYPES, generate: ground, keep: 2 });
  assert.deepEqual(setBlockAtCell(world, 1, 5, 5, 'stone'), { changed: true, previous: null });
  assert.deepEqual(setBlockAtCell(world, 0, 6, 6, null), { changed: true, previous: 'stone' });
  assert.equal(setBlockAtCell(world, 1, 5, 5, 'stone').changed, false, 'the same block again changes nothing');
  chunkAt(world, 10, 10);
  chunkAt(world, 11, 10);
  assert.equal(hasChunk(world, 1, 1), false, 'the oldest chunk is let go');
  assert.equal(world.chunks.size, 2);
  assert.equal(blockAtCell(world, 1, 5, 5), 'stone', 'made again, with the placed block');
  assert.equal(blockAtCell(world, 0, 6, 6), null, 'and the removed one');
  assert.deepEqual(chunkEdits(world).sort(), [[0, 6, 6, null], [1, 5, 5, 'stone']]);
});

test('chunks - an edit on a chunk\'s edge gives the neighbour a new version, so its faces are made again', () => {
  const world = createChunkWorld({ chunk: 4, levels: 2, types: TYPES, generate: ground });
  const [left, right] = [chunkAt(world, 0, 0), chunkAt(world, 1, 0)];
  setBlockAtCell(world, 1, 3, 1, 'stone');
  assert.deepEqual([left.version, right.version], [1, 1]);
  setBlockAtCell(world, 1, 1, 1, 'stone');
  assert.deepEqual([left.version, right.version], [2, 1], 'an inner cell leaves the neighbour alone');
});

test('chunks - bad sizes, a generator that is not a function, unknown types and cells outside the levels throw', () => {
  assert.throws(() => createChunkWorld({ chunk: 0 }), RangeError);
  assert.throws(() => createChunkWorld({ chunk: 65 }), RangeError);
  assert.throws(() => createChunkWorld({ levels: 65 }), RangeError);
  assert.throws(() => createChunkWorld({ generate: 'hills' }), TypeError);
  const world = createChunkWorld({ chunk: 4, levels: 2, types: TYPES });
  assert.equal(blockAtCell(world, 0, 0, 0), null, 'no generator: an empty world');
  assert.throws(() => setBlockAtCell(world, 0, 0, 0, 'lava'), TypeError);
  assert.throws(() => setBlockAtCell(world, 2, 0, 0, 'stone'), RangeError);
  assert.throws(() => setBlockAtCell(world, 0, 0.5, 0, 'stone'), RangeError);
});
