/**
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * Where the graph's world is drawn and how near: `g.view`, `{x, y, k}`, the
 * world's offset in the viewport and its scale. It is the reader's: every
 * change they make is reported once it rests (`onViewport({x, y, scale})`),
 * and a `viewport` in the model is taken only when the model changes it.
 *
 * In the organic editor, start at the subject at 100%. Fit is always an
 * explicit choice there. The other graphs start with the whole of it, scaled
 * down to 0.8 at the least (a node's 13px title is then drawn at 10px, and the
 * fold pill and link handle are drawn at four fifths of their size, not half);
 * where it does not fit even then, the first root stands at the left, level
 * with the middle of its first level beside it, at 0.8 - the rest is a pan or
 * a zoom away, the minimap says where the view is, and Fit still shows it all
 * (and the selection, if there is one, is brought into view by the least pan,
 * so the root keeps its place as far as the selection allows). It is taken
 * once: not again unless the host asks (Fit, `0`) or the model's nodes are
 * replaced, and a `viewport` the model gives always wins.
 *
 * WHILE IT IS STILL THAT VIEW - the one the graph drew itself, by that first
 * view or by Fit, and not a pan, a zoom, a node brought into view or a view
 * the model gave - it follows the width of its host: a pane that opens beside
 * it takes the width, and the map is fitted to what is left, so its root is not
 * left under the edge. A view the reader made is theirs and stays as it is, and
 * a node in hand is never refitted under the pointer. Nothing here moves by
 * by itself. Explicit fits and jumps can ease when motion is welcome.
 */
import { prefersReducedMotion } from '../../plugins/motion.js';
import { clamp } from '../dom.js';
import { NODE_HEIGHT, NODE_WIDTH, boundsOf } from './layout.js';

/** The nearest and farthest a reader may zoom, the nearest a fit goes, and the least a first view is scaled to before it gives up showing the whole: a 13px title is drawn at 10px. */
const MIN_SCALE = 0.2;
const MAX_SCALE = 3;
const FIT_MAX = 1;
const READABLE = 0.8;

/** Screen room (px) a fit leaves around the graph, and a revealed node from the edge. */
const PAD = 24;
const MARGIN = 16;

/** How long (ms) the view rests before it is reported. */
const REPORT_MS = 300;

function scheduleReport(g) {
  g.cancelReport?.();
  g.cancelReport = g.life.later(() => {
    g.cancelReport = null;
    const view = { x: Math.round(g.view.x), y: Math.round(g.view.y), scale: +g.view.k.toFixed(g.state.layout ? 6 : 3) };
    g.seen.viewport = `${view.x},${view.y},${view.scale}`;
    g.callbacks.onViewport?.(view);
  }, REPORT_MS);
}

/** A fold, wrap or insertion may move the active branch in world space. Keep it under the pointer.
 * A saved camera, a manual arrangement or an explicit layout switch always wins. */
export function keepAnchor(g, { cache, positions }) {
  if (g.restoreCamera) { g.restoreCamera = false; return; }
  const prior = g.layoutCache;
  const id = g.state.selectedId;
  if (!g.fitted || !prior?.live || !cache || cache === prior || cache.centre !== prior.centre) return;
  const a = g.positions.get(id), b = positions.get(id);
  if (!a || !b || a !== prior.base.get(id) || b !== cache.base.get(id)) return;
  const dx = a.x - b.x + (a.width - b.width) / 2;
  const dy = a.y - b.y + (a.height - b.height) / 2;
  if (!dx && !dy) return;
  g.view.x += dx * g.view.k;
  g.view.y += dy * g.view.k;
  scheduleReport(g);
}

/**
 * Draw the world where the view has it and say how far it is zoomed: the sheet sizes what must stay a fixed size on the screen by it.
 * A view to report is the reader's own move: a node the model asked to bring into view and has not drawn yet is not brought after it.
 */
function applyView(g, report, ease = false) {
  const { x, y, k } = g.view;
  const previous = g.world.style.transform;
  const next = `translate(${x}px, ${y}px) scale(${k})`;
  if (g.state.layout && previous && previous !== next && ease && !prefersReducedMotion()) {
    g.flight?.cancel();
    g.flight = g.world.animate?.([{ transform: previous }, { transform: next }], { duration: 165, easing: 'ease-out' });
    if (g.flight) g.flight.onfinish = () => { if (!g.life.dead) g.onView?.(); };
  } else if (previous !== next) g.flight?.cancel();
  g.world.style.setProperty('transform', next);
  g.world.style.setProperty('--graph-k', String(k));
  g.refreshWindow?.();
  g.minimap.drawView();
  g.onView?.();
  if (!report) return;
  g.wait.focusId = null;
  scheduleReport(g);
}

