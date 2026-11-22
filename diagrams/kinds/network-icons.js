/**
 * The network diagram's pictures, after Cisco's network topology icons: diagonal arrows for routing (a router's round
 * puck, a layer-3 switch's box), left-right arrows for layer-2 switching, a brick wall for a firewall, radio waves
 * over an access point; and the areas of zones and of redundant pairs, with their names.
 *
 * An icon is drawn in a 100 × 60 box from parts: `p` a run of points (closed, or filled, where it says), `r` an arrow
 * [x0, y0, x1, y1] with its head at the end, `e` an elliptical arc [cx, cy, rx, ry, from°, to°] (0° to the right, 90° down).
 */
import { textWidth, TYPE } from '../scene.js';

/** Each device's icon. */
const NET_ICONS = {
  router: [{ e: [50, 30, 46, 25, 0, 360], closed: true }, { r: [57, 24, 79, 12] }, { r: [43, 36, 21, 48] }, { r: [21, 12, 42, 24] }, { r: [79, 48, 58, 36] }],
  'l3-switch': [{ p: [[6, 4], [94, 4], [94, 56], [6, 56]], closed: true }, { r: [57, 24, 79, 12] }, { r: [43, 36, 21, 48] }, { r: [21, 12, 42, 24] }, { r: [79, 48, 58, 36] }],
  switch: [{ p: [[6, 4], [94, 4], [94, 56], [6, 56]], closed: true }, { r: [16, 22, 84, 22] }, { r: [84, 38, 16, 38] }],
  firewall: [
    { p: [[6, 6], [94, 6], [94, 54], [6, 54]], closed: true }, { p: [[6, 22], [94, 22]] }, { p: [[6, 38], [94, 38]] },
    { p: [[36, 6], [36, 22]] }, { p: [[66, 6], [66, 22]] }, { p: [[21, 22], [21, 38]] }, { p: [[51, 22], [51, 38]] }, { p: [[81, 22], [81, 38]] },
    { p: [[36, 38], [36, 54]] }, { p: [[66, 38], [66, 54]] }
  ],
  loadbalancer: [{ e: [36, 30, 7, 7, 0, 360], closed: true, fill: true }, { r: [4, 30, 27, 30] }, { r: [42, 26, 90, 8] }, { r: [44, 30, 94, 30] }, { r: [42, 34, 90, 52] }],
  wifi: [{ p: [[26, 44], [74, 44], [74, 58], [26, 58]], closed: true }, { e: [50, 40, 11, 11, 225, 315] }, { e: [50, 40, 23, 23, 225, 315] }, { e: [50, 40, 35, 35, 225, 315] }],
  server: [{ p: [[34, 2], [66, 2], [66, 58], [34, 58]], closed: true }, { p: [[41, 13], [59, 13]] }, { p: [[41, 22], [59, 22]] }, { e: [50, 46, 3, 3, 0, 360], closed: true, fill: true }],
  database: [{ e: [50, 12, 32, 8, 0, 360], closed: true }, { p: [[18, 12], [18, 48]] }, { p: [[82, 12], [82, 48]] }, { e: [50, 48, 32, 8, 0, 180] }, { e: [50, 30, 32, 8, 0, 180] }],
  storage: [
    { p: [[14, 3], [86, 3], [86, 18], [14, 18]], closed: true }, { p: [[14, 23], [86, 23], [86, 38], [14, 38]], closed: true },
    { p: [[14, 43], [86, 43], [86, 58], [14, 58]], closed: true }, { e: [75, 10.5, 3, 3, 0, 360], closed: true, fill: true },
    { e: [75, 30.5, 3, 3, 0, 360], closed: true, fill: true }, { e: [75, 50.5, 3, 3, 0, 360], closed: true, fill: true }
  ],
  client: [{ p: [[14, 2], [86, 2], [86, 42], [14, 42]], closed: true }, { p: [[50, 42], [50, 52]] }, { p: [[30, 56], [70, 56]] }]
};

/** The kinds of zone: each one's colour and outline. A zone of no kind takes the next of `NET_ZONE_TONES`. */
const NET_ZONES = {
  lan: { tone: 'blue', dash: 'dashed' },
  dmz: { tone: 'amber', dash: 'dashed' },
  wan: { tone: 'grey', dash: 'dotted' },
  cloud: { tone: 'violet', dash: 'dashed' }
};

/** The colours of zones of no kind, in the order they first appear. */
const NET_ZONE_TONES = ['green', 'red', 'grey'];

/** A device's icon as shapes: its parts scaled into a box [x, y, w, h], in its tone, standing for its card. */
export function netIcon(name, [x, y, w, h], tone, ref) {
  const at = ([u, v]) => [x + (u * w) / 100, y + (v * h) / 60];
  const shape = ({ points, closed, fill }) => ({ t: 'poly', points: points.map(at), tone, width: 2, ...(closed ? { closed } : {}), ...(fill ? { fill: 1 } : {}), ...(ref ? { ref } : {}) });
  return (NET_ICONS[name] ?? []).flatMap(netIconPart).map(shape);
}

/** One part of an icon as runs of points: an arrow is its shaft and its filled head. */
export function netIconPart(part) {
  if (part.r) return netArrow(part.r);
  return [{ points: part.e ? netArc(part.e) : part.p, closed: Boolean(part.closed), fill: Boolean(part.fill) }];
}

