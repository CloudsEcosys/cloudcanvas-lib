/**
 * UML class diagram (UML 2.5.1): each item is an element (a class, an interface, an enumeration, a data type, a
 * primitive type, a package or a note), each link a relationship, `rel` saying which. Generalization and realization
 * stand the parent above its children, their lines meeting in one hollow triangle at the parent; every other
 * relationship runs between elements side by side, or over the top of the row when another stands between. A
 * package that holds classes is drawn as a folder round them; a note stands under what it annotates. Groups that
 * share no relationship or package are laid out apart, then packed.
 */
import { TYPE, midOf, textWidth } from '../scene.js';
import { fieldOf, reachOf, sceneOf, shifted } from '../layout.js';
import { UCLS_SHAPE_CONSTANTS, UCLS_SHAPE_FUNCTIONS, uclsFolder, uclsKind, uclsNode } from './uml-class-shape.js';
import { UCLS_LAYOUT_CONSTANTS, UCLS_LAYOUT_FUNCTIONS, uclsBeside, uclsLayout, uclsQualSize, uclsRel, uclsWords } from './uml-class-layout.js';
import { UCLS_ENDS_CONSTANTS, UCLS_ENDS_FUNCTIONS, uclsEndMarks, uclsEnds, uclsGlyph, uclsJoin, uclsPlate, uclsQualifier, uclsSpan } from './uml-class-ends.js';

const { UCLS_RELS, UCLS_SIZE } = UCLS_LAYOUT_CONSTANTS;
const { UCLS_WORDS } = UCLS_SHAPE_CONSTANTS;

/** The diagram: each group of elements drawn on its own, the groups packed together. */
export function uclsDraw(input) {
  const holders = uclsHolders(input.items);
  const drawn = uclsParts(input.items, input.links, holders).map((part) => uclsPart(part.items, part.links, holders));
  return uclsFit(uclsStack(drawn));
}

/**
 * The groups drawn apart: elements joined by a relationship, an association class or a package stand in one group;
 * each group with the packages round its elements and its own relationships, in the order its elements first come.
 */
export function uclsParts(items, links, holders) {
  const nodes = items.filter((item) => !holders.has(item.id));
  const up = new Map(nodes.map((item) => [item.id, item.id]));
  const top = (id) => (up.get(id) === id ? id : top(up.get(id)));
  const join = (a, b) => (up.has(a) && up.has(b) ? up.set(top(a), top(b)) : up);
  for (const link of links) [join(link.from, link.to), join(link.from, fieldOf(link, 'assocClass'))];
  for (const item of nodes.filter((one) => holders.has(fieldOf(one, 'package')))) join(item.id, nodes.find((other) => fieldOf(other, 'package') === fieldOf(item, 'package')).id);
  return [...new Set(nodes.map((item) => top(item.id)))].map((group) => {
    const ids = new Set(nodes.filter((item) => top(item.id) === group).map((item) => item.id));
    const packs = new Set(nodes.filter((item) => ids.has(item.id)).map((item) => fieldOf(item, 'package')));
    return { items: items.filter((item) => ids.has(item.id) || (holders.has(item.id) && packs.has(item.id))), links: links.filter((link) => ids.has(link.from) && ids.has(link.to)) };
  });
}

/** Where a shape reaches: its top-left and its bottom-right. */
export function uclsBox(s) {
  const [[x0, y0], { x: x1, y: y1 }] = [uclsLow(s), reachOf(s)];
  return { x0, y0, x1, y1 };
}

/** Where a drawing reaches. */
export function uclsBounds(shapes) {
  const boxes = shapes.map(uclsBox);
  return { x0: Math.min(...boxes.map((b) => b.x0)), y0: Math.min(...boxes.map((b) => b.y0)), x1: Math.max(...boxes.map((b) => b.x1)), y1: Math.max(...boxes.map((b) => b.y1)) };
}

