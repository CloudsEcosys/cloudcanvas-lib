/**
 * What the scatter plot reckons beyond placing its points: the least-squares line and its r², the points that stand
 * far from it and the fit without them, a fixed jitter for points that overlap, and each point's error bars. Carried
 * in the bundle through scatter.mjs's FUNCTIONS.
 *
 * Fitting is done where the points are drawn: on a log axis, to the log of the values, so the line is straight on
 * the chart as it is drawn.
 */
import { axesAt, axesWhisker } from './axes.js';

/** The most a point may be jittered, as a share of each axis's length: small beside what it shows (Cleveland). */
export const SCAT_JITTER = { most: 0.05, given: 0.02 };

/** A value where it is drawn: its log in the axis's base, or itself on a linear axis. */
export function scatPlain(value, base) {
  return base ? Math.log(value) / Math.log(base) : value;
}

/** A drawn place back to a value: the base to its power on a log axis, or itself. */
export function scatBack(value, base) {
  return base ? base ** value : value;
}

/** The least-squares line of y on x through pairs: its slope, intercept, r², the residuals' standard deviation, and the span of x. Null under 3 pairs, or with no spread in x or y. */
export function scatFit(pairs) {
  const n = pairs.length;
  if (n < 3) return null;
  const [mx, my] = [0, 1].map((k) => pairs.reduce((sum, pair) => sum + pair[k], 0) / n);
  const sxx = pairs.reduce((sum, [x]) => sum + (x - mx) ** 2, 0);
  const syy = pairs.reduce((sum, [, y]) => sum + (y - my) ** 2, 0);
  const sxy = pairs.reduce((sum, [x, y]) => sum + (x - mx) * (y - my), 0);
  if (!(sxx > 1e-12) || !(syy > 1e-12)) return null;
  const slope = sxy / sxx;
  const rest = Math.max(0, syy - slope * sxy);
  const xs = pairs.map(([x]) => x);
  return { slope, intercept: my - slope * mx, n, r2: (sxy * sxy) / (sxx * syy), s: Math.sqrt(rest / (n - 2)), lo: Math.min(...xs), hi: Math.max(...xs) };
}

/** The line's two ends, in values: at the least and the greatest x of the points, never past them. */
export function scatTrend(fit, log) {
  return [fit.lo, fit.hi].map((x) => [scatBack(x, log.x), scatBack(fit.intercept + fit.slope * x, log.y)]);
}

/** The points more than 2 standard deviations of the residuals off the line (with 4 points or more). */
export function scatOutliers(points, fit, log) {
  if (!fit || fit.n < 4 || !(fit.s > 0)) return new Set();
  const off = (p) => Math.abs(scatPlain(p.y, log.y) - (fit.intercept + fit.slope * scatPlain(p.x, log.x))) / fit.s;
  return new Set(points.filter((p) => off(p) >= 2));
}

/** When the drawn line is fitted through outliers: a note naming them, with the r² (and on linear axes the slope) of the line fitted without them. */
export function scatFitNote(points, fitted, outliers, log) {
  if (!fitted || !outliers.size) return [];
  const names = [...outliers].map((p) => p.item.title);
  const [list, them] = names.length > 1 ? [`${names.slice(0, -1).join(', ')} and ${names.at(-1)}`, 'them'] : [names[0], 'it'];
  const without = scatFit(points.filter((p) => !outliers.has(p)).map((p) => [scatPlain(p.x, log.x), scatPlain(p.y, log.y)]));
  if (!without) return [`The least-squares line includes ${list}; without ${them}, no line can be fitted.`];
  const slope = log.x || log.y ? '' : ` and the slope ${without.slope.toFixed(2)} (${fitted.slope.toFixed(2)} with ${them})`;
  return [`The least-squares line includes ${list}; fitted without ${them}, r² = ${without.r2.toFixed(2)}${slope}.`];
}

/** A number from 0 to 1 that a text always gives (FNV-1a): a fixed jitter, the same on every drawing. */
export function scatHash(text) {
  let h = 2166136261;
  for (const c of String(text)) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0;
  return h / 4294967296;
}

/** The share of each axis to jitter by: none, the usual 2% for `true`, or the share given, never past 5%. */
export function scatJitterShare(given) {
  if (given === true || given === 'true') return SCAT_JITTER.given;
  const share = Number(given);
  return Number.isFinite(share) && share > 0 ? Math.min(SCAT_JITTER.most, share) : 0;
}

/** How far a point is moved across and up: fixed by its id, within the share of the plot's width and height. */
export function scatJitter(id, share, plot) {
  if (!share) return [0, 0];
  return [(scatHash(`${id}:x`) * 2 - 1) * share * plot.w, (scatHash(`${id}:y`) * 2 - 1) * share * plot.h];
}

/** The trend line, dashed across the points' span. */
export function scatTrendLine(ends, scales, plot) {
  return { t: 'line', points: ends.map(([x, y]) => [axesAt(scales.x, x, plot, 'x'), axesAt(scales.y, y, plot, 'y')]), tone: 'ink', width: 1.5, dash: 'dashed', corner: 0 };
}

/** Each point's error bars, in its series' tone: across for `xError`, up and down for `yError`, cut at the plot's edge, moved with its point. */
export function scatWhiskers(placed, scales, plot) {
  const place = (scale, value, along) => axesAt(scale, Math.min(Math.max(value, scale.lo), scale.hi), plot, along);
  return placed.flatMap(({ p, x, y, dx, dy }) => [
    ...(p.ex > 0 ? axesWhisker(y, place(scales.x, p.x - p.ex, 'x') + dx, place(scales.x, p.x + p.ex, 'x') + dx, 'x', p.s) : []),
    ...(p.ey > 0 ? axesWhisker(x, place(scales.y, p.y - p.ey, 'y') + dy, place(scales.y, p.y + p.ey, 'y') + dy, 'y', p.s) : [])
  ]);
}

export const FUNCTIONS = [scatPlain, scatBack, scatFit, scatTrend, scatOutliers, scatFitNote, scatHash, scatJitterShare, scatJitter, scatTrendLine, scatWhiskers];

export const CONSTANTS = { SCAT_JITTER };
