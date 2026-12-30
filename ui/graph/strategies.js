// Written by Richard Christopher, Copyright 2026 NeoTec, LLC
// The layout tree is a projection. The display centre has no string ID and is never
// returned among the positions a caller can select, persist or use for a relationship.
import { mindLayout, mindTones } from './geometry.js';
import { clearPins, organicLayout, organicSize } from './organic.js';

const CENTER = Symbol('scope');
const TWO_PI = Math.PI * 2;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const SPACE = { root: 84, level: 60, branch: 32, gap: 18 };
const SHAPES = ['plain', 'round', 'box', 'ellipse'];

function shapeOf(node, depth, state) {
  if (SHAPES.includes(node.shape)) return node.shape;
  const shape = state.appearance?.shape;
  if (SHAPES.includes(shape)) return shape;
  if (!depth && ['organic', 'radial'].includes(state.layout)) return 'ellipse';
  return state.layout === 'organic' ? 'plain' : 'round';
}

function dimension(value, fallback, low, high) {
  return Number.isFinite(value) && value > 0 ? Math.max(low, Math.min(value, high)) : fallback;
}

/** Stable estimates; measuring rendered labels would preclude offscreen layout. */
function sizeOf(node, depth, state) {
  const shape = shapeOf(node, depth, state);
  const compact = state.appearance?.density === 'compact';
  const letters = Math.min(36, String(node.label ?? node.id).length);
  const room = (node.icon ? 24 : 0) + (shape === 'ellipse' ? 72 : 38);
  const line = Math.round(letters * (depth === 0 ? 9 : 7.7)) + room;
  const meta = node.time || node.priority || node.status || node.childCount;
  const minimum = !depth ? 186 : compact || !meta ? 120 : node.time ? 210 : 168;
  const w = dimension(node.width, Math.max(minimum, Math.min(278, line)), 64, 1024);
  const extra = shape === 'ellipse' ? 16 : 0;
  const h = dimension(node.height, (compact ? 56 : 68) + extra, 44, 512);
  return { w, h, shape };
}

const radiusOf = (item) => Math.hypot(item.w, item.h) / 2 + 12;

/** Give each leaf a share of its ancestor's sector, without recursion or vanishing angles on deep forks. */
function weightsOf(centre, tree) {
  const walk = [centre];
  for (const id of walk) for (const child of tree.get(id)) walk.push(child);
  const weights = new Map();
  for (const id of walk.reverse()) {
    const sum = tree.get(id).reduce((n, kid) => n + weights.get(kid), 0);
    weights.set(id, sum || 1);
  }
  return weights;
}

function nextRing(parent, arc, footprint) {
  // One circle encloses the entire topic. Clear the parent ring and both
  // boundaries of this sector, including headings wider than their parent.
  const clearance = footprint / Math.sin(Math.min(Math.PI, arc) / 2);
  return Math.max(parent.outer + footprint + 20, clearance);
}

/** Concentric depth placement adapted from Graphiti: no ring can spill into a sibling's angular interval. */
function radial(centre, tree, sizes) {
  const weights = weightsOf(centre, tree);
  const at = new Map();
  const root = sizes.get(centre);
  at.set(centre, { x: -root.w / 2, y: -root.h / 2, depth: 0, start: -Math.PI / 2, arc: TWO_PI, outer: radiusOf(root) });
  for (const [parent, sector] of at) {
    let start = sector.start;
    for (const id of tree.get(parent)) {
      const size = sizes.get(id);
      const arc = sector.arc * (weights.get(id) / weights.get(parent));
      const angle = start + arc / 2;
      const footprint = radiusOf(size);
      const radius = nextRing(sector, arc, footprint);
      const x = Math.cos(angle) * radius - size.w / 2;
      const y = Math.sin(angle) * radius - size.h / 2;
      at.set(id, { x, y, start, arc, outer: radius + footprint, depth: sector.depth + 1 });
      start += arc;
    }
  }
  return at;
}