/** The groups packed in their order, each moved to start at its left and at its highest element's top. */
export function uclsStack(drawings) {
  const placed = [];
  for (const shapes of drawings) {
    const moved = shifted(shapes, -uclsBounds(shapes).x0, -Math.min(...shapes.filter((s) => s.t === 'box').map((s) => s.y)));
    placed.push(...(placed.length ? uclsPlace(placed, moved) : moved));
  }
  return placed;
}

/**
 * Where a group goes among those placed: right of them all, its highest element in line with theirs, or under their
 * left end (below the lowest of them across its width), whichever keeps the whole smaller; right on a tie.
 */
export function uclsPlace(placed, moved) {
  const [all, own, gap] = [uclsBounds(placed), uclsBounds(moved), UCLS_SIZE.gap];
  const floor = Math.max(...placed.map(uclsBox).filter((b) => b.x0 < all.x0 + own.x1 + gap).map((b) => b.y1)) + gap;
  const right = (all.x1 + gap + own.x1 - all.x0) * (Math.max(all.y1, own.y1) - Math.min(all.y0, own.y0));
  const under = (Math.max(all.x1, all.x0 + own.x1) - all.x0) * (Math.max(all.y1, floor - own.y0 + own.y1) - all.y0);
  return under < right ? shifted(moved, all.x0, floor - own.y0) : shifted(moved, all.x1 + gap, 0);
}

/** One group: its elements laid out, then every relationship drawn with its ends, its words and its multiplicities, the packages round their classes. */
export function uclsPart(items, links, holders) {
  const nodes = items.filter((item) => !holders.has(item.id));
  const ties = links.filter((link) => !holders.has(link.from) && !holders.has(link.to));
  const first = uclsLayout(nodes, ties, 0, holders);
  const sketch = uclsPlan(first, ties);
  const crowd = Math.max(0, ...sketch.filter((plan) => plan.depth > 0).map((plan) => plan.lane));
  const lay = uclsLayout(nodes, ties, crowd * UCLS_SIZE.lane, holders, uclsDemand(first, sketch));
  const plans = uclsPlan(lay, ties);
  const routed = plans.filter((plan) => plan.how !== 'general').map((plan) => uclsLine(lay, plan));
  const joins = routed.filter((one) => uclsJoined(lay, one.plan.link)).map((one) => uclsJoin(one.line.points, lay.at.get(fieldOf(one.plan.link, 'assocClass'))));
  const lines = [...uclsGenerals(lay, plans), ...joins, ...routed.map((one) => one.line)];
  const elements = nodes.flatMap((item) => uclsNode(item, lay.shapes.get(item.id), lay.at.get(item.id)));
  const frames = items.filter((item) => holders.has(item.id)).flatMap((item) => {
    const frame = uclsFrame(lay, item.id, plans, routed);
    return frame ? uclsFolder(item, frame) : [];
  });
  return [...frames, ...lines, ...elements, ...routed.flatMap((one) => one.marks)];
}

/** The packages drawn round classes: those some item names as its `package`. */
export function uclsHolders(items) {
  const named = new Set(items.map((item) => fieldOf(item, 'package')).filter(Boolean));
  return new Set(items.filter((item) => named.has(item.id) && uclsKind(item) === 'package').map((item) => item.id));
}

/** Whether a link names an association class of its own (not one of its ends). */
export function uclsJoined(lay, link) {
  const c = fieldOf(link, 'assocClass');
  return lay.at.has(c) && c !== link.from && c !== link.to;
}

/** A link's relationship as drawn: the dashed line of a note to what it annotates (7.2.4), else its own. */
export function uclsLinkRel(lay, link) {
  return [link.from, link.to].some((id) => lay.shapes.get(id).kind === 'note') ? 'anchor' : uclsRel(link);
}

/**
 * How each link is drawn: 'general' (to a parent above, through its shared triangle), 'self' (a loop), 'side' (straight
 * across to a neighbour), 'over' (above the level, past the elements between) or 'cross' (between levels); routed
 * lines meet an element each at its own place, and above the same level each take a lane of their own.
 */
