/**
 * UML class diagram, its layout: classes stand under their generalization parents in the same package, the top
 * classes of each package side by side in a row (those related next to each other, an association class between
 * the two ends of its association, a note under the element it annotates), and each package's classes kept
 * together so its frame holds only its own.
 */
import { TYPE, textWidth } from '../scene.js';
import { fieldOf } from '../layout.js';
import { UCLS_SHAPE_CONSTANTS, uclsBare, uclsShape } from './uml-class-shape.js';

const { UCLS_WORDS } = UCLS_SHAPE_CONSTANTS;

/** Each relationship: the marks at its ends (from, to), whether its line is dashed, and whether it is a generalization. */
const UCLS_RELS = {
  generalization: { ends: ['none', 'otriangle'], dash: 'solid', general: true },
  realization: { ends: ['none', 'otriangle'], dash: 'dashed', general: true },
  composition: { ends: ['diamond', 'none'], dash: 'solid', general: false },
  aggregation: { ends: ['odiamond', 'none'], dash: 'solid', general: false },
  association: { ends: ['none', 'none'], dash: 'solid', general: false },
  dependency: { ends: ['none', 'open'], dash: 'dashed', general: false },
  usage: { ends: ['none', 'open'], dash: 'dashed', general: false },
  anchor: { ends: ['none', 'none'], dash: 'dashed', general: false }
};

/** Other names for the same relationships. */
const UCLS_ALIASES = { inherits: 'generalization', extends: 'generalization', implements: 'realization', realizes: 'realization', use: 'usage' };

/**
 * Sizes: the least gap between classes, the gap between levels, where a routed line runs above a level and how far
 * apart routed lines run, where generalization lines meet under a parent and how far apart the bars of different
 * parents under one level run, the margin round the whole, and the room a package's frame takes on each side.
 */
const UCLS_SIZE = { gap: 64, level: 92, channel: 24, lane: 32, bus: 40, step: 14, pad: 8, frame: 22 };

/** A link's relationship, by its own name or another; association when it names none there is. */
export function uclsRel(link) {
  const name = String(fieldOf(link, 'rel', 'association')).trim().toLowerCase();
  const rel = UCLS_ALIASES[name] ?? name;
  return UCLS_RELS[rel] && rel !== 'anchor' ? rel : 'association';
}

/** The words a relationship's line carries: «its keyword», its name, and the triangle that says which way it reads (11.5.4). */
export function uclsWords(link, rel, glyph = '') {
  const keyword = uclsBare(fieldOf(link, 'keyword', rel === 'usage' ? 'use' : ''));
  const words = [keyword ? `«${keyword}»` : '', link.label].filter(Boolean).join(' ');
  if (!glyph) return words;
  return glyph === '◀' ? `${glyph} ${words}`.trim() : `${words} ${glyph}`.trim();
}

/**
 * The package each item stands in: its `package` when that names a package holding classes (`holders`), a note in
 * the one of the element it annotates.
 */
export function uclsPackages(items, links, shapes, holders) {
  const own = new Map(items.map((item) => [item.id, holders.has(fieldOf(item, 'package')) ? fieldOf(item, 'package') : '']));
  for (const item of items.filter((one) => shapes.get(one.id).kind === 'note' && !own.get(one.id))) {
    const link = links.find((one) => (one.from === item.id) !== (one.to === item.id));
    if (link) own.set(item.id, own.get(link.from === item.id ? link.to : link.from) ?? '');
  }
  return own;
}

/** Each class's generalization parents (a class parent before an interface), and the one it stands under: in its own package, loops broken. */
export function uclsParents(items, links, pkg) {
  const parents = new Map(items.map((item) => [item.id, []]));
  const general = links.filter((link) => UCLS_RELS[uclsRel(link)].general && link.from !== link.to && parents.has(link.from));
  const sorted = [...general.filter((link) => uclsRel(link) === 'generalization'), ...general.filter((link) => uclsRel(link) !== 'generalization')];
  for (const link of sorted) if (!parents.get(link.from).includes(link.to)) parents.get(link.from).push(link.to);
  const primary = new Map([...parents].map(([id, ups]) => [id, ups.find((up) => pkg.get(up) === pkg.get(id))]).filter(([, up]) => up !== undefined));
  for (const item of items) if (uclsCircles(primary, item.id)) primary.delete(item.id);
  return { parents, primary };
}