/** Graphiti's degree-ranked golden-angle lattice. Stretch by the largest footprint on each axis. */
function network(sizes, edges) {
  const degree = new Map();
  for (const edge of edges) {
    degree.set(edge.from, (degree.get(edge.from) ?? 0) + 1);
    degree.set(edge.to, (degree.get(edge.to) ?? 0) + 1);
  }
  if (sizes.has(CENTER)) degree.set(CENTER, Infinity);
  const ids = [...sizes.keys()].sort((a, b) => (degree.get(b) || 0) - (degree.get(a) || 0) || (a < b ? -1 : 1));
  const pitch = { x: 0, y: 0 };
  for (const { w, h } of sizes.values()) {
    pitch.x = Math.max(pitch.x, w + 32);
    pitch.y = Math.max(pitch.y, h + 36);
  }
  const at = new Map();
  ids.forEach((id, index) => {
    const { w, h } = sizes.get(id);
    const radius = index ? Math.sqrt(index + 0.5) * 1.2 : 0;
    const angle = index * GOLDEN;
    const x = Math.cos(angle) * radius * pitch.x - w / 2;
    const y = Math.sin(angle) * radius * pitch.y - h / 2;
    at.set(id, { x, y });
  });
  return at;
}

function branchMap(map, state, last) {
  const { centre, tree, sizes } = map;
  if (map.live) {
    const same = last?.live && last.centre === centre && Boolean(last.inward) === Boolean(map.inward);
    return organicLayout(map, same ? last.base : null);
  }
  if (state.layout === 'radial') return radial(centre, tree, sizes);
  if (state.layout === 'network') return network(sizes, state.edges);
  const organic = state.layout === 'organic';
  const vertical = !organic && state.orientation === 'vertical';
  const looks = vertical ? new Map([...sizes].map(([id, { w, h }]) => [id, { w: h, h: w }])) : sizes;
  const at = mindLayout(centre, tree.get(centre), tree, looks, organic, SPACE);
  if (vertical) for (const box of at.values()) [box.x, box.y] = [box.y, box.x];
  return at;
}

// Position neighbors by relationship, retaining the caller's order within a group.
// Parentage wins over ancillary links between the same two topics.
function adjacency(state) {
  const around = new Map(state.nodes.map(({ id }) => [id, new Map()]));
  for (const { from, to, kind } of state.edges) {
    const a = around.get(from), b = around.get(to);
    if (!a.has(to) || kind === 'parent') a.set(to, kind === 'parent' ? 'child' : kind);
    if (!b.has(from) || kind === 'parent') b.set(from, kind === 'depends-on' ? 'needed-by' : kind);
  }
  return around;
}

/** A layout-only spanning tree. Neither the keyboard tree, a count nor an edge is inverted.
 * Start at the explicit subject (not the selection) and keep each neighbor at its nearest hop.
 * Disconnected groups share the page, never an invented connection to the subject. */
function aroundSubject(forest, state) {
  const centre = state.subjectId;
  const around = adjacency(state);
  const tree = new Map(state.nodes.map(({ id }) => [id, []]));
  const levels = new Map([[centre, 0]]), inward = new Map(), sectors = new Map();
  function place(from, to, kind) {
    tree.get(from).push(to);
    levels.set(to, levels.get(from) + 1);
    if (kind) inward.set(to, from);
    if (kind && from === centre) sectors.set(to, kind);
  }
  function walk(start) {
    const queue = [start];
    for (const id of queue) for (const [next, kind] of around.get(id)) {
      if (levels.has(next)) continue;
      place(id, next, kind);
      queue.push(next);
    }
  }
  walk(centre);
  for (const root of forest.roots) {
    if (levels.has(root)) continue;
    place(centre, root);
    walk(root);
  }
  return { centre, tree, levels, inward, sectors };
}

function hierarchy(forest, state, rows, live) {
  if (live && forest.children.has(state.subjectId)) return aroundSubject(forest, state);
  const neutral = forest.roots.length > 1;
  const centre = neutral ? CENTER : forest.roots[0];
  const tree = neutral ? new Map(forest.children).set(CENTER, forest.roots) : forest.children;
  const levels = new Map(rows.map(row => [row.id, row.level - (neutral ? 0 : 1)]));
  if (neutral) levels.set(CENTER, 0);
  return { centre, tree, levels };
}

