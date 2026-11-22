/**
 * Entity-relationship diagram, in Information Engineering (crow's foot) notation. Each item is a table: its `columns`
 * are its rows, the primary key in its own compartment over the rest, each column marked PK, FK and AKn/UKn at the
 * left, its type and NULL / NOT NULL at the right. A table that depends on another for its identity (the child of an
 * identifying relationship, or one said to be dependent or associative) has rounded corners. Each link is a
 * relationship: its `card` (1:1, 1:N, N:1, N:M, or with optional sides such as 0..1:N) puts the crow's foot marks at
 * the right ends (ring zero, bar one, crow's foot many; the minimum inner, the maximum at the table), it is drawn
 * solid when identifying and dashed when not, and its label is the verb phrase, read from its first table to its second.
 *
 * Tables stand in columns from the "one" side of each relationship to the "many" side. Connectors leave and meet the
 * tables' sides square on, run between the columns in channels of their own, and go round the columns they pass.
 */
import { rowsHeight, textWidth, TYPE } from '../scene.js';
import { fieldOf, layered, ranksOf, sceneOf } from '../layout.js';

/** Each side of a cardinality, as the crow's foot mark that stands for it. */
const ERD_SIDES = {
  1: 'one', '1..1': 'one', '0..1': 'zero-one',
  n: 'many', m: 'many', '*': 'many',
  '0..n': 'zero-many', '0..m': 'zero-many', '0..*': 'zero-many',
  '1..n': 'one-many', '1..m': 'one-many', '1..*': 'one-many'
};

/** The words a column may carry after its name that are not its type (with AKn and UKn): its keys, and whether it may be null. */
const ERD_MARKS = ['PK', 'FK', 'NN', 'NULL', 'NULLABLE'];

/** The kinds of table: one that stands on its own, one identified through another (a weak entity), one that joins two or more. */
const ERD_ENTITIES = ['independent', 'dependent', 'associative'];

/** Where along a connector its words may stand when no straight run holds them: its middle first, then either side of it. */
const ERD_SPOTS = [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74];

/** Spacing: between tables in a column, the least between columns, between channels, round marks, lanes, and the reach of the end marks. */
const ERD_SPACE = { gap: 48, level: 150, channel: 18, clear: 38, bracket: 16, lane: 22, mark: 34 };

/** The parts of each crow's foot mark, from the table out: a bar, a ring or the crow's foot, each at its distance along the line. */
const ERD_END_PARTS = {
  one: [['bar', 8], ['bar', 15]],
  'zero-one': [['bar', 8], ['ring', 21]],
  many: [['crow', 16]],
  'zero-many': [['crow', 16], ['ring', 24]],
  'one-many': [['crow', 16], ['bar', 21]]
};

/** The end marks' sizes: a bar's half length, a ring's outer and inner radius, the crow's foot's spread, and their stroke. */
const ERD_MARK = { half: 9, ring: 7, hole: 4, spread: 10, width: 3 };

/** A table's columns, from a list or from lines: `name type`, then its marks anywhere after the name. */
export function erdColumns(item) {
  const raw = fieldOf(item, 'columns', []);
  const lines = Array.isArray(raw) ? raw.map(String) : String(raw).split('\n');
  return lines.map((line) => line.trim().split(/\s+/).filter(Boolean)).filter((words) => words.length).map(erdColumn);
}

/**
 * One column from its words: its name, then its type, with PK, FK, AKn or UKn (an alternate, unique key; n groups a
 * key of several columns), and NULL or NOT NULL (NN) anywhere among them. `nullable` is null where it is not said.
 */
export function erdColumn([name, ...rest]) {
  const upper = rest.map((word) => word.toUpperCase());
  const not = (k) => upper[k] === 'NOT' && upper[k + 1] === 'NULL';
  const notNull = upper.includes('NN') || upper.some((_, k) => not(k));
  const nullable = notNull ? false : upper.includes('NULL') || upper.includes('NULLABLE') ? true : null;
  const keys = upper.filter((word) => /^(UK|AK)\d*$/.test(word));
  const type = rest.filter((word, k) => !ERD_MARKS.includes(upper[k]) && !keys.includes(upper[k]) && !not(k)).join(' ');
  return { name, type, pk: upper.includes('PK'), fk: upper.includes('FK'), keys, nullable };
}

