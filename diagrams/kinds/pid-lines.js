/**
 * The P&ID's lines, ANSI/ISA-5.1 (`./pid.mjs` routes them): each kind of line, its stroke, and the mark it carries
 * along its runs. A line's marks are `poly` and `dot` shapes after its stroke; its number stands over its longest run.
 */
import { TYPE, textWidth } from '../scene.js';
import { fieldOf } from '../layout.js';

/** Each kind of line: its stroke, its ends, the mark repeated along it, and what ISA 5.1 calls it. Signals are thin but in full ink, to read at 0.46. */
export const PID_LINES = {
  process: { width: 4, tone: 'ink', ends: ['none', 'arrow'], mark: '', about: 'process flow line: thick, a flow arrow at its end' },
  connection: { width: 2, tone: 'ink', mark: '', about: 'instrument supply or connection to the process (impulse line): thin' },
  pneumatic: { width: 2, tone: 'ink', mark: 'slashes', about: 'pneumatic signal: pairs of slashes //' },
  electric: { width: 2, tone: 'ink', dash: 'dashed', mark: '', about: 'electric signal: dashed' },
  hydraulic: { width: 2, tone: 'ink', mark: 'ell', about: 'hydraulic signal: L marks' },
  capillary: { width: 2, tone: 'ink', mark: 'cross', about: 'capillary tube of a filled system: X marks' },
  electromagnetic: { width: 2, tone: 'ink', mark: 'wave', about: 'electromagnetic or sonic signal, guided: a wave on the line' },
  data: { width: 2, tone: 'ink', mark: 'ring', about: 'internal system link, software or data link: small circles' },
  mechanical: { width: 2, tone: 'ink', mark: 'target', about: 'mechanical link: a dot in a circle' }
};

/** Other names a line may be given, read as the kind they stand for. */
export const PID_LINE_ALIASES = { signal: 'electric', electrical: 'electric', impulse: 'connection', sonic: 'electromagnetic', software: 'data' };

/** Whether a symbol is an instrument's. */
export function pidIsInstrument(name) {
  return /^instrument/.test(name ?? '');
}

/** What kind of line a link is: its own `line` (or an alias of one), else process between two pieces of the process, else electric. */
export function pidLineOf(link, names) {
  const own = String(fieldOf(link, 'line', '')).toLowerCase();
  if (PID_LINES[own]) return own;
  if (PID_LINE_ALIASES[own]) return PID_LINE_ALIASES[own];
  return pidIsInstrument(names.get(link.from)) || pidIsInstrument(names.get(link.to)) ? 'electric' : 'process';
}

/** One mark at (x, y) on a level (`flat`) or upright run: drawn across the line, the same whichever way it runs. */
export function pidMark(mark, x, y, flat, tone) {
  const at = ([u, v]) => (flat ? [x + u, y + v] : [x - v, y - u]);
  const stroke = (points) => ({ t: 'poly', points: points.map(at), width: 2, tone });
  if (mark === 'slashes') return [-4, 4].map((d) => stroke([[d - 3, 6], [d + 3, -6]]));
  if (mark === 'cross') return [stroke([[-5, -5], [5, 5]]), stroke([[-5, 5], [5, -5]])];
  if (mark === 'ell') return [stroke([[0, 0], [0, 9], [5, 9]])];
  if (mark === 'wave') return [stroke(Array.from({ length: 13 }, (_, k) => [k * 2 - 12, -5 * Math.sin((Math.PI * (k * 2 - 12)) / 12)]))];
  const [cx, cy] = at([0, 0]);
  if (mark === 'ring') return [{ t: 'dot', x: cx, y: cy, r: 4.5, tone }, { t: 'dot', x: cx, y: cy, r: 2.8, tone: 'panel' }];
  if (mark === 'target') return [{ t: 'dot', x: cx, y: cy, r: 5.5, tone }, { t: 'dot', x: cx, y: cy, r: 3.8, tone: 'panel' }, { t: 'dot', x: cx, y: cy, r: 1.8, tone }];
  return [];
}

/** A line's marks: along each run long enough to carry them, one about every 90 units. */
export function pidMarks(points, mark, tone) {
  const shapes = [];
  for (let k = 1; k < points.length && mark; k += 1) {
    const [[x0, y0], [x1, y1]] = [points[k - 1], points[k]];
    const length = Math.abs(x1 - x0) + Math.abs(y1 - y0);
    const count = length < 40 ? 0 : Math.max(1, Math.floor(length / 90));
    for (let n = 0; n < count; n += 1) shapes.push(...pidMark(mark, x0 + ((x1 - x0) * (n + 0.5)) / count, y0 + ((y1 - y0) * (n + 0.5)) / count, y0 === y1, tone));
  }
  return shapes;
}

/**
 * A line's number: over (else under) the middle of a level run, or beside an upright one (right, else left), the
 * longest run first (level before upright) whose words keep clear of what `taken` holds (boxes, runs of line, the
 * numbers before); they are added to it.
 */
export function pidNumber(points, text, taken = []) {
  if (!text) return [];
  const runs = points.slice(1).map((p, k) => [points[k], p]).map(([a, b]) => ({ a, b, flat: a[1] === b[1], length: Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]) }))
    .filter((run) => run.length >= 20).sort((p, q) => Number(q.flat) - Number(p.flat) || q.length - p.length);
  const [w, h] = [textWidth(text, TYPE.text), TYPE.text + 2];
  const spots = (run) => {
    const [mx, my] = [(run.a[0] + run.b[0]) / 2, (run.a[1] + run.b[1]) / 2];
    if (run.flat) return [my - 8 - h, my + 8].map((y) => ({ x: mx, anchor: 'middle', rect: { x: mx - w / 2, y, w, h } }));
    return [[mx + 10, 'start', mx + 10], [mx - 10, 'end', mx - 10 - w]].map(([x, anchor, left]) => ({ x, anchor, rect: { x: left, y: my - h / 2, w, h } }));
  };
  const clear = ({ rect: q }) => !taken.some((r) => q.x - 4 < r.x + r.w && r.x < q.x + q.w + 4 && q.y - 4 < r.y + r.h && r.y < q.y + q.h + 4);
  const all = runs.flatMap(spots);
  const spot = all.find(clear) ?? all[0];
  if (!spot) return [];
  taken.push(spot.rect);
  return [{ t: 'text', x: spot.x, y: spot.rect.y + TYPE.text * 0.85, text, size: TYPE.text, anchor: spot.anchor }];
}

/** One routed line as shapes: its stroke in its kind's style, its marks, and its number (kept clear of `taken`). */
export function pidLineShapes(points, line, label, taken = []) {
  const style = PID_LINES[line] ?? PID_LINES.electric;
  const stroke = { t: 'line', points, corner: 0, width: style.width, tone: style.tone, ...(style.dash ? { dash: style.dash } : {}), ...(style.ends ? { ends: style.ends } : {}) };
  return [stroke, ...pidMarks(points, style.mark, style.tone), ...pidNumber(points, label, taken)];
}
