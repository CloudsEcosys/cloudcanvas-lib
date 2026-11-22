/**
 * Mind map: one central topic, its main branches radiating out to its left and right, each branch's ideas further
 * out. Held to the radiant mind map convention of Tony Buzan (no formal standard): see `standard` below.
 *
 * Each item names the idea it hangs from (`parent`), else the links run from an idea to the ones it leads to. The
 * first item with nothing above it is the centre; any other such item is one more main branch of it. The main
 * branches run clockwise from the top right, split so both sides stand about as tall, each in its own colour down to
 * its tips. In the radiant style (the default) each idea's words are printed on its branch, which tapers from thick
 * at the centre to thin at the tips; `style: 'boxes'` puts each idea in a box on a curve instead. `marker` sets a
 * code before an idea's words; a link marked `rel: 'cross'` (or any link that is not a branch) is a cross-link: a
 * dashed arrow with its words, round the edge of one side, or arched over (or under) the centre between the sides.
 */
import { TYPE, midOf, textWidth, wrap } from '../scene.js';
import { childrenOf, fieldOf, sceneOf, shifted } from '../layout.js';
import { MIND_MARKERS, MIND_SIZES, MIND_TAPER, mindArch, mindArchCost, mindArchOf, mindBranch, mindCross, mindCrossLines, mindCurve, mindLabel, mindMarker, mindRim, mindRoot, mindTaper, mindWords } from './mindmap-branch.js';

/** Spacing: centre to main branches, between deeper columns, between main branches, between ideas; branch widths. */
const MIND_SPACE = { root: 76, level: 48, branch: 26, gap: 10, widths: [3.5, 2.5, 2] };

/** The tree a mind map draws: its centre, its main branches in order, and each idea's own ideas, each idea once. */
export function mindTree(items, links) {
  const { kids, roots } = childrenOf(items, links, 'parent');
  const centre = roots[0] ?? items[0].id;
  const mains = [...(kids.get(centre) ?? []), ...roots.slice(1)].filter((id) => id !== centre);
  const seen = new Set([centre, ...mains]);
  const tree = new Map([[centre, mains]]);
  const walk = (id) => {
    const own = (kids.get(id) ?? []).filter((kid) => !seen.has(kid));
    own.forEach((kid) => seen.add(kid));
    tree.set(id, own);
    own.forEach(walk);
  };
  mains.forEach(walk);
  return { centre, mains, tree };
}

/** How far each idea is from the centre: 0 the centre, 1 a main branch, and so on out. */
export function mindDepths(centre, tree) {
  const depths = new Map();
  const walk = (id, depth) => [depths.set(id, depth), ...(tree.get(id) ?? []).map((kid) => walk(kid, depth + 1))];
  walk(centre, 0);
  return depths;
}

/** An idea's look: the centre a wide ellipse; in boxes, a main branch a rounded box and the ideas further out smaller pills; else its words on its branch. */
export function mindLook(item, depth, style) {
  if (depth > 0 && style !== 'boxes') return mindWords(item.title, depth, fieldOf(item, 'marker'));
  const lines = wrap(item.title, depth === 0 ? 220 : 170, TYPE.title, depth === 0 ? 3 : 2);
  const wide = Math.max(...lines.map((line) => textWidth(line, TYPE.title)));
  const block = lines.length * TYPE.title * TYPE.line;
  const [text, marker] = [lines.join('\n'), fieldOf(item, 'marker')];
  if (depth === 0) return { w: Math.round(Math.max(170, wide * 1.42 + 28)), h: Math.round(Math.max(84, block * 1.42 + 28)), shape: 'ellipse', title: text, marker };
  if (depth === 1) return { w: Math.round(wide + 34), h: Math.round(block + 26), shape: 'round', title: text, marker };
  return { w: Math.round(wide + 30), h: Math.round(block + 14), shape: 'pill', title: text, marker };
}

/** The height of ideas stacked one over another, `gap` apart. */
export function mindHeight(ids, bands, gap) {
  return ids.reduce((sum, id) => sum + bands.get(id), 0) + gap * Math.max(0, ids.length - 1);
}

