/**
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * As in Graphiti, a box catches a topic by its centre and a lasso uses the
 * even-odd rule. Everything after pointer conversion is in world coordinates.
 */
import { svg } from '../dom.js';

function inside(path, x, y) {
  let hit = false, a = path.at(-1);
  for (const b of path) {
    const crosses = (a.y > y) !== (b.y > y);
    if (crosses && x < a.x + (b.x - a.x) * (y - a.y) / (b.y - a.y)) hit = !hit;
    a = b;
  }
  return hit;
}

export function enclosed(positions, path, lasso = false) {
  const hits = [];
  if (path.length < (lasso ? 3 : 2)) return hits;
  let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
  for (const { x, y } of path) {
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
  }
  for (const [id, box] of positions) {
    const x = box.x + box.width / 2, y = box.y + box.height / 2;
    if (x < left || x > right || y < top || y > bottom) continue;
    if (!lasso || inside(path, x, y)) hits.push(id);
  }
  return hits;
}

function sample(points, point, scale) {
  const prev = points.at(-1);
  if (Math.hypot(point.x - prev.x, point.y - prev.y) * scale < 2) return;
  // Thin a long path instead of cutting it off. Keep the start and new end.
  if (points.length >= 1024) points.splice(0, points.length, ...points.filter((_, i) => i % 2 === 0));
  points.push(point);
}

export function marquee(g, start, lasso) {
  const path = svg(g.doc, 'path', { class: 'cloudcanvas-ui-graph-marquee' });
  const points = [start];
  g.overlay.append(path);
  return {
    draw(point) {
      if (lasso) {
        sample(points, point, g.view.k);
        path.setAttribute('d', 'M' + points.map(p => p.x + ' ' + p.y).join(' L') + ' Z');
      } else {
        points[1] = point;
        path.setAttribute('d', 'M' + start.x + ' ' + start.y + ' H' + point.x + ' V' + point.y + ' H' + start.x + ' Z');
      }
    },
    finish(keep) {
      path.remove();
      return keep ? enclosed(g.positions, points, lasso) : [];
    }
  };
}

function sameSelection(ids, next) {
  return ids.size === next.size && [...ids].every(id => next.has(id));
}

/** Selection is local, with one primary id for focus and for single-item hosts.
 * A host echo of that primary must not collapse an existing multi-selection. */
export function graphSelection(g) {
  const { state } = g;
  state.selectedIds = new Set();
  let previous, supplied, pending;
  return {
    adopt(model, replaced) {
      if (replaced || !state.layout) {
        state.selectedIds.clear();
        previous = supplied = pending = undefined;
      }
      if (!Array.isArray(model.selectedIds) || !state.layout) {
        supplied = undefined;
        return;
      }
      const ids = new Set(model.selectedIds);
      if (model.selectedId != null) ids.add(model.selectedId);
      if (supplied && sameSelection(supplied, ids)) return;
      supplied = pending = ids;
    },
    sync() {
      const ids = new Set(pending ?? state.selectedIds);
      for (const id of ids) if (!g.byId.has(id)) ids.delete(id);
      if (!pending && previous !== state.selectedId) ids.clear();
      if (!pending && g.byId.has(state.selectedId)) ids.add(state.selectedId);
      if (pending && !ids.has(state.selectedId)) state.selectedId = ids.values().next().value ?? null;
      pending = undefined;
      previous = state.selectedId;
      state.selectedIds = ids;
    },
    select(id, { toggle, extend, ids } = {}) {
      const next = new Set(toggle || extend ? state.selectedIds : []);
      if (ids) for (const item of ids) if (g.byId.has(item)) next.add(item);
      if (toggle && next.has(id)) next.delete(id);
      else if (g.byId.has(id)) next.add(id);
      const primary = next.has(id) ? id : [...next].at(-1) ?? null;
      const changed = primary !== state.selectedId || !sameSelection(next, state.selectedIds);
      previous = state.selectedId = primary;
      state.selectedIds = next;
      if (changed && state.layout) g.callbacks.onSelection?.([...next], primary);
      return state.selectedId;
    }
  };
}
