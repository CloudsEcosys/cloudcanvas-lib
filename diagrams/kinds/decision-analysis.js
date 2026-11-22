/**
 * A decision tree as decision analysis draws it, left to right: a decision node is a square, a chance node a circle,
 * an end node a triangle. Each branch carries its name above it and, out of a chance node, its probability under it;
 * each end node its payoff past it. The tree is rolled back from the payoffs: a chance node's value is the expected
 * value of its branches, a decision node's the best of its alternatives (the highest, or with `goal: 'min'` the
 * lowest), and that value stands under the node. The chosen alternative at each decision is drawn heavy, to its end,
 * each decision level with it so the heavy line runs straight, and a one-line key under the tree says what it means.
 * Every end stands in one column at the right, so the payoffs read down one column.
 */
import { TONES, TYPE, textWidth, wrap } from '../scene.js';
import { childrenOf, fieldOf, label, reachOf, sceneOf, tidyTree, treeDepths } from '../layout.js';

/** Sizes: a node's symbol, from a node to its branches' fork, from the fork to the words, a row's height, between rows. */
const DT_TREE = { mark: 28, reach: 20, lead: 10, row: 72, gap: 8 };

/** The node kinds there are. */
const DT_NODES = ['decision', 'chance', 'end'];

/** A field read as a probability or payoff: a finite number, else NaN. */
export function dtNumberOf(value) {
  return value === '' || value === null || value === undefined || value === true ? NaN : Number(value);
}

/** The tree read from the input: each item's children, its kind of node, and the branch into it (its name, its probability). */
export function dtTree(input) {
  const { items, links, options } = input;
  const byId = new Map(items.map((item) => [item.id, item]));
  const { kids, roots } = childrenOf(items, links, 'parent');
  const into = new Map([...kids].flatMap(([up, list]) => list.map((id) => [id, { up, link: links.find((link) => link.from === up && link.to === id) }])));
  const when = new Map(items.map((item) => [item.id, String(fieldOf(item, 'when', into.get(item.id)?.link?.label ?? ''))]));
  const p = new Map(items.map((item) => [item.id, dtNumberOf(fieldOf(item, 'p', into.get(item.id)?.link?.fields?.p ?? ''))]));
  const tree = { byId, kids, roots, into, when, p, goal: options.goal === 'min' ? 'min' : 'max', kinds: new Map(), values: new Map() };
  for (const item of items) tree.kinds.set(item.id, dtKindOf(tree, item));
  return tree;
}

/** A node's kind: as its `node` field names it; else an end when it has no branches (or is an `outcome`), a chance node when its branches carry probabilities, a decision. */
export function dtKindOf(tree, item) {
  const named = String(fieldOf(item, 'node')).toLowerCase();
  if (DT_NODES.includes(named)) return named;
  const kids = tree.kids.get(item.id) ?? [];
  if (!kids.length || dtOutcome(item)) return 'end';
  return kids.some((kid) => Number.isFinite(tree.p.get(kid))) ? 'chance' : 'decision';
}

/** Whether an item is an outcome (a leaf), in the older form's word. */
export function dtOutcome(item) {
  const value = fieldOf(item, 'outcome', false);
  return value === true || value === 'true';
}

/** A node's rolled-back value: an end's payoff, a chance node's expected value, a decision's best alternative (and which it is). */
export function dtRollback(tree, id, path = new Set()) {
  if (tree.values.has(id)) return tree.values.get(id);
  const kids = (tree.kids.get(id) ?? []).filter((kid) => !path.has(kid));
  const subs = kids.map((kid) => dtRollback(tree, kid, new Set([...path, id])));
  const kind = tree.kinds.get(id);
  const value = kind === 'end' || !kids.length
    ? { ev: dtNumberOf(fieldOf(tree.byId.get(id), 'value')), best: null, fault: '' }
    : kind === 'chance' ? dtChance(tree, kids, subs) : dtChoose(tree, kids, subs);
  tree.values.set(id, value);
  return value;
}

/** A chance node's expected value: each branch's probability times its value, summed; unknown when a probability is missing or they do not add up to 1. */
export function dtChance(tree, kids, subs) {
  const ps = kids.map((kid) => tree.p.get(kid));
  if (ps.some((p) => !Number.isFinite(p))) return { ev: NaN, best: null, fault: 'p missing' };
  const sum = ps.reduce((a, b) => a + b, 0);
  if (Math.abs(sum - 1) > 1e-6) return { ev: NaN, best: null, fault: `Σp = ${label(sum)}` };
  return { ev: subs.reduce((total, sub, k) => total + ps[k] * sub.ev, 0), best: null, fault: '' };
}