export function uclsPlan(lay, links) {
  const plans = links.map((link) => {
    const rel = uclsLinkRel(lay, link);
    const [da, db] = [lay.depth.get(link.from), lay.depth.get(link.to)];
    if (UCLS_RELS[rel].general && db < da) return { link, rel, how: 'general' };
    if (link.from === link.to) return { link, rel, how: 'self' };
    if (da === db && uclsBeside(lay, link.from, link.to)) return { link, rel, how: 'side' };
    return { link, rel, how: da === db ? 'over' : 'cross', depth: Math.max(da, db) };
  });
  return uclsLanes(lay, uclsSlots(lay, plans));
}

/** Where a routed line turns into its run: each end's x, and whether it comes up from below the run or down from above it. */
export function uclsRisers(lay, plan) {
  const down = lay.depth.get(plan.link.from) < lay.depth.get(plan.link.to);
  const below = plan.how === 'over' ? [true, true] : [!down, down];
  return [{ x: plan.xs.from, below: below[0] }, { x: plan.xs.to, below: below[1] }];
}

/** How often line a (its risers, in lane la) crosses the run of line b (in lane lb): each riser of a inside b's run that passes it. */
export function uclsCrossings(a, b, la, lb) {
  const [lo, hi] = [Math.min(...b.map((r) => r.x)), Math.max(...b.map((r) => r.x))];
  return a.filter((r) => r.x > lo + 1 && r.x < hi - 1 && (r.below ? la > lb : la < lb)).length;
}

/** Every order of a short list, the list as given first. */
export function uclsOrders(list) {
  if (list.length < 2) return [list];
  return list.flatMap((head, k) => uclsOrders([...list.slice(0, k), ...list.slice(k + 1)]).map((rest) => [head, ...rest]));
}

/**
 * The lanes above each level, from the level up: the order of its lines that crosses fewest (every order tried for
 * up to six, else the narrowest lowest), so lines nest rather than cross; of equals, the narrowest lowest.
 */
export function uclsLanes(lay, plans) {
  const out = [...plans];
  for (const depth of new Set(plans.filter((plan) => plan.xs).map((plan) => plan.depth))) {
    const ks = plans.map((plan, k) => (plan.xs && plan.depth === depth ? k : -1)).filter((k) => k >= 0);
    const risers = new Map(ks.map((k) => [k, uclsRisers(lay, plans[k])]));
    const width = (k) => Math.abs(plans[k].xs.from - plans[k].xs.to);
    const start = [...ks].sort((a, b) => width(a) - width(b) || a - b);
    const cost = (order) => order.reduce((sum, a, la) => sum + order.reduce((more, b, lb) => more + (a === b ? 0 : uclsCrossings(risers.get(a), risers.get(b), la, lb)), 0), 0);
    const scored = (start.length <= 6 ? uclsOrders(start) : [start]).map((order) => [order, cost(order)]);
    const [best] = scored.reduce((pick, one) => (one[1] < pick[1] ? one : pick));
    best.forEach((k, lane) => { out[k] = { ...plans[k], lane }; });
  }
  return out;
}

/** The routed lines meeting each side of an element (its top or bottom), each with its plan, its end and its other end. */
export function uclsGroups(lay, plans) {
  const groups = new Map();
  plans.forEach((plan, k) => {
    if (plan.how !== 'over' && plan.how !== 'cross') return;
    const down = lay.depth.get(plan.link.from) < lay.depth.get(plan.link.to);
    const faces = plan.how === 'over' ? ['top', 'top'] : down ? ['bottom', 'top'] : ['top', 'bottom'];
    [['from', plan.link.from, plan.link.to, faces[0]], ['to', plan.link.to, plan.link.from, faces[1]]].forEach(([end, id, other, face]) => {
      const key = `${id}\n${face}`;
      groups.set(key, [...(groups.get(key) ?? []), { k, end, id, other, face }]);
    });
  });
  return groups;
}