/** Whether climbing from a class through the ones it stands under comes back to it. */
export function uclsCircles(primary, id) {
  const seen = new Set();
  for (let at = primary.get(id); at !== undefined && !seen.has(at); at = primary.get(at)) {
    if (at === id) return true;
    seen.add(at);
  }
  return false;
}

/**
 * Where the extra elements stand: a note under the element it annotates; an association class with the two ends of
 * its association, to stand between them. @returns the association classes, each with its ends
 */
export function uclsAdopt(items, links, shapes, pkg, primary) {
  for (const item of items.filter((one) => shapes.get(one.id).kind === 'note' && !primary.has(one.id))) {
    const link = links.find((one) => (one.from === item.id) !== (one.to === item.id));
    const other = link && (link.from === item.id ? link.to : link.from);
    if (other && shapes.get(other).kind !== 'note' && !uclsCircles(new Map([...primary, [item.id, other]]), item.id)) primary.set(item.id, other);
  }
  const between = [];
  for (const link of links.filter((one) => shapes.has(fieldOf(one, 'assocClass')))) {
    const [c, a, b] = [fieldOf(link, 'assocClass'), link.from, link.to];
    const fits = ![a, b].includes(c) && a !== b && !primary.has(c) && pkg.get(c) === pkg.get(a) && pkg.get(a) === pkg.get(b) && primary.get(a) === primary.get(b);
    if (!fits || between.some((one) => one.c === c)) continue;
    if (primary.has(a)) primary.set(c, primary.get(a));
    between.push({ c, a, b });
  }
  return between;
}

/** A row put so each association class stands right after the first of its two ends, which both stand in it. */
export function uclsBetween(row, between) {
  let out = [...row];
  for (const { c, a, b } of between) {
    if (!out.includes(c) || !out.includes(a) || !out.includes(b)) continue;
    out = out.filter((id) => id !== c);
    out.splice(Math.min(out.indexOf(a), out.indexOf(b)) + 1, 0, c);
  }
  return out;
}

/**
 * The top classes in a row, so those related stand side by side: chains walked from an end, each strongest
 * neighbour next, a chain turned to read from its earliest class; unrelated classes last, in their order.
 */
export function uclsOrder(roots, pairs) {
  const weight = (a, b) => pairs.filter(([x, y]) => (x === a && y === b) || (x === b && y === a)).length;
  const rank = (id) => roots.filter((other) => other !== id && weight(id, other) > 0).length || Infinity;
  const [left, runs] = [[...roots], []];
  while (left.length) {
    const last = runs.at(-1)?.at(-1);
    const near = last === undefined ? [] : left.filter((id) => weight(last, id) > 0);
    const next = near.length ? near.reduce((best, id) => (weight(last, id) > weight(last, best) ? id : best)) : left.reduce((best, id) => (rank(id) < rank(best) ? id : best));
    if (!near.length) runs.push([]);
    runs.at(-1).push(next);
    left.splice(left.indexOf(next), 1);
  }
  return runs.flatMap((run) => uclsFace(run, roots));
}

/** A chain read from its earliest class: turned round when that class stands in its later half. */
export function uclsFace(run, roots) {
  const first = run.reduce((best, id) => (roots.indexOf(id) < roots.indexOf(best) ? id : best));
  return run.indexOf(first) > (run.length - 1) / 2 ? [...run].reverse() : run;
}

/** The top classes in their row: each package's together, in the order the packages first come, each ordered by its relations. */
export function uclsRoots(roots, pairs, pkg) {
  const groups = [...new Set(roots.map((id) => pkg.get(id)))];
  return groups.flatMap((group) => uclsOrder(roots.filter((id) => pkg.get(id) === group), pairs));
}