/** The box to frame - the nodes and the chips of the labels on their edges - and the viewport's, or null while either is empty. */
function drawingRoom(g) {
  const { width, height } = g.viewport.getBoundingClientRect();
  const inset = g.state.layout && height > 220 ? 56 : 0;
  return { width, height: height - inset };
}

function frameOf(g, ids) {
  const positions = ids ? new Map(Array.from(ids, id => [id, g.positions.get(id)]).filter(([, box]) => box)) : g.positions;
  const box = boundsOf(positions, ids ? null : g.center);
  const rect = drawingRoom(g);
  if (!box || !(rect.width > 0) || !(rect.height > 0)) return null;
  if (ids) return { box, rect };
  for (const chip of g.chips ?? []) {
    box.left = Math.min(box.left, chip.x - chip.width / 2);
    box.right = Math.max(box.right, chip.x + chip.width / 2);
    box.top = Math.min(box.top, chip.y - chip.height / 2);
    box.bottom = Math.max(box.bottom, chip.y + chip.height / 2);
  }
  return { box, rect };
}

function fitScale({ box, rect }) {
  return Math.min((rect.width - PAD * 2) / (box.right - box.left), (rect.height - PAD * 2) / (box.bottom - box.top));
}

/**
 * Say that the view now is the one the graph drew itself, at this width. It is that view until anything moves it: the
 * view is compared, so no gesture has to remember to say it is the reader's.
 */
function markAuto(g, width, fitAll = false) {
  g.auto = { x: g.view.x, y: g.view.y, k: g.view.k, width, fitAll };
}

/** Whether the view is still the one the graph drew itself; with `width`, whether the host's width has changed since. */
function followsWidth(g, width) {
  const auto = g.auto;
  return auto !== null && auto.width !== width && auto.x === g.view.x && auto.y === g.view.y && auto.k === g.view.k;
}

function fit(g, report, ids) {
  const frame = frameOf(g, ids);
  if (!frame) return false;
  const { box, rect } = frame;
  const k = g.clampScale(Math.min(fitScale(frame), FIT_MAX));
  g.view = { k, x: (rect.width - (box.right - box.left) * k) / 2 - box.left * k, y: (rect.height - (box.bottom - box.top) * k) / 2 - box.top * k };
  g.fitted = true;
  if (ids) g.auto = null;
  else markAuto(g, rect.width, true);
  applyView(g, report, report);
  return true;
}

/** Framing the live subject does not depend on the bounds or the number
 * of its descendants. A synthetic hub has no record in positions. */
function startOrganic(g) {
  const { width, height } = drawingRoom(g);
  const hub = g.positions.get(g.layoutCache.centre) ?? g.center;
  if (!hub || !(width > 0) || !(height > 0)) return;
  g.view = { k: 1, x: (width - hub.width) / 2 - hub.x, y: (height - hub.height) / 2 - hub.y };
  g.fitted = true;
  markAuto(g, width);
}

/** Legacy graphs keep their whole-map first view down to the readable threshold. */
function start(g) {
  if (g.layoutCache?.live) return startOrganic(g);
  const frame = frameOf(g);
  if (!frame) return;
  if (fitScale(frame) >= READABLE) { fit(g, false); return; }
  const { box, rect } = frame;
  const k = READABLE;
  const root = g.center ?? g.positions.get(g.forest.roots[0]);
  const subject = g.state.layout === 'organic' || g.state.layout === 'radial' || g.state.layout === 'network';
  const vertical = g.state.layout === 'tree' && g.state.orientation === 'vertical';
  const x = subject || vertical ? rect.width / 2 - (root.x + root.width / 2) * k : PAD - box.left * k;
  const whole = (box.bottom - box.top) * k <= rect.height - PAD * 2;
  const y = vertical || (whole && !g.state.layout) ? PAD - box.top * k : rect.height / 2 - (root.y + (root.height ?? NODE_HEIGHT) / 2) * k;
  g.view = { k, x, y };
  g.fitted = true;
  if (g.state.selectedId !== null) reveal(g, g.state.selectedId, { report: false, nearest: true });
  markAuto(g, rect.width);
}