/** How tall each idea's part of the map is: its own box, or its ideas stacked, whichever is taller. */
export function mindBands(tree, looks, centre) {
  const bands = new Map();
  const band = (id) => {
    const own = tree.get(id) ?? [];
    own.forEach(band);
    bands.set(id, Math.max(looks.get(id).h, mindHeight(own, bands, MIND_SPACE.gap)));
  };
  (tree.get(centre) ?? []).forEach(band);
  return bands;
}

/** How many main branches go right (the first ones, clockwise from the top right) so both sides stand about as tall. */
export function mindSplit(mains, bands) {
  const total = mains.reduce((sum, id) => sum + bands.get(id), 0);
  let [best, right, run] = [Infinity, 0, 0];
  for (let k = 0; k <= mains.length; k += 1) {
    const off = Math.abs(2 * run - total);
    if (off <= best) [best, right] = [off, k];
    run += k < mains.length ? bands.get(mains[k]) : 0;
  }
  return right;
}

/** One side's plan: its main branches top to bottom, each column's inner edge out from the centre, its height and reach. */
export function mindPlan(ids, tree, looks, bands) {
  const widths = [0];
  const visit = (id, depth) => {
    widths[depth] = Math.max(widths[depth] ?? 0, looks.get(id).w);
    (tree.get(id) ?? []).forEach((kid) => visit(kid, depth + 1));
  };
  ids.forEach((id) => visit(id, 1));
  const offsets = [0, MIND_SPACE.root];
  for (let d = 1; d < widths.length - 1; d += 1) offsets.push(offsets[d] + widths[d] + MIND_SPACE.level);
  const reach = ids.length ? offsets[widths.length - 1] + widths.at(-1) : 0;
  return { ids, offsets, reach, height: mindHeight(ids, bands, MIND_SPACE.branch) };
}

/** Ideas stacked down one side from `top`, each centred in its band, its own ideas stacked in the column further out. */
export function mindStack(ids, top, depth, side) {
  let y = top;
  for (const id of ids) {
    const [look, band, own] = [side.looks.get(id), side.bands.get(id), side.tree.get(id) ?? []];
    const inner = side.edge + side.sign * side.offsets[depth];
    side.at.set(id, { x: side.sign > 0 ? inner : inner - look.w, y: y + (band - look.h) / 2, w: look.w, h: look.h, depth, sign: side.sign });
    mindStack(own, y + (band - mindHeight(own, side.bands, MIND_SPACE.gap)) / 2, depth + 1, side);
    y += band + (depth === 1 ? MIND_SPACE.branch : MIND_SPACE.gap);
  }
}

/** Every idea's box: the centre in the middle, the main branches split to its right and left, both sides centred on it. */
export function mindLayout(centre, mains, tree, looks) {
  const bands = mindBands(tree, looks, centre);
  const k = mindSplit(mains, bands);
  const right = mindPlan(mains.slice(0, k), tree, looks, bands);
  const left = mindPlan(mains.slice(k).reverse(), tree, looks, bands);
  const root = looks.get(centre);
  const tall = Math.max(root.h, right.height, left.height);
  const at = new Map([[centre, { x: left.reach, y: (tall - root.h) / 2, w: root.w, h: root.h, depth: 0, sign: 0 }]]);
  for (const [plan, sign, edge] of [[right, 1, left.reach + root.w], [left, -1, left.reach]]) {
    mindStack(plan.ids, (tall - plan.height) / 2, 1, { tree, looks, bands, at, sign, edge, offsets: plan.offsets });
  }
  return at;
}

/** Each idea's tone: its main branch's place in the order (a series number), carried to every idea under it. */
export function mindTones(mains, tree) {
  const tones = new Map();
  const paint = (id, tone) => [tones.set(id, tone), ...(tree.get(id) ?? []).map((kid) => paint(kid, tone))];
  mains.forEach((id, k) => paint(id, k));
  return tones;
}

/** The branch into an idea: a smooth curve from its parent's outer side (or the centre's rim) to its own inner side. */
export function mindLine(up, down, tone) {
  const end = [down.sign > 0 ? down.x : down.x + down.w, down.y + down.h / 2];
  const start = up.depth === 0 ? mindRim(up, end, down.sign) : [down.sign > 0 ? up.x + up.w : up.x, up.y + up.h / 2];
  return { t: 'line', points: mindCurve(start, end), curve: true, tone, width: MIND_SPACE.widths[Math.min(2, down.depth - 1)] };
}