/** A column's marks at the left of its row: PK, FK, then its alternate keys. */
export function erdMark(c) {
  return [c.pk ? 'PK' : '', c.fk ? 'FK' : '', ...c.keys].filter(Boolean).join(' ');
}

/** A column's type at the right of its row, with NULL or NOT NULL where the column says so. */
export function erdType(c) {
  return [c.type, c.nullable === true ? 'NULL' : c.nullable === false ? 'NOT NULL' : ''].filter(Boolean).join(' ');
}

/**
 * Each table's kind: what it says it is, else dependent when it is the child of an identifying relationship (its key
 * takes its parent's), else independent.
 */
export function erdKinds(items, rels) {
  const children = new Set(rels.filter((r) => r.identifying).map((r) => r.child));
  return new Map(items.map((item) => {
    const said = String(fieldOf(item, 'entity', '')).trim().toLowerCase();
    return [item.id, ERD_ENTITIES.includes(said) ? said : children.has(item.id) ? 'dependent' : 'independent'];
  }));
}

/** A table as it is drawn: its marks as rows (keys first, under their own rule), its corners, and the size that holds it all. */
export function erdEntity(item, kind = 'independent') {
  const columns = erdColumns(item);
  const groups = [columns.filter((c) => c.pk), columns.filter((c) => !c.pk)].filter((list) => list.length);
  const marks = Math.max(0, ...columns.map((c) => textWidth(erdMark(c), TYPE.text)));
  const indent = marks ? marks + 14 : 0;
  const widest = Math.max(0, ...columns.map((c) => indent + textWidth(c.name, TYPE.text) + textWidth(erdType(c), TYPE.text) + 28));
  const rows = groups.map((list) => list.map(erdMark));
  const over = kind === 'associative' ? 'associative' : '';
  const w = Math.round(Math.max(190, textWidth(item.title, TYPE.title) + 40, widest + 20));
  const h = rows.length ? rowsHeight(rows, Boolean(over)) : 56 + (over ? TYPE.small * TYPE.line : 0);
  return { groups, rows, indent, over, shape: kind === 'independent' ? 'rect' : 'round', w, h: Math.round(h) };
}

/**
 * Each column's name beside its mark, and its type at the right, on the baselines of the table's rows; and an
 * associative table's mark over its name. Both at the text size, so they read at 0.46 (the box's own `over` line is
 * smaller: the box keeps its band, and the mark is written here).
 */
export function erdRowText(box, entity) {
  const out = entity.over ? [{ t: 'text', x: box.x + box.w / 2, y: box.y + 18, text: entity.over, size: TYPE.text, anchor: 'middle' }] : [];
  let top = box.y + TYPE.title * 2 + (entity.over ? TYPE.small * TYPE.line : 0);
  for (const list of entity.groups) {
    list.forEach((c, k) => {
      const y = top + TYPE.text * 1.25 + k * TYPE.text * TYPE.line;
      out.push({ t: 'text', x: box.x + 10 + entity.indent, y, text: c.name, size: TYPE.text });
      if (erdType(c)) out.push({ t: 'text', x: box.x + box.w - 10, y, text: erdType(c), size: TYPE.text, anchor: 'end', muted: true });
    });
    top += Math.max(1, list.length) * TYPE.text * TYPE.line + TYPE.text * 0.8;
  }
  return out;
}

/** The crow's foot marks for a cardinality, [at the first table, at the second]; a side it cannot read has none. */
export function erdEnds(card) {
  const sides = String(card ?? '').split(':');
  if (sides.length !== 2) return ['none', 'none'];
  return sides.map((side) => ERD_SIDES[side.trim().toLowerCase()] ?? 'none');
}