function zoomAt(g, factor, point) {
  const rect = g.viewport.getBoundingClientRect();
  const at = Number.isFinite(point?.x) && Number.isFinite(point?.y);
  const px = at ? point.x - rect.left : rect.width / 2;
  const py = at ? point.y - rect.top : rect.height / 2;
  const k = g.clampScale(g.view.k * factor);
  g.view = { k, x: px - (px - g.view.x) * (k / g.view.k), y: py - (py - g.view.y) * (k / g.view.k) };
  g.fitted = true;
  applyView(g, true);
}

/** How far to move something `size` wide that starts at `at`, to stand inside `room` less the margin, by the least: toward the start edge first. */
const nudge = (at, size, room) => (at < MARGIN ? MARGIN - at : room - MARGIN - (at + size));

/**
 * Pan just enough that node `id` is inside the viewport: an axis it is off is centred on it - or, with `nearest`, moved by the
 * least that brings it in, so what stands beside it (the first view's root at the left) is left where it is as far as it can be.
 */
function reveal(g, id, { report, nearest = false }) {
  const point = g.positions.get(id);
  const rect = drawingRoom(g);
  if (!point || !(rect.width > 0) || !(rect.height > 0)) return;
  const { k } = g.view;
  const { width = NODE_WIDTH, height = NODE_HEIGHT } = point;
  let { x, y } = g.view;
  const left = point.x * k + x;
  const top = point.y * k + y;
  if (left < MARGIN || left + width * k > rect.width - MARGIN) x = nearest ? x + nudge(left, width * k, rect.width) : rect.width / 2 - (point.x + width / 2) * k;
  if (top < MARGIN || top + height * k > rect.height - MARGIN) y = nearest ? y + nudge(top, height * k, rect.height) : rect.height / 2 - (point.y + height / 2) * k;
  if (x === g.view.x && y === g.view.y) return;
  g.view = { k, x, y };
  g.fitted = true;
  applyView(g, report, !nearest);
}

/**
 * Take the model's `viewport` when it changed: a view restored is not news to the host, so it is not reported. A model
 * whose nodes replace the last (`replaced`) and give no viewport is a graph with no view yet: it is fitted again.
 */
function adopt(g, viewport, replaced) {
  if (!viewport || ![viewport.x, viewport.y, viewport.scale].every(Number.isFinite)) {
    if (replaced) g.fitted = false;
    return;
  }
  const key = `${viewport.x},${viewport.y},${viewport.scale}`;
  if (key === g.seen.viewport) return;
  g.seen.viewport = key;
  g.cancelReport?.();
  g.auto = null;
  g.view = { x: viewport.x, y: viewport.y, k: g.clampScale(viewport.scale) };
  if (g.state.organicEditing) g.restoreCamera = true;
  g.fitted = true;
}

/** A graph mounted before it had a size takes its first view when it gets one; the minimap follows the size. */
function observeSize(g) {
  const Observer = g.doc.defaultView?.ResizeObserver;
  if (typeof Observer !== 'function') return;
  const observer = new Observer(() => {
    if (g.life.dead || g.drag) return;
    if (!g.fitted) start(g);
    else if (followsWidth(g, g.viewport.getBoundingClientRect().width)) {
      if (g.layoutCache?.live && g.auto.fitAll) fit(g, false);
      else start(g);
    }
    applyView(g, false);
  });
  observer.observe(g.viewport);
  g.life.add(() => observer.disconnect());
}

/**
 * Give graph `g` its view: `g.applyView`, `g.fit`, `g.zoomAt` and `g.clampScale`, and what the control asks of it.
 * @returns {{start(): void, reveal(id: string, options: {report: boolean}): void, adopt(viewport: object|undefined, replaced: boolean): void}}
 */
export function createViewModel(g) {
  g.clampScale = (k) => clamp(k, g.state.layout ? 0.00001 : MIN_SCALE, MAX_SCALE);
  g.fitIds = ids => fit(g, true, ids);
  g.life.on(g.viewport, 'pointerdown', () => g.flight?.cancel());
  g.life.add(() => g.flight?.cancel());
  g.applyView = ({ report = false } = {}) => applyView(g, report);
  g.fit = ({ report = false } = {}) => fit(g, report);
  g.zoomAt = (factor, point) => zoomAt(g, factor, point);
  observeSize(g);
  return { start: () => start(g), reveal: (id, options) => reveal(g, id, options), adopt: (viewport, replaced) => adopt(g, viewport, replaced) };
}
