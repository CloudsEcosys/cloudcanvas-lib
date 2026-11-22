/**
 * Decision tree, left to right. By default it is drawn as decision analysis draws it (`decision-analysis.mjs`):
 * decision squares, chance circles and end triangles, probabilities on chance branches, payoffs at the ends, every
 * node's value rolled back and the chosen alternative at each decision drawn heavy.
 *
 * With `form: 'questions'` it is the older question tree instead: a yes/no question in a diamond (or a rectangle) at
 * each fork, the condition (and a chance, when it has one) on each branch, and the outcomes as pills, their value
 * under their name. That form has no choices, chances or payoffs to roll back: it is a different diagram, kept as one.
 *
 * Each item names the node it follows (`parent`), else the links run from a node to the ones after it. A branch's
 * words are the child's `when`, else the link's label; its probability is the child's `p`, else the link's.
 */
import { TYPE, textWidth, wrap } from '../scene.js';
import { childrenOf, fieldOf, label, nodeSize, sceneOf, tidyTree } from '../layout.js';
import * as analysis from './decision-analysis.js';
import { dtAnalysis, dtOutcome } from './decision-analysis.js';
import { wfDiamond } from './workflow-shapes.js';

/** The question form's spacing: between answers, from a column to its branches' fork, words' width, the least room between columns. */
const DT_SPACE = { gap: 30, reach: 18, inner: 200, level: 110 };

/** The words on the branch into an answer: its condition, and its probability when it has one. */
export function dtBranch(child, link) {
  const when = String(fieldOf(child, 'when', link?.label ?? ''));
  const p = fieldOf(child, 'p', link?.fields?.p ?? '');
  const chance = p === '' ? '' : Number.isFinite(Number(p)) ? `p = ${label(Number(p))}` : String(p);
  return [when, chance].filter(Boolean).join(' · ');
}

/** Every branch's words, by the answer it leads to. */
export function dtWords(byId, links, kids) {
  const words = new Map();
  for (const [up, list] of kids) {
    for (const id of list) words.set(id, dtBranch(byId.get(id), links.find((link) => link.from === up && link.to === id)));
  }
  return words;
}

/** An outcome's pill: its name, and its value under it, clear of the round ends. */
export function dtPill(item) {
  const value = fieldOf(item, 'value');
  const sub = typeof value === 'number' ? label(value) : String(value);
  const lines = wrap(item.title, DT_SPACE.inner, TYPE.title, 3);
  const subs = sub ? wrap(sub, DT_SPACE.inner, TYPE.small, 2) : [];
  const wide = Math.max(...lines.map((line) => textWidth(line, TYPE.title)), ...subs.map((line) => textWidth(line, TYPE.small)));
  const h = Math.round(Math.max(56, (lines.length * TYPE.title + subs.length * TYPE.small) * TYPE.line + 26));
  return { w: Math.round(Math.max(130, wide + 32 + h * 0.25)), h, title: lines.join('\n'), sub: subs.join('\n') };
}

/** How an item is drawn in the question form: an outcome as a green pill, a question as an amber diamond (or rectangle). */
export function dtLook(item, question) {
  if (dtOutcome(item)) return { ...dtPill(item), shape: 'pill', tone: 'green' };
  if (question === 'rect') return { ...nodeSize(item.title, { least: 150, most: 240 }), title: item.title, sub: '', shape: 'rect', tone: 'amber' };
  return { ...wfDiamond(item.title), shape: 'diamond', tone: 'amber' };
}

/** The right edge of a box's column: every box of a column shares its middle. */
export function dtColumnEdge(at, box) {
  const middle = box.x + box.w / 2;
  return Math.max(...[...at.values()].filter((other) => Math.abs(other.x + other.w / 2 - middle) < 1).map((other) => other.x + other.w));
}

/** A question's branches: out of its right side to a fork past its column, then one branch to each answer, its words on it. */
export function dtFork(at, up, downs, words) {
  const box = at.get(up);
  const py = box.y + box.h / 2;
  const xm = dtColumnEdge(at, box) + DT_SPACE.reach;
  const ys = downs.map((id) => at.get(id).y + at.get(id).h / 2);
  const [top, bottom] = [Math.min(py, ...ys), Math.max(py, ...ys)];
  const trunk = [{ t: 'line', points: [[box.x + box.w, py], [xm, py]], corner: 0 }];
  if (bottom - top > 0.5) trunk.push({ t: 'line', points: [[xm, top], [xm, bottom]], corner: 0 });
  const branch = (id, k) => ({ t: 'line', points: [[xm, ys[k]], [at.get(id).x, ys[k]]], ...(words.get(id) ? { label: words.get(id) } : {}) });
  return [...trunk, ...downs.map(branch)];
}

/** Every question's branches. */
export function dtLines(at, kids, words) {
  const lines = [];
  for (const [up, list] of kids) {
    const downs = list.filter((id) => at.has(id));
    if (at.has(up) && downs.length) lines.push(...dtFork(at, up, downs, words));
  }
  return lines;
}

