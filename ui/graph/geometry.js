// Written by Richard Christopher, Copyright 2026 NeoTec, LLC
// Geometry shared by the static diagram and the live graph, without rendering dependencies.

/** Spacing: centre to main branches, between deeper columns, between main branches, between ideas; branch widths. */
export const MIND_SPACE = { root: 76, level: 48, branch: 26, gap: 10, widths: [3.5, 2.5, 2] };

/** The height of ideas stacked one over another, `gap` apart. */
export function mindHeight(ids, bands, gap) {
  return ids.reduce((sum, id) => sum + bands.get(id), 0) + gap * Math.max(0, ids.length - 1);
}

/** Traverse a checked tree iteratively, including chains deeper than the call stack. */
function visit(ids, tree, see) {
  const pending = ids.map(id => [id, 1]).reverse();
  while (pending.length) {
    const [id, depth] = pending.pop();
    see(id, depth);
    const children = tree.get(id) ?? [];
    for (let i = children.length - 1; i >= 0; i--) pending.push([children[i], depth + 1]);
  }
}

/** Stack from the leaves inwards. */
export function mindBands(tree, looks, centre, space = MIND_SPACE) {
  const order = [];
  visit(tree.get(centre) ?? [], tree, id => order.push(id));
  const bands = new Map();
  for (const id of order.reverse()) {
    bands.set(id, Math.max(looks.get(id).h, mindHeight(tree.get(id) ?? [], bands, space.gap)));
  }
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

/** The offsets on one side align a whole column to the largest box inside the preceding column. */
export function mindPlan(ids, tree, looks, bands, space = MIND_SPACE) {
  const widths = [0];
  visit(ids, tree, (id, depth) => { widths[depth] = Math.max(widths[depth] ?? 0, looks.get(id).w); });
  const offsets = [0, space.root];
  for (let d = 1; d < widths.length - 1; d++) offsets.push(offsets[d] + widths[d] + space.level);
  const reach = ids.length ? offsets[widths.length - 1] + widths.at(-1) : 0;
  return { ids, offsets, reach, height: mindHeight(ids, bands, space.branch) };
}

/** Work down the bands, centred on the parent. */
export function mindStack(ids, top, depth, side) {
  const { looks, bands, tree, offsets, at, edge, sign, space = MIND_SPACE } = side;
  const nextY = [];
  nextY[depth] = top;
  visit(ids, tree, (id, level) => {
    const d = level + depth - 1;
    const { w, h } = looks.get(id);
    const middle = nextY[d] + bands.get(id) / 2;
    const inner = edge + sign * offsets[d];
    at.set(id, { x: sign > 0 ? inner : inner - w, y: middle - h / 2, w, h, depth: d, sign });
    nextY[d + 1] = middle - mindHeight(tree.get(id) ?? [], bands, space.gap) / 2;
    nextY[d] += bands.get(id) + (d === 1 ? space.branch : space.gap);
  });
}

/** One-sided tree or balanced two-sided layout, in the same coordinate space. */
export function mindLayout(centre, mains, tree, looks, bothSides = true, space = MIND_SPACE) {
  const bands = mindBands(tree, looks, centre, space);
  const k = bothSides ? mindSplit(mains, bands) : mains.length;
  const right = mindPlan(mains.slice(0, k), tree, looks, bands, space);
  const left = mindPlan(mains.slice(k).reverse(), tree, looks, bands, space);
  const root = looks.get(centre);
  const tall = Math.max(root.h, right.height, left.height);
  const at = new Map([[centre, { x: left.reach, y: (tall - root.h) / 2, w: root.w, h: root.h, depth: 0, sign: 0 }]]);
  for (const [plan, sign, edge] of [[right, 1, left.reach + root.w], [left, -1, left.reach]]) {
    mindStack(plan.ids, (tall - plan.height) / 2, 1, { tree, looks, bands, at, sign, edge, space, offsets: plan.offsets });
  }
  return at;
}

export function mindTones(mains, tree) {
  const tones = new Map();
  mains.forEach((id, k) => visit([id], tree, (kid) => tones.set(kid, k)));
  return tones;
}

/** Points along a smooth curve from one point to another, leaving and arriving level. */
export function mindCurve([x0, y0], [x1, y1]) {
  const mid = (x0 + x1) / 2;
  const at = (t) => {
    const [a, b, c, d] = [(1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t ** 2, t ** 3];
    return [Math.round((a * x0 + (b + c) * mid + d * x1) * 10) / 10, Math.round(((a + b) * y0 + (c + d) * y1) * 10) / 10];
  };
  return Array.from({ length: 17 }, (_, k) => at(k / 16));
}

/** Where a main branch leaves the centre: on the ellipse's rim, on its side, a little toward the branch's height. */
export function mindRim(root, [, ty], sign) {
  const [cx, cy, a, b] = [root.x + root.w / 2, root.y + root.h / 2, root.w / 2, root.h / 2];
  const dy = Math.max(-b * 0.6, Math.min(b * 0.6, (ty - cy) * 0.3));
  return [cx + sign * a * Math.sqrt(1 - (dy / b) ** 2), cy + dy];
}

/** A filled outline around a run of points, as wide at each point as `widthAt(k)` says. */
export function mindTaper(points, widthAt) {
  const normal = (k) => {
    const [a, b] = [points[Math.max(0, k - 1)], points[Math.min(points.length - 1, k + 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  };
  const side = (sign) => points.map(([x, y], k) => {
    const [nx, ny] = normal(k);
    const half = (sign * widthAt(k)) / 2;
    return [Math.round((x + nx * half) * 10) / 10, Math.round((y + ny * half) * 10) / 10];
  });
  return [...side(1), ...side(-1).reverse()];
}
