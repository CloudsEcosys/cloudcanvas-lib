/**
 * CloudCanvas - NeoTec, LLC, Richard Christopher
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * Formats: where the members of a set go. Each is a pure function over plain
 * data, so the same source runs in the page, in World boards, in exported
 * static sites, and in Node (`tests/unit/diagrams-formats.test.js`).
 *
 * An item is `{ id, w, h, fields }`. A format answers `{ moves, marks, size }`:
 * a place for every item, measured from the part's own origin, and the marks
 * (headings) the format itself draws. A mark that stands for a value of a field
 * says so (`axis`, `key`), which is what lets a drop be read: where a person
 * lets go of an item says what the item now is.
 */

const tall = (item) => item.h || 80;
const wide = (item) => item.w || 260;
const valueOf = (item, field, missing) => String(item.fields?.[field] ?? '') || missing;

/** The values a field takes, in the order asked for, then in the order met. */
function keysOf(items, field, order, missing) {
  return [...new Set([...order, ...items.map((item) => valueOf(item, field, missing))])];
}

/** The box that holds every place and mark. */
function sizeOf(items, moves, marks) {
  const byId = new Map(items.map((item) => [item.id, item]));
  const right = [
    ...moves.map((move) => move.x + wide(byId.get(move.id) ?? {})),
    ...marks.map((mark) => mark.x + (mark.w ?? 0))
  ];
  const bottom = [
    ...moves.map((move) => move.y + tall(byId.get(move.id) ?? {})),
    ...marks.map((mark) => mark.y + 40)
  ];
  return { w: Math.max(0, ...right), h: Math.max(0, ...bottom) };
}

/** One vertical column, optionally ordered by a field. */
export function stack(items, { order = '', gap = 14 } = {}) {
  const sorted = order
    ? [...items].sort((a, b) => valueOf(a, order, '').localeCompare(valueOf(b, order, ''), undefined, { numeric: true }))
    : items;
  let y = 0;
  const moves = sorted.map((item) => {
    const move = { id: item.id, x: 0, y };
    y += tall(item) + gap;
    return move;
  });
  return { moves, marks: [], size: sizeOf(items, moves, []) };
}

/** Rows that wrap once `width` is reached. */
export function wall(items, { width = 1300, gap = 16 } = {}) {
  let [x, y, row] = [0, 0, 0];
  const moves = items.map((item) => {
    if (x > 0 && x + wide(item) > width) [x, y, row] = [0, y + row + gap, 0];
    const move = { id: item.id, x, y };
    [x, row] = [x + wide(item) + gap, Math.max(row, tall(item))];
    return move;
  });
  return { moves, marks: [], size: sizeOf(items, moves, []) };
}

/** Balanced masonry columns, always placing the next item in the shortest column. */
export function columns(items, { count = 3, pitch = 300, gap = 14 } = {}) {
  const cols = Math.max(1, Number(count) || 3);
  const heights = Array.from({ length: cols }, () => 0);
  const moves = items.map((item) => {
    let best = 0;
    for (let c = 1; c < cols; c += 1) {
      if (heights[c] < heights[best]) best = c;
    }
    const move = { id: item.id, x: best * pitch, y: heights[best] };
    heights[best] += tall(item) + gap;
    return move;
  });
  return { moves, marks: [], size: sizeOf(items, moves, []) };
}

/** A column for each value of one field, with its name over it. An item with no value stands in the first column. */
export function board(items, { by = 'stage', columns: order = [], pitch = 320, gap = 14, head = 56 } = {}) {
  const missing = order[0] ?? 'unsorted';
  const keys = keysOf(items, by, order, missing);
  const moves = keys.flatMap((key, k) => {
    let y = head;
    return items.filter((item) => valueOf(item, by, missing) === key).map((item) => {
      const move = { id: item.id, x: k * pitch, y };
      y += tall(item) + gap;
      return move;
    });
  });
  const marks = keys.map((key, k) => ({ axis: 'across', key, text: key, x: k * pitch, y: 0, w: pitch - 30 }));
  return { moves, marks, size: sizeOf(items, moves, marks) };
}