/** Where routed lines meet the tops and bottoms of elements: packed along each side by the room their ends need, clear of the generalization lines there. */
export function uclsSlots(lay, plans) {
  const xs = plans.map(() => ({}));
  for (const list of uclsGroups(lay, plans).values()) for (const [one, x] of uclsSpread(lay, plans, list)) xs[one.k][one.end] = x;
  return plans.map((plan, k) => (plan.how === 'over' || plan.how === 'cross' ? { ...plan, xs: xs[k] } : plan));
}

/** The room either side of where a line meets an element: for its qualifier, or its multiplicity and end's name, and its mark. */
export function uclsHalf(link, end) {
  const words = Math.max(...[`${end}Mult`, `${end}Role`].map((name) => textWidth(String(fieldOf(link, name, '')), UCLS_WORDS)));
  return Math.ceil(Math.max(uclsQualSize(fieldOf(link, `${end}Qualifier`)).w / 2 + 8, words ? words + 18 : 0, 16));
}

/** Places side by side from `x`, each taking its room either side. */
export function uclsPack(list, half, x) {
  let at = x;
  return list.map((one) => {
    at += half(one) * 2;
    return [one, at - half(one)];
  });
}

/**
 * The lines meeting one side of an element: those bound left before those bound right, and of each the farther on
 * the outside (so they nest); packed round its middle (left of a template's box), or, where generalization lines
 * meet it, those bound left packed left of them and the rest right.
 */
export function uclsSpread(lay, plans, list) {
  const { id, face } = list[0];
  const box = lay.at.get(id);
  const mid = box.x + box.w / 2;
  const centre = (one) => lay.at.get(one.other).x + lay.at.get(one.other).w / 2;
  const half = (one) => uclsHalf(plans[one.k].link, one.end);
  const room = (some) => some.reduce((sum, one) => sum + half(one) * 2, 0);
  const side = (one) => (centre(one) < mid ? 0 : 1);
  const sorted = [...list].sort((a, b) => side(a) - side(b) || centre(b) - centre(a) || a.k - b.k);
  const busy = uclsBusy(lay, plans, id, face).map((f) => box.x + box.w * f);
  const param = face === 'top' && lay.shapes.get(id).out.param ? lay.shapes.get(id).out.param / 2 + 8 : 0;
  if (!busy.length) return uclsPack(sorted, half, box.x + (box.w - param) / 2 - room(sorted) / 2);
  const [left, right] = [sorted.filter((one) => centre(one) < mid), sorted.filter((one) => centre(one) >= mid)];
  return [...uclsPack(left, half, Math.min(...busy) - 12 - room(left)), ...uclsPack(right, half, Math.max(...busy) + 12)];
}

/** The least width each element needs so the lines meeting its sides have room for their ends. */
export function uclsDemand(lay, plans) {
  const need = new Map();
  for (const list of uclsGroups(lay, plans).values()) {
    const { id, face } = list[0];
    const room = (some) => some.reduce((sum, one) => sum + uclsHalf(plans[one.k].link, one.end) * 2, 0);
    const busy = uclsBusy(lay, plans, id, face);
    const param = face === 'top' && lay.shapes.get(id).out.param ? lay.shapes.get(id).out.param / 2 + 8 : 0;
    const mid = lay.at.get(id).x + lay.at.get(id).w / 2;
    const toward = (one) => lay.at.get(one.other).x + lay.at.get(one.other).w / 2 < mid;
    const [left, right] = [list.filter(toward), list.filter((one) => !toward(one))];
    const w = busy.length ? Math.max((room(left) + 20) / Math.min(...busy), (room(right) + 20 + param) / (1 - Math.max(...busy))) : room(list) + param + 16;
    need.set(id, Math.max(need.get(id) ?? 0, Math.ceil(w)));
  }
  return need;
}

/** Where along an element's side its generalization lines meet it (as fractions of its width): its drops on top, its trunks below. */
export function uclsBusy(lay, plans, id, face) {
  const fractions = (n) => Array.from({ length: n }, (_, k) => (k + 1) / (n + 1));
  if (face === 'top') return fractions(lay.parents.get(id).length);
  return fractions(new Set(plans.filter((plan) => plan.how === 'general' && plan.link.to === id).map((plan) => plan.rel)).size);
}