/** The centre: a wide ellipse in ink, standing for its card. */
export function mindCentre(box, look, item) {
  return { t: 'box', x: box.x, y: box.y, w: box.w, h: box.h, shape: 'ellipse', title: look.title, tone: 'ink', ref: item.card ? item.id : undefined };
}

/** The radiant style: tapering branches under every idea's words, the centre over where they leave it. */
export function mindRadiant(map) {
  const { at, tree, looks, tones, byId, centre } = map;
  const ref = (id) => (byId.get(id).card ? id : undefined);
  const branches = [...tree].flatMap(([up, list]) => list.map((down) => mindBranch(at.get(up), at.get(down), tones.get(down), ref(down))));
  const words = [...at].filter(([id]) => id !== centre).flatMap(([id, box]) => mindLabel(box, looks.get(id), tones.get(id)));
  return [...branches, mindCentre(at.get(centre), looks.get(centre), byId.get(centre)), ...words];
}

/** The boxes style: curved branches under boxes, a marker on a box's top left corner, before its words. */
export function mindBoxed(map) {
  const { at, tree, looks, tones, byId, centre } = map;
  const lines = [...tree].flatMap(([up, list]) => list.map((down) => mindLine(at.get(up), at.get(down), tones.get(down))));
  const boxes = [...at].map(([id, box]) => {
    const look = looks.get(id);
    if (id === centre) return mindCentre(box, look, byId.get(id));
    return { t: 'box', x: box.x, y: box.y, w: box.w, h: box.h, shape: look.shape, title: look.title, tone: tones.get(id), ref: byId.get(id).card ? id : undefined };
  });
  const marks = [...at].filter(([id]) => MIND_MARKERS[looks.get(id).marker]).flatMap(([id, box]) => mindMarker(box.x, box.y, MIND_MARKERS[looks.get(id).marker]));
  return [...lines, ...boxes, ...marks];
}

/** The scene: moved clear of the top and left (a cross-link may run round past them), and wide enough for every line's words. */
export function mindScene(shapes) {
  const lines = shapes.filter((s) => s.t === 'line');
  const low = (k) => Math.min(0, ...lines.flatMap((s) => s.points.map((p) => p[k] - 14)));
  const placed = shifted(shapes, -low(0), -low(1));
  const scene = sceneOf(placed, TYPE.text);
  const plates = placed.filter((s) => s.t === 'line' && s.label).map((s) => [midOf(s.points), textWidth(s.label, TYPE.small) / 2 + 8]);
  return { ...scene, w: Math.ceil(Math.max(scene.w, ...plates.map(([[x], half]) => x + half + TYPE.text))), h: Math.ceil(Math.max(scene.h, ...plates.map(([[, y]]) => y + 13 + TYPE.text))) };
}

/** The map: its ideas laid out both sides of the centre, each main branch in its own colour, cross-links round the edge. */
export function drawMind(input) {
  const { items, links, options } = input;
  const style = options.style === 'boxes' ? 'boxes' : 'radiant';
  const byId = new Map(items.map((item) => [item.id, item]));
  const { centre, mains, tree } = mindTree(items, links.filter((link) => fieldOf(link, 'rel') !== 'cross'));
  const looks = new Map([...mindDepths(centre, tree)].map(([id, depth]) => [id, mindLook(byId.get(id), depth, style)]));
  const at = mindLayout(centre, mains, tree, looks);
  const map = { at, tree, looks, tones: mindTones(mains, tree), byId, centre };
  const branch = (link) => (tree.get(link.from) ?? []).includes(link.to) || (tree.get(link.to) ?? []).includes(link.from);
  const cross = links.filter((link) => link.from !== link.to && !branch(link));
  const marked = items.filter((item) => MIND_MARKERS[fieldOf(item, 'marker')]).map((item) => item.id);
  return mindScene([...(style === 'boxes' ? mindBoxed(map) : mindRadiant(map)), ...mindCrossLines(cross, at, style === 'boxes', marked)]);
}

