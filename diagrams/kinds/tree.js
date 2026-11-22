/**
 * Tree diagram: a hierarchy or a classification, from its root down (or up, right or left). Each item sits under the
 * one it belongs to, the words on its branch saying how; the root, the internal nodes and the leaves (the items
 * nothing sits under) each stand in their own look. Held to the node-link tree convention (no formal standard).
 *
 * Each item names the one it sits under (`parent`), else the links run from the one above to the one below; `order`
 * sets where it stands among its siblings. A branch's words are the item's `branch`, else the link's label. A
 * subtree not shown is summed up as a "+n more" stub, a small dashed pill on a dashed branch: `more` counts items
 * left off the board, and `collapsed` folds an item's own subtree into it. A parent of an odd number of children
 * stands over the middle one. Unlike the org chart, its nodes are compact and its branches run straight from node to
 * node; with `line: 'elbow'` they run square from a short bar past each node.
 */
import { TYPE, textWidth, wrap } from '../scene.js';
import { childrenOf, fieldOf, numberOf, pinned, sceneOf, tidyTree, treeDepths } from '../layout.js';

/** Spacing: between siblings, between levels, a branch's words from the node it leads to, the elbow's bar, a plate's height. */
const TREE_SPACE = { gap: 18, level: 76, near: 17, bend: 16, plate: 22 };

/** What a "+n more" stub's id ends in, after the id of the item it hangs from. */
const TREE_MORE = '::more';

/** The words on the branch into each item: its own `branch`, else the label of the link from the one above it. */
export function treeWords(byId, links, kids) {
  const words = new Map();
  for (const [up, list] of kids) {
    for (const id of list) words.set(id, String(fieldOf(byId.get(id), 'branch', links.find((link) => link.from === up && link.to === id)?.label ?? '')));
  }
  return words;
}

/** A compact node for an item: a root violet, a branching node blue, a leaf a green pill; a "+n more" stub a small dashed grey pill. */
export function treeLook(item, place, more = 0) {
  if (place === 'more') return { w: Math.round(textWidth(`+${more} more`, TYPE.title) + 30), h: Math.round(TYPE.title * TYPE.line + 12), title: `+${more} more`, shape: 'pill', tone: 'grey', dash: 'dashed' };
  const lines = wrap(item.title, 180, TYPE.title, 2);
  const wide = Math.max(...lines.map((line) => textWidth(line, TYPE.title)));
  const h = Math.round(lines.length * TYPE.title * TYPE.line + 18);
  const leaf = place === 'leaf';
  const tone = { root: 'violet', branch: 'blue', leaf: 'green' }[place];
  return { w: Math.round(Math.max(96, wide + 28 + (leaf ? h * 0.3 : 0))), h, title: lines.join('\n'), shape: leaf ? 'pill' : 'round', tone };
}

/** The width of a branch's words on their plate, or 0 when it has none. */
export function treePlate(words) {
  return words ? textWidth(words, TYPE.small) + 12 : 0;
}

/**
 * The room each node takes: every node of a level as deep along the tree as the deepest of them, and wide enough
 * across for its branch's words where they stand, near it. @returns the slots, the gap between levels, and where
 * the words stand (how far before the node they lead to)
 */
export function treePlan(looks, depths, words, dir) {
  const down = dir !== 'right';
  const along = (look) => (down ? look.h : look.w);
  const deepest = [];
  for (const [id, depth] of depths) deepest[depth] = Math.max(deepest[depth] ?? 0, along(looks.get(id)));
  const widest = Math.max(0, ...[...words.values()].map(treePlate));
  const level = down ? TREE_SPACE.level : Math.max(90, widest + 48);
  const near = down ? TREE_SPACE.near : widest / 2 + 8;
  const share = 1 - near / level;
  const slots = new Map([...depths].map(([id, depth]) => {
    const look = looks.get(id);
    const across = down ? Math.max(look.w, (treePlate(words.get(id)) + 10) / share) : Math.max(look.h, (TREE_SPACE.plate + 8) / share);
    return [id, down ? { w: across, h: deepest[depth] } : { w: deepest[depth], h: across }];
  }));
  return { slots, level, near };
}