/** The relationships: their marks, their words, whether they identify, and which table is the parent (the "one" side). */
export function erdRelations(links) {
  return links.map((link) => {
    const ends = erdEnds(fieldOf(link, 'card'));
    const many = (end) => end.includes('many');
    const back = many(ends[0]) && !many(ends[1]);
    const identifying = String(fieldOf(link, 'rel', '')).trim().toLowerCase() === 'identifying';
    return { from: link.from, to: link.to, ends, label: link.label, identifying, parent: back ? link.to : link.from, child: back ? link.from : link.to };
  });
}

/** How far apart the columns stand: room for the widest words, the channels of the busiest gap, and any brackets. */
export function erdSpace(rels, rank) {
  const half = Math.max(30, ...rels.map((r) => textWidth(r.label, TYPE.small) / 2 + 6));
  const [cross, sides] = [new Map(), new Map()];
  const bump = (map, key) => map.set(key, (map.get(key) ?? 0) + 1);
  for (const r of rels) {
    const [a, b] = [rank.get(r.from), rank.get(r.to)].sort((p, q) => p - q);
    if (a === b) bump(sides, a);
    for (let g = a; g < b; g += 1) bump(cross, g);
  }
  const zones = new Map([...sides].map(([g, n]) => [g, ERD_SPACE.clear + ERD_SPACE.bracket * n + half * 2 + 8]));
  const spread = (Math.max(1, ...cross.values()) - 1) * ERD_SPACE.channel;
  const level = Math.max(ERD_SPACE.level, 2 * (half + ERD_SPACE.clear) + spread) + Math.max(0, ...zones.values());
  return { half, zones, level };
}

/** The columns: each one's left and right, its tables made as wide as its widest, so their sides line up. */
export function erdColumnsAt(at) {
  const columns = [];
  for (const box of at.values()) {
    const col = (columns[box.rank] ??= { left: Infinity, right: -Infinity, boxes: [] });
    [col.left, col.right] = [Math.min(col.left, box.x), Math.max(col.right, box.x + box.w)];
    col.boxes.push(box);
  }
  for (const box of at.values()) [box.x, box.w] = [columns[box.rank].left, columns[box.rank].right - columns[box.rank].left];
  return columns;
}

/** Each relationship as it is routed: from the table in the earlier column (a) to the later (b), its marks with it. */
export function erdLegs(rels, at) {
  return rels.map((r) => {
    const flip = at.get(r.from).rank > at.get(r.to).rank;
    const [a, b] = flip ? [r.to, r.from] : [r.from, r.to];
    const mode = a === b ? 'self' : at.get(a).rank === at.get(b).rank ? 'side' : 'cross';
    return { ...r, a, b, mode, ends: flip ? [r.ends[1], r.ends[0]] : r.ends };
  });
}

/**
 * Where each relationship meets its tables: on the facing sides, several spread down a side in the order of what
 * they reach. A table's relationships with itself come first, a free place between their two ends.
 */
export function erdPorts(legs, at) {
  const sides = new Map();
  const mid = (id) => at.get(id).y + at.get(id).h / 2;
  const add = (id, side, k, end, toward) => {
    if (!sides.has(`${side}:${id}`)) sides.set(`${side}:${id}`, []);
    sides.get(`${side}:${id}`).push({ id, side, k, end, toward });
  };
  legs.forEach((leg, k) => {
    add(leg.a, 'right', k, 0, leg.mode === 'self' ? -Infinity : mid(leg.b));
    add(leg.b, leg.mode === 'cross' ? 'left' : 'right', k, 1, leg.mode === 'self' ? -Infinity : mid(leg.a));
  });
  const ports = legs.map(() => []);
  for (const list of [...sides.values()].sort((p, q) => (q.length > 1) - (p.length > 1))) {
    const box = at.get(list[0].id);
    const x = list[0].side === 'left' ? box.x : box.x + box.w;
    list.sort((p, q) => (p.toward === q.toward ? p.k - q.k : p.toward - q.toward));
    const loopEnd = (p) => p.toward === -Infinity && p.end === 1;
    const places = list.length + list.filter(loopEnd).length + 1;
    let slot = 0;
    const ys = list.length > 1 ? list.map((p) => box.y + (box.h * (slot += loopEnd(p) ? 2 : 1)) / places) : [erdAim(box, list[0], legs, at, ports)];
    list.forEach((p, n) => { ports[p.k][p.end] = [x, ys[n]]; });
  }
  return ports;
}

