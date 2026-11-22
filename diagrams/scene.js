/**
 * A diagram's scene, and the one renderer that draws every kind of diagram. Richard, 2026-11-20, in Prime
 * Architecture: "It would be nice if we could have the tools/modules/components for all of the following: so,
 * Workflow Diagrams, Decision Trees, Swimlane Charts, … and 3D plots".
 *
 * A kind's `draw(input)` answers a scene: `{ w, h, shapes }`, in the diagram's own units (1 = one canvas
 * pixel at zoom 1), with (0, 0) at its top-left. Shapes are plain data, and these are all there are:
 *
 *   box    { t:'box', x, y, w, h, title, sub?, over?, italic?, rows?, shape?, tone?, dash?, ref?, align? }
 *          a node. shape: rect (default) | round | pill | diamond | ellipse | circle | parallelogram | cylinder |
 *          hexagon | note | doc | actor | cloud | folder. over: a small line above the title («interface», a
 *          keyword). italic: the title in italics (an abstract class). rows: compartments under the title, each a
 *          list of lines (a UML class, an ERD table); a line is words, or { text, italic?, underline? }.
 *          align: 'middle' (default) or 'start' for the rows' text. dash: 'dashed' | 'dotted' outline (a vacant post).
 *   line   { t:'line', points:[[x,y],…], ends?:[start, end], dash?, width?, tone?, label?, curve?, corner? }
 *          a connector. ends: none | arrow | open | triangle | otriangle | diamond | odiamond | dot | bar |
 *          one | many | zero-one | zero-many | one-many (crow's foot). curve: a smooth curve through the
 *          points instead of straight runs. corner: radius of the bends (default 6, 0 for sharp).
 *   area   { t:'area', x, y, w, h, title?, side?:'top'|'left', tone?, fill?, dash?, r?, stroke?, ref? }
 *          a region: a lane, a group, a boundary, a bar. fill: 0 to 1, how much of its tone fills it.
 *          stroke: false draws it with no outline (a progress fill, a shaded band).
 *   text   { t:'text', x, y, text, size?, anchor?:'start'|'middle'|'end', weight?, tone?, rotate?, muted?, italic?, underline? }
 *   plate  { t:'plate', x, y, text, tone?, ref? }   words on a dark plate, centred on (x, y): a label placed by the kind
 *   poly   { t:'poly', points:[[x,y],…], tone?, fill?, closed?, width?, dash?, ref? }
 *   arc    { t:'arc', cx, cy, r, r0?, a0, a1, tone?, label?, ref? }   a wedge (radians, clockwise from 12 o'clock)
 *   symbol { t:'symbol', name, x, y, w, h, rotate?, tone?, label?, ref? }   a named symbol (`symbols.mjs`)
 *   dot    { t:'dot', x, y, r?, shape?:'circle'|'square'|'diamond'|'triangle', tone?, ring?, opacity?, ref? }
 *          ring: a dark outline, so dots that overlap stay apart. opacity: 0.1 to 1, so dots under dots show.
 *
 * tone: a colour by name (`TONES`) or a series number (0, 1, 2 … go round the six line colours). A shape with a
 * `ref` stands for a card: pressing it takes the person to that card. Every function here is pure, so the same
 * source runs in Node (tests, previews) and in the page, where `bundle.mjs` carries every function and constant of
 * the library in one closure (so they call each other by name, as they do here through their imports).
 */
import { SYMBOLS } from './symbols.js';

/** The colours: the person's six line colours (`session/edges/shape.mjs`), then the ink and panels of the dark look. */
export const TONES = {
  blue: '#6d8fd6', green: '#8fd4a8', amber: '#e0b25c', red: '#f08c8c', violet: '#b79cf0', grey: '#8d939e',
  ink: '#e6e9ef', muted: '#9aa3b2', line: '#8fa3c7', panel: '#151b26', edge: '#3a4558', ground: '#0f1320'
};

/** The sizes of type: legible at the zoom the person works at (about 0.46). */
export const TYPE = { title: 18, text: 15, small: 13, line: 1.3 };

