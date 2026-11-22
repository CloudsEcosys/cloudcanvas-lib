/**
 * The network diagram's links: each its own line from device to device in runs at right angles, styled by its medium
 * (copper solid, fibre amber, wireless dotted, WAN with Cisco's lightning bolt, a VPN tunnel dashed) and thickened by
 * its speed; the interface at each end in words beside it; its words (label, speed, VLAN, subnet) on a plate; and
 * the key to the media, the line weights and the pair outline under the diagram. All of it at the text size, so it
 * reads at 0.46 (the base's plate is smaller, so plates are drawn here).
 *
 * A link down leaves the upper device's bottom and enters the lower one's top, several spread along each side in
 * the order of what they reach; it turns at a height of its own under what it leaves from in the upper row (not
 * under the tallest of that row), so no two lines run together.
 */
import { textWidth, TYPE } from '../scene.js';
import { fieldOf } from '../layout.js';

/** Each medium a link may be: its colour, its dashes, and its name in the key. WAN links carry a lightning bolt. */
const NET_MEDIA = {
  copper: { tone: 'line', title: 'Copper (Ethernet)' },
  fibre: { tone: 'amber', title: 'Fibre' },
  wireless: { tone: 'green', dash: 'dotted', title: 'Wireless' },
  wan: { tone: 'red', bolt: true, title: 'WAN (serial)' },
  vpn: { tone: 'violet', dash: 'dashed', title: 'VPN tunnel' }
};

/** Where links turn under a row: how far below it the first, and how far apart the rest. */
export const NET_WIRE = { bend: 22, stagger: 10 };

/** Ports' words: how far from the line, below a device's bottom, above a device's top, and the room they take. */
export const NET_PORT = { gap: 5, below: 16, above: 6, room: 26 };

/** A plate: its padding across, its height. */
export const NET_PLATE = { pad: 14, h: 26 };

/** A link's medium, read loosely (`Fiber` will do); copper where it says none. */
export function netMedium(link) {
  const said = String(fieldOf(link, 'medium', '')).toLowerCase().replace(/[^a-z]/g, '').replace(/^fiber$/, 'fibre');
  return NET_MEDIA[said] ? said : 'copper';
}

/** A link's stroke by its speed (`100M`, `1 Gbps`, `10G`): thicker from 10 Gb/s, thickest from 40 Gb/s. */
export function netWidth(link) {
  const match = String(fieldOf(link, 'speed', '')).match(/([\d.]+)\s*([kmgt])?/i);
  const mbps = match ? Number(match[1]) * { k: 0.001, m: 1, g: 1000, t: 1e6 }[(match[2] ?? 'm').toLowerCase()] : 0;
  return mbps >= 40000 ? 4.5 : mbps >= 10000 ? 3.5 : 2;
}

/** A VLAN as it is written on a plate or a zone: `VLAN 10`, or as given where it says VLAN already. */
export function netVlan(said) {
  const vlan = String(said ?? '').trim();
  return vlan && !/^vlan/i.test(vlan) ? `VLAN ${vlan}` : vlan;
}

/** A link's words on its plate: its pair's name where it joins a pair, its label, its speed, its VLAN, its subnet. */
export function netPlateText(link, pair = '') {
  const words = [pair, link.label, fieldOf(link, 'speed', ''), netVlan(fieldOf(link, 'vlan', '')), fieldOf(link, 'subnet', '')];
  return words.map((word) => String(word ?? '').trim()).filter(Boolean).join(' · ');
}

/** A list grouped by a key of each, in the order the keys first appear. */
export function netGroup(list, keyOf) {
  const groups = new Map();
  for (const one of list) groups.set(keyOf(one), [...(groups.get(keyOf(one)) ?? []), one]);
  return groups;
}

/** Where each link down leaves its upper device and enters its lower: spread along each side in the order of what it reaches. */
export function netEnds(wires, at) {
  const down = wires.filter((w) => !w.level);
  const mid = (id) => at.get(id).x + at.get(id).w / 2;
  const ends = new Map(down.map((w) => [w.k, [mid(w.u), mid(w.v)]]));
  const spread = (id, list, side, toward) => {
    const box = at.get(id);
    list.sort((p, q) => toward(p) - toward(q) || p.k - q.k);
    list.forEach((w, n) => { ends.get(w.k)[side] = box.x + (box.w * (n + 0.5)) / list.length; });
  };
  netGroup(down, (w) => w.u).forEach((list, id) => spread(id, list, 0, (w) => mid(w.v)));
  netGroup(down, (w) => w.v).forEach((list, id) => spread(id, list, 1, (w) => ends.get(w.k)[0]));
  return ends;
}