/** Where a side's one connector meets it: level with its other end where it can be, so the connector runs straight. */
export function erdAim(box, port, legs, at, ports) {
  const leg = legs[port.k];
  const other = at.get(port.end === 0 ? leg.b : leg.a);
  const fixed = ports[port.k][1 - port.end];
  const [low, high] = [box.y + 24, box.y + box.h - 24];
  if (low > high) return box.y + box.h / 2;
  const want = fixed ? fixed[1] : (Math.max(box.y, other.y) + Math.min(box.y + box.h, other.y + other.h)) / 2;
  return Math.min(high, Math.max(low, want));
}

/** The height a relationship crosses the columns between its tables at: clear of every table it passes. */
export function erdLane(ya, yb, boxes, taken) {
  const clear = (y) => !taken.includes(y) && boxes.every((b) => y < b.y - ERD_SPACE.lane || y > b.y + b.h + ERD_SPACE.lane);
  let lane = [yb, ya].find(clear);
  if (lane === undefined) lane = Math.max(...boxes.map((b) => b.y + b.h)) + ERD_SPACE.lane * 2;
  while (taken.includes(lane)) lane += ERD_SPACE.channel;
  taken.push(lane);
  return lane;
}

/** Each relationship's run through each gap between columns: the height it comes in at and goes out at. */
export function erdSegments(legs, ports, at, columns) {
  const [segs, taken] = [[], []];
  legs.forEach((leg, k) => {
    if (leg.mode !== 'cross') return;
    const [ra, rb] = [at.get(leg.a).rank, at.get(leg.b).rank];
    const [[, ya], [, yb]] = ports[k];
    const lane = rb - ra > 1 ? erdLane(ya, yb, columns.slice(ra + 1, rb).flatMap((col) => col.boxes), taken) : yb;
    for (let g = ra; g < rb; g += 1) segs.push({ k, gap: g, yIn: g === ra ? ya : lane, yOut: g === rb - 1 ? yb : lane });
  });
  return segs;
}

/** Every order of a short list. */
export function erdOrders(list) {
  if (list.length <= 1) return [list];
  return list.flatMap((first, k) => erdOrders([...list.slice(0, k), ...list.slice(k + 1)]).map((rest) => [first, ...rest]));
}

/** What an order of channels costs: each place a run crosses another. */
export function erdCost(order) {
  const within = (y, s) => y > Math.min(s.yIn, s.yOut) + 0.5 && y < Math.max(s.yIn, s.yOut) - 0.5;
  let cost = 0;
  for (let i = 0; i < order.length; i += 1) {
    for (let j = i + 1; j < order.length; j += 1) cost += (within(order[i].yOut, order[j]) ? 1 : 0) + (within(order[j].yIn, order[i]) ? 1 : 0);
  }
  return cost;
}

/** The order of a gap's runs, left to right, that crosses least (the first such, so the same input orders the same). */
export function erdBest(list) {
  if (list.length > 6) return [...list].sort((p, q) => p.yIn - q.yIn);
  let [best, low] = [list, Infinity];
  for (const order of erdOrders(list)) {
    const cost = erdCost(order);
    if (cost < low) [best, low] = [order, cost];
  }
  return best;
}