/** A node's box in its slot: as deep as its level, centred across. */
export function treeBox(slot, look, dir) {
  if (dir === 'right') return { x: slot.x, y: slot.y + (slot.h - look.h) / 2, w: slot.w, h: look.h };
  return { x: slot.x + (slot.w - look.w) / 2, y: slot.y, w: look.w, h: slot.h };
}

/** A branch from a node's far side to the near side of one under it: straight, or square from a short bar past it. */
export function treeEnds(a, b, dir, style) {
  const down = dir !== 'right';
  const [a0, a1] = down ? [a.y + a.h, a.x + a.w / 2] : [a.x + a.w, a.y + a.h / 2];
  const [b0, b1] = down ? [b.y, b.x + b.w / 2] : [b.x, b.y + b.h / 2];
  const bar = a0 + TREE_SPACE.bend;
  const run = style === 'elbow' && Math.abs(a1 - b1) > 0.5 ? [[a0, a1], [bar, a1], [bar, b1], [b0, b1]] : [[a0, a1], [b0, b1]];
  return run.map(([main, side]) => (down ? [side, main] : [main, side]));
}

/** A branch's words on a plate, on its last run `near` before the node it leads to (mid-run when the run is short). */
export function treeMark(points, words, dir, near) {
  const [p, q] = [points.at(-2), points.at(-1)];
  const length = dir === 'right' ? q[0] - p[0] : q[1] - p[1];
  const t = Math.max(0.5, 1 - near / Math.max(1, length));
  return { t: 'plate', x: p[0] + (q[0] - p[0]) * t, y: p[1] + (q[1] - p[1]) * t, text: words };
}

/** Every branch (a dashed one to a "+n more" stub), then every branch's words on top, so no line runs over a plate. */
export function treeLines(boxes, kids, words, plan, options) {
  const [plain, marks] = [[], []];
  for (const [up, list] of kids) {
    for (const down of list.filter((id) => boxes.has(id) && boxes.has(up))) {
      const points = treeEnds(boxes.get(up), boxes.get(down), options.dir, options.line);
      plain.push({ t: 'line', points, corner: 0, ...(down.endsWith(TREE_MORE) ? { dash: 'dashed' } : {}) });
      if (words.get(down)) marks.push(treeMark(points, words.get(down), options.dir, plan.near));
    }
  }
  return [...plain, ...marks];
}

/** Siblings in their `order` (those with none after, as they came), and each subtree an item folds away taken off. @returns the kept kids, and how many each stub sums up */
export function treeFold(byId, kids) {
  const key = (id) => numberOf(byId.get(id), 'order', Infinity);
  const under = (id, seen = new Set([id])) => (kids.get(id) ?? []).filter((kid) => !seen.has(kid)).flatMap((kid) => [kid, ...under(kid, seen.add(kid))]);
  const kept = new Map([...kids].map(([id, list]) => [id, [...list].sort((a, b) => key(a) - key(b))]));
  const more = new Map();
  for (const [id, item] of byId) {
    const folded = ['true', 'yes'].includes(String(fieldOf(item, 'collapsed')).toLowerCase()) ? under(id).length : 0;
    if (folded) kept.set(id, []);
    const count = folded + Math.max(0, Math.round(numberOf(item, 'more', 0)));
    if (count) more.set(`${id}${TREE_MORE}`, count);
    if (count) kept.get(id).push(`${id}${TREE_MORE}`);
  }
  return { kept, more };
}