export const FUNCTIONS = [
  mindTree, mindDepths, mindLook, mindHeight, mindBands, mindSplit, mindPlan, mindStack, mindLayout, mindTones, mindLine,
  mindCurve, mindRim, mindRoot, mindWords, mindTaper, mindBranch, mindLabel, mindMarker, mindCross, mindArch, mindArchCost, mindArchOf, mindCrossLines,
  mindCentre, mindRadiant, mindBoxed, mindScene, drawMind
];

export const CONSTANTS = { MIND_SPACE, MIND_TAPER, MIND_MARKERS, MIND_SIZES };

export const KINDS = [{
  name: 'mindmap', title: 'Mind map', area: 'hierarchies',
  about: 'a mind map: one central topic, its main branches radiating to both sides, each in its own colour, its ideas\' words on tapering branches; markers; cross-links round a side\'s edge or over the centre',
  standard: 'The radiant mind map of Tony Buzan (The Mind Map Book; no formal standard): a central topic; main branches '
    + 'radiating from it, curved, thick near the centre and tapering out; one key word (or a few) printed on each branch, '
    + 'the line as long as its words; a colour per main branch, carried to its tips; codes (markers) on ideas; arrows '
    + 'for connections across the branches, drawn round a side\'s edge or arched over the centre; both sides balanced. A central image is '
    + 'stood in for by the topic in an ellipse.',
  fields: {
    parent: 'the id of the idea this one hangs from (the item with none is the centre)',
    marker: 'a code before the idea\'s words: a priority (1, 2, 3), done, question, star or warning'
  },
  linkFields: { rel: 'branch: from an idea to one it leads to (when no item names a parent); cross: a cross-link between ideas, a dashed arrow with the link\'s words' },
  choices: { marker: ['1', '2', '3', 'done', 'question', 'star', 'warning'], rel: ['branch', 'cross'] },
  options: { style: 'radiant' },
  draw: drawMind,
  sample: {
    title: 'What the library draws',
    items: [
      { id: 'mm-library', title: 'Diagram library' },
      { id: 'mm-flows', title: 'Flows', fields: { parent: 'mm-library' } },
      { id: 'mm-workflow', title: 'Workflow', fields: { parent: 'mm-flows', marker: 'done' } },
      { id: 'mm-decision', title: 'Decision tree', fields: { parent: 'mm-flows' } },
      { id: 'mm-swimlane', title: 'Swimlane', fields: { parent: 'mm-flows' } },
      { id: 'mm-hierarchies', title: 'Hierarchies', fields: { parent: 'mm-library' } },
      { id: 'mm-org', title: 'Org chart', fields: { parent: 'mm-hierarchies' } },
      { id: 'mm-mind', title: 'Mind map', fields: { parent: 'mm-hierarchies', marker: 'star' } },
      { id: 'mm-tree', title: 'Tree diagram', fields: { parent: 'mm-hierarchies' } },
      { id: 'mm-engineering', title: 'Engineering', fields: { parent: 'mm-library' } },
      { id: 'mm-circuit', title: 'Circuit', fields: { parent: 'mm-engineering' } },
      { id: 'mm-pid', title: 'P&ID', fields: { parent: 'mm-engineering', marker: 'question' } },
      { id: 'mm-plans', title: 'Plans', fields: { parent: 'mm-library', marker: '1' } },
      { id: 'mm-gantt', title: 'Gantt chart', fields: { parent: 'mm-plans' } },
      { id: 'mm-pert', title: 'PERT chart', fields: { parent: 'mm-plans' } },
      { id: 'mm-charts', title: 'Charts', fields: { parent: 'mm-library' } },
      { id: 'mm-bar', title: 'Bar chart', fields: { parent: 'mm-charts' } },
      { id: 'mm-pie', title: 'Pie chart', fields: { parent: 'mm-charts' } }
    ],
    links: [
      { from: 'mm-swimlane', to: 'mm-org', label: 'by role', fields: { rel: 'cross' } },
      { from: 'mm-pert', to: 'mm-workflow', label: 'steps in time', fields: { rel: 'cross' } }
    ],
    options: {}
  }
}];