/** A channel for each run that changes height in a gap: side by side about the middle of the gap's open part. */
export function erdChannels(segs, columns, zones) {
  for (const g of new Set(segs.map((s) => s.gap))) {
    const list = segs.filter((s) => s.gap === g && Math.abs(s.yIn - s.yOut) > 0.5);
    const centre = (columns[g].right + (zones.get(g) ?? 0) + columns[g + 1].left) / 2;
    const slots = list.map((_, n) => centre + (n - (list.length - 1) / 2) * ERD_SPACE.channel);
    erdBest(list).forEach((s, n) => { s.x = slots[n]; });
  }
}

/**
 * The connectors, solid when identifying and dashed when not: across the gaps in their channels, or round the right
 * of their column (words beside) when both ends share it. `marks` names the crow's foot mark at each end.
 */
export function erdLines(legs, at, columns, space) {
  const ports = erdPorts(legs, at);
  const segs = erdSegments(legs, ports, at, columns);
  erdChannels(segs, columns, space.zones);
  const brackets = new Map();
  return legs.map((leg, k) => {
    const [pa, pb] = ports[k];
    const dash = leg.identifying ? {} : { dash: 'dashed' };
    if (leg.mode !== 'cross') {
      const g = at.get(leg.a).rank;
      brackets.set(g, (brackets.get(g) ?? 0) + 1);
      const x = columns[g].right + ERD_SPACE.clear + ERD_SPACE.bracket * (brackets.get(g) - 1);
      const spot = [x + 8 + (textWidth(leg.label, TYPE.small) + 12) / 2, (pa[1] + pb[1]) / 2];
      return { t: 'line', points: [pa, [x, pa[1]], [x, pb[1]], pb], marks: leg.ends, ...dash, label: leg.label, spot };
    }
    const bends = segs.filter((s) => s.k === k && s.x !== undefined).flatMap((s) => [[s.x, s.yIn], [s.x, s.yOut]]);
    return { t: 'line', points: [pa, ...bends, pb], marks: leg.ends, ...dash, label: leg.label };
  });
}

/** The order of the tables in each column that crosses the fewest relationships: a few sweeps of the mean place of their neighbours. */
export function erdSweep(ids, tree, rank) {
  const tiers = [];
  for (const id of ids) (tiers[rank.get(id)] ??= []).push(id);
  const where = new Map();
  const near = (id, up) => tree.filter((l) => (up ? l.to : l.from) === id).map((l) => where.get(up ? l.from : l.to));
  const mean = (id, up) => { const list = near(id, up); return list.length ? list.reduce((a, b) => a + b, 0) / list.length : where.get(id); };
  const sort = (t, up) => {
    tiers.forEach((tier) => tier.forEach((id, k) => where.set(id, k)));
    const means = new Map(tiers[t].map((id) => [id, mean(id, up)]));
    tiers[t] = [...tiers[t]].sort((a, b) => means.get(a) - means.get(b));
  };
  for (let sweep = 0; sweep < 4; sweep += 1) {
    for (let t = 1; t < tiers.length; t += 1) sort(t, true);
    for (let t = tiers.length - 2; t >= 0; t -= 1) sort(t, false);
  }
  return tiers.flat();
}

/** The point a fraction of the way along a run of points. */
export function erdAt(points, f) {
  const lengths = points.slice(1).map((p, k) => Math.hypot(p[0] - points[k][0], p[1] - points[k][1]));
  let left = lengths.reduce((a, b) => a + b, 0) * f;
  for (let k = 0; k < lengths.length; k += 1) {
    const [[x0, y0], [x1, y1]] = [points[k], points[k + 1]];
    if (left <= lengths[k]) return [x0 + ((x1 - x0) * left) / (lengths[k] || 1), y0 + ((y1 - y0) * left) / (lengths[k] || 1)];
    left -= lengths[k];
  }
  return points.at(-1);
}

/** A connector's straight runs as thin boxes, for keeping words off them. */
export function erdRuns(points) {
  return points.slice(1).map(([x1, y1], k) => {
    const [x0, y0] = points[k];
    return { x: Math.min(x0, x1) - 1, y: Math.min(y0, y1) - 1, w: Math.abs(x1 - x0) + 2, h: Math.abs(y1 - y0) + 2 };
  });
}

