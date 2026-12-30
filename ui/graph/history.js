/**
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * The editor's history is not camera navigation or a record transaction. One
 * gesture, including a group move, is one sparse reversible patch. Each layout
 * remembers its own stack until the host replaces the graph or its placements.
 */
const LIMIT = 50;
const same = (a, b) => a?.x === b?.x && a?.y === b?.y;

/** Copy only finite points. A key may be any node id, including "__proto__". */
export function copyPlacements(input) {
  const entries = Object.entries(input ?? {}).filter(([, p]) => Number.isFinite(p?.x) && Number.isFinite(p?.y));
  return Object.fromEntries(entries.map(([id, p]) => [id, { x: p.x, y: p.y }]));
}

function equal(a, b) {
  if (!a || !b || Object.keys(a).length !== Object.keys(b).length) return false;
  return Object.keys(a).every(id => Object.hasOwn(b, id) && same(a[id], b[id]));
}

/** A null patch value frees this node to follow the layout again. */
function apply(current, changes) {
  const next = { ...current };
  for (const [id, point] of changes) {
    if (point === null) delete next[id];
    else Object.defineProperty(next, id, { value: point, enumerable: true, configurable: true, writable: true });
  }
  return next;
}

function edit(frame, updates) {
  const before = new Map(), after = new Map();
  for (const [id, value] of updates) {
    const old = Object.hasOwn(frame.current, id) ? frame.current[id] : null;
    if (value !== null && !(Number.isFinite(value.x) && Number.isFinite(value.y))) return null;
    if (same(old, value)) continue;
    before.set(id, old);
    after.set(id, value === null ? null : { x: value.x, y: value.y });
  }
  if (!after.size) return null;
  frame.undo.push({ before, after });
  if (frame.undo.length > LIMIT) frame.undo.shift();
  frame.redo.length = 0;
  frame.current = apply(frame.current, after);
  return frame.current;
}

function fresh(positions = {}) {
  return { current: positions, external: positions, undo: [], redo: [] };
}

export function layoutHistory() {
  const frames = new Map();
  let frame = fresh();
  return {
    adopt(layout, placements, replace = false) {
      if (replace) frames.clear();
      frame = frames.get(layout) ?? fresh();
      if (placements !== undefined) {
        const supplied = copyPlacements(placements);
        // A callback echo confirms the gesture. Repeating the last host model
        // alone isn't a new arrangement (e.g. a redraw after selection).
        if (equal(supplied, frame.current)) frame.external = supplied;
        else if (!equal(supplied, frame.external)) frame = fresh(supplied);
      }
      frames.set(layout, frame);
      return frame.current;
    },
    edit: updates => edit(frame, updates),
    can: name => (name === 'undo' || name === 'redo') && frame[name].length > 0,
    step(name) {
      if (name !== 'undo' && name !== 'redo') return null;
      const change = frame[name].pop();
      if (!change) return null;
      frame[name === 'undo' ? 'redo' : 'undo'].push(change);
      frame.current = apply(frame.current, name === 'undo' ? change.before : change.after);
      return frame.current;
    }
  };
}