/** The room a qualifier box takes at an end: its width across, its height (11.5.4). */
export function uclsQualSize(value) {
  const lines = (Array.isArray(value) ? value : String(value ?? '').split('\n')).map((line) => String(line).trim()).filter(Boolean);
  if (!lines.length) return { w: 0, h: 0, lines };
  return { w: Math.ceil(Math.max(...lines.map((line) => textWidth(line, TYPE.text))) + 16), h: Math.ceil(lines.length * TYPE.text * TYPE.line + 8), lines };
}

/** The room a relationship needs between two classes side by side: each end's qualifier, words and multiplicity, and its name between. */
export function uclsNeed(link) {
  const end = (side) => Math.max(...[`${side}Mult`, `${side}Role`].map((name) => textWidth(String(fieldOf(link, name, '')), UCLS_WORDS))) + 12;
  const words = uclsWords(link, uclsRel(link), '▶');
  const plate = words ? textWidth(words, UCLS_WORDS) + 26 : 0;
  const quals = uclsQualSize(fieldOf(link, 'fromQualifier')).w + uclsQualSize(fieldOf(link, 'toQualifier')).w;
  if (link.from === link.to) return Math.ceil(plate / 2 + 90);
  return Math.ceil(quals + Math.max(UCLS_SIZE.gap, end('from') + end('to') + plate + 24));
}

/**
 * The gaps: between the children of any class, room for the widest relationship and the parts standing out of any
 * child; after each top class, room for the relationships between it and the next, the parts standing out of the
 * two subtrees, and the frames between two packages.
 */
export function uclsGaps(order, kids, links, shapes, pkg) {
  const subtree = (id) => [id, ...kids.get(id).flatMap(subtree)];
  const out = (ids, side) => Math.max(0, ...ids.map((id) => shapes.get(id).out[side]));
  const below = [...shapes.keys()].filter((id) => !order.includes(id));
  const loose = links.filter((link) => !(order.includes(link.from) && order.includes(link.to)));
  const tied = (a, b) => links.filter((link) => (link.from === a && link.to === b) || (link.from === b && link.to === a) || (link.from === a && link.to === a));
  const after = order.map((id, k) => {
    const next = order[k + 1];
    const parts = next === undefined ? 0 : out(subtree(id), 'right') + out(subtree(next), 'left') + 20;
    const need = Math.max(UCLS_SIZE.gap, parts, ...tied(id, next).map(uclsNeed));
    return next !== undefined && pkg.get(id) !== pkg.get(next) ? need + UCLS_SIZE.frame * 2 + 16 : need;
  });
  return { kids: Math.max(UCLS_SIZE.gap, out(below, 'right') + out(below, 'left') + 20, ...loose.map(uclsNeed)), after };
}

/** Where each class stands across: every subtree in its own span, a parent centred over its children, top classes in a row. */
export function uclsTree(roots, kids, widthOf, gaps) {
  const span = new Map();
  const spanOf = (id) => {
    const below = kids.get(id).reduce((sum, kid) => sum + spanOf(kid) + gaps.kids, -gaps.kids);
    span.set(id, Math.max(widthOf(id), kids.get(id).length ? below : 0));
    return span.get(id);
  };
  const xs = new Map();
  const place = (id, left) => {
    xs.set(id, left + (span.get(id) - widthOf(id)) / 2);
    let at = left + (span.get(id) - kids.get(id).reduce((sum, kid) => sum + span.get(kid) + gaps.kids, -gaps.kids)) / 2;
    for (const kid of kids.get(id)) [place(kid, at), at += span.get(kid) + gaps.kids];
  };
  let left = 0;
  roots.forEach((id, k) => [spanOf(id), place(id, left), left += span.get(id) + gaps.after[k]]);
  return xs;
}

/**
 * The generalization groups drawn to a parent above (one per parent and kind), each with its slot among the groups
 * whose parents stand on the same level, and the most slots any level has.
 */
