/**
 * The block diagram's feedback path and junctions: the blocks of the feedback path (H(s)) in rows beneath the forward
 * path, their signals running right to left; the point a signal enters a block or a summing junction at; and the cross
 * some textbooks draw inside a junction. Part of the block kind (`block.mjs` carries these in its FUNCTIONS).
 */

/** Sizes: from the forward path down to the first row of the feedback path, between its blocks, between its rows, a signal's room round them. */
const BLK_PATH = { under: 46, gap: 60, nest: 22, margin: 24 };

export { BLK_PATH };

/** The point a signal enters a box at, by its port: on the edge, or on the circle of a junction. */
export function blkEntry(box, port, round) {
  const [cx, cy, r] = [box.x + box.w / 2, box.y + box.h / 2, box.w / 2];
  const inset = (d) => (round ? r - Math.sqrt(Math.max(0, r * r - d * d)) : 0);
  if (port.side === 'top') return [port.at, box.y + inset(port.at - cx)];
  if (port.side === 'bottom') return [port.at, box.y + box.h - inset(port.at - cx)];
  return [box.x + inset(port.at - cy), port.at];
}

/** The blocks of the feedback path in chains, each in signal order: one no other of them feeds first, then on through those it feeds. */
export function blkChains(path, links) {
  const ids = new Set(path.map((item) => item.id));
  const next = (id) => links.find((link) => link.from === id && ids.has(link.to))?.to;
  const fed = new Set(links.filter((link) => ids.has(link.from) && ids.has(link.to)).map((link) => link.to));
  const [chains, seen] = [[], new Set()];
  for (const item of [...path.filter((one) => !fed.has(one.id)), ...path]) {
    const chain = [];
    for (let id = item.id; id && !seen.has(id); id = next(id)) [seen.add(id), chain.push(id)];
    if (chain.length) chains.push(chain);
  }
  return chains;
}

/** The forward items (`has`) a chain of the feedback path is fed from and feeds back into, where it has them. */
export function blkChainEnds(chain, links, has) {
  const from = links.find((link) => link.to === chain[0] && has(link.from))?.from;
  return { from, to: links.find((link) => link.from === chain.at(-1) && has(link.to))?.to };
}

/** How wide and tall a chain's row is. */
export function blkChainSize(chain, ctx) {
  const sizes = chain.map((id) => ctx.sizes.get(id));
  return { w: sizes.reduce((sum, s) => sum + s.w, 0) + (chain.length - 1) * BLK_PATH.gap, h: Math.max(...sizes.map((s) => s.h)), sizes };
}

/** Where a chain's signal leaves the forward path (the start of the gap after its source, its runs spread in it) and comes back (its target's middle), where it has them. */
export function blkChainXs(chain, links, frame, ctx) {
  const { from, to } = blkChainEnds(chain, links, (id) => frame.at.has(id));
  return { out: from ? frame.gapStart(ctx.col.get(from) + 1) : NaN, back: to ? frame.at.get(to).x + frame.at.get(to).w / 2 : NaN };
}

/**
 * One chain of the feedback path in a row from `top`, in signal order right to left: centred between where its signal
 * leaves the forward path and comes back, kept left of the one and right of the other. @returns the row's bottom
 */
export function blkRow(chain, links, frame, ctx, top, out) {
  const { w, h, sizes } = blkChainSize(chain, ctx);
  const xs = blkChainXs(chain, links, frame, ctx);
  const ends = [xs.out, xs.back].filter(Number.isFinite);
  let right = (ends.length ? (Math.min(...ends) + Math.max(...ends)) / 2 : w / 2) + w / 2;
  if (Number.isFinite(xs.out)) right = Math.min(right, xs.out);
  if (Number.isFinite(xs.back)) right = Math.max(right, xs.back + BLK_PATH.margin + w);
  chain.forEach((id, k) => [out.at.set(id, { x: right - sizes[k].w, y: top + (h - sizes[k].h) / 2, ...sizes[k] }), out.tops.set(id, top), right -= sizes[k].w + BLK_PATH.gap]);
  return top + h;
}

/** The room a gap must gain so each chain fits between where its signal leaves the forward path and comes back. */
export function blkRoom(chains, links, frame, ctx) {
  const room = new Map();
  for (const chain of chains) {
    const [xs, { from }] = [blkChainXs(chain, links, frame, ctx), blkChainEnds(chain, links, (id) => frame.at.has(id))];
    const short = blkChainSize(chain, ctx).w + BLK_PATH.margin - (xs.out - xs.back);
    if (short > 0) room.set(ctx.col.get(from) + 1, Math.max(room.get(ctx.col.get(from) + 1) ?? 0, 2 * short));
  }
  return room;
}