/** Horizontal bands per group value, wrapping items inside each band. */
export function groups(items, { by = 'group', groups: order = [], width = 920, gap = 14, head = 44 } = {}) {
  const missing = order[0] ?? 'general';
  const keys = keysOf(items, by, order, missing);
  const moves = [];
  const marks = [];
  let top = 0;
  for (const key of keys) {
    marks.push({ axis: 'down', key, text: key, x: 0, y: top, w: width });
    const sub = wall(items.filter((item) => valueOf(item, by, missing) === key), { width, gap });
    for (const m of sub.moves) moves.push({ id: m.id, x: m.x, y: top + head + m.y });
    top += head + Math.max(60, sub.size.h) + gap * 1.5;
  }
  return { moves, marks, size: sizeOf(items, moves, marks) };
}

/** A cell for each pair of values of two fields: one across, one down. A row is as tall as its fullest cell. */
export function grid(items, {
  across = 'level', down = 'axis', columns: colOrder = [], rows: rowOrder = [],
  cell = { w: 300, h: 130 }, side = 240, head = 56, gap = 12
} = {}) {
  const cols = keysOf(items, across, colOrder, colOrder[0] ?? 'unsorted');
  const lines = keysOf(items, down, rowOrder, rowOrder[0] ?? 'unsorted');
  const at = (item) => [cols.indexOf(valueOf(item, across, cols[0])), lines.indexOf(valueOf(item, down, lines[0]))];
  const inCell = (c, r) => items.filter((item) => at(item).join() === [c, r].join());
  const heights = lines.map((_, r) => Math.max(
    cell.h, ...cols.map((__, c) => inCell(c, r).reduce((sum, item) => sum + tall(item) + gap, gap))
  ));
  const tops = heights.map((_, r) => head + heights.slice(0, r).reduce((sum, each) => sum + each, 0));
  const moves = lines.flatMap((_, r) => cols.flatMap((__, c) => {
    let y = tops[r] + gap / 2;
    return inCell(c, r).map((item) => {
      const move = { id: item.id, x: side + c * cell.w + gap / 2, y };
      y += tall(item) + gap;
      return move;
    });
  }));
  const marks = [
    ...cols.map((key, c) => ({ axis: 'across', key, text: key, x: side + c * cell.w, y: 0, w: cell.w - 20 })),
    ...lines.map((key, r) => ({ axis: 'down', key, text: key, x: 0, y: tops[r], w: side - 20 }))
  ];
  return { moves, marks, size: sizeOf(items, moves, marks) };
}

/** Left to right in the order things lead to one another: an item stands one step right of everything leading to it. */
export function chain(items, { next = 'next', pitch = 330, gap = 18 } = {}) {
  const byId = new Map(items.map((item) => [item.id, item]));
  const leads = (item) => valueOf(item, next, '').split(/[\s,]+/).filter((id) => byId.has(id));
  const depth = new Map();
  const reach = (item, at, seen) => {
    if (seen.has(item.id)) return;
    depth.set(item.id, Math.max(depth.get(item.id) ?? 0, at));
    for (const id of leads(item)) reach(byId.get(id), at + 1, new Set([...seen, item.id]));
  };
  const led = new Set(items.flatMap(leads));
  for (const item of items.filter((each) => !led.has(each.id))) reach(item, 0, new Set());
  for (const item of items.filter((each) => !depth.has(each.id))) reach(item, 0, new Set());
  const steps = [...new Set(depth.values())].sort((a, b) => a - b);
  const moves = steps.flatMap((step) => {
    let y = 0;
    return items.filter((item) => depth.get(item.id) === step).map((item) => {
      const move = { id: item.id, x: step * pitch, y };
      y += tall(item) + gap;
      return move;
    });
  });
  return { moves, marks: [], size: sizeOf(items, moves, []) };
}

/** Top-down hierarchy arranged by `parent` field depth, centered per level. */
export function tree(items, { parent = 'parent', pitch = 300, levelGap = 140 } = {}) {
  const byId = new Map(items.map((item) => [item.id, item]));
  const levelOf = (item, seen = new Set()) => {
    const p = valueOf(item, parent, '');
    if (!p || !byId.has(p) || seen.has(item.id)) return 0;
    return 1 + levelOf(byId.get(p), new Set([...seen, item.id]));
  };
  const levels = new Map();
  for (const item of items) {
    const lvl = levelOf(item);
    levels.set(lvl, [...(levels.get(lvl) ?? []), item]);
  }
  const maxCount = Math.max(1, ...Array.from(levels.values(), (list) => list.length));
  const totalW = maxCount * pitch;
  const moves = [];
  for (const [lvl, list] of [...levels.entries()].sort((a, b) => a[0] - b[0])) {
    const startX = Math.max(0, (totalW - list.length * pitch) / 2);
    list.forEach((item, idx) => moves.push({ id: item.id, x: Math.round(startX + idx * pitch), y: lvl * levelGap }));
  }
  return { moves, marks: [], size: sizeOf(items, moves, []) };
}

