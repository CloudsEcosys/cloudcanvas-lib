// Written by Richard Christopher, Copyright 2026 NeoTec, LLC
import { reconcileKeyedList } from '../../plugins/keyed-list.js';
import { el } from '../dom.js';
import { layoutForest } from './layout.js';
import { nodeElement, placeNode, writeNode } from './node.js';
import { arrangeGraph } from './strategies.js';
import { organicMetrics } from './organic.js';
import { keepAnchor } from './view.js';

const PALETTE = ['#2087ba', '#16a18e', '#da8541', '#ab69ce', '#dc6078', '#798b36', '#5482e0'];
const WINDOW_SIZE = 280;
const BUFFER = 160;

function paletteOf(g) {
  const palette = g.state.appearance?.palette;
  if (!Array.isArray(palette)) return PALETTE;
  const colors = palette.slice(0, 64).filter(value => typeof value === 'string' &&
    /^(?:#[\da-f]{3,4}|#[\da-f]{6}(?:[\da-f]{2})?|[a-z]+|(?:rgba?|hsla?)\([\d.+% ,/-]+\))$/i.test(value));
  return colors.length ? colors : PALETTE;
}

function indexRelations(g) {
  const index = new Map();
  for (const edge of g.state.edges) {
    if (edge.kind === 'parent' && g.forest.parent.get(edge.to) === edge.from) continue;
    for (const id of [edge.from, edge.to]) {
      if (!index.has(id)) index.set(id, []);
      index.get(id).push(edge);
    }
  }
  return index;
}

function centerOf(g) {
  if (!g.center) {
    g.centerElement?.remove();
    g.centerElement = null;
    return;
  }
  if (!g.centerElement) {
    g.centerElement = el(g.doc, 'div', { className: 'cloudcanvas-ui-graph-center', attrs: { 'aria-hidden': 'true' } });
    g.world.insertBefore(g.centerElement, g.nodeLayer);
  }
  g.centerElement.textContent = g.state.centerLabel || g.root.getAttribute('aria-label');
  placeNode(g.centerElement, g.center);
}

function visibleBounds(g) {
  const rect = g.viewport.getBoundingClientRect();
  const { x, y, k } = g.view;
  return { left: -x / k, top: -y / k, right: (rect.width - x) / k, bottom: (rect.height - y) / k, k };
}

function within(bounds, point) {
  return point.x + point.width >= bounds.left && point.x <= bounds.right
    && point.y + point.height >= bounds.top && point.y <= bounds.bottom;
}

function covers(window, view) {
  return window && window.k === view.k && window.left <= view.left && view.right <= window.right
    && window.top <= view.top && view.bottom <= window.bottom;
}

/** The reading order is the full tree's order, even when only a slice is in the DOM. */
function windowOf(g, view, target) {
  const margin = BUFFER / view.k;
  const bounds = { left: view.left - margin, right: view.right + margin,
    top: view.top - margin, bottom: view.bottom + margin, k: view.k };
  g.drawnBounds = bounds;
  const stop = g.byId.has(g.state.focusId) ? g.state.focusId : g.state.selectedId ?? g.rows[0]?.id;
  const keep = new Set([target, stop, g.state.selectedId]);
  const rows = g.rows.filter(row => keep.has(row.id) || within(bounds, g.positions.get(row.id)));
  // At overview scale composite large clusters as a vector layer. Keep the
  // focusable stop and active item mounted for navigation at every zoom.
  const overview = rows.length > 500 && view.k < 0.7;
  const faces = overview ? rows.filter(row => keep.has(row.id)) : rows;
  g.overviewRows = overview ? rows : null;
  g.visibleIds = new Set(faces.map(row => row.id));
  return faces;
}

function reconcile(g, rows, fresh) {
  const active = g.doc.activeElement;
  const ownFocus = g.nodeLayer.contains(active);
  reconcileKeyedList(g.nodeLayer, rows, {
    create: () => nodeElement(g.doc),
    update(node, row) {
      if (fresh || !node.hasAttribute('data-ui-id')) writeNode(g, node, row);
    }
  });
  // Moving a retained keyed element with insertBefore can drop DOM focus.
  // Restore that same element only; removing a row must never steal focus.
  if (ownFocus && g.nodeLayer.contains(active) && g.doc.activeElement !== active) active.focus({ preventScroll: true });
}

function refresh(g, target) {
  const view = visibleBounds(g);
  if (g.drag || (covers(g.drawnBounds, view) && (!target || g.visibleIds.has(target)))) return;
  reconcile(g, windowOf(g, view, target), false);
  if (!target) g.paint();
}

/** Superseded content and stale selections are never retained after an update. */
export function renderGraph(g) {
  if (!g.overviewBound) bindOverview(g);
  const advanced = Boolean(g.state.layout);
  const live = g.state.organicEditing && g.state.layout === 'organic';
  const metrics = live ? { ...organicMetrics(g), title: g.root.getAttribute('aria-label') } : null;
  if (g.layoutSession !== g.sessionKey) { g.layoutCache = null; g.layoutSession = g.sessionKey; }
  const result = advanced ? arrangeGraph(g.forest, g.state, g.rows, g.layoutCache, metrics) : { positions: layoutForest(g.forest) };
  if (live) keepAnchor(g, result);
  else g.metrics = null;
  g.layoutCache = result.cache;
  g.positions = result.positions;
  g.center = result.center;
  g.relations = indexRelations(g);
  const palette = paletteOf(g);
  g.branchColor = box => box.branch == null ? 'var(--cc-accent, #2087ba)' : palette[box.branch % palette.length];
  centerOf(g);
  const virtual = advanced && g.rows.length > WINDOW_SIZE;
  g.visibleIds = null;
  g.overviewRows = null;
  g.ensureVisible = virtual ? id => refresh(g, id) : null;
  g.refreshWindow = virtual ? () => refresh(g) : null;
  reconcile(g, virtual ? windowOf(g, visibleBounds(g)) : g.rows, true);
}

// A tiny overview mark zooms to that topic rather than triggering an edit.
function bindOverview(g) {
  g.overviewBound = true;
  g.life.on(g.viewport, 'click', event => {
    if (!g.overviewRows || g.panned || event.target !== g.viewport) return;
    const rect = g.viewport.getBoundingClientRect();
    const x = (event.clientX - rect.left - g.view.x) / g.view.k;
    const y = (event.clientY - rect.top - g.view.y) / g.view.k;
    const hit = g.overviewRows.find(row => within({ left: x, right: x, top: y, bottom: y }, g.positions.get(row.id)));
    if (!hit) return;
    g.fitIds([hit.id]);
    g.select(hit.id, { focus: true });
  });
}
