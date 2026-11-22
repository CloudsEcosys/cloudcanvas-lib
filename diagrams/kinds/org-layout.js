/**
 * The org chart's layout. Each position is a unit: its head (or the heads that share it, side by side), its staff
 * standing to the side of its line, and its reports side by side under it. A unit is measured across and along the
 * chart's direction (across: side to side, along: from a head to its reports), then placed; a unit that starts a
 * department is framed. Everything here is in those two measures; `orgReal` turns them into the scene's x and y.
 */
import { TYPE } from '../scene.js';
import { childrenOf, fieldOf, nodeSize } from '../layout.js';

/**
 * Spacing: units side by side, a head to its reports, the trunk to a staff box, staff rows, sharers apart, a shared
 * post's bars from its boxes, a frame's padding and its foot.
 */
export const ORG_SPACE = { gap: 26, level: 58, side: 26, stack: 18, pair: 24, rim: 16, pad: 14, foot: 38 };

/** The head of the unit an item stands in: the one it shares its position with, else itself. */
export function orgHead(byId, id) {
  const to = fieldOf(byId.get(id), 'shares');
  return byId.has(to) && to !== id && !byId.has(fieldOf(byId.get(to), 'shares')) ? to : id;
}

/**
 * The units of a chart: each head with the items that share its position, the units under each (each once, the
 * first to claim it keeps it), and the roots: the units nothing is over, then any left in a loop.
 */
export function orgUnits(items, links) {
  const byId = new Map(items.map((item) => [item.id, item]));
  const { kids } = childrenOf(items, links.filter((link) => fieldOf(link, 'line') !== 'dotted'), 'parent');
  const headOf = (id) => orgHead(byId, id);
  const members = new Map(items.filter((item) => headOf(item.id) === item.id).map((item) => [item.id, []]));
  for (const item of items) members.get(headOf(item.id)).push(item.id);
  const under = (head) => [...new Set(members.get(head).flatMap((id) => kids.get(id)).map(headOf))].filter((id) => id !== head);
  const listed = new Set([...members.keys()].flatMap(under));
  const roots = [...members.keys()].filter((id) => !listed.has(id));
  const tree = new Map();
  const walk = (head) => {
    tree.set(head, []);
    for (const id of under(head)) if (!tree.has(id)) [tree.get(head).push(id), walk(id)];
  };
  roots.forEach(walk);
  for (const head of members.keys()) if (!tree.has(head)) [roots.push(head), walk(head)];
  const units = new Map([...members].map(([head, list]) => {
    const isStaff = (id) => fieldOf(byId.get(id), 'post') === 'staff' && tree.get(id).length === 0 && members.get(id).length === 1;
    return [head, { members: list, staff: tree.get(head).filter(isStaff), line: tree.get(head).filter((id) => !isStaff(id)) }];
  }));
  return { byId, units, roots, headOf };
}

/** The lines under an item's name: its title (`role`) and its headcount, the people in all of its part of the chart. */
export function orgSub(item) {
  const count = Number(fieldOf(item, 'headcount', NaN));
  return [fieldOf(item, 'role'), Number.isFinite(count) ? `${count} ${count === 1 ? 'person' : 'people'} in all` : ''].filter(Boolean).join('\n');
}

/** Whether an item is a vacant position. */
export function orgVacant(item) {
  return fieldOf(item, 'status') === 'vacant';
}

/** What the layout works with: each item's size, measured across and along, and where the placed parts go. */
export function orgContext(org, dir) {
  const size = new Map([...org.byId].map(([id, item]) => {
    const box = nodeSize(item.title, { least: 170, most: 240, sub: orgSub(item) });
    return [id, orgVacant(item) ? { w: box.w, h: Math.round(box.h + TYPE.small * TYPE.line) } : box];
  }));
  const right = dir === 'right';
  return {
    ...org, dir, size, blocks: new Map(), frames: new Map(), at: new Map(), entry: new Map(), lines: [], frameAt: [],
    across: (id) => (right ? size.get(id).h : size.get(id).w),
    along: (id) => (right ? size.get(id).w : size.get(id).h)
  };
}

/** Which units start a department (their head's `dept` is not the one over them), and each frame's padding. */
export function orgFrames(ctx) {
  const [pad, foot] = [ORG_SPACE.pad, ORG_SPACE.foot];
  const room = ctx.dir === 'right' ? { a0: pad, a1: foot, l0: pad, l1: pad } : { a0: pad, a1: pad, l0: pad, l1: foot };
  const visit = (head, over) => {
    const dept = String(fieldOf(ctx.byId.get(head), 'dept'));
    if (dept && dept !== over) ctx.frames.set(head, { ...room, dept });
    ctx.units.get(head).line.forEach((id) => visit(id, dept || over));
  };
  ctx.roots.forEach((head) => visit(head, ''));
}

/** A unit's staff in rows down its trunk: the first after it (right, or below), the next before it, and so on. */
export function orgRows(staff, ctx) {
  const rows = [];
  for (let k = 0; k < staff.length; k += 2) {
    const [after, before] = [staff[k], staff[k + 1]];
    rows.push({ after, before, l: Math.max(ctx.along(after), before ? ctx.along(before) : 0) });
  }
  return rows;
}