export function uclsBuses(links, depth) {
  const keys = [];
  for (const link of links.filter((one) => UCLS_RELS[uclsRel(one)].general && depth.get(one.to) < depth.get(one.from))) {
    const key = `${link.to}\n${uclsRel(link)}`;
    if (!keys.includes(key)) keys.push(key);
  }
  const levelOf = (key) => depth.get(key.split('\n')[0]);
  const slots = new Map(keys.map((key) => [key, keys.filter((other) => levelOf(other) === levelOf(key)).indexOf(key)]));
  return { slots, most: Math.max(1, ...[...slots.values()].map((slot) => slot + 1)) };
}

/**
 * The layout: each class's box (at least as wide as `widen` says), its depth, the top of each level, its package, who
 * is a parent, and where each parent's generalization bar runs. The gap between levels holds the bars, room for
 * qualifiers, then `extra` for routed lines.
 */
export function uclsLayout(items, links, extra, holders, widen = new Map()) {
  const shapes = new Map(items.map((item) => [item.id, uclsShape(item)]).map(([id, shape]) => [id, { ...shape, w: Math.max(shape.w, widen.get(id) ?? 0) }]));
  const pkg = uclsPackages(items, links, shapes, holders);
  const { parents, primary } = uclsParents(items, links, pkg);
  const between = uclsAdopt(items, links, shapes, pkg, primary);
  const ids = items.map((item) => item.id);
  const kids = new Map(ids.map((id) => [id, uclsBetween(ids.filter((other) => primary.get(other) === id), between)]));
  const rootOf = (id) => (primary.has(id) ? rootOf(primary.get(id)) : id);
  const depthOf = (id) => (primary.has(id) ? depthOf(primary.get(id)) + 1 : 0);
  const pairs = links.filter((link) => primary.get(link.from) !== link.to).map((link) => [rootOf(link.from), rootOf(link.to)]).filter(([a, b]) => a !== b);
  const order = uclsBetween(uclsRoots(ids.filter((id) => !primary.has(id)), pairs, pkg), between);
  const xs = uclsTree(order, kids, (id) => shapes.get(id).w, uclsGaps(order, kids, links, shapes, pkg));
  const depth = new Map(ids.map((id) => [id, depthOf(id)]));
  const buses = uclsBuses(links, depth);
  const qual = Math.max(0, ...links.flatMap((link) => [uclsQualSize(fieldOf(link, 'fromQualifier')).h, uclsQualSize(fieldOf(link, 'toQualifier')).h]));
  const level = UCLS_SIZE.level + (buses.most - 1) * UCLS_SIZE.step + extra + qual * 2;
  const bands = [];
  for (const id of ids) bands[depth.get(id)] = Math.max(bands[depth.get(id)] ?? 0, shapes.get(id).h);
  const tops = new Map(bands.map((band, d) => [d, bands.slice(0, d).reduce((sum, b) => sum + b + level, 0)]));
  const at = new Map(ids.map((id) => [id, { x: xs.get(id), y: tops.get(depth.get(id)) + (bands[depth.get(id)] - shapes.get(id).h) / 2, w: shapes.get(id).w, h: shapes.get(id).h }]));
  return { shapes, parents, at, depth, tops, level, pkg, channel: UCLS_SIZE.channel + qual, buses: buses.slots, ups: new Set([...parents.values()].flat()) };
}

/** Whether no class of the same level stands between two classes. */
export function uclsBeside(lay, a, b) {
  const [boxA, boxB, d] = [lay.at.get(a), lay.at.get(b), lay.depth.get(a)];
  const [left, right] = [Math.min(boxA.x, boxB.x), Math.max(boxA.x, boxB.x)];
  return ![...lay.at].some(([id, box]) => id !== a && id !== b && lay.depth.get(id) === d && box.x > left && box.x < right);
}

export const UCLS_LAYOUT_FUNCTIONS = [uclsRel, uclsWords, uclsPackages, uclsParents, uclsCircles, uclsAdopt, uclsBetween, uclsOrder, uclsFace, uclsRoots, uclsQualSize, uclsNeed, uclsGaps, uclsTree, uclsBuses, uclsLayout, uclsBeside];

export const UCLS_LAYOUT_CONSTANTS = { UCLS_RELS, UCLS_ALIASES, UCLS_SIZE };