/**
 * Each of one device's links down, its step among the device's turning heights: those turning left lower the
 * further right they leave, those turning right lower the further left, so none crosses another.
 */
export function netSteps(list, ends) {
  const steps = new Map(list.map((w) => [w.k, 0]));
  const [x0, x1] = [(w) => ends.get(w.k)[0], (w) => ends.get(w.k)[1]];
  list.filter((w) => x1(w) < x0(w) - 0.5).sort((p, q) => x0(p) - x0(q)).forEach((w, n) => steps.set(w.k, n));
  list.filter((w) => x1(w) > x0(w) + 0.5).sort((p, q) => x0(q) - x0(p)).forEach((w, n) => steps.set(w.k, n));
  return steps;
}

/** The bottom a link turns under: the lowest of the boxes of its upper row that its run across passes over. */
export function netBase(entries, [x0, x1]) {
  const [low, high] = [Math.min(x0, x1), Math.max(x0, x1)];
  const over = entries.filter((e) => e.x <= high + 0.5 && low <= e.x + e.w + 0.5);
  return Math.max(...(over.length ? over : entries).map((e) => e.bottom));
}

/**
 * The height each link down turns at: under the boxes of its upper device's row (of its zone's row, when it leaves
 * the zone) that it passes over, each device's links a band of their own.
 */
export function netBends(wires, ends, at, rows) {
  const bends = new Map();
  const rowOf = (w) => (at.get(w.u).zone && at.get(w.u).zone !== at.get(w.v).zone ? at.get(w.u).outer : at.get(w.u).row);
  for (const [row, list] of netGroup(wires.filter((w) => !w.level), rowOf)) {
    const parents = netGroup(list, (w) => w.u);
    let offset = 0;
    for (const id of [...parents.keys()].sort((p, q) => at.get(p).x - at.get(q).x)) {
      const steps = netSteps(parents.get(id), ends);
      for (const [k, step] of steps) bends.set(k, netBase(rows.get(row), ends.get(k)) + NET_WIRE.bend + NET_WIRE.stagger * (offset + step));
      offset += Math.max(...steps.values()) + 1;
    }
  }
  return bends;
}

/**
 * A link's line, styled by its medium and speed, and its visible runs (outside its devices): straight across between
 * two in a row, or down out of the upper, across at its height, and down into the lower.
 */
export function netRoute(wire, at, end, bend) {
  const [a, b] = [at.get(wire.u), at.get(wire.v)];
  const look = NET_MEDIA[netMedium(wire.link)];
  const line = { t: 'line', tone: look.tone, width: netWidth(wire.link), ...(look.dash ? { dash: look.dash } : {}) };
  if (wire.level) {
    const y = a.y + a.h / 2;
    return { ...wire, a, b, line: { ...line, points: [[a.x + a.w / 2, y], [b.x + b.w / 2, y]] }, runs: [[[a.x + a.w, y], [b.x, y]]] };
  }
  const [x0, x1] = end;
  const [ya, yb, out, into] = [a.y + a.h / 2, b.y + b.h / 2, a.y + a.h, b.y];
  if (Math.abs(x0 - x1) < 3) return { ...wire, a, b, x0, x1, bend, line: { ...line, points: [[x0, ya], [x1, yb]] }, runs: [[[x0, out], [x1, into]]] };
  const points = [[x0, ya], [x0, bend], [x1, bend], [x1, yb]];
  return { ...wire, a, b, x0, x1, bend, line: { ...line, points }, runs: [[[x0, out], [x0, bend]], [[x0, bend], [x1, bend]], [[x1, bend], [x1, into]]] };
}

/** A WAN link's lightning bolt (Cisco's serial line): a zigzag a third of the way along its last visible run, kept clear of its words. */
export function netBolt(route) {
  const [[x0, y0], [x1, y1]] = route.runs.at(-1);
  const length = Math.hypot(x1 - x0, y1 - y0) || 1;
  const [ux, uy] = [(x1 - x0) / length, (y1 - y0) / length];
  const [mx, my] = [x0 + (x1 - x0) * 0.35, y0 + (y1 - y0) * 0.35];
  const zig = [[-9, 0], [1, 8], [-1, -8], [9, 0]].map(([along, across]) => [mx + ux * along - uy * across, my + uy * along + ux * across]);
  const points = [...route.line.points.slice(0, -1), ...zig, route.line.points.at(-1)];
  return { ...route, line: { ...route.line, points, corner: 2 }, bolt: { x: mx - 12, y: my - 12, w: 24, h: 24 } };
}