/** Radial spiral outward from the focus item, shifted into non-negative coordinates. */
export function spiral(items, { step = 150 } = {}) {
  if (!items.length) return { moves: [], marks: [], size: { w: 0, h: 0 } };
  const raw = items.map((item, k) => {
    const angle = k * 1.15;
    const radius = k === 0 ? 0 : step * Math.sqrt(k);
    return { id: item.id, x: Math.cos(angle) * radius, y: Math.sin(angle) * radius * 0.72 };
  });
  const minX = Math.min(...raw.map((m) => m.x));
  const minY = Math.min(...raw.map((m) => m.y));
  const moves = raw.map((m) => ({ id: m.id, x: Math.round(m.x - minX), y: Math.round(m.y - minY) }));
  return { moves, marks: [], size: sizeOf(items, moves, []) };
}

/** Manual placement: moves nothing and draws no marks. */
export function free() {
  return { moves: [], marks: [], size: { w: 0, h: 0 } };
}

/**
 * What a drop means. The point is the middle of the item where it was let go,
 * measured from the part's origin; the marks are the ones the format drew.
 * @returns {Record<string, string>|null} the fields to set on the item, or null
 */
export function dropOf(marks, fields, point) {
  const acrossMarks = marks.filter((mark) => mark.axis === 'across');
  const downMarks = marks.filter((mark) => mark.axis === 'down');
  const middle = (mark) => mark.x + (mark.w ?? 0) / 2;
  const column = acrossMarks.reduce((best, mark) => (
    !best || Math.abs(middle(mark) - point.x) < Math.abs(middle(best) - point.x) ? mark : best
  ), null);
  const row = downMarks.filter((mark) => mark.y <= point.y).at(-1) ?? downMarks[0];
  const patch = {
    ...(fields.across && column ? { [fields.across]: column.key } : {}),
    ...(fields.down && row ? { [fields.down]: row.key } : {})
  };
  return Object.keys(patch).length > 0 ? patch : null;
}

/**
 * The spatial format catalogue. `place` computes positions; `fields` maps axes
 * to item field names for drop translation; `about` and `how` describe the view.
 */
export const FORMATS = /* @__PURE__ */ Object.freeze({
  stack: /* @__PURE__ */ Object.freeze({ place: stack, fields: () => ({}), about: 'one column, in order', how: '' }),
  wall: /* @__PURE__ */ Object.freeze({ place: wall, fields: () => ({}), about: 'rows that wrap', how: '' }),
  columns: /* @__PURE__ */ Object.freeze({ place: columns, fields: () => ({}), about: 'balanced masonry columns', how: '' }),
  board: /* @__PURE__ */ Object.freeze({
    place: board, fields: ({ by = 'stage' } = {}) => ({ across: by }),
    about: 'a column for each value', how: 'Drag a card to another column to change what it is.'
  }),
  groups: /* @__PURE__ */ Object.freeze({
    place: groups, fields: ({ by = 'group' } = {}) => ({ down: by }),
    about: 'horizontal bands per group', how: 'Drag a card to another band to regroup it.'
  }),
  grid: /* @__PURE__ */ Object.freeze({
    place: grid, fields: ({ across = 'level', down = 'axis' } = {}) => ({ across, down }),
    about: 'a cell for each pair of values', how: 'Drag a card to another cell to change where it belongs.'
  }),
  chain: /* @__PURE__ */ Object.freeze({
    place: chain, fields: () => ({}), about: 'left to right by dependency', how: ''
  }),
  tree: /* @__PURE__ */ Object.freeze({
    place: tree, fields: () => ({}), about: 'top-down hierarchy by parent', how: ''
  }),
  spiral: /* @__PURE__ */ Object.freeze({
    place: spiral, fields: () => ({}), about: 'radial spiral from the focus item', how: ''
  }),
  free: /* @__PURE__ */ Object.freeze({
    place: free, fields: () => ({}), about: 'placed by hand', how: 'Put things where they make sense to you.'
  })
});