/** Every shape turned end for end along the tree's direction (a tree growing up or to the left), within `extent`. */
export function treeTurn(shapes, dir, extent) {
  const up = dir === 'up';
  const flip = ([x, y]) => (up ? [x, extent - y] : [extent - x, y]);
  return shapes.map((s) => {
    if (s.t === 'line') return { ...s, points: s.points.map(flip) };
    if (s.t === 'plate') return { ...s, ...(up ? { y: extent - s.y } : { x: extent - s.x }) };
    return up ? { ...s, y: extent - s.y - s.h } : { ...s, x: extent - s.x - s.w };
  });
}

/** A node's shape: its box; a "+n more" stub's dashed pill stands for the item it sums up. */
export function treeNode(id, box, look, byId) {
  const item = byId.get(id) ?? byId.get(id.slice(0, -TREE_MORE.length));
  return { t: 'box', ...box, shape: look.shape, title: look.title, tone: look.tone, ...(look.dash ? { dash: look.dash } : {}), ref: item.card ? item.id : undefined };
}

/** Each parent of an odd number of children moved over the middle one, the deepest first, where its level has room for it; a pinned one (`fixed`) stays. */
export function treeMiddle(at, kids, depths, dir, fixed = new Set()) {
  const [lead, span] = dir === 'right' ? ['y', 'h'] : ['x', 'w'];
  const odd = [...kids].filter(([id, list]) => at.has(id) && !fixed.has(id) && list.length > 2 && list.length % 2 === 1);
  for (const [id, list] of odd.sort(([a], [b]) => depths.get(b) - depths.get(a))) {
    const [box, middle] = [at.get(id), at.get(list[(list.length - 1) / 2])];
    const moved = { ...box, [lead]: middle[lead] + (middle[span] - box[span]) / 2 };
    const level = [...at].filter(([other]) => other !== id && depths.get(other) === depths.get(id)).map(([, other]) => other);
    const clear = level.every((other) => moved[lead] + moved[span] + TREE_SPACE.gap <= other[lead] || other[lead] + other[span] + TREE_SPACE.gap <= moved[lead]);
    if (clear && moved[lead] >= 0) at.set(id, moved);
  }
  return at;
}

/**
 * The pins, given where each node's box stands in the drawn tree, as places for the slots the tidy tree lays out:
 * turned back (a tree growing up or left is turned within `extent` after it is laid out), less the box's place in its slot.
 */
export function treePins(pins, slots, looks, dir, turn, extent) {
  const known = Object.entries(pins ?? {}).filter(([id, pin]) => slots.has(id) && Number.isFinite(pin?.x) && Number.isFinite(pin?.y));
  return Object.fromEntries(known.map(([id, pin]) => {
    const box = treeBox({ x: 0, y: 0, ...slots.get(id) }, looks.get(id), dir);
    const [x, y] = [turn === 'left' ? extent - pin.x - box.w : pin.x, turn === 'up' ? extent - pin.y - box.h : pin.y];
    return [id, { x: x - box.x, y: y - box.y }];
  }));
}

/** The tree: compact nodes level by level, straight branches with their words near the node they lead to, leaves apart; each pinned node's box at its pin. */
export function treeDraw(input) {
  const { items, links, options } = input;
  const turn = ['up', 'left'].includes(options.dir) ? options.dir : '';
  const dir = options.dir === 'right' || options.dir === 'left' ? 'right' : 'down';
  const byId = new Map(items.map((item) => [item.id, item]));
  const found = childrenOf(items, links, 'parent');
  const { kept: kids, more } = treeFold(byId, found.kids);
  const roots = found.roots;
  const depths = treeDepths(roots, kids);
  const placeOf = (id) => (more.has(id) ? 'more' : roots.includes(id) ? 'root' : kids.get(id).length ? 'branch' : 'leaf');
  const looks = new Map([...depths.keys()].map((id) => [id, treeLook(byId.get(id) ?? { title: '' }, placeOf(id), more.get(id))]));
  const words = treeWords(byId, links, kids);
  const plan = treePlan(looks, depths, words, dir);
  const { at, size } = tidyTree(roots, kids, (id) => plan.slots.get(id), { dir, gap: TREE_SPACE.gap, level: plan.level });
  const held = treePins(options.pins, plan.slots, looks, dir, turn, turn === 'up' ? size.h : size.w);
  const placed = treeMiddle(pinned(at, held, { dir, gap: TREE_SPACE.gap }), kids, depths, dir, new Set(Object.keys(held)));
  const boxes = new Map([...placed].map(([id, slot]) => [id, treeBox(slot, looks.get(id), dir)]));
  const nodes = [...boxes].map(([id, box]) => treeNode(id, box, looks.get(id), byId));
  const shapes = [...treeLines(boxes, kids, words, plan, { dir, line: options.line }), ...nodes];
  return sceneOf(turn ? treeTurn(shapes, turn, turn === 'up' ? size.h : size.w) : shapes, TYPE.text);
}

