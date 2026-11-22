/**
 * The block diagram's words: the sign of each input of a summing junction, bold beside its arrowhead; each signal's
 * name beside its arrow; each junction's name beside its circle; and the input, the output and each disturbance
 * written bare at the ends of their arrows. Part of the block kind (`block.mjs` carries these in its FUNCTIONS).
 */
import { midOf, TYPE, textWidth } from '../scene.js';
import { routeClear } from './route.js';

/** A sign's type size; the room between words and their line; how far words keep off other things; the steps along a run words try, middle first. */
const BLK_WORDS = { sign: 24, beside: 5, clear: 6, tries: [0.5, 0.35, 0.65, 0.2, 0.8, 0, 1] };

export { BLK_WORDS };

/** The box words take at a type size. */
export function blkWordSize(text, size = TYPE.text) {
  return { w: Math.round(textWidth(text, size) + 4), h: size + 3 };
}

/** Words centred in their box. */
export function blkWordAt(box, text, size = TYPE.text) {
  return { t: 'text', x: box.x + box.w / 2, y: box.y + box.h / 2 + size * 0.35, text, size, anchor: 'middle' };
}

/** Whether words in `box` stand clear of every line and every box given. */
export function blkClear(box, lines, boxes) {
  const m = BLK_WORDS.clear;
  const near = (b) => box.x < b.x + b.w + m && box.x + box.w > b.x - m && box.y < b.y + b.h + m && box.y + box.h > b.y - m;
  return !boxes.some(near) && lines.every((line) => routeClear(line, [box], 3));
}

/**
 * The boxes beside a line where words of `size` could stand: on each run, the longest first, middle first, clear of
 * its bends and its arrowhead; over then under a level run, left then right of an upright one.
 */
export function blkSpots(points, size) {
  const length = ([[x0, y0], [x1, y1]]) => Math.hypot(x1 - x0, y1 - y0);
  const runs = points.slice(1).map((end, k) => [points[k], end, k]).sort((p, q) => length(q) - length(p));
  const g = BLK_WORDS.beside;
  return runs.flatMap(([[x0, y0], [x1, y1], k]) => {
    const [level, len] = [Math.abs(y1 - y0) < 0.5, Math.hypot(x1 - x0, y1 - y0)];
    const half = (level ? size.w : size.h) / 2 + BLK_WORDS.clear;
    const room = len - 2 * half - (k === points.length - 2 ? 14 : 0);
    if (room < 0) return [];
    return BLK_WORDS.tries.flatMap((t) => {
      const [x, y] = [x0 + ((x1 - x0) * (half + room * t)) / len, y0 + ((y1 - y0) * (half + room * t)) / len];
      const sides = level ? [[x - size.w / 2, y - g - size.h], [x - size.w / 2, y + g]] : [[x - g - size.w, y - size.h / 2], [x + g, y - size.h / 2]];
      return sides.map(([bx, by]) => ({ x: bx, y: by, ...size }));
    });
  });
}

/**
 * The sign of each signal into a summing junction, bold beside its arrowhead: above a level arrow (below one that
 * enters under the junction's middle, so stacked signs keep apart), left of an upright one.
 */
export function blkSigns(links, routes, ctx, at) {
  return links.flatMap((link, k) => {
    if (ctx.roles.get(link.to) !== 'sum') return [];
    const [[px, py], [x, y]] = routes[k].points.slice(-2);
    const sign = /^[-−]/.test(String(link.fields?.sign ?? '').trim()) ? '−' : '+';
    const low = y > at.get(link.to).y + at.get(link.to).h / 2 + 0.5;
    const [sx, sy] = Math.abs(px - x) < 0.5 ? [x - 8, py > y ? y + 22 : y - 6] : [x - 6, low ? y + 22 : y - 8];
    return [{ t: 'text', x: sx, y: sy, text: sign, size: BLK_WORDS.sign, weight: 700, anchor: 'end' }];
  });
}

/** The room a sign takes, so words keep off it. */
export function blkSignBox(sign) {
  const s = BLK_WORDS.sign;
  return { x: sign.x - s * 0.7, y: sign.y - s * 0.8, w: s * 0.7, h: s * 0.8 };
}

/** Each summing junction's name, small, beside its circle where no line, sign or word stands: under it, else over it; centred, else to one side. */
export function blkSumNames(items, at, lines, taken, ctx) {
  const named = items.filter((item) => ctx.roles.get(item.id) === 'sum' && at.has(item.id) && item.title && item.title !== item.id);
  return named.map((item) => {
    const [box, size, g] = [at.get(item.id), blkWordSize(item.title, TYPE.small), BLK_WORDS.beside];
    const xs = [box.x + box.w / 2 - size.w / 2, box.x + box.w / 2 + g, box.x + box.w / 2 - g - size.w];
    const spots = [box.y + box.h + g, box.y - g - size.h].flatMap((y) => xs.map((x) => ({ x, y, ...size })));
    const spot = spots.find((one) => blkClear(one, lines, taken.filter((other) => other !== box))) ?? spots[0];
    taken.push(spot);
    return blkWordAt(spot, item.title, TYPE.small);
  });
}

/** Each signal's name beside its arrow, at body size, clear of the lines (`lines` besides the signals'), the boxes given and each other. */
export function blkWords(links, routes, lines, taken) {
  const all = [...routes.map((route) => route.points), ...lines];
  return routes.flatMap((route, k) => {
    if (!links[k].label) return [];
    const size = blkWordSize(links[k].label);
    const [mx, my] = midOf(route.points);
    const spot = blkSpots(route.points, size).find((one) => blkClear(one, all, taken)) ?? { x: mx - size.w / 2, y: my - BLK_WORDS.beside - size.h, ...size };
    taken.push(spot);
    return [blkWordAt(spot, links[k].label)];
  });
}

/**
 * An input, output or disturbance written bare at the end of its arrow (the input before it, the output past its
 * arrowhead, a disturbance over it), over a clear area that stands for its card.
 */
export function blkEndShapes(item, box, role) {
  const g = 2 * BLK_WORDS.beside;
  const [anchor, x] = { input: ['end', box.x + box.w - g], output: ['start', box.x + g], disturbance: ['middle', box.x + box.w / 2] }[role];
  const words = { t: 'text', x, y: box.y + box.h / 2 + TYPE.text * 0.35, text: item.title, size: TYPE.text, anchor };
  return [...(item.card ? [{ t: 'area', ...box, fill: 0, stroke: false, r: 0, ref: item.id }] : []), words];
}