/**
 * Where a connector's words may stand, best first: along its straight runs, the longest first, only where the
 * plate fits between the run's bends (so it never hides one); then along the whole, as a last resort.
 */
export function erdSpots(points, w) {
  const runs = points.slice(1).map((q, k) => ({ p: points[k], q, length: Math.hypot(q[0] - points[k][0], q[1] - points[k][1]) }));
  const out = [];
  for (const { p, q, length } of [...runs].sort((a, b) => b.length - a.length)) {
    const need = (Math.abs(q[1] - p[1]) < 0.5 ? w : 22) / 2 + 8;
    const fits = [0.5, 0.35, 0.65].filter((f) => f * length >= need && (1 - f) * length >= need);
    out.push(...fits.map((f) => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]));
  }
  return [...out, ...ERD_SPOTS.map((f) => erdAt(points, f))];
}

/**
 * Each relationship's verb phrase on a plate on its connector: on its longest straight run, or the next spot clear
 * of the tables (and the marks at their sides) and of the plates already placed, and where it can be, of the other
 * connectors; a bracket's beside it.
 */
export function erdTags(lines, boxes) {
  const placed = [];
  const keep = boxes.map((b) => ({ x: b.x - ERD_SPACE.mark, y: b.y, w: b.w + ERD_SPACE.mark * 2, h: b.h }));
  const meets = (r, list) => list.some((b) => r.x < b.x + b.w + 4 && b.x < r.x + r.w + 4 && r.y < b.y + b.h + 4 && b.y < r.y + r.h + 4);
  const runs = lines.map((line) => erdRuns(line.points));
  return lines.map((line, k) => ({ line, k })).filter(({ line }) => line.label).map(({ line, k }) => {
    const w = textWidth(line.label, TYPE.small) + 12;
    const plate = ([x, y]) => ({ x: x - w / 2, y: y - 11, w, h: 22 });
    const spots = line.spot ? [line.spot] : erdSpots(line.points, w);
    const [hard, others] = [[...keep, ...placed], runs.filter((_, n) => n !== k).flat()];
    const spot = spots.find((p) => !meets(plate(p), hard) && !meets(plate(p), others)) ?? spots.find((p) => !meets(plate(p), hard)) ?? spots[0];
    placed.push(plate(spot));
    return { t: 'plate', x: spot[0], y: spot[1], text: line.label };
  });
}

/**
 * The crow's foot mark at one end of a connector, as shapes, at `tip` and pointing along the unit vector (ux, uy)
 * out of the line: heavier and larger than the base's line ends, so a ring, a bar and a crow's foot tell apart at 0.46;
 * narrowed across where its neighbours on the table's side leave less `room`.
 */
export function erdEndShapes(name, [tx, ty], [ux, uy], room = Infinity) {
  const at = (along, across) => [tx - ux * along - uy * across, ty - uy * along + ux * across];
  const fit = Math.max(0.55, Math.min(1, (room / 2 - 1.5) / ERD_MARK.spread));
  const [half, ring, spread, width] = [ERD_MARK.half * fit, ERD_MARK.ring * fit, ERD_MARK.spread * fit, ERD_MARK.width];
  const hole = Math.max(2.5, ring - width);
  const part = ([kind, along]) => {
    if (kind === 'bar') return [{ t: 'poly', points: [at(along, -half), at(along, half)], width }];
    if (kind === 'crow') return [{ t: 'poly', points: [at(0, -spread), at(along, 0), at(0, spread)], width }, { t: 'poly', points: [at(along, 0), at(0, 0)], width }];
    const [x, y] = at(along, 0);
    return [{ t: 'dot', x, y, r: ring, tone: 'line' }, { t: 'dot', x, y, r: hole, tone: 'panel' }];
  };
  return (ERD_END_PARTS[name] ?? []).flatMap(part);
}