/** The question form: questions and outcomes in columns left to right, each answer's branch carrying its condition and chance. */
export function dtQuestions(input) {
  const { items, links, options } = input;
  const byId = new Map(items.map((item) => [item.id, item]));
  const { kids, roots } = childrenOf(items, links, 'parent');
  const words = dtWords(byId, links, kids);
  const looks = new Map(items.map((item) => [item.id, dtLook(item, options.question)]));
  const plate = Math.max(0, ...[...words.values()].map((text) => (text ? textWidth(text, TYPE.small) + 12 : 0)));
  const level = Math.max(DT_SPACE.level, plate + DT_SPACE.reach + 44);
  const { at } = tidyTree(roots, kids, (id) => looks.get(id), { dir: 'right', gap: DT_SPACE.gap, level, pins: options.pins });
  const boxes = [...at].map(([id, r]) => {
    const look = looks.get(id);
    return { t: 'box', x: r.x, y: r.y, w: r.w, h: r.h, shape: look.shape, title: look.title, sub: look.sub || undefined, tone: look.tone, ref: byId.get(id).card ? id : undefined };
  });
  return sceneOf([...dtLines(at, kids, words), ...boxes], TYPE.text);
}

/** The decision tree: the decision-analysis form, or the older question form when `form` is 'questions'. */
export function drawDecision(input) {
  return input.options.form === 'questions' ? dtQuestions(input) : dtAnalysis(input);
}

export const FUNCTIONS = [...analysis.FUNCTIONS, dtBranch, dtWords, dtPill, dtLook, dtColumnEdge, dtFork, dtLines, dtQuestions, drawDecision];

export const CONSTANTS = { ...analysis.CONSTANTS, DT_SPACE };

/** The sample's nodes: id, title, the node it follows, the branch's name, its kind, and its probability or payoff. */
const sampleItems = [
  ['dt-plan', 'Release plan', '', '', 'decision'],
  ['dt-today', 'Field defect?', 'dt-plan', 'Ship today', 'chance'],
  ['dt-clean', 'Clean release', 'dt-today', 'none', 'end', { p: 0.7, value: 100 }],
  ['dt-hotfix', 'Hotfix in the field', 'dt-today', 'found', 'end', { p: 0.3, value: -60 }],
  ['dt-suite', 'Suite result', 'dt-plan', 'Run the full suite', 'chance'],
  ['dt-pass', 'Ship tomorrow', 'dt-suite', 'pass', 'end', { p: 0.75, value: 85 }],
  ['dt-fix', 'Fix or defer', 'dt-suite', 'fail', 'decision', { p: 0.25 }],
  ['dt-patch', 'Patch holds?', 'dt-fix', 'Patch it now', 'chance'],
  ['dt-holds', 'Ship in two days', 'dt-patch', 'holds', 'end', { p: 0.6, value: 60 }],
  ['dt-breaks', 'Slip a week', 'dt-patch', 'breaks', 'end', { p: 0.4, value: -20 }],
  ['dt-defer', 'Ship without it', 'dt-fix', 'Defer the feature', 'end', { value: 30 }],
  ['dt-hold', 'Nothing ships', 'dt-plan', 'Hold the release', 'end', { value: 0 }]
].map(([id, title, parent, when, node, more]) => ({ id, title, fields: { ...(parent ? { parent, when } : {}), node, ...more } }));

export const KINDS = [{
  name: 'decision', title: 'Decision tree', area: 'flows',
  about: 'a decision tree, left to right: decision squares, chance circles and end triangles; probabilities on chance branches, payoffs at the ends, every node\'s expected value rolled back and the chosen alternative drawn heavy, a one-line key saying so; the ends in one column at the right (or, with form: questions, a yes/no question tree)',
  standard: 'decision-analysis convention (as in the TreePlan decision-tree primer): squares for decisions, circles for chance events, triangles for end nodes, branch probabilities summing to 1, payoffs at the ends, rollback (expected value at chance nodes, the best alternative at decision nodes); form questions: a yes/no question tree, no named standard',
  fields: {
    node: 'decision | chance | end: a square, a circle, a triangle. Unnamed: an item with no branches (or outcome: true) is an end, one whose branches carry probabilities a chance node, any other a decision',
    parent: 'the id of the node this item follows',
    when: 'the branch into this item: the alternative chosen, or the event that happened (else the link\'s label)',
    p: 'the probability of that branch, out of a chance node (else the link\'s p); a chance node\'s add up to 1',
    value: 'an end\'s payoff, a number: rolled back to every node before it (in the question form, any words under the outcome)',
    outcome: 'true: the item is an end; the question form\'s word for it'
  },
  linkFields: { p: 'the probability of the branch, when the item does not give it' },
  choices: { node: ['decision', 'chance', 'end'], outcome: [true, false] },
  options: { form: 'analysis', goal: 'max', question: 'diamond' },
  draw: drawDecision,
  sample: { title: 'Whether the build ships', items: sampleItems, links: [], options: {} }
}];
