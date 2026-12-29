/**
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * Voxels (`cloudcanvas-lib/voxels`): a layered block world on the board's own 3D plane. Levels are the canvas
 * plane raised by one cell each; each level is a square grid of blocks of named types. The blocks are drawn as
 * lit meshes on a `gpu` root (`./plugins/gpu.js`), so the root's camera pans, zooms, tilts and turns them with
 * everything else, and depth is the GPU's. No outside engine; no content of its own.
 *
 *   - `world.js`    : the data - `createVoxelWorld`, `setBlock`, `blockAt`, `setVoxelType`, `blocksOf`,
 *                     `voxelData` / `voxelWorldFrom` (the plain form, for saving and loading)
 *   - `geometry.js` : the visible faces as mesh parts - `voxelFaces`, `voxelMeshParts`, `levelPlaneParts`,
 *                     `turnCell` / `unturnCell` (quarter turns)
 *   - `pick.js`     : a host point to a cell on a level's floor through the camera - `unprojectAt`, `cellUnder`
 *   - `mount.js`    : `mountVoxels(b, {world, ...})` and the `voxels` trait - drawing, pointer editing, the controller
 *   - `chunks.js`   : an endless world in chunks, made by the caller's seeded generator - `createChunkWorld`,
 *                     `blockAtCell`, `setBlockAtCell`, `chunkEdits` (the person's edits, kept apart from the chunks)
 *   - `stream.js`   : which chunks to show and mesh around a view, within a time budget, with a warm cache
 *   - `endless.js`  : an endless world on a blit, following the camera (what `mountVoxels` uses for one)
 *
 * Nothing registers on import: `blit.use({ voxels })` for the trait, or call `mountVoxels` yourself.
 */
export { VOXEL_LIMITS, blockAt, blocksOf, createVoxelWorld, inVoxelWorld, setBlock, setVoxelType, voxelData, voxelWorldFrom } from './world.js';
export { FADED_ALPHA, MAX_FACES, VARY, VOXEL_OTHERS, chunkMeshes, colorOf, hoverPart, levelPlaneParts, quadMeshes, tierOf, turnCell, unturnCell, voxelFaces, voxelMeshParts } from './geometry.js';
export { cellUnder, unprojectAt } from './pick.js';
export { CLICK_SLOP, ENDLESS_CELL, VOXELS_EVENT, mountVoxels, voxels, voxelsOf } from './mount.js';
export { CHUNK_DEFAULTS, MAX_CHUNK, blockAtCell, chunkAt, chunkEdits, chunkKey, chunkOfCell, createChunkWorld, hasChunk, setBlockAtCell } from './chunks.js';
export { STREAM_DEFAULTS, chunksAround, createVoxelStream, streamOptions } from './stream.js';
export { CENTRE_AT, endlessPainterOf } from './endless.js';