/** An arrow from one point to another: a shaft, and a filled head at its end. */
export function netArrow([x0, y0, x1, y1]) {
  const length = Math.hypot(x1 - x0, y1 - y0) || 1;
  const [ux, uy] = [(x1 - x0) / length, (y1 - y0) / length];
  const [bx, by] = [x1 - ux * 11, y1 - uy * 11];
  return [
    { points: [[x0, y0], [bx, by]], closed: false, fill: false },
    { points: [[x1, y1], [bx - uy * 6, by + ux * 6], [bx + uy * 6, by - ux * 6]], closed: true, fill: true }
  ];
}

/** Points along an elliptical arc, from one angle to another (degrees, 0° to the right, 90° down). */
export function netArc([cx, cy, rx, ry, from, to]) {
  const steps = Math.max(6, Math.round(Math.abs(to - from) / 15));
  return Array.from({ length: steps + 1 }, (_, k) => {
    const a = ((from + ((to - from) * k) / steps) * Math.PI) / 180;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
  });
}

/** A zone's kind: the one the diagram gives it, else read from its name (DMZ, WAN, a cloud or VPC, a LAN), else none. */
export function netZoneKind(name, said) {
  const given = String(said ?? '').trim().toLowerCase();
  if (NET_ZONES[given]) return given;
  if (/\bdmz\b/i.test(name)) return 'dmz';
  if (/\b(wan|mpls|isp)\b/i.test(name)) return 'wan';
  if (/\b(cloud|vpc|vnet|aws|azure|gcp)\b/i.test(name)) return 'cloud';
  return /\b(lan|campus|office)\b/i.test(name) ? 'lan' : '';
}

/** A zone's look by its kind: its colour (the next spare one for a zone of no kind) and its outline. */
export function netZoneLook(kind, k) {
  return NET_ZONES[kind] ?? { tone: NET_ZONE_TONES[k % NET_ZONE_TONES.length], dash: 'dashed' };
}

/** Where a zone's name can stand in its title band, clear of every link coming in: at its left, else its right, else just past a link; or null. */
export function netZoneTitleSpot(zone, xs, width) {
  const [left, right] = [zone.x + 14, zone.x + zone.w - 14];
  const spots = [[left, 'start'], [right, 'end'], ...xs.map((x) => [x + 14, 'start'])];
  const fits = ([x, anchor]) => {
    const [from, to] = anchor === 'start' ? [x, x + width] : [x - width, x];
    return from >= left - 0.5 && to <= right + 0.5 && xs.every((e) => e < from - 12 || e > to + 12);
  };
  return spots.find(fits) ?? null;
}

/** Where a zone's name stands in its title band: where it is clear of the links coming in, else at its left. */
export function netZoneTitleAt(zone, xs, width) {
  return netZoneTitleSpot(zone, xs, width) ?? [zone.x + 14, 'start'];
}

/**
 * Each zone's area, its name at the top where no link comes in through it, and under its name its VLAN and subnet
 * where the diagram gives them.
 */
export function netZoneShapes(zones, entries) {
  const [areas, titles] = [[], []];
  let spare = 0;
  for (const zone of zones) {
    const look = netZoneLook(zone.kind, zone.kind ? 0 : spare);
    if (!zone.kind) spare += 1;
    const width = Math.max(textWidth(zone.name, TYPE.title), textWidth(zone.detail, TYPE.text));
    const xs = entries.filter((entry) => entry.zone === zone.key).map((entry) => entry.x).sort((a, b) => a - b);
    const [x, anchor] = netZoneTitleAt(zone, xs, width);
    areas.push({ t: 'area', x: zone.x, y: zone.y, w: zone.w, h: zone.h, tone: look.tone, fill: 0.07, dash: look.dash });
    titles.push({ t: 'text', x, y: zone.y + TYPE.title + 10, text: zone.name, size: TYPE.title, weight: 600, anchor, tone: look.tone });
    if (zone.detail) titles.push({ t: 'text', x, y: zone.y + TYPE.title + 32, text: zone.detail, size: TYPE.text, anchor, muted: true });
  }
  return { areas, titles };
}

/**
 * Each redundant pair (HA firewalls, a switch stack) drawn as one: a dashed outline round its devices, in their
 * colour, and its name for a plate between the first two where no link of theirs carries it.
 */
export function netPairShapes(outlines, at, tones, joined) {
  const areas = outlines.map((pair) => ({ t: 'area', x: pair.x, y: pair.y, w: pair.w, h: pair.h, tone: tones.get(pair.ids[0]), fill: 0.04, dash: 'dashed', r: 10 }));
  const plates = outlines.filter((pair) => !joined(pair.ids[0], pair.ids[1])).map((pair) => {
    const [a, b] = [at.get(pair.ids[0]), at.get(pair.ids[1])];
    return { x: (a.x + a.w + b.x) / 2, y: a.y + a.h / 2, text: pair.name, tone: tones.get(pair.ids[0]) };
  });
  return { areas, plates };
}

export const FUNCTIONS = [netIcon, netIconPart, netArrow, netArc, netZoneKind, netZoneLook, netZoneTitleSpot, netZoneTitleAt, netZoneShapes, netPairShapes];

export const CONSTANTS = { NET_ICONS, NET_ZONES, NET_ZONE_TONES };
