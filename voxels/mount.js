/**
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * A voxel world on a blit: `mountVoxels(b, {world})` draws it as the blit's GPU content (`gpuContent`, so the blit
 * must be on a `gpu` root's `gpu` port), in the board's own 3D space under the root's camera, with the active
 * level's floor laid over it. A click on the blit puts a block of the current type in the cell under the pointer
 * on the active level; a right-click, or Shift + click, empties it. Alt, Ctrl and Meta presses are left to the
 * board (orbit, selection). The controller steps through levels, turns the grid, picks the type, places, removes
 * and loads, and tells `onChange` of every edit and `onView` of every change of view, so a host can save and show.
 *
 *   const view = mountVoxels(b, { world, level: 2, onChange: (edit) => save(edit) });
 *   view.step(1); view.rotate(1); view.place(0, 3, 4, 'stone'); view.destroy();
 *
 * The `voxels` trait is the same, from a spec: `b.set({ voxels: { size, levels, types, blocks, level } })`; its
 * edits are `cc-voxels` events on the element, and `voxelsOf(el)` is its controller.
 *
 * An endless world (`createChunkWorld`, `./chunks.js`) is drawn by `./endless.js` instead: cells `cell` px wide
 * (24 by default) from the blit's top-left corner onward, streamed around the camera (`stream`: `./stream.js`'s
 * options). It has no quarter turns: the camera turns it (`rotateZ`).
 */
import { BLIT_ATTR, boundsOf, rootOf, stateOf } from 'cloudcanvas/kernel';
import { gpuContent } from '../plugins/gpu.js';
import { listen } from '../plugins/trait.js';
import { VARY, VOXEL_OTHERS, levelPlaneParts, unturnCell, voxelMeshParts } from './geometry.js';
import { setBlockAtCell } from './chunks.js';
import { endlessPainterOf } from './endless.js';
import { cellUnder } from './pick.js';
import { createVoxelStream } from './stream.js';
import { setBlock, voxelWorldFrom } from './world.js';

/** The px width of an endless world's cell, by default. */
export const ENDLESS_CELL = 24;

/** How far a press may move, in px, and still be a click. */
export const CLICK_SLOP = 4;

/** The event a `voxels` trait sends for each edit; `detail` is `{level, x, y, type, previous}`. */
export const VOXELS_EVENT = 'cc-voxels';

/** @type {WeakMap<Element, object>} element -> the controller of its `voxels` trait */
const TRAITS = /* @__PURE__ */ new WeakMap();

const clampLevel = (world, level) => Math.min(world.levels - 1, Math.max(0, Math.round(Number(level) || 0)));

/** The view's state from the options. */
function viewFrom(o) {
  if (!o.world?.cells && !o.world?.chunked) throw new TypeError('mountVoxels: options.world must be a voxel world (createVoxelWorld or createChunkWorld)');
  return {
    cell: o.world.chunked ? (Number(o.cell) > 0 ? Number(o.cell) : ENDLESS_CELL) : null,
    world: o.world, level: clampLevel(o.world, o.level), others: VOXEL_OTHERS.includes(o.others) ? o.others : 'faded',
    turn: Math.round(Number(o.turn) || 0) & 3, type: o.type ?? o.world.names[1] ?? null, edit: o.edit !== false,
    color: o.color ?? '#34d399', vary: Number.isFinite(o.vary) ? o.vary : VARY, hover: null, onChange: o.onChange, onView: o.onView,
    active: o.active !== false
  };
}

/** The painter: the blocks' parts, made again only when what they show changed, and the floor on top; an endless
 * world's is `./endless.js`. @returns {{draw: () => void, off: () => void}} */
function painterOf(b, state, view, options) {
  if (view.world.chunked) return endlessPainterOf(b, state, view, options.stream);
  const made = { key: '', parts: [] };
  return { off() {}, draw: () => {
    if (!view.active) {
      gpuContent(b, null);
      return;
    }
    const cell = boundsOf(state).w / view.world.size;
    const key = [view.world.version, view.world.cells.length, view.level, view.others, view.turn, cell].join();
    if (key !== made.key) Object.assign(made, { key, parts: voxelMeshParts(view.world, { ...view, cell }) });
    gpuContent(b, [...made.parts, ...levelPlaneParts(view.world, { level: view.level, cell, color: view.color, hover: view.hover })]);
  } };
}

