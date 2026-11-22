/**
 * Formats: where the members of a set go. Each is a pure function over plain data, so the same source runs in
 * the page and in Node (`tests/unit/diagrams-formats.test.js`). An item is `{ id, w, h, fields }`. A format answers
 * `{ moves, marks, size }`: a place for every item, measured from the part's own origin, and the marks
 * (headings) the format itself draws. A mark that stands for a value of a field says so (`axis`, `key`), which
 * is what lets a drop be read: where a person lets go of an item says what the item now is.
 *
 * A format decides places only. What an item looks like is its type; which items there are is its set.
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
  const right = [...moves.map((move) => move.x + wide(byId.get(move.id))), ...marks.map((mark) => mark.x + (mark.w ?? 0))];
  const bottom = [...moves.map((move) => move.y + tall(byId.get(move.id))), ...marks.map((mark) => mark.y + 40)];
  return { w: Math.max(0, ...right), h: Math.max(0, ...bottom) };
}

/** A column for each value of one field, with its name over it. An item with no value stands in the first column. */
export function board(items, { by = 'stage', columns = [], pitch = 320, gap = 14, head = 56 } = {}) {
  const missing = columns[0] ?? 'unsorted';
  const keys = keysOf(items, by, columns, missing);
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

/** A cell for each pair of values of two fields: one across, one down. A row is as tall as its fullest cell. */
export function grid(items, { across = 'level', down = 'axis', columns = [], rows = [], cell = { w: 300, h: 130 }, side = 240, head = 56, gap = 12 } = {}) {
  const [cols, lines] = [keysOf(items, across, columns, columns[0] ?? 'unsorted'), keysOf(items, down, rows, rows[0] ?? 'unsorted')];
  const at = (item) => [cols.indexOf(valueOf(item, across, cols[0])), lines.indexOf(valueOf(item, down, lines[0]))];
  const inCell = (c, r) => items.filter((item) => at(item).join() === [c, r].join());
  const heights = lines.map((line, r) => Math.max(cell.h, ...cols.map((col, c) => inCell(c, r).reduce((sum, item) => sum + tall(item) + gap, gap))));
  const tops = heights.map((height, r) => head + heights.slice(0, r).reduce((sum, each) => sum + each, 0));
  const moves = lines.flatMap((line, r) => cols.flatMap((col, c) => {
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

/** Left to right in the order things lead to one another: an item stands one step to the right of everything that leads to it. */
export function chain(items, { next = 'next', pitch = 330, gap = 18 } = {}) {
  const byId = new Map(items.map((item) => [item.id, item]));
  const leads = (item) => valueOf(item, next, '').split(/[\s,]+/).filter((id) => byId.has(id));
  const depth = new Map();
  // The longest way to an item is how far right it stands. A loop is cut where it comes back on itself.
  const reach = (item, at, seen) => {
    if (seen.has(item.id)) return;
    depth.set(item.id, Math.max(depth.get(item.id) ?? 0, at));
    for (const id of leads(item)) reach(byId.get(id), at + 1, new Set([...seen, item.id]));
  };
  const led = new Set(items.flatMap(leads));
  for (const item of items.filter((each) => !led.has(each.id))) reach(item, 0, new Set());
  for (const item of items.filter((each) => !depth.has(each.id))) reach(item, 0, new Set());
  const steps = [...new Set(depth.values())].sort((one, two) => one - two);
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

/**
 * What a drop means. The point is the middle of the item where it was let go, measured from the part's origin;
 * the marks are the ones the format drew. Across, the column whose middle is nearest names the value; down, the
 * row the point is in (the last one that starts above it).
 * @returns the fields to set on the item, or null when the format reads nothing from a place
 */
export function dropOf(marks, fields, point) {
  const [columns, rows] = [marks.filter((mark) => mark.axis === 'across'), marks.filter((mark) => mark.axis === 'down')];
  const middle = (mark) => mark.x + (mark.w ?? 0) / 2;
  const column = columns.reduce((best, mark) => (!best || Math.abs(middle(mark) - point.x) < Math.abs(middle(best) - point.x) ? mark : best), null);
  const row = rows.filter((mark) => mark.y <= point.y).at(-1) ?? rows[0];
  const patch = { ...(fields.across && column ? { [fields.across]: column.key } : {}), ...(fields.down && row ? { [fields.down]: row.key } : {}) };
  return Object.keys(patch).length > 0 ? patch : null;
}

/**
 * The catalogue. `place` is the function; `fields` says which fields its axes stand for, given the options, so a
 * drop can be read; `about` and `how` are said to the person in the world's legend.
 */
export const FORMATS = {
  board: { place: board, fields: ({ by = 'stage' } = {}) => ({ across: by }), about: 'a column for each value', how: 'Drag a card to another column to change what it is.' },
  grid: { place: grid, fields: ({ across = 'level', down = 'axis' } = {}) => ({ across, down }), about: 'a cell for each pair of values', how: 'Drag a card to another cell to change where it belongs.' },
  chain: { place: chain, fields: () => ({}), about: 'left to right, in the order things lead to one another', how: '' }
};