/** Each connector's two end marks, from its `marks`, each as wide across as the ends beside it on the same side leave room for. */
export function erdLineMarks(lines) {
  const ends = lines.flatMap((line) => [line.points[0], line.points.at(-1)]);
  const room = ([x, y]) => Math.min(...ends.filter(([ex, ey]) => Math.abs(ex - x) < 0.5 && Math.abs(ey - y) > 0.5).map(([, ey]) => Math.abs(ey - y)));
  const unit = ([ax, ay], [bx, by]) => { const l = Math.hypot(bx - ax, by - ay) || 1; return [(bx - ax) / l, (by - ay) / l]; };
  return lines.flatMap(({ points: pts, marks }) => [
    ...erdEndShapes(marks[0], pts[0], unit(pts[1], pts[0]), room(pts[0])),
    ...erdEndShapes(marks[1], pts.at(-1), unit(pts.at(-2), pts.at(-1)), room(pts.at(-1)))
  ]);
}

/** The diagram: the tables in columns from parent to child, then the relationships over the gaps between them. */
export function drawErd(input) {
  const { items, links, options } = input;
  const rels = erdRelations(links);
  const kinds = erdKinds(items, rels);
  const entities = new Map(items.map((item) => [item.id, erdEntity(item, kinds.get(item.id))]));
  const ids = items.map((item) => item.id);
  const tree = rels.filter((r) => r.parent !== r.child).map((r) => ({ from: r.parent, to: r.child }));
  const { rank } = ranksOf(ids, tree);
  const space = erdSpace(rels, rank);
  const sizeOf = (id) => ({ w: entities.get(id).w, h: entities.get(id).h });
  const { at } = layered(erdSweep(ids, tree, rank), tree, sizeOf, { dir: 'right', gap: ERD_SPACE.gap, level: space.level, keep: true, pins: options.pins });
  const columns = erdColumnsAt(at);
  const shapes = [];
  for (const item of items) {
    const [box, entity] = [at.get(item.id), entities.get(item.id)];
    const rows = entity.rows.length ? { rows: entity.rows, align: 'start' } : {};
    const over = entity.over ? { over: ' ' } : {};
    shapes.push({ t: 'box', x: box.x, y: box.y, w: box.w, h: box.h, title: item.title, shape: entity.shape, ...over, ...rows, tone: options.tone, ref: item.card ? item.id : undefined });
    shapes.push(...erdRowText(box, entity));
  }
  const lines = erdLines(erdLegs(rels, at), at, columns, space);
  shapes.push(...lines.map(({ label, spot, ...line }) => line), ...erdLineMarks(lines), ...erdTags(lines, [...at.values()]));
  return sceneOf(shapes, TYPE.text);
}

export const FUNCTIONS = [erdColumns, erdColumn, erdMark, erdType, erdKinds, erdEntity, erdRowText, erdEnds, erdRelations, erdSpace, erdColumnsAt, erdLegs, erdPorts, erdAim, erdLane, erdSegments, erdOrders, erdCost, erdBest, erdChannels, erdLines, erdSweep, erdAt, erdRuns, erdSpots, erdTags, erdEndShapes, erdLineMarks, drawErd];

export const CONSTANTS = { ERD_SIDES, ERD_MARKS, ERD_ENTITIES, ERD_SPOTS, ERD_SPACE, ERD_END_PARTS, ERD_MARK };

/** A cardinality's sides, every pair of which a relationship may take. */
const ERD_CARD_SIDES = ['1', '0..1', '1..N', '0..N', 'N'];