/** A colour for a tone: a name, a series number, or the fallback. */
export function toneOf(tone, fallback = 'line') {
  const series = ['blue', 'green', 'amber', 'red', 'violet', 'grey'];
  if (typeof tone === 'number' && Number.isFinite(tone)) return TONES[series[((Math.round(tone) % 6) + 6) % 6]];
  return TONES[tone] ?? (/^#[0-9a-f]{6}$/i.test(tone ?? '') ? tone : TONES[fallback]);
}

/** Text made safe for SVG. */
export function esc(text) {
  return String(text ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

/** A number for SVG: whole tenths. */
export function num(n) {
  return String(Math.round((Number(n) || 0) * 10) / 10);
}

/** About how wide a run of text is, at a size. */
export function textWidth(text, size) {
  return String(text ?? '').length * size * 0.56;
}

/** Text broken into lines no wider than a width (a word longer than the width stands on its own), at most `most` lines. */
export function wrap(text, width, size, most = 6) {
  const lines = [];
  for (const para of String(text ?? '').split('\n')) {
    let line = '';
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (line && textWidth(next, size) > width) [lines[lines.length], line] = [line, word];
      else line = next;
    }
    lines.push(line);
  }
  const kept = lines.slice(0, most);
  if (lines.length > most) kept[most - 1] = `${kept[most - 1].replace(/\s*\S*$/, '')}…`;
  return kept;
}

/** Lines of text as SVG, the first baseline at y. */
export function textLines(lines, x, y, { size = 15, anchor = 'middle', weight = 400, color, rotate = 0, italic = false, underline = false } = {}) {
  const spans = lines.map((line, k) => `<tspan x="${num(x)}" dy="${k === 0 ? 0 : num(size * TYPE.line)}">${esc(line)}</tspan>`).join('');
  const turn = rotate ? ` transform="rotate(${num(rotate)} ${num(x)} ${num(y)})"` : '';
  const style = `${italic ? ' font-style="italic"' : ''}${underline ? ' text-decoration="underline"' : ''}`;
  return `<text x="${num(x)}" y="${num(y)}" font-size="${num(size)}" font-weight="${weight}" text-anchor="${anchor}" fill="${color}"${style}${turn}>${spans}</text>`;
}

/** The attributes that make a shape stand for a card. */
export function refOf(s) {
  return s.ref ? ` data-ref="${esc(s.ref)}" class="cc-ref"` : '';
}

/** The outline of a node's shape, as an SVG element string. */
export function outlineOf(s, stroke, fill) {
  const [x, y, w, h] = [s.x, s.y, s.w, s.h].map(Number);
  const dash = { dashed: ' stroke-dasharray="8 5"', dotted: ' stroke-dasharray="1.5 4.5" stroke-linecap="round"' }[s.dash] ?? '';
  const paint = `fill="${fill}" stroke="${stroke}" stroke-width="2"${dash}`;
  const p = (points) => `<polygon points="${points.map(([a, b]) => `${num(a)},${num(b)}`).join(' ')}" ${paint}/>`;
  const shapes = {
    rect: () => `<rect x="${num(x)}" y="${num(y)}" width="${num(w)}" height="${num(h)}" rx="3" ${paint}/>`,
    round: () => `<rect x="${num(x)}" y="${num(y)}" width="${num(w)}" height="${num(h)}" rx="12" ${paint}/>`,
    pill: () => `<rect x="${num(x)}" y="${num(y)}" width="${num(w)}" height="${num(h)}" rx="${num(h / 2)}" ${paint}/>`,
    ellipse: () => `<ellipse cx="${num(x + w / 2)}" cy="${num(y + h / 2)}" rx="${num(w / 2)}" ry="${num(h / 2)}" ${paint}/>`,
    circle: () => `<circle cx="${num(x + w / 2)}" cy="${num(y + h / 2)}" r="${num(Math.min(w, h) / 2)}" ${paint}/>`,
    diamond: () => p([[x + w / 2, y], [x + w, y + h / 2], [x + w / 2, y + h], [x, y + h / 2]]),
    parallelogram: () => p([[x + h * 0.3, y], [x + w, y], [x + w - h * 0.3, y + h], [x, y + h]]),
    hexagon: () => p([[x + h * 0.3, y], [x + w - h * 0.3, y], [x + w, y + h / 2], [x + w - h * 0.3, y + h], [x + h * 0.3, y + h], [x, y + h / 2]]),
    note: () => p([[x, y], [x + w - 14, y], [x + w, y + 14], [x + w, y + h], [x, y + h]]),
    doc: () => `<path d="M${num(x)} ${num(y)}H${num(x + w)}V${num(y + h - 8)}Q${num(x + w * 0.75)} ${num(y + h - 20)} ${num(x + w / 2)} ${num(y + h - 8)}T${num(x)} ${num(y + h - 8)}Z" ${paint}/>`,
    cylinder: () => `<path d="M${num(x)} ${num(y + 9)}A${num(w / 2)} 9 0 0 1 ${num(x + w)} ${num(y + 9)}V${num(y + h - 9)}A${num(w / 2)} 9 0 0 1 ${num(x)} ${num(y + h - 9)}Z" ${paint}/><path d="M${num(x)} ${num(y + 9)}A${num(w / 2)} 9 0 0 0 ${num(x + w)} ${num(y + 9)}" fill="none" stroke="${stroke}" stroke-width="2"/>`,
    folder: () => `<path d="M${num(x)} ${num(y + 10)}V${num(y)}H${num(x + w * 0.35)}L${num(x + w * 0.42)} ${num(y + 10)}H${num(x + w)}V${num(y + h)}H${num(x)}Z" ${paint}/>`,
    cloud: () => `<path d="M${num(x + w * 0.25)} ${num(y + h * 0.85)}C${num(x - w * 0.05)} ${num(y + h * 0.85)} ${num(x)} ${num(y + h * 0.4)} ${num(x + w * 0.22)} ${num(y + h * 0.4)}C${num(x + w * 0.22)} ${num(y)} ${num(x + w * 0.62)} ${num(y)} ${num(x + w * 0.65)} ${num(y + h * 0.25)}C${num(x + w * 0.85)} ${num(y + h * 0.05)} ${num(x + w * 1.02)} ${num(y + h * 0.35)} ${num(x + w * 0.9)} ${num(y + h * 0.55)}C${num(x + w * 1.05)} ${num(y + h * 0.75)} ${num(x + w * 0.9)} ${num(y + h * 0.9)} ${num(x + w * 0.75)} ${num(y + h * 0.85)}Z" ${paint}/>`,
    actor: () => `<g fill="none" stroke="${stroke}" stroke-width="2"><circle cx="${num(x + w / 2)}" cy="${num(y + 9)}" r="9"/><path d="M${num(x + w / 2)} ${num(y + 18)}V${num(y + h * 0.62)}M${num(x + w / 2 - 14)} ${num(y + 28)}H${num(x + w / 2 + 14)}M${num(x + w / 2)} ${num(y + h * 0.62)}L${num(x + w / 2 - 12)} ${num(y + h * 0.95)}M${num(x + w / 2)} ${num(y + h * 0.62)}L${num(x + w / 2 + 12)} ${num(y + h * 0.95)}"/></g>`
  };
  return (shapes[s.shape] ?? shapes.rect)();
}

/** A node: its outline, its title (and sub-line), and its compartments. An actor's name stands under it. */
export function boxSvg(s) {
  const stroke = toneOf(s.tone, 'line');
  const fill = s.shape === 'actor' ? 'none' : `${TONES.panel}`;
  const [x, y, w, h] = [s.x, s.y, s.w, s.h].map(Number);
  const title = wrap(s.title, w - 16, TYPE.title, s.rows?.length ? 1 : 3);
  const sub = s.sub ? wrap(s.sub, w - 16, TYPE.small, 2) : [];
  const parts = [outlineOf(s, stroke, fill)];
  const heading = { size: TYPE.title, weight: 600, color: TONES.ink, italic: Boolean(s.italic) };
  const over = s.over ? TYPE.small * TYPE.line : 0;
  if (s.shape === 'actor') parts.push(textLines(title, x + w / 2, y + h + TYPE.title + 2, heading));
  else if (s.rows?.length) parts.push(...rowsSvg(s, title, stroke));
  else {
    const block = (title.length * TYPE.title + sub.length * TYPE.small) * TYPE.line + over;
    const top = y + (h - block) / 2 + TYPE.title * 0.9 + over;
    if (s.over) parts.push(textLines([String(s.over)], x + w / 2, top - TYPE.title * 0.9 - 2, { size: TYPE.small, color: TONES.ink }));
    parts.push(textLines(title, x + w / 2, top, heading));
    if (sub.length) parts.push(textLines(sub, x + w / 2, top + title.length * TYPE.title * TYPE.line, { size: TYPE.small, color: TONES.muted }));
  }
  return `<g${refOf(s)}>${parts.join('')}</g>`;
}

/** A node's compartments: the title in its own band, then each list of lines under a rule. */
export function rowsSvg(s, title, stroke) {
  const [x, y, w] = [s.x, s.y, s.w].map(Number);
  const over = s.over ? TYPE.small * TYPE.line : 0;
  const band = TYPE.title * 2 + over;
  const out = s.over ? [textLines([String(s.over)], x + w / 2, y + TYPE.small + 6, { size: TYPE.small, color: TONES.ink })] : [];
  out.push(textLines(title, x + w / 2, y + over + TYPE.title * 1.3, { size: TYPE.title, weight: 600, color: TONES.ink, italic: Boolean(s.italic) }));
  let top = y + band;
  for (const rows of s.rows) {
    out.push(`<path d="M${num(x)} ${num(top)}H${num(x + w)}" stroke="${stroke}" stroke-width="1.5"/>`);
    const start = s.align === 'start' || s.align === undefined;
    out.push(...(rows.length ? rows : ['']).map((row, k) => rowLine(row, start ? x + 10 : x + w / 2, top + TYPE.text * 1.25 + k * TYPE.text * TYPE.line, start)));
    top += Math.max(1, rows.length) * TYPE.text * TYPE.line + TYPE.text * 0.8;
  }
  return out;
}

/** One line of a compartment: words, or { text, italic, underline } (an abstract operation, a static member). */
export function rowLine(row, x, y, start) {
  const line = row && typeof row === 'object' ? row : { text: row };
  return textLines([String(line.text ?? '')], x, y, { size: TYPE.text, anchor: start ? 'start' : 'middle', color: TONES.ink, italic: Boolean(line.italic), underline: Boolean(line.underline) });
}

/** The height a node with compartments needs, for kinds to size their boxes by (`over`: it has a line above its title). */
export function rowsHeight(rows, over = false) {
  return TYPE.title * 2 + (over ? TYPE.small * TYPE.line : 0) + rows.reduce((sum, list) => sum + Math.max(1, list.length) * TYPE.text * TYPE.line + TYPE.text * 0.8, 0);
}

/** A connector's path: straight runs with rounded bends, or a smooth curve through its points. */
export function pathOf(points, curve, corner = 6) {
  const pts = points.map(([x, y]) => [Number(x), Number(y)]);
  if (pts.length < 2) return '';
  if (curve && pts.length === 2) {
    const [[x0, y0], [x1, y1]] = pts;
    const wide = Math.abs(x1 - x0) >= Math.abs(y1 - y0);
    const [c0, c1] = wide ? [[(x0 + x1) / 2, y0], [(x0 + x1) / 2, y1]] : [[x0, (y0 + y1) / 2], [x1, (y0 + y1) / 2]];
    return `M${num(x0)} ${num(y0)}C${num(c0[0])} ${num(c0[1])} ${num(c1[0])} ${num(c1[1])} ${num(x1)} ${num(y1)}`;
  }
  if (curve) return `M${pts.map(([x, y]) => `${num(x)} ${num(y)}`).join(' L')}`.replace(/ L/g, ' L');
  let d = `M${num(pts[0][0])} ${num(pts[0][1])}`;
  for (let k = 1; k < pts.length - 1; k += 1) {
    const [[ax, ay], [bx, by], [cx, cy]] = [pts[k - 1], pts[k], pts[k + 1]];
    const r = Math.min(corner, Math.hypot(bx - ax, by - ay) / 2, Math.hypot(cx - bx, cy - by) / 2);
    const [ux, uy] = [(bx - ax) / (Math.hypot(bx - ax, by - ay) || 1), (by - ay) / (Math.hypot(bx - ax, by - ay) || 1)];
    const [vx, vy] = [(cx - bx) / (Math.hypot(cx - bx, cy - by) || 1), (cy - by) / (Math.hypot(cx - bx, cy - by) || 1)];
    d += ` L${num(bx - ux * r)} ${num(by - uy * r)} Q${num(bx)} ${num(by)} ${num(bx + vx * r)} ${num(by + vy * r)}`;
  }
  return `${d} L${num(pts.at(-1)[0])} ${num(pts.at(-1)[1])}`;
}

/** The mark at one end of a connector, drawn at `tip`, pointing along the unit vector (ux, uy) out of the line. */
export function endSvg(name, [tx, ty], [ux, uy], color) {
  const at = (along, across) => [tx - ux * along - uy * across, ty - uy * along + ux * across];
  const pts = (list) => list.map(([a, b]) => `${num(a)},${num(b)}`).join(' ');
  const stroke = `stroke="${color}" stroke-width="2"`;
  const crow = () => `<path d="M${pts([at(14, 0)])}L${pts([at(0, -8)])}M${pts([at(14, 0)])}L${pts([at(0, 0)])}M${pts([at(14, 0)])}L${pts([at(0, 8)])}" fill="none" ${stroke}/>`;
  const bar = (along) => `<path d="M${pts([at(along, -8)])}L${pts([at(along, 8)])}" ${stroke}/>`;
  const ring = (along) => { const [cx, cy] = at(along, 0); return `<circle cx="${num(cx)}" cy="${num(cy)}" r="5" fill="${TONES.panel}" ${stroke}/>`; };
  const ends = {
    arrow: () => `<polygon points="${pts([[tx, ty], at(13, -6), at(13, 6)])}" fill="${color}"/>`,
    open: () => `<path d="M${pts([at(12, -7)])}L${pts([[tx, ty]])}L${pts([at(12, 7)])}" fill="none" ${stroke}/>`,
    triangle: () => `<polygon points="${pts([[tx, ty], at(16, -9), at(16, 9)])}" fill="${color}" ${stroke}/>`,
    otriangle: () => `<polygon points="${pts([[tx, ty], at(16, -9), at(16, 9)])}" fill="${TONES.panel}" ${stroke}/>`,
    diamond: () => `<polygon points="${pts([[tx, ty], at(10, -6), at(20, 0), at(10, 6)])}" fill="${color}" ${stroke}/>`,
    odiamond: () => `<polygon points="${pts([[tx, ty], at(10, -6), at(20, 0), at(10, 6)])}" fill="${TONES.panel}" ${stroke}/>`,
    dot: () => `<circle cx="${num(tx)}" cy="${num(ty)}" r="4.5" fill="${color}"/>`,
    bar: () => bar(2),
    one: () => bar(8) + bar(14),
    many: () => crow(),
    'zero-one': () => bar(8) + ring(19),
    'zero-many': () => crow() + ring(21),
    'one-many': () => crow() + bar(18)
  };
  return (ends[name] ?? (() => ''))();
}

/** A connector: its path, the marks at its ends, and its words on a plate at its middle. */
export function lineSvg(s) {
  const color = toneOf(s.tone, 'line');
  const pts = (s.points ?? []).map(([x, y]) => [Number(x), Number(y)]);
  if (pts.length < 2) return '';
  const dash = { dashed: '9 6', dotted: '1.5 5' }[s.dash] ?? '';
  const out = [`<path d="${pathOf(pts, s.curve, s.corner ?? 6)}" fill="none" stroke="${color}" stroke-width="${num(s.width ?? 2)}"${dash ? ` stroke-dasharray="${dash}"` : ''} stroke-linecap="round"/>`];
  const [start, end] = s.ends ?? ['none', 'none'];
  const unit = ([ax, ay], [bx, by]) => { const l = Math.hypot(bx - ax, by - ay) || 1; return [(bx - ax) / l, (by - ay) / l]; };
  if (start && start !== 'none') out.push(endSvg(start, pts[0], unit(pts[1], pts[0]), color));
  if (end && end !== 'none') out.push(endSvg(end, pts.at(-1), unit(pts.at(-2), pts.at(-1)), color));
  if (s.label) out.push(plateSvg(s.label, midOf(pts), color));
  return `<g${refOf(s)}>${out.join('')}</g>`;
}

/** The middle of a run of points, along its length. */
export function midOf(pts) {
  const lengths = pts.slice(1).map((p, k) => Math.hypot(p[0] - pts[k][0], p[1] - pts[k][1]));
  let left = lengths.reduce((a, b) => a + b, 0) / 2;
  for (let k = 0; k < lengths.length; k += 1) {
    if (left <= lengths[k]) return [pts[k][0] + ((pts[k + 1][0] - pts[k][0]) * left) / (lengths[k] || 1), pts[k][1] + ((pts[k + 1][1] - pts[k][1]) * left) / (lengths[k] || 1)];
    left -= lengths[k];
  }
  return pts.at(-1);
}

/** Words on a dark plate, so they read over the lines under them. */
export function plateSvg(text, [x, y], color) {
  const w = textWidth(text, TYPE.small) + 12;
  return `<rect x="${num(x - w / 2)}" y="${num(y - 11)}" width="${num(w)}" height="22" rx="5" fill="${TONES.ground}" stroke="${color}" stroke-opacity="0.5"/>${textLines([String(text)], x, y + 4.5, { size: TYPE.small, color: TONES.ink })}`;
}

/** A region, with its name along its top or up its left side. */
export function areaSvg(s) {
  const color = toneOf(s.tone, 'edge');
  const [x, y, w, h] = [s.x, s.y, s.w, s.h].map(Number);
  const dash = { dashed: ' stroke-dasharray="9 6"', dotted: ' stroke-dasharray="1.5 5"' }[s.dash] ?? '';
  const out = [`<rect x="${num(x)}" y="${num(y)}" width="${num(w)}" height="${num(h)}" rx="${num(s.r ?? 6)}" fill="${color}" fill-opacity="${num(s.fill ?? 0.08)}" stroke="${color}" stroke-opacity="${s.stroke === false ? 0 : 0.7}" stroke-width="1.5"${dash}/>`];
  if (s.title && s.side === 'left') out.push(textLines([s.title], x + 22, y + h / 2, { size: TYPE.title, weight: 600, color: TONES.ink, rotate: -90 }));
  else if (s.title) out.push(textLines([s.title], x + 12, y + TYPE.title + 6, { size: TYPE.title, weight: 600, anchor: 'start', color: TONES.ink }));
  return `<g${refOf(s)}>${out.join('')}</g>`;
}

/** Free text: axis labels, headings, notes. */
export function textSvg(s) {
  const color = s.muted ? TONES.muted : toneOf(s.tone, 'ink');
  return textLines(String(s.text ?? '').split('\n'), s.x, s.y, { size: s.size ?? TYPE.text, anchor: s.anchor ?? 'start', weight: s.weight ?? 400, color, rotate: s.rotate ?? 0, italic: Boolean(s.italic), underline: Boolean(s.underline) });
}

/** Words on a dark plate where the kind puts them: a line's label away from its middle, a value, a note. */
export function plateShapeSvg(s) {
  return `<g${refOf(s)}>${plateSvg(String(s.text ?? ''), [Number(s.x), Number(s.y)], toneOf(s.tone, 'line'))}</g>`;
}

/** A polyline or polygon: a plotted series, a filled band, a 3D facet. */
export function polySvg(s) {
  const color = toneOf(s.tone, 'line');
  const points = (s.points ?? []).map(([x, y]) => `${num(x)},${num(y)}`).join(' ');
  const dash = { dashed: ' stroke-dasharray="9 6"', dotted: ' stroke-dasharray="1.5 5"' }[s.dash] ?? '';
  const fill = s.fill ? `fill="${color}" fill-opacity="${num(s.fill)}"` : 'fill="none"';
  return `<${s.closed || s.fill ? 'polygon' : 'polyline'} points="${points}" ${fill} stroke="${color}" stroke-width="${num(s.width ?? 2)}" stroke-linejoin="round"${dash}${refOf(s)}/>`;
}

/** A wedge of a pie or a ring, and its words just outside it. */
export function arcSvg(s) {
  const color = toneOf(s.tone, 'blue');
  const [cx, cy, r, r0] = [s.cx, s.cy, s.r, s.r0 ?? 0].map(Number);
  const a1 = Math.min(Number(s.a1), Number(s.a0) + Math.PI * 2 - 1e-4);
  const at = (rad, a) => [cx + rad * Math.sin(a), cy - rad * Math.cos(a)];
  const big = a1 - s.a0 > Math.PI ? 1 : 0;
  const [p0, p1, q1, q0] = [at(r, s.a0), at(r, a1), at(r0, a1), at(r0, s.a0)];
  const inner = r0 > 0 ? `L${num(q1[0])} ${num(q1[1])}A${num(r0)} ${num(r0)} 0 ${big} 0 ${num(q0[0])} ${num(q0[1])}` : `L${num(cx)} ${num(cy)}`;
  const out = [`<path d="M${num(p0[0])} ${num(p0[1])}A${num(r)} ${num(r)} 0 ${big} 1 ${num(p1[0])} ${num(p1[1])}${inner}Z" fill="${color}" fill-opacity="0.85" stroke="${TONES.ground}" stroke-width="2"/>`];
  if (s.label) {
    const mid = (Number(s.a0) + a1) / 2;
    const [lx, ly] = at(r + 18, mid);
    out.push(textLines([String(s.label)], lx, ly + 5, { size: TYPE.text, anchor: Math.sin(mid) > 0.2 ? 'start' : Math.sin(mid) < -0.2 ? 'end' : 'middle', color: TONES.ink }));
  }
  return `<g${refOf(s)}>${out.join('')}</g>`;
}

/** A named symbol, drawn from its outline in a 100 × 100 box, and its words under it. */
export function symbolSvg(s) {
  const symbol = SYMBOLS[s.name];
  const color = toneOf(s.tone, 'ink');
  const [x, y, w, h] = [s.x, s.y, s.w, s.h].map(Number);
  const body = symbol
    ? `<path d="${esc(symbol.d)}" fill="${symbol.fill ? color : 'none'}" stroke="${color}" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/>`
    : `<rect width="100" height="100" fill="none" stroke="${TONES.red}" stroke-dasharray="6 4" vector-effect="non-scaling-stroke"/>`;
  const turn = s.rotate ? ` rotate(${num(s.rotate)} ${num(w / 2)} ${num(h / 2)})` : '';
  const label = s.label ? textLines(wrap(s.label, Math.max(w, 120), TYPE.small, 2), x + w / 2, y + h + TYPE.small + 4, { size: TYPE.small, color: TONES.ink }) : '';
  // The scale is kept exact: rounded to a tenth, a 56-wide symbol drew at 60 and stood off its own pins.
  const exact = (n) => String(Math.round(n * 10000) / 10000);
  return `<g${refOf(s)}><g transform="translate(${num(x)} ${num(y)})${turn} scale(${exact(w / 100)} ${exact(h / 100)})">${body}</g>${label}</g>`;
}

/** A point: a scatter mark, a milestone, a junction. */
export function dotSvg(s) {
  const color = toneOf(s.tone, 'blue');
  const [x, y, r] = [s.x, s.y, s.r ?? 5].map(Number);
  const shapes = {
    circle: `<circle cx="${num(x)}" cy="${num(y)}" r="${num(r)}" fill="${color}"/>`,
    square: `<rect x="${num(x - r)}" y="${num(y - r)}" width="${num(r * 2)}" height="${num(r * 2)}" fill="${color}"/>`,
    diamond: `<polygon points="${num(x)},${num(y - r * 1.3)} ${num(x + r * 1.3)},${num(y)} ${num(x)},${num(y + r * 1.3)} ${num(x - r * 1.3)},${num(y)}" fill="${color}"/>`,
    triangle: `<polygon points="${num(x)},${num(y - r * 1.2)} ${num(x + r * 1.1)},${num(y + r * 0.8)} ${num(x - r * 1.1)},${num(y + r * 0.8)}" fill="${color}"/>`
  };
  const seen = s.opacity === undefined ? '' : ` fill-opacity="${num(Math.min(1, Math.max(0.1, Number(s.opacity))))}"`;
  const mark = (shapes[s.shape] ?? shapes.circle).replace(`fill="${color}"`, `fill="${color}"${seen}`);
  return `<g${refOf(s)}>${s.ring ? mark.replace('/>', ` stroke="${TONES.ground}" stroke-width="2"/>`) : mark}</g>`;
}

/** A whole scene as one SVG element, sized to it. Shapes are drawn in order: regions first is the kind's to choose. */
export function svgOf(scene) {
  const draw = { box: boxSvg, line: lineSvg, area: areaSvg, text: textSvg, plate: plateShapeSvg, poly: polySvg, arc: arcSvg, symbol: symbolSvg, dot: dotSvg };
  const body = (scene.shapes ?? []).map((s) => (draw[s?.t] ? draw[s.t](s) : '')).join('');
  const [w, h] = [Math.max(1, Number(scene.w) || 1), Math.max(1, Number(scene.h) || 1)];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${num(w)} ${num(h)}" width="${num(w)}" height="${num(h)}" font-family="inherit">${body}</svg>`;
}

