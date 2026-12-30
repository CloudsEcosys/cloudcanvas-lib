// Written by Richard Christopher, Copyright 2026 NeoTec, LLC
/** Read the displayed forest, not every parent edge. A shared topic follows
 * just its drawn branch; descendants with their own placement stay where they are. */
import { boxesOf, translate } from './arrange.js';
import { occupied } from './organic.js';
import { el, svg } from '../dom.js';

function attached(g, roots, placements = g.state.placements) {
  const ids = new Set(roots);
  for (const id of ids) {
    for (const child of g.forest.children.get(id) ?? []) {
      if (!Object.hasOwn(placements, child)) ids.add(child);
    }
  }
  return ids;
}

/** A clean-up of this branch must not release placements on a second parent path. */
export function releaseBranch(g) {
  const changes = new Map();
  for (const id of attached(g, g.state.selectedIds, {})) {
    if (Object.hasOwn(g.state.placements, id)) changes.set(id, null);
  }
  return changes;
}

/** A branch takes its whole height to the new slot, not just its title. */
function band(g, id) {
  const box = g.positions.get(id);
  let top = box.y, bottom = box.y + box.height;
  for (const child of attached(g, [id])) {
    const at = g.positions.get(child);
    top = Math.min(top, at.y);
    bottom = Math.max(bottom, at.y + at.height);
  }
  return { id, box, top, bottom };
}

function siblingBands(g, id) {
  const parent = g.forest.parent.get(id);
  const ids = g.forest.children.get(parent) ?? g.forest.roots;
  const side = g.positions.get(id).sign;
  const rows = ids.filter(other => g.positions.get(other).sign === side).map(other => band(g, other));
  return rows.sort((a, b) => a.top - b.top);
}

/** Keep the original outer span and spacing. A single history entry places
 * only the roots that moved. Automatic descendants inherit those offsets. */
export function reorder(rows, id, slot) {
  const before = rows.findIndex(row => row.id === id);
  if (before < 0 || slot < 0 || slot > rows.length || slot === before || slot === before + 1) return null;
  const ordered = rows.filter(row => row.id !== id);
  ordered.splice(slot > before ? slot - 1 : slot, 0, rows[before]);
  const changes = new Map();
  let top = rows[0].top;
  for (const [i, row] of ordered.entries()) {
    if (top !== row.top) changes.set(row.id, { x: row.box.x, y: row.box.y + top - row.top });
    top += row.bottom - row.top;
    if (i + 1 < rows.length) top += Math.max(12, rows[i + 1].top - rows[i].bottom);
  }
  return changes;
}

function gapAt(drag, point, scale) {
  const margin = 16 / scale;
  for (const [i, row] of drag.rows.entries()) {
    const { x, width } = row.box;
    if (row.id === drag.id || point.x < x - margin || point.x > x + width + margin) continue;
    const above = point.y < row.box.y;
    const edge = above ? row.box.y : row.box.y + row.box.height;
    const outer = above ? row.top : row.bottom;
    const y = Math.abs(point.y - edge) <= margin ? edge : outer;
    if (Math.abs(point.y - y) > margin) continue;
    const changes = reorder(drag.rows, drag.id, above ? i : i + 1);
    if (changes) return { changes, line: 'M' + x + ' ' + (y + (above ? -6 : 6)) + 'h' + width };
  }
  return null;
}

/** The same clearance as automatic layout, but never move an existing placement
 * on a different branch to accommodate a drop or nudge. */
export function obstructed(g, changes) {
  if (!g.state.organicEditing || g.state.layout !== 'organic') return false;
  const room = occupied();
  if (g.center) room.add(g.center);
  for (const id of Object.keys(g.state.placements)) {
    if (!changes.has(id) && g.positions.has(id)) room.add(g.positions.get(id));
  }
  for (const [id, point] of changes) {
    const box = { ...g.positions.get(id), ...point };
    if (room.hit(box)) return true;
    room.add(box);
  }
  return false;
}

/** One snapshot for the whole gesture; the preview never changes a placement. */
export function lift(g, id, ids) {
  const organic = g.state.layout === 'organic';
  const roots = boxesOf(g.positions, ids);
  const single = roots.size === 1;
  const boxes = organic ? boxesOf(g.positions, attached(g, ids)) : roots;
  const rows = single && organic ? siblingBands(g, id) : [];
  const line = svg(g.doc, 'path', { class: 'cloudcanvas-ui-graph-slot' });
  const hint = el(g.doc, 'span', { className: 'cloudcanvas-ui-graph-intent', attrs: { role: 'status' } });
  g.overlay.append(line);
  g.viewport.append(hint);
  return { boxes, roots, rows, single, line, hint };
}

/** The release point wins, even without a final move. Only the host can
 * offer a relationship; an ineligible destination simply springs back. */
export function resolve(g, drag, target, world, delta) {
  if (target && drag.single && g.callbacks.onTopicDrop) {
    const id = target.getAttribute('data-ui-id');
    return g.editor.can('topicDrop', drag.id) && g.editor.can('topicDrop', id)
      ? { target: id, label: 'Review relationship' } : { label: 'Cannot connect here' };
  }
  const gap = gapAt(drag, world, g.view.k);
  const changes = gap?.changes ?? translate(drag.roots, ...delta);
  if (obstructed(g, changes)) return { label: 'Space reserved' };
  return { changes, line: gap?.line, label: gap ? 'Reorder branches' : 'Move freely' };
}

export function previewIntent(drag, intent) {
  if (drag.hint.textContent !== intent.label) drag.hint.textContent = intent.label;
  drag.line.setAttribute('d', intent.line ?? '');
}