/** A routed line's points, from its `from` element to its `to` element. */
export function uclsPoints(lay, plan) {
  const { from, to } = plan.link;
  const [a, b] = [lay.at.get(from), lay.at.get(to)];
  if (plan.how === 'self') return [[a.x + a.w, a.y + 22], [a.x + a.w + 50, a.y + 22], [a.x + a.w + 50, a.y - 28], [a.x + a.w - 34, a.y - 28], [a.x + a.w - 34, a.y]];
  if (plan.how === 'side') return a.x < b.x ? [[a.x + a.w, a.y + a.h / 2], [b.x, b.y + b.h / 2]] : [[a.x, a.y + a.h / 2], [b.x + b.w, b.y + b.h / 2]];
  const y = lay.tops.get(plan.depth) - lay.channel - plan.lane * UCLS_SIZE.lane;
  const [xa, xb] = [plan.xs.from, plan.xs.to];
  if (plan.how === 'over') return [[xa, a.y], [xa, y], [xb, y], [xb, b.y]];
  const down = lay.depth.get(from) < lay.depth.get(to);
  return down ? [[xa, a.y + a.h], [xa, y], [xb, y], [xb, b.y]] : [[xa, a.y], [xa, y], [xb, y], [xb, b.y + b.h]];
}

/** A relationship's line (its ends by kind and navigability, its words at its middle), and by each end its qualifier, multiplicity, name and x. */
export function uclsLine(lay, plan) {
  const raw = uclsPoints(lay, plan).filter((p, k, all) => k === 0 || p[0] !== all[k - 1][0] || p[1] !== all[k - 1][1]);
  const { link, rel } = plan;
  const [qa, qb] = [uclsQualifier(fieldOf(link, 'fromQualifier'), raw[0], raw[1]), uclsQualifier(fieldOf(link, 'toQualifier'), raw.at(-1), raw.at(-2))];
  const points = [qa.at, ...raw.slice(1, -1), qb.at];
  const ends = uclsEnds(rel, link, UCLS_RELS[rel].ends);
  const words = uclsWords(link, rel, uclsGlyph(points, fieldOf(link, 'reading')));
  const line = { t: 'line', points, ends, dash: UCLS_RELS[rel].dash, tone: 'line' };
  const lean = (id, [x]) => Math.sign(x - lay.at.get(id).x - lay.at.get(id).w / 2) || 1;
  const near = {
    from: [...qa.shapes, ...uclsEndMarks(link, rel, 'from', [points[0], points[1]], lean(link.from, points[0]), ends[0])],
    to: [...qb.shapes, ...uclsEndMarks(link, rel, 'to', [points.at(-1), points.at(-2)], lean(link.to, points.at(-1)), ends[1])]
  };
  return { line, marks: [...near.from, ...near.to, ...(words ? uclsPlate(words, midOf(points)) : [])], near, plan };
}

/**
 * Generalizations to the parents above, one group per parent and kind: a drop from each child's top, a bar joining
 * them under the parent, and one trunk up to the parent with the hollow triangle (the shared target style, 9.2.4).
 */
export function uclsGenerals(lay, plans) {
  const groups = new Map();
  for (const plan of plans.filter((one) => one.how === 'general')) {
    const key = `${plan.link.to}\n${plan.rel}`;
    if (!groups.has(key)) groups.set(key, { parent: plan.link.to, rel: plan.rel, kids: [] });
    if (!groups.get(key).kids.some((link) => link.from === plan.link.from)) groups.get(key).kids.push(plan.link);
  }
  const all = [...groups.values()];
  return all.flatMap((group) => {
    const mine = all.filter((other) => other.parent === group.parent);
    return uclsGeneral(lay, group, mine.indexOf(group), mine.length);
  });
}