export const KINDS = [{
  name: 'erd', title: 'Entity-relationship diagram', area: 'software',
  about: "tables and how they relate, in crow's foot notation: each item a table with its columns, each link a relationship with its cardinality, whether it identifies, and a verb phrase",
  standard: "Information Engineering (crow's foot) notation, as James Martin's IE and erwin's IE mode draw it: a ring for zero, a bar for one, a crow's foot for many, the minimum inner and the maximum at the table; identifying relationships solid and non-identifying dashed, dependent tables with rounded corners; keys marked PK, FK and AKn (or UKn), columns NULL or NOT NULL. Chen notation is not drawn",
  fields: {
    columns: 'the table\'s columns, one to a line (or a list): `name type`, then any of PK, FK, AKn or UKn (an alternate, unique key; n groups its columns), and NULL or NOT NULL (NN)',
    entity: 'what kind of table it is: independent (square corners), dependent (a weak entity, identified through another: rounded corners) or associative (joins others, rounded corners, marked associative); unsaid, a table is dependent when it is the child of an identifying relationship'
  },
  linkFields: {
    card: 'its cardinality from the first table to the second, each side one of 1, 0..1, 1..N, 0..N or N (M for the second N): 1:1, 1:N, 0..1:0..N, N:M …',
    rel: 'identifying (the child\'s key takes the parent\'s: drawn solid) or non-identifying (the default: drawn dashed)'
  },
  choices: {
    entity: ERD_ENTITIES,
    rel: ['identifying', 'non-identifying'],
    card: ERD_CARD_SIDES.flatMap((a) => ERD_CARD_SIDES.map((b) => (a === 'N' && b === 'N' ? 'N:M' : `${a}:${b}`)))
  },
  options: { tone: 'blue' },
  draw: drawErd,
  sample: {
    title: 'A shop\'s orders',
    items: [
      { id: 'erd-customers', title: 'customers', fields: { columns: ['id int PK', 'name varchar(80) NOT NULL', 'email varchar(120) NOT NULL AK1', 'phone varchar(20) NULL'] } },
      { id: 'erd-addresses', title: 'addresses', fields: { columns: ['customer_id int PK FK', 'kind varchar(10) PK', 'line1 varchar(80) NOT NULL', 'postcode varchar(10) NULL'] } },
      { id: 'erd-categories', title: 'categories', fields: { columns: ['id int PK', 'parent_id int FK NULL', 'name varchar(40) NOT NULL AK1'] } },
      { id: 'erd-orders', title: 'orders', fields: { columns: ['id int PK', 'customer_id int FK NOT NULL', 'placed_at timestamp NOT NULL', 'shipped_at timestamp NULL'] } },
      { id: 'erd-products', title: 'products', fields: { columns: ['id int PK', 'category_id int FK NULL', 'sku varchar(20) NOT NULL AK1', 'price numeric(10,2) NOT NULL'] } },
      { id: 'erd-order-items', title: 'order_items', fields: { entity: 'associative', columns: ['order_id int PK FK', 'product_id int PK FK', 'quantity int NN', 'unit_price numeric(10,2) NOT NULL'] } },
      { id: 'erd-payments', title: 'payments', fields: { columns: ['id int PK', 'order_id int FK NOT NULL AK1', 'amount numeric(10,2) NOT NULL', 'reference varchar(40) NULL'] } }
    ],
    links: [
      { from: 'erd-customers', to: 'erd-orders', label: 'places', fields: { card: '1:0..N' } },
      { from: 'erd-customers', to: 'erd-addresses', label: 'lives at', fields: { card: '1:1..N', rel: 'identifying' } },
      { from: 'erd-orders', to: 'erd-order-items', label: 'contains', fields: { card: '1:1..N', rel: 'identifying' } },
      { from: 'erd-order-items', to: 'erd-products', label: 'refers to', fields: { card: '0..N:1', rel: 'identifying' } },
      { from: 'erd-categories', to: 'erd-products', label: 'groups', fields: { card: '0..1:0..N' } },
      { from: 'erd-categories', to: 'erd-categories', label: 'is parent of', fields: { card: '0..1:0..N' } },
      { from: 'erd-orders', to: 'erd-payments', label: 'is paid by', fields: { card: '1:0..1' } }
    ],
    options: {}
  }
}];