/** Options affect only drawing. Reuse an entire layout when the data changes without changing geometry. */
function measure(forest, state, rows, metrics) {
  const live = Boolean(state.organicEditing && state.layout === 'organic');
  const shape = hierarchy(forest, state, rows, live);
  const sizes = new Map();
  if (shape.centre === CENTER) {
    const w = Math.min(256, Math.max(144, String(state.centerLabel ?? '').length * 8 + 58));
    sizes.set(CENTER, live ? organicSize({ label: state.centerLabel ?? metrics?.title ?? '' }, 'ellipse', 0, 0, false, metrics)
      : { w, h: 66, shape: 'ellipse' });
  }
  for (const node of state.nodes) {
    const depth = shape.levels.get(node.id);
    if (!live) { sizes.set(node.id, sizeOf(node, depth, state)); continue; }
    const count = node.childCount ?? forest.children.get(node.id).length;
    const size = organicSize(node, shapeOf(node, depth, state), depth, count, state.appearance?.density === 'compact', metrics);
    sizes.set(node.id, { shape: size.shape, w: dimension(node.width, size.w, 64, 1024), h: dimension(node.height, size.h, 44, 512) });
  }
  return { ...shape, sizes, live };
}

function reusable(last, map, state) {
  if (!last || last.live !== map.live || last.layout !== state.layout || last.orientation !== state.orientation) return false;
  if (last.sizes.size !== map.sizes.size || last.centre !== map.centre) return false;
  if (Boolean(last.inward) !== Boolean(map.inward)) return false;
  const order = last.sizes.keys();
  for (const [id, size] of map.sizes) {
    if (order.next().value !== id) return false;
    if (map.sectors?.get(id) !== last.sectors?.get(id)) return false;
    const old = last.sizes.get(id);
    if (old.w !== size.w || old.h !== size.h || old.shape !== size.shape) return false;
    const children = last.tree.get(id), next = map.tree.get(id);
    if (children.length !== next.length || children.some((kid, i) => next[i] !== kid)) return false;
  }
  if (state.layout !== 'network') return true;
  return state.edges.length === last.edges.length && state.edges.every((edge, i) =>
    edge.from === last.edges[i].from && edge.to === last.edges[i].to);
}

function measuredLayout(map, state, last) {
  const { tree, sizes, centre, levels } = map;
  const base = new Map();
  const at = branchMap(map, state, last);
  const tones = map.live ? null : mindTones(tree.get(centre), tree);
  // Anchor the subject at the origin: when the other half grows the first half stays put.
  const origin = at.get(centre);
  let center = null;
  for (const [id, { x, y, sign, branch }] of at) {
    const { w, h, shape } = sizes.get(id);
    const box = { x: x - origin.x, y: y - origin.y, width: w, height: h, depth: levels.get(id), shape, sign, branch: branch ?? tones?.get(id) };
    if (id === CENTER) center = box;
    else base.set(id, box);
  }
  return { centre, tree, sizes, center, base, inward: map.inward, sectors: map.sectors, live: map.live, layout: state.layout, orientation: state.orientation,
    edges: state.layout === 'network' ? state.edges.map(({ from, to }) => ({ from, to })) : [] };
}

function placed(point, value) {
  if (!Number.isFinite(value?.x) || !Number.isFinite(value?.y)) return point;
  if (Math.max(Math.abs(value.x), Math.abs(value.y)) > 1e7) return point;
  return { ...point, x: value.x, y: value.y };
}

/** Keep manual coordinates independent of layout and the cached natural positions immutable during drags. */
export function arrangeGraph(forest, state, rows, last, metrics) {
  if (state.nodes.length === 0) return { positions: new Map(), center: null };
  const map = measure(forest, state, rows, metrics);
  const cache = reusable(last, map, state) ? last : measuredLayout(map, state, last);
  const positions = new Map(cache.base);
  const overrides = state.placements;
  let pinned = false;
  if (overrides) for (const [id, box] of positions) {
    if (!Object.hasOwn(overrides, id)) continue;
    const next = placed(box, overrides[id]);
    positions.set(id, next);
    pinned ||= next !== box;
  }
  if (pinned && cache.live) clearPins(cache, positions);
  return { cache, positions, center: cache.center };
}