/** What a host drives: the view's state, read only, and the moves. */
function controllerOf(view, draw) {
  const shown = () => { draw(); view.onView?.(snapshot(view)); };
  const edit = (level, x, y, type) => {
    const { changed, previous } = (view.world.chunked ? setBlockAtCell : setBlock)(view.world, level, x, y, type);
    if (!changed) return false;
    draw();
    view.onChange?.({ level, x, y, type, previous });
    return true;
  };
  return {
    get world() { return view.world; }, get level() { return view.level; }, get others() { return view.others; },
    get turn() { return view.turn; }, get type() { return view.type; }, get active() { return view.active; },
    /** Show and follow (true), or draw nothing and hear nothing (false): for a world that is not on screen. */
    setActive(on) { view.active = Boolean(on); view.hover = null; draw(); },
    setLevel(level) { view.level = clampLevel(view.world, level); shown(); },
    step(by = 1) { this.setLevel(view.level + by); },
    setOthers(others) { if (!VOXEL_OTHERS.includes(others)) throw new RangeError(`voxels: others is one of ${VOXEL_OTHERS}`); view.others = others; shown(); },
    rotate(by = 1) { if (!view.world.chunked) view.turn = (((view.turn + Math.round(by)) % 4) + 4) % 4; shown(); },
    setType(type) { if (type !== null && !view.world.names.includes(type)) throw new TypeError(`voxels: no block type "${type}"`); view.type = type; shown(); },
    place: (level, x, y, type = view.type) => edit(level, x, y, type),
    remove: (level, x, y) => edit(level, x, y, null),
    load(world) {
      if (Boolean(world?.chunked) !== Boolean(view.world.chunked)) throw new TypeError('voxels: load a world of the same kind (finite or endless)');
      view.world = viewFrom({ world }).world;
      view.level = clampLevel(world, view.level);
      if (world.chunked) view.stream = createVoxelStream(world, view.stream.options);
      shown();
    },
    redraw: draw
  };
}

const snapshot = ({ level, others, turn, type }) => ({ level, others, turn, type });

/** The turned cell under a pointer event on the active level, or null. */
function pickOf(state, view, event) {
  const root = rootOf(state);
  if (!root?.host || !root.camera) return null;
  const rect = root.host.getBoundingClientRect();
  const box = boundsOf(state);
  const grid = view.world.chunked ? { size: null, cell: view.cell } : { size: view.world.size, cell: box.w / view.world.size };
  return cellUnder(root.camera, rect, box, { ...grid, level: view.level }, event.clientX - rect.left, event.clientY - rect.top);
}

/** Clicks edit, moves light the cell under the pointer. @returns {Array<() => void>} the listeners' offs */
function pointerInput(b, state, view, controller, draw) {
  let press = null;
  // An endless world reaches past the blit's box: it hears the whole host, but not a press on another blit.
  const target = view.world.chunked ? rootOf(state)?.host ?? b.el : b.el;
  const mine = (event) => target === b.el || [b.el, target, null].includes(event.target?.closest?.(`[${BLIT_ATTR}]`) ?? null);
  const ours = (event) => view.active && view.edit && !event.altKey && !event.ctrlKey && !event.metaKey && mine(event);
  const hover = (event) => {
    const next = ours(event) ? pickOf(state, view, event) : null;
    if (String(next) === String(view.hover)) return;
    view.hover = next;
    draw();
  };
  const leave = () => {
    if (!view.hover) return;
    view.hover = null;
    draw();
  };
  const up = (event) => {
    if (!press || event.pointerId !== press.pointerId) return;
    const moved = Math.hypot(event.clientX - press.x, event.clientY - press.y) > CLICK_SLOP;
    const [removing, picked] = [press.button === 2 || press.shift, moved ? null : pickOf(state, view, event)];
    press = null;
    if (!picked) return;
    event.stopPropagation();
    const [x, y] = unturnCell(picked[0], picked[1], view.turn, view.world.size);
    if (removing) controller.remove(view.level, x, y);
    else if (view.type) controller.place(view.level, x, y, view.type);
  };
  return [
    listen(target, ['pointerdown'], (event) => {
      if (!ours(event) || (event.button !== 0 && event.button !== 2)) return;
      event.stopPropagation();
      press = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, button: event.button, shift: event.shiftKey };
    }),
    listen(target, ['pointerup'], up),
    listen(target, ['pointermove'], hover),
    listen(target, ['pointerleave'], leave),
    listen(target, ['contextmenu', 'click', 'dblclick'], (event) => {
      if (!ours(event)) return;
      event.preventDefault();
      event.stopPropagation();
    })
  ];
}

/** Draw a voxel world on a blit, and let it be edited by pointer and by the controller it returns. */
export function mountVoxels(b, options = {}) {
  const state = stateOf(b.el);
  if (!state) throw new TypeError('mountVoxels: not a blit');
  const view = viewFrom(options);
  const painter = painterOf(b, state, view, options);
  const draw = painter.draw;
  const controller = controllerOf(view, draw);
  const offs = [...pointerInput(b, state, view, controller, draw), painter.off];
  draw();
  return Object.assign(controller, {
    destroy() {
      for (const off of offs) off();
      gpuContent(b, null);
    }
  });
}

/** The trait: a voxel world from its plain form in the spec (`voxelData`), plus `level`, `others`, `turn`, `type`, `edit`. */
export function voxels(b, opts) {
  const o = opts && typeof opts === 'object' ? opts : {};
  const send = (detail) => b.el.dispatchEvent(new CustomEvent(VOXELS_EVENT, { bubbles: true, detail }));
  const mounted = mountVoxels(b, { ...o, world: voxelWorldFrom(o.data ?? o), onChange: send });
  TRAITS.set(b.el, mounted);
  return () => {
    TRAITS.delete(b.el);
    mounted.destroy();
  };
}

/** The controller of an element's `voxels` trait, or undefined. */
export function voxelsOf(element) {
  return TRAITS.get(element);
}