/** One parent's generalizations of one kind: the drops, the bar and the trunk with its triangle. */
export function uclsGeneral(lay, group, place, places) {
  const parent = lay.at.get(group.parent);
  const px = parent.x + (parent.w * (place + 1)) / (places + 1);
  const slot = lay.buses.get(`${group.parent}\n${group.rel}`) ?? 0;
  const bus = lay.tops.get(lay.depth.get(group.parent) + 1) - lay.level + UCLS_SIZE.bus + slot * UCLS_SIZE.step;
  const style = { tone: 'line', dash: UCLS_RELS[group.rel].dash, corner: 0 };
  const drops = group.kids.map((link) => {
    const [child, ups] = [lay.at.get(link.from), lay.parents.get(link.from)];
    const x = child.x + (child.w * (ups.indexOf(group.parent) + 1)) / (ups.length + 1);
    return { t: 'line', points: [[x, child.y], [x, bus]], ends: ['none', 'none'], ...style };
  });
  const plates = drops.flatMap((drop, k) => (group.kids[k].label ? uclsPlate(group.kids[k].label, midOf(drop.points)) : []));
  const xs = [px, ...drops.map((drop) => drop.points[0][0])];
  const [low, high] = [Math.min(...xs), Math.max(...xs)];
  const bar = high - low > 0.5 ? [{ t: 'line', points: [[low, bus], [high, bus]], ends: ['none', 'none'], ...style }] : [];
  return [...drops, ...bar, { t: 'line', points: [[px, bus], [px, parent.y + parent.h]], ends: ['none', 'otriangle'], ...style }, ...plates];
}

/**
 * A package's frame round its elements, the parts standing out of them and the words by their lines' ends; its top
 * above the lines routed over the first row, so its tab and name stand clear of them.
 */
export function uclsFrame(lay, id, plans, routed) {
  const members = [...lay.at.keys()].filter((one) => lay.pkg.get(one) === id);
  if (!members.length) return null;
  const spans = members.map((one) => {
    const [box, out] = [lay.at.get(one), lay.shapes.get(one).out];
    return { x0: box.x - out.left, x1: box.x + box.w + out.right, y1: box.y + box.h };
  });
  const words = routed.flatMap((one) => ['from', 'to'].filter((end) => members.includes(one.plan.link[end])).flatMap((end) => one.near[end]));
  const all = [...spans, ...words.filter((s) => s.t === 'text').map(uclsSpan)];
  const lanes = Math.max(0, ...plans.filter((plan) => plan.depth === 0).map((plan) => plan.lane));
  const top = lay.tops.get(0) - lay.channel - lanes * UCLS_SIZE.lane - 18;
  const [x0, x1, y1] = [Math.min(...all.map((s) => s.x0)), Math.max(...all.map((s) => s.x1)), Math.max(...spans.map((s) => s.y1))];
  return { x: x0 - UCLS_SIZE.frame, y: top, w: x1 - x0 + UCLS_SIZE.frame * 2, h: y1 + UCLS_SIZE.frame - top };
}

/** The top-left reach of a shape: its corner, its points, or where its text begins. */
export function uclsLow(s) {
  if (s.t === 'text') return [s.x - ({ end: 1, middle: 0.5 }[s.anchor] ?? 0) * textWidth(s.text, s.size ?? TYPE.text), s.y - (s.size ?? TYPE.text)];
  if (!s.points) return [s.x, s.y];
  return [Math.min(...s.points.map((p) => p[0])), Math.min(...s.points.map((p) => p[1]))];
}

/** The scene: every shape moved so the drawing starts at the margin, sized to hold it. */
export function uclsFit(shapes) {
  const lows = shapes.map(uclsLow);
  const [x, y] = [Math.min(...lows.map((p) => p[0])), Math.min(...lows.map((p) => p[1]))];
  return sceneOf(shifted(shapes, UCLS_SIZE.pad - x, UCLS_SIZE.pad - y), 24);
}