/** Every link: which end is upper (or left), its ports at each end, its words, and its route. */
export function netWires(links, at, rows, pairOf) {
  const mid = (id) => [at.get(id).x + at.get(id).w / 2, at.get(id).y + at.get(id).h / 2];
  const wires = links.map((link, k) => {
    const [a, b] = [mid(link.from), mid(link.to)];
    const level = Math.abs(a[1] - b[1]) < 1;
    const [u, v] = (level ? a[0] <= b[0] : a[1] < b[1]) ? [link.from, link.to] : [link.to, link.from];
    const port = (id) => String(fieldOf(link, id === link.from ? 'fromPort' : 'toPort', '')).trim();
    const pair = pairOf.get(u) && pairOf.get(u) === pairOf.get(v) ? pairOf.get(u).name : '';
    return { link, k, u, v, level, up: port(u), down: port(v), text: netPlateText(link, pair) };
  });
  const ends = netEnds(wires, at);
  const bends = netBends(wires, ends, at, rows);
  return wires.map((wire) => {
    const route = netRoute(wire, at, ends.get(wire.k), bends.get(wire.k));
    return netMedium(wire.link) === 'wan' ? netBolt(route) : route;
  });
}

/** The interface at each end of each link, in words beside it: under the upper device and over the lower, or over a link across. */
export function netPortLabels(routes) {
  const out = [];
  const say = (x, y, text, anchor) => out.push({ t: 'text', x, y, text, size: TYPE.text, anchor });
  for (const r of routes) {
    const [a, b] = [r.a, r.b];
    if (r.level && r.up) say(a.x + a.w + NET_PORT.gap, a.y + a.h / 2 - NET_PORT.above, r.up, 'start');
    if (r.level && r.down) say(b.x - NET_PORT.gap, a.y + a.h / 2 - NET_PORT.above, r.down, 'end');
    if (!r.level && r.up) say(r.x0 + NET_PORT.gap, a.y + a.h + NET_PORT.below, r.up, 'start');
    if (!r.level && r.down) say(r.x1 + NET_PORT.gap, b.y - NET_PORT.above, r.down, 'start');
  }
  return out;
}

/** The room a line of text takes, for keeping words apart. */
export function netTextBox(s) {
  const size = s.size ?? TYPE.text;
  const w = textWidth(s.text, size);
  return { x: s.anchor === 'end' ? s.x - w : s.anchor === 'middle' ? s.x - w / 2 : s.x, y: s.y - size, w, h: size + 4 };
}

/** Spots down a stretch of a vertical run [y0, y1] at x, a plate's half height in from each end; none if it is too short. */
export function netAlong(x, y0, y1, fractions) {
  const [top, bottom] = [y0 + NET_PLATE.h / 2, y1 - NET_PLATE.h / 2];
  return bottom < top ? [] : fractions.map((f) => [x, top + (bottom - top) * f]);
}

/**
 * Where a link's words may stand, best first: between two in a row, at the middle; a link down, on its run into the
 * lower device (above the zone it enters, then inside), then on its run across, then on its run out of the upper.
 */
export function netSpots(r, w) {
  if (r.level) return [0.5, 0.35, 0.65].map((f) => [r.runs[0][0][0] + (r.runs[0][1][0] - r.runs[0][0][0]) * f, r.runs[0][0][1]]);
  const [a, b] = [r.a, r.b];
  const zone = b.zone && b.zone !== a.zone ? b.top : Infinity;
  const into = b.y - (r.down ? NET_PORT.room : 6);
  const start = r.runs.length === 1 ? a.y + a.h + (r.up ? NET_PORT.room : 6) : r.bend + 4;
  const spots = [...netAlong(r.x1, start, Math.min(zone, into), [0.5, 0.25, 0.75, 0, 1]), ...netAlong(r.x1, zone, into, [0.5])];
  if (r.runs.length === 3 && Math.abs(r.x1 - r.x0) > w + 24) spots.push([(r.x0 + r.x1) / 2, r.bend]);
  if (r.runs.length === 3) spots.push(...netAlong(r.x0, a.y + a.h + (r.up ? NET_PORT.room : 6), r.bend, [0.5]));
  return spots.length ? spots : [[r.x1, (start + into) / 2]];
}