/** A unit's block: how far it reaches before and after its trunk, how deep it runs, and where its reports' trunks stand. */
export function orgMeasure(head, ctx) {
  const [unit, frame] = [ctx.units.get(head), ctx.frames.get(head)];
  const headA = unit.members.reduce((sum, id) => sum + ctx.across(id), 0) + ORG_SPACE.pair * (unit.members.length - 1);
  const headLo = orgHeadBefore(unit.members, ctx);
  const headL = Math.max(...unit.members.map(ctx.along));
  const rim = unit.members.length > 1 ? ORG_SPACE.rim : 0;
  const rows = orgRows(unit.staff, ctx);
  const kids = unit.line.map((id) => orgMeasure(id, ctx));
  const starts = kids.reduce((list, kid, k) => [...list, k ? list[k - 1] + kids[k - 1].lo + kids[k - 1].hi + ORG_SPACE.gap : 0], []);
  const trunks = kids.map((kid, k) => starts[k] + kid.lo);
  const middle = kids.length ? (trunks[0] + trunks.at(-1)) / 2 : 0;
  const span = kids.length ? starts.at(-1) + kids.at(-1).lo + kids.at(-1).hi : 0;
  const reach = (side) => Math.max(0, ...rows.filter((row) => row[side]).map((row) => ORG_SPACE.side + ctx.across(row[side])));
  const staffL = rows.reduce((sum, row) => sum + row.l + ORG_SPACE.stack, 0);
  const deep = kids.length ? ORG_SPACE.level + Math.max(...kids.map((kid) => kid.l)) : 0;
  const block = {
    lo: Math.max(headLo, reach('before'), middle) + (frame?.a0 ?? 0),
    hi: Math.max(headA - headLo, reach('after'), span - middle) + (frame?.a1 ?? 0),
    l: (frame?.l0 ?? 0) + headL + 2 * rim + staffL + deep + (frame?.l1 ?? 0),
    headA, headLo, headL, rim, rows, trunks, middle, staffL
  };
  ctx.blocks.set(head, block);
  return block;
}

/** How far a unit's heads reach before its trunk: the trunk runs down the middle gap of an even count, the middle head of an odd one. */
export function orgHeadBefore(members, ctx) {
  const half = Math.floor(members.length / 2);
  const first = members.slice(0, half).reduce((sum, id) => sum + ctx.across(id) + ORG_SPACE.pair, 0);
  return members.length % 2 ? first + ctx.across(members[half]) / 2 : first - ORG_SPACE.pair / 2;
}

/**
 * A unit's heads, side by side across its trunk. Sharers stand between two bars, one over and one under them all:
 * the line from above ends on the first, the line to their reports leaves the second. @returns where its trunk enters and leaves
 */
export function orgPlaceHead(unit, block, trunk, inner, ctx) {
  let a = trunk - block.headLo;
  for (const id of unit.members) {
    ctx.at.set(id, { a, l: inner + block.rim + (block.headL - ctx.along(id)) / 2, A: ctx.across(id), L: ctx.along(id) });
    a += ctx.across(id) + ORG_SPACE.pair;
  }
  const leave = inner + block.headL + 2 * block.rim;
  if (!block.rim) return { enter: inner, leave };
  const heads = unit.members.map((id) => ctx.at.get(id));
  const mids = heads.map((at) => at.a + at.A / 2);
  ctx.lines.push({ points: [[mids[0], inner], [mids.at(-1), inner]], width: 3 }, { points: [[mids[0], leave], [mids.at(-1), leave]], width: 3 });
  heads.forEach((at, k) => ctx.lines.push({ points: [[mids[k], inner], [mids[k], at.l]] }, { points: [[mids[k], at.l + at.L], [mids[k], leave]] }));
  return { enter: inner, leave };
}

/** A unit's staff, each to the side of its trunk on a short line from it. @returns how far down the trunk they reach */
export function orgPlaceStaff(block, trunk, from, ctx) {
  let [top, last] = [from + ORG_SPACE.stack, from];
  for (const row of block.rows) {
    last = top + row.l / 2;
    for (const [id, sign] of [[row.after, 1], [row.before, -1]].filter(([one]) => one)) {
      const [A, L] = [ctx.across(id), ctx.along(id)];
      const a = sign > 0 ? trunk + ORG_SPACE.side : trunk - ORG_SPACE.side - A;
      ctx.at.set(id, { a, l: last - L / 2, A, L });
      ctx.lines.push({ points: [[trunk, last], [sign > 0 ? a : a + A, last]] });
    }
    top += row.l + ORG_SPACE.stack;
  }
  return last;
}

/** A unit placed with its trunk at `trunk` and its top at `top`: its frame, heads, staff, and reports with the lines to them. */
export function orgPlace(head, trunk, top, ctx) {
  const [unit, block, frame] = [ctx.units.get(head), ctx.blocks.get(head), ctx.frames.get(head)];
  if (frame) ctx.frameAt.push({ dept: frame.dept, a: trunk - block.lo, l: top, A: block.lo + block.hi, L: block.l });
  const inner = top + (frame?.l0 ?? 0);
  const { enter, leave } = orgPlaceHead(unit, block, trunk, inner, ctx);
  ctx.entry.set(head, enter);
  const staffEnd = orgPlaceStaff(block, trunk, leave, ctx);
  const below = leave + block.staffL + ORG_SPACE.level;
  const bus = below - ORG_SPACE.level / 2;
  const end = unit.line.length ? bus : block.rows.length ? staffEnd : leave;
  if (end > leave) ctx.lines.push({ points: [[trunk, leave], [trunk, end]] });
  unit.line.forEach((id, k) => {
    const at = trunk - block.middle + block.trunks[k];
    orgPlace(id, at, below, ctx);
    ctx.lines.push({ points: at === trunk ? [[at, bus], [at, ctx.entry.get(id)]] : [[trunk, bus], [at, bus], [at, ctx.entry.get(id)]] });
  });
}

/** A box or a point from across and along into the scene's x and y. */
export function orgReal(box, dir) {
  if (Array.isArray(box)) return dir === 'right' ? [box[1], box[0]] : box;
  return dir === 'right' ? { x: box.l, y: box.a, w: box.L, h: box.A } : { x: box.a, y: box.l, w: box.A, h: box.L };
}
