/**
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * Drawing an endless world (`./chunks.js`) on a blit: the stream (`./stream.js`) is brought up to the camera in the
 * root's structure pass on every frame the camera moved (and on the frames after, while chunks are still being
 * meshed), and the blit's GPU content is given again only when the chunks shown or the floor changed: a still
 * world under a moving camera costs the GPU port nothing new. World cell `(0, 0)` sits at the blit's top-left
 * corner and a cell is `cell` px wide; the blit's box is only where the world starts, not where it ends.
 */
import { boundsOf, rootOf, schedule } from 'cloudcanvas/kernel';
import { gpuContent } from '../plugins/gpu.js';
import { visibleRect } from '../plugins/offload.js';
import { hoverPart, levelPlaneParts } from './geometry.js';
import { unprojectAt } from './pick.js';
import { createVoxelStream } from './stream.js';

/** Where on the host the stream centres, as fractions of its width and height: below the middle, so the ground
 * nearest the viewer is in range when the board is tilted toward the horizon. */
export const CENTRE_AT = /* @__PURE__ */ Object.freeze([0.5, 0.7]);

/** The cell under the host's centre point on the active level, or null above the horizon. */
function centreOf(camera, hostRect, box, cell, level) {
  const at = unprojectAt(camera, hostRect.width * CENTRE_AT[0], hostRect.height * CENTRE_AT[1], hostRect, level * cell);
  return at ? [(at.x - box.x) / cell, (at.y - box.y) / cell] : null;
}

/** The visible canvas as cells: `[minX, minY, maxX, maxY]`. */
function cellsSeen(camera, hostRect, box, cell) {
  const seen = visibleRect(camera, hostRect);
  return [(seen.minX - box.x) / cell, (seen.minY - box.y) / cell, (seen.maxX - box.x) / cell, (seen.maxY - box.y) / cell];
}

/** The blocks' parts, opaque ones first so what is seen through lands over them. */
function blockParts(chunks, n, span) {
  const parts = [];
  for (const { cx, cy, meshes } of chunks) {
    for (const { mesh, color } of meshes) parts.push({ mesh, color, lit: true, viewBox: [-cx * n, -cy * n, span[0], span[1]] });
  }
  return parts.sort((a, b) => (a.color[3] >= 1) === (b.color[3] >= 1) ? 0 : a.color[3] >= 1 ? -1 : 1);
}

/** The floor over the shown chunks' square, made again only when that square or the level moves. */
function floorOf(view, made, around, span) {
  const n = view.world.chunk;
  const r = view.stream.options.radius;
  const area = [(around[0] - r) * n, (around[1] - r) * n, (around[0] + r + 1) * n, (around[1] + r + 1) * n];
  const key = [...area, view.level, view.cell, ...span].join();
  if (key !== made.key) {
    const viewBox = [0, 0, span[0], span[1]];
    Object.assign(made, { key, parts: levelPlaneParts(view.world, { level: view.level, cell: view.cell, color: view.color, area, viewBox }) });
  }
  return made.parts;
}

/**
 * The painter of an endless view on `b`: `draw()` brings the stream up to the camera now; `off()` stops following
 * it. `view` holds `world`, `level`, `others`, `vary`, `cell`, `color`, `hover` and `stream` (set here).
 */
export function endlessPainterOf(b, state, view, streamOptions) {
  view.stream = createVoxelStream(view.world, streamOptions);
  const floor = { key: '', parts: [] };
  const drawn = { blocks: [], hover: undefined, floor: null, pending: false, centre: null };
  const draw = (hostRect) => {
    const root = rootOf(state);
    if (!root?.camera || !root.host) return;
    if (!view.active) {
      if (drawn.floor) gpuContent(b, null);
      Object.assign(drawn, { floor: null, pending: false });
      return;
    }
    const rect = hostRect ?? root.host.getBoundingClientRect();
    const box = boundsOf(state);
    const centre = centreOf(root.camera, rect, box, view.cell, view.level) ?? drawn.centre;
    if (!centre) return;
    drawn.centre = centre;
    const look = { level: view.level, others: view.others, vary: view.vary, cell: view.cell };
    const out = view.stream.update({ centre, rect: cellsSeen(root.camera, rect, box, view.cell), look });
    const span = [box.w / view.cell, box.h / view.cell];
    const n = view.world.chunk;
    const floorParts = floorOf(view, floor, [Math.floor(centre[0] / n), Math.floor(centre[1] / n)], span);
    if (out.changed || !drawn.floor) drawn.blocks = blockParts(out.chunks, n, span);
    drawn.pending = out.pending;
    if (out.changed || floorParts !== drawn.floor || String(view.hover) !== String(drawn.hover)) {
      Object.assign(drawn, { floor: floorParts, hover: view.hover });
      gpuContent(b, [...drawn.blocks, ...floorParts, ...hoverParts(view, span)]);
    }
    if (out.pending) schedule(root);
  };
  const pass = (ctx) => {
    if (view.active && (ctx.cameraMoved || drawn.pending)) draw(ctx.hostRect);
  };
  const root = rootOf(state);
  root?.hooks.structure.add(pass);
  return { draw: () => draw(), off: () => root?.hooks.structure.delete(pass) };
}

/** The lit cell under the pointer, if any. */
function hoverParts(view, span) {
  return view.hover ? [hoverPart(view.hover, { z: view.level * view.cell, color: view.color, viewBox: [0, 0, span[0], span[1]] })] : [];
}