export const FUNCTIONS = [
  uclsDraw, uclsParts, uclsBox, uclsBounds, uclsStack, uclsPlace, uclsPart, uclsHolders, uclsJoined, uclsLinkRel, uclsPlan, uclsRisers, uclsCrossings, uclsOrders, uclsLanes, uclsGroups, uclsSlots, uclsHalf, uclsPack, uclsSpread, uclsDemand, uclsBusy, uclsPoints, uclsLine, uclsGenerals, uclsGeneral, uclsFrame, uclsLow, uclsFit,
  ...UCLS_SHAPE_FUNCTIONS, ...UCLS_LAYOUT_FUNCTIONS, ...UCLS_ENDS_FUNCTIONS
];

export const CONSTANTS = { ...UCLS_SHAPE_CONSTANTS, ...UCLS_LAYOUT_CONSTANTS, ...UCLS_ENDS_CONSTANTS };

export const KINDS = [{
  name: 'uml-class', title: 'UML class diagram', area: 'software',
  about: 'classes, interfaces and enumerations with their members, in their packages, and how they relate: each item is an element, each link a relationship',
  standard: 'UML 2.5.1 (OMG formal/2017-12-05): classifiers 9.2, features 9.4–9.6, templates 7.3, comments 7.2, dependencies 7.7, interfaces 10.4, enumerations 10.2, associations 11.5, packages 12.2',
  fields: {
    kind: 'what the item is: class (the default), interface, enumeration, datatype, primitive, package (a folder round the items that name it) or note',
    stereotype: 'stereotypes shown «so» over the name, after the kind\'s keyword: a list, or words split by commas',
    abstract: 'true for an abstract class: its name in italics',
    attributes: 'the attributes, a list or one per line, as written: [visibility + - # ~] name: Type [multiplicity] [= default]; {static} underlines one, {abstract} sets it in italics',
    methods: 'the operations, a list or one per line, as written: [visibility] name(params): Type; {static} underlines one, {abstract} sets it in italics',
    literals: 'an enumeration\'s literals, one per line, in their own compartment',
    params: 'a template\'s parameters (T, or K, V), in the dashed box over its upper right corner',
    provides: 'the interfaces it provides, each drawn as a ball on a stick',
    requires: 'the interfaces it requires, each drawn as a socket on a stick',
    package: 'the id of the package item it stands in',
    text: 'a note\'s words (else its title); a note\'s links are the dashed lines to what it annotates'
  },
  linkFields: {
    rel: 'generalization (child to parent), realization (implementation to interface), composition or aggregation (whole to part), association, dependency or usage (client to supplier); inherits, implements and use are read as generalization, realization and usage',
    keyword: 'a dependency\'s keyword, shown «so» on its line (usage is «use» unless it says another); bind, with the substitutions as the label (<T -> Order>), binds a template (7.3.4)',
    fromMult: 'the multiplicity at the `from` end (1, 0..1, *, 1..*)',
    toMult: 'the multiplicity at the `to` end',
    fromRole: 'the name of the `from` end, as written ([visibility] name [{ordered}])',
    toRole: 'the name of the `to` end',
    fromNav: 'whether the `from` end of an association is navigable (an open arrowhead), non-navigable (a small x) or unspecified (nothing)',
    toNav: 'the same for the `to` end',
    navigable: 'true: the `to` end is navigable (as toNav)',
    fromQualifier: 'the qualifier at the `from` end, its attributes one per line, in a box against the `from` element',
    toQualifier: 'the qualifier at the `to` end',
    reading: 'which way the association\'s name reads: forward (from `from` to `to`) or backward, a filled triangle by the name',
    assocClass: 'the id of the class that is this association\'s association class, joined to it by a dashed line'
  },
  choices: {
    kind: ['class', 'interface', 'enumeration', 'datatype', 'primitive', 'package', 'note'],
    abstract: [true, false],
    rel: ['generalization', 'realization', 'composition', 'aggregation', 'association', 'dependency', 'usage'],
    keyword: ['use', 'create', 'call', 'instantiate', 'send', 'derive', 'trace', 'refine', 'bind', 'substitute', 'import', 'access', 'abstraction'],
    fromNav: ['navigable', 'non-navigable', 'unspecified'],
    toNav: ['navigable', 'non-navigable', 'unspecified'],
    navigable: [true, false],
    reading: ['forward', 'backward']
  },
  options: {},
  draw: uclsDraw,
  sample: {
    title: 'Orders and payment',
    items: [
      { id: 'uc-ordering', title: 'Ordering', fields: { kind: 'package' } },
      { id: 'uc-payments', title: 'Payments', fields: { kind: 'package' } },
      { id: 'uc-customer', title: 'Customer', fields: { package: 'uc-ordering', attributes: ['- name: String', '- email: String', '{static} - count: Integer'], methods: ['+ placeOrder(): Order', '{static} + find(email: String): Customer'] } },
      { id: 'uc-order', title: 'Order', fields: { package: 'uc-ordering', attributes: '- id: UUID\n- placedAt: DateTime\n- status: OrderStatus', methods: '+ total(): Money\n+ pay(by: PaymentMethod): Boolean' } },
      { id: 'uc-line', title: 'OrderLine', fields: { package: 'uc-ordering', attributes: ['- quantity: Integer', '- unitPrice: Money'], methods: ['+ subtotal(): Money'] } },
      { id: 'uc-product', title: 'Product', fields: { package: 'uc-ordering', attributes: ['- sku: String', '- name: String', '- price: Money'] } },
      { id: 'uc-status', title: 'OrderStatus', fields: { package: 'uc-ordering', kind: 'enumeration', literals: ['PLACED', 'PAID', 'SHIPPED', 'CANCELLED'] } },
      { id: 'uc-method', title: 'PaymentMethod', fields: { package: 'uc-payments', kind: 'interface', methods: ['+ authorize(amount: Money): Boolean'] } },
      { id: 'uc-card', title: 'CardPayment', fields: { package: 'uc-payments', abstract: true, attributes: ['# cardNumber: String', '# expiry: Date'], methods: ['+ authorize(amount: Money): Boolean', '{abstract} # masked(): String'], provides: ['Auditable'] } },
      { id: 'uc-credit', title: 'CreditCard', fields: { package: 'uc-payments', attributes: ['- creditLimit: Money'], methods: ['# masked(): String'] } },
      { id: 'uc-repo', title: 'Repository', fields: { params: 'T', methods: ['+ find(id: UUID): T', '+ save(item: T): void'], requires: ['Storage'] } },
      { id: 'uc-orders', title: 'OrderRepository' },
      { id: 'uc-note', title: 'One per entity: each binds T to the class it stores', fields: { kind: 'note' } }
    ],
    links: [
      { from: 'uc-customer', to: 'uc-order', label: 'places', fields: { rel: 'association', reading: 'forward', fromQualifier: 'orderId: UUID', fromMult: '1', toMult: '0..1', fromNav: 'non-navigable', toNav: 'navigable' } },
      { from: 'uc-order', to: 'uc-product', fields: { rel: 'aggregation', assocClass: 'uc-line', fromMult: '0..*', toMult: '1..*', toRole: '+items', toNav: 'navigable' } },
      { from: 'uc-order', to: 'uc-line', fields: { rel: 'dependency', keyword: 'create' } },
      { from: 'uc-customer', to: 'uc-method', fields: { rel: 'composition', fromMult: '1', toMult: '0..*', toRole: '+wallet' } },
      { from: 'uc-order', to: 'uc-method', fields: { rel: 'usage' } },
      { from: 'uc-card', to: 'uc-method', fields: { rel: 'realization' } },
      { from: 'uc-credit', to: 'uc-card', fields: { rel: 'generalization' } },
      { from: 'uc-orders', to: 'uc-repo', label: '<T -> Order>', fields: { rel: 'dependency', keyword: 'bind' } },
      { from: 'uc-note', to: 'uc-repo' }
    ],
    options: {}
  }
}];