/** A decision node's value: its best alternative's (the highest, or the lowest when the goal is 'min'); unknown while any alternative's is. */
export function dtChoose(tree, kids, subs) {
  if (subs.some((sub) => !Number.isFinite(sub.ev))) return { ev: NaN, best: null, fault: '' };
  const better = (a, b) => (tree.goal === 'min' ? a < b : a > b);
  const k = subs.reduce((best, sub, each) => (better(sub.ev, subs[best].ev) ? each : best), 0);
  return { ev: subs[k].ev, best: kids[k], fault: '' };
}

/** The words about a node: the branch into it (name, probability), its own name, and its value (an end's payoff, else its rolled-back value). */
export function dtWordsOf(tree, id) {
  const item = tree.byId.get(id);
  const up = tree.into.get(id)?.up;
  const { ev, fault } = tree.values.get(id);
  const end = tree.kinds.get(id) === 'end';
  const p = up && tree.kinds.get(up) === 'chance' && Number.isFinite(tree.p.get(id)) ? `p = ${label(tree.p.get(id))}` : '';
  const payoff = Number.isFinite(ev) ? label(ev) : String(fieldOf(item, 'value'));
  const value = end ? payoff : fault || (Number.isFinite(ev) ? `EV ${label(ev)}` : 'EV ?');
  return { when: tree.when.get(id) ?? '', p, title: wrap(item.title, 240, TYPE.text, 1)[0], value, fault: Boolean(fault) };
}

/** The width a node's column needs: its branch's name and its own name over the line, its probability and its value under it. */
export function dtNeed(tree, id) {
  const words = dtWordsOf(tree, id);
  const [when, title] = [textWidth(words.when, TYPE.text), textWidth(words.title, TYPE.text)];
  const [p, value] = [textWidth(words.p, TYPE.text), tree.kinds.get(id) === 'end' ? 0 : textWidth(words.value, TYPE.text)];
  return Math.max(DT_TREE.mark + 40, when + title + (when ? 16 : 0), p + value + (p ? 16 : 0));
}

/** A node's symbol, its name above it and its value: under it, or past an end's triangle. */
export function dtNodeShapes(tree, id, box) {
  const words = dtWordsOf(tree, id);
  const kind = tree.kinds.get(id);
  const ref = tree.byId.get(id).card ? id : undefined;
  const [right, y, s] = [box.x + box.w, box.y + box.h / 2, DT_TREE.mark];
  const tri = [[right - s, y], [right - s + 22, y - 12], [right - s + 22, y + 12]];
  const mark = kind === 'end'
    ? [{ t: 'poly', points: tri, tone: TONES.panel, fill: 1, width: 0, ref }, { t: 'poly', points: tri, tone: 'green', closed: true, ref }]
    : [{ t: 'box', x: right - s, y: y - s / 2, w: s, h: s, shape: kind === 'chance' ? 'circle' : 'rect', title: '', tone: kind === 'chance' ? 'blue' : 'amber', ref }];
  const title = { t: 'text', x: right, y: y - s / 2 - 6, text: words.title, size: TYPE.text, anchor: 'end', weight: 600 };
  const value = kind === 'end'
    ? { t: 'text', x: right - s + 30, y: y + 5, text: words.value, size: TYPE.text, weight: 600 }
    : { t: 'text', x: right, y: y + s / 2 + TYPE.text + 3, text: words.value, size: TYPE.text, anchor: 'end', weight: 600, ...(words.fault ? { tone: 'red' } : {}) };
  return [...mark, title, value];
}

/** A node's branches: out of its right side to a fork, then one branch to each child, its name over it and its probability under it. */
export function dtForkShapes(tree, id, at) {
  const box = at.get(id);
  const [right, y] = [box.x + box.w, box.y + box.h / 2];
  const fork = right + DT_TREE.reach;
  const kids = (tree.kids.get(id) ?? []).filter((kid) => at.has(kid));
  const ys = kids.map((kid) => at.get(kid).y + at.get(kid).h / 2);
  const [top, bottom] = [Math.min(y, ...ys), Math.max(y, ...ys)];
  const out = [{ t: 'line', points: [[right, y], [fork, y]], corner: 0 }];
  if (bottom - top > 0.5) out.push({ t: 'line', points: [[fork, top], [fork, bottom]], corner: 0 });
  kids.forEach((kid, k) => {
    const words = dtWordsOf(tree, kid);
    const x = fork + DT_TREE.lead;
    out.push({ t: 'line', points: [[fork, ys[k]], [at.get(kid).x + at.get(kid).w - DT_TREE.mark, ys[k]]], corner: 0 });
    if (words.when) out.push({ t: 'text', x, y: ys[k] - 7, text: words.when, size: TYPE.text });
    if (words.p) out.push({ t: 'text', x, y: ys[k] + TYPE.text + 4, text: words.p, size: TYPE.text });
  });
  return out;
}