/**
 * The return paths beneath the forward path, the shortest loop nearest it: each unity feedback a level of its own, each
 * chain of the feedback path a row. @returns the feedback path's boxes and each one's row top, and each unity feedback's level
 */
export function blkReturns(chains, links, frame, ctx) {
  const has = (id) => frame.at.has(id);
  const span = (ends) => (ends.from !== undefined && ends.to !== undefined ? ctx.col.get(ends.from) - ctx.col.get(ends.to) : Infinity);
  const unity = links.filter((link) => has(link.from) && has(link.to) && ctx.col.get(link.to) <= ctx.col.get(link.from)).map((link) => ({ link, span: span(link) }));
  const rows = chains.map((chain) => ({ chain, span: span(blkChainEnds(chain, links, has)) }));
  const out = { at: new Map(), tops: new Map(), levels: new Map() };
  let top = ctx.bottom + BLK_PATH.under;
  for (const one of [...unity, ...rows].sort((p, q) => p.span - q.span)) {
    if (one.link) [out.levels.set(one.link, top), top += BLK_PATH.nest];
    else top = blkRow(one.chain, links, frame, ctx, top, out) + BLK_PATH.nest;
  }
  return out;
}

/** A signal from the forward path into the feedback path: down in the gap after its source, into the right side of its block, running left (over the row and down beside it, when the gap stands left of the block). */
export function blkIntoPath(link, frame, ctx) {
  const [a, h] = [frame.at.get(link.from), ctx.path.get(link.to)];
  const [start, y, gap] = [[a.x + a.w, a.y + a.h / 2], h.y + h.h / 2, ctx.col.get(link.from) + 1];
  const [x, right] = [frame.gapX(gap), h.x + h.w];
  if (frame.gapStart(gap) >= right) return { points: [start, [x, start[1]], [x, y], [right, y]], ups: [{ gap, k: 1 }] };
  const [over, beside] = [ctx.tops.get(link.to) - BLK_PATH.margin / 2, right + BLK_PATH.margin];
  return { points: [start, [x, start[1]], [x, over], [beside, over], [beside, y], [right, y]], ups: [{ gap, k: 1 }] };
}

/**
 * A signal out of the feedback path: on along its row into the next block of the path, or left beneath its target and up
 * into it (else in at its left side, up the gap before it); over the row first when its target stands right of the block.
 */
export function blkOutOfPath(link, port, frame, ctx) {
  const h = ctx.path.get(link.from);
  const [start, next] = [[h.x, h.y + h.h / 2], ctx.path.get(link.to)];
  if (next && Math.abs(next.y + next.h / 2 - start[1]) < 0.5) return { points: [start, [next.x + next.w, start[1]]], ups: [] };
  if (next) return { points: [start, [start[0] - BLK_PATH.gap / 2, start[1]], [start[0] - BLK_PATH.gap / 2, next.y + next.h / 2], [next.x + next.w, next.y + next.h / 2]], ups: [] };
  const end = blkEntry(frame.at.get(link.to), port, ctx.roles.get(link.to) === 'sum');
  const [gap, bottom] = [ctx.col.get(link.to), port.side === 'bottom'];
  const x = bottom ? end[0] : frame.gapX(gap);
  const tail = bottom ? [end] : [[x, end[1]], end];
  if (x <= h.x - BLK_PATH.margin) return { points: [start, [x, start[1]], ...tail], ups: bottom ? [] : [{ gap, k: 1 }] };
  const [aside, over] = [h.x - BLK_PATH.margin, ctx.tops.get(link.from) - BLK_PATH.margin / 2];
  return { points: [start, [aside, start[1]], [aside, over], [x, over], ...tail], ups: [] };
}

/** The cross some textbooks draw inside a summing junction. */
export function blkCross(box) {
  const [cx, cy, d] = [box.x + box.w / 2, box.y + box.h / 2, (box.w / 2) * Math.SQRT1_2];
  return [[[cx - d, cy - d], [cx + d, cy + d]], [[cx - d, cy + d], [cx + d, cy - d]]].map((points) => ({ t: 'poly', points, tone: 'line', width: 1.5 }));
}