export const FUNCTIONS = [treeWords, treeLook, treePlate, treePlan, treeBox, treeEnds, treeMark, treeLines, treeFold, treeTurn, treeNode, treeMiddle, treePins, treeDraw];

export const CONSTANTS = { TREE_SPACE, TREE_MORE };

export const KINDS = [{
  name: 'tree', title: 'Tree diagram', area: 'hierarchies',
  about: 'a tree diagram (a hierarchy or a classification): each item under the one it belongs to, the words on each branch saying how; root, internal nodes and leaves apart; subtrees not shown summed up as "+n more"',
  standard: 'The node-link tree diagram convention for hierarchies and classifications (no formal standard): one root, internal '
    + 'nodes and leaves (end nodes) drawn apart; branches from each parent to its children, labelled with how they differ; '
    + 'siblings in a set order; growing down from the root (the classic upside-down tree), or up, right or left; straight '
    + 'or elbow (orthogonal) branches; a parent over the middle of its children; a subtree not shown summed up as a "+n more" '
    + 'stub on a dashed branch.',
  fields: {
    parent: 'the id of the item this one sits under',
    branch: 'the words on the branch into this item (else the link\'s label)',
    order: 'where it stands among its siblings (a number; those with none come after, as they came)',
    more: 'how many items under this one are not on the board: drawn as a "+n more" stub, a small dashed pill',
    collapsed: 'true folds everything under this item into its "+n more" stub'
  },
  linkFields: {},
  choices: { collapsed: [false, true] },
  options: { dir: 'down', line: 'straight' },
  draw: treeDraw,
  sample: {
    title: 'Kinds of diagram',
    items: [
      { id: 'tr-diagram', title: 'Diagram' },
      { id: 'tr-structure', title: 'Structure', fields: { parent: 'tr-diagram', branch: 'parts', order: 1 } },
      { id: 'tr-hierarchy', title: 'Hierarchy', fields: { parent: 'tr-structure', branch: 'nested' } },
      { id: 'tr-org', title: 'Org chart', fields: { parent: 'tr-hierarchy', branch: 'people' } },
      { id: 'tr-mind', title: 'Mind map', fields: { parent: 'tr-hierarchy', branch: 'ideas' } },
      { id: 'tr-erd', title: 'ER diagram', fields: { parent: 'tr-structure', branch: 'related', more: 2 } },
      { id: 'tr-data', title: 'Data', fields: { parent: 'tr-diagram', branch: 'values', order: 3 } },
      { id: 'tr-bar', title: 'Bar chart', fields: { parent: 'tr-data', branch: 'compared' } },
      { id: 'tr-pie', title: 'Pie chart', fields: { parent: 'tr-data', branch: 'shares' } },
      { id: 'tr-process', title: 'Process', fields: { parent: 'tr-diagram', branch: 'steps', order: 2 } },
      { id: 'tr-workflow', title: 'Workflow', fields: { parent: 'tr-process', branch: 'in order' } },
      { id: 'tr-swimlane', title: 'Swimlane', fields: { parent: 'tr-process', branch: 'by role', more: 3 } }
    ],
    links: [],
    options: {}
  }
}];