/** The room a plate of words takes, centred on (x, y). */
export function netPlateBox(x, y, text) {
  const w = textWidth(text, TYPE.text) + NET_PLATE.pad;
  return { x: x - w / 2, y: y - NET_PLATE.h / 2, w, h: NET_PLATE.h };
}

/** Words on a dark plate, centred on (x, y): its ground, its outline in the colour of what it names, its words. */
export function netPlate({ x, y, text, tone }) {
  const box = netPlateBox(x, y, text);
  return [
    { t: 'area', ...box, tone: 'ground', fill: 1, r: 5, stroke: false },
    { t: 'area', ...box, tone, fill: 0, r: 5 },
    { t: 'text', x, y: y + 5.5, text, size: TYPE.text, anchor: 'middle' }
  ];
}

/**
 * Each link's words for a plate on its line, at the first of its spots clear of the devices, the words and plates
 * already there and its own bolt, and where it can be, of the other lines too.
 */
export function netPlates(routes, blocked) {
  const placed = [];
  const meets = (p, list) => list.some((q) => p.x < q.x + q.w + 3 && q.x < p.x + p.w + 3 && p.y < q.y + q.h + 3 && q.y < p.y + p.h + 3);
  const runsOf = (r) => r.runs.map(([[x0, y0], [x1, y1]]) => ({ x: Math.min(x0, x1) - 1, y: Math.min(y0, y1) - 1, w: Math.abs(x1 - x0) + 2, h: Math.abs(y1 - y0) + 2 }));
  return routes.filter((r) => r.text).map((r) => {
    const rect = ([x, y]) => netPlateBox(x, y, r.text);
    const hard = [...blocked, ...placed, ...(r.bolt ? [r.bolt] : [])];
    const others = routes.filter((one) => one !== r).flatMap(runsOf);
    const spots = netSpots(r, rect([0, 0]).w);
    const spot = spots.find((p) => !meets(rect(p), hard) && !meets(rect(p), others)) ?? spots.find((p) => !meets(rect(p), hard)) ?? spots[0];
    placed.push(rect(spot));
    return { x: spot[0], y: spot[1], text: r.text, tone: r.line.tone };
  });
}

/** A key's sample: a short line of a medium or a weight, or a pair's dashed outline, at (x, y). */
export function netKeySample(entry, x, y) {
  if (entry.pair) return [{ t: 'area', x, y: y - 11, w: 44, h: 22, tone: 'line', fill: 0.04, dash: 'dashed', r: 6 }];
  const line = { t: 'line', points: [[x, y], [x + 44, y]], tone: entry.tone, width: entry.width, ...(entry.dash ? { dash: entry.dash } : {}) };
  return [entry.bolt ? netBolt({ line, runs: [line.points] }).line : line];
}

/**
 * The key under the diagram, in rows as wide as the diagram: each medium its links use, each heavier weight they
 * use (from 10G, from 40G), and the outline of a redundant pair where there is one.
 */
export function netLegend(routes, top, width, paired) {
  const media = Object.keys(NET_MEDIA).filter((name) => routes.some((r) => netMedium(r.link) === name)).map((name) => ({ ...NET_MEDIA[name], width: 2 }));
  const weights = [[3.5, '10G and up'], [4.5, '40G and up']].filter(([w]) => routes.some((r) => r.line.width === w)).map(([w, title]) => ({ tone: 'line', width: w, title }));
  const entries = [...media, ...weights, ...(paired ? [{ pair: true, title: 'Redundant pair or stack' }] : [])];
  const out = [{ t: 'text', x: 0, y: top, text: 'Key', size: TYPE.text, weight: 600, muted: true }];
  let [x, y] = [0, top + 30];
  for (const entry of entries) {
    const span = 52 + textWidth(entry.title, TYPE.text) + 30;
    if (x > 0 && x + span > width) [x, y] = [0, y + 32];
    out.push(...netKeySample(entry, x, y), { t: 'text', x: x + 52, y: y + 5, text: entry.title, size: TYPE.text });
    x += span;
  }
  return out;
}

export const FUNCTIONS = [netMedium, netWidth, netVlan, netPlateText, netGroup, netEnds, netSteps, netBase, netBends, netRoute, netBolt, netWires, netPortLabels, netTextBox, netAlong, netSpots, netPlateBox, netPlate, netPlates, netKeySample, netLegend];

export const CONSTANTS = { NET_MEDIA, NET_WIRE, NET_PORT, NET_PLATE };