/** The chosen alternative at a decision: its fork, branch and run to its node, drawn heavy. */
export function dtChosen(tree, id, at) {
  const best = tree.values.get(id)?.best;
  if (tree.kinds.get(id) !== 'decision' || !best || !at.has(best)) return [];
  const [box, kid] = [at.get(id), at.get(best)];
  const [right, y, yk] = [box.x + box.w, box.y + box.h / 2, kid.y + kid.h / 2];
  const fork = right + DT_TREE.reach;
  const points = y === yk ? [[right, y], [kid.x + kid.w - DT_TREE.mark, yk]] : [[right, y], [fork, y], [fork, yk], [kid.x + kid.w - DT_TREE.mark, yk]];
  return [{ t: 'line', points, tone: 'green', width: 4, corner: 0 }];
}

/** Every end moved into one column at the right; each decision, deepest first, moved level with its chosen alternative; a pinned node (`fixed`) stays. */
export function dtAlign(tree, at, depths, fixed = new Set()) {
  const right = Math.max(...[...at.values()].map((box) => box.x + box.w));
  const leaf = (id) => (tree.kids.get(id) ?? []).every((kid) => !at.has(kid));
  for (const [id, box] of at) if (tree.kinds.get(id) === 'end' && leaf(id) && !fixed.has(id)) at.set(id, { ...box, x: right - box.w });
  const decisions = [...at.keys()].filter((id) => tree.kinds.get(id) === 'decision' && !fixed.has(id)).sort((p, q) => depths.get(q) - depths.get(p));
  for (const id of decisions) {
    const best = tree.values.get(id)?.best;
    if (best && at.has(best)) at.set(id, { ...at.get(id), y: at.get(best).y });
  }
}

/** The key under the tree, when a choice is drawn heavy: a stretch of the heavy line, and what it means. */
export function dtKey(tree, shapes) {
  if (!shapes.some((s) => s.t === 'line' && s.width === 4)) return [];
  const y = Math.max(...shapes.map((s) => reachOf(s).y)) + 26;
  const words = `the chosen alternative: the ${tree.goal === 'min' ? 'lowest' : 'highest'} EV (expected value)`;
  return [{ t: 'poly', points: [[0, y - 5], [32, y - 5]], tone: 'green', width: 4 }, { t: 'text', x: 42, y, text: words, size: TYPE.text }];
}

/**
 * The pins, given where the box round each node's symbol stands in the drawing, as places for its column-wide slot:
 * the symbol stands at the slot's right end, level with its middle; an end's triangle reaches 12 above it, a square or a circle half its size.
 */
export function dtPins(pins, sizeOf, depths, kinds) {
  const s = DT_TREE.mark;
  const known = Object.entries(pins ?? {}).filter(([id, pin]) => depths.has(id) && Number.isFinite(pin?.x) && Number.isFinite(pin?.y));
  const above = (id) => (kinds.get(id) === 'end' ? 12 : s / 2);
  return Object.fromEntries(known.map(([id, pin]) => [id, { x: pin.x - sizeOf(id).w + s, y: pin.y - sizeOf(id).h / 2 + above(id) }]));
}

/** The tree drawn the decision-analysis way: rolled back, its columns as wide as their words, each node in its symbol (a pinned one's at its pin). */
export function dtAnalysis(input) {
  const tree = dtTree(input);
  tree.roots.forEach((root) => dtRollback(tree, root));
  const depths = treeDepths(tree.roots, tree.kids);
  const widths = [];
  for (const [id, d] of depths) widths[d] = Math.max(widths[d] ?? 0, dtNeed(tree, id));
  const sizeOf = (id) => ({ w: widths[depths.get(id)], h: DT_TREE.row });
  const pins = dtPins(input.options.pins, sizeOf, depths, tree.kinds);
  const { at } = tidyTree(tree.roots, tree.kids, sizeOf, { dir: 'right', gap: DT_TREE.gap, level: DT_TREE.reach + DT_TREE.lead, pins });
  dtAlign(tree, at, depths, new Set(Object.keys(pins)));
  const ids = [...at.keys()];
  const forks = ids.filter((id) => (tree.kids.get(id) ?? []).some((kid) => at.has(kid))).flatMap((id) => dtForkShapes(tree, id, at));
  const shapes = [...forks, ...ids.flatMap((id) => dtChosen(tree, id, at)), ...ids.flatMap((id) => dtNodeShapes(tree, id, at.get(id)))];
  return sceneOf([...shapes, ...dtKey(tree, shapes)], TYPE.text);
}

export const FUNCTIONS = [dtNumberOf, dtTree, dtKindOf, dtOutcome, dtRollback, dtChance, dtChoose, dtWordsOf, dtNeed, dtNodeShapes, dtForkShapes, dtChosen, dtAlign, dtKey, dtPins, dtAnalysis];

export const CONSTANTS = { DT_TREE, DT_NODES };
