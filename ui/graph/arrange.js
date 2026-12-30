/**
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * Arrangement operates on the displayed rectangles, never on graph edges.
 * A request returns a single placement patch or an empty Map for a no-op.
 */
const AXES = {
  horizontal: { at: 'x', size: 'width' },
  vertical: { at: 'y', size: 'height' }
};

function extent(boxes, { at, size }) {
  let lo = Infinity, hi = -Infinity, total = 0;
  for (const box of boxes.values()) {
    lo = Math.min(lo, box[at]);
    hi = Math.max(hi, box[at] + box[size]);
    total += box[size];
  }
  return { lo, hi, total };
}

function setPoint(out, id, point, axis, value) {
  if (point[axis] !== value) out.set(id, { x: point.x, y: point.y, [axis]: value });
}

export function align(boxes, edge) {
  const changes = new Map();
  if (boxes.size < 2) return changes;
  const horizontal = ['left', 'center', 'right'];
  const vertical = ['top', 'middle', 'bottom'];
  const choices = horizontal.includes(edge) ? horizontal : vertical;
  if (!choices.includes(edge)) return changes;
  const axis = choices === horizontal ? AXES.horizontal : AXES.vertical;
  const { lo, hi } = extent(boxes, axis);
  const factor = choices.indexOf(edge) / 2;
  for (const [id, box] of boxes) {
    setPoint(changes, id, box, axis.at, lo + factor * (hi - lo - box[axis.size]));
  }
  return changes;
}

/** Equal empty gaps, accounting for different label widths and heights.
 * If the current span cannot fit everything, grow it instead of overlapping. */
export function distribute(boxes, direction) {
  const changes = new Map();
  if (boxes.size < 3 || !Object.hasOwn(AXES, direction)) return changes;
  const axis = AXES[direction];
  const { lo, hi, total } = extent(boxes, axis);
  const gap = hi - lo > total ? (hi - lo - total) / (boxes.size - 1) : 16;
  const ordered = [...boxes].sort(([, a], [, b]) => a[axis.at] - b[axis.at]);
  let cursor = lo;
  for (const [id, box] of ordered) {
    setPoint(changes, id, box, axis.at, cursor);
    cursor += box[axis.size] + gap;
  }
  return changes;
}

/** Follow hierarchy only, including additional parents but not cross-links. */
export function branches(ids, edges) {
  const children = new Map();
  for (const edge of edges) {
    if (edge.kind !== 'parent') continue;
    if (!children.has(edge.from)) children.set(edge.from, []);
    children.get(edge.from).push(edge.to);
  }
  const found = new Set(ids);
  for (const id of found) {
    for (const child of children.get(id) ?? []) found.add(child);
  }
  return found;
}

/** Keep the same members and starting boxes throughout a gesture. */
export function boxesOf(positions, ids) {
  const boxes = new Map();
  for (const id of ids) {
    const box = positions.get(id);
    if (box) boxes.set(id, box);
  }
  return boxes;
}

export function translate(boxes, dx, dy) {
  const changes = new Map();
  if (!dx && !dy) return changes;
  for (const [id, box] of boxes) changes.set(id, { x: box.x + dx, y: box.y + dy });
  return changes;
}

export function arrangement(g, name, arg) {
  const { selectedIds, placements, edges } = g.state;
  if (name === 'align') return align(boxesOf(g.positions, selectedIds), arg);
  if (name === 'distribute') return distribute(boxesOf(g.positions, selectedIds), arg);
  const release = new Map();
  const ids = name === 'arrange' ? branches(selectedIds, edges) : g.byId.keys();
  for (const id of name === 'reset' ? Object.keys(placements) : ids) {
    if (Object.hasOwn(placements, id)) release.set(id, null);
  }
  return release;
}
