/**
 * The circuit kind's own layout (`./circuit.mjs`) for parts given no grid place: a schematic as an engineer draws one.
 * Signal runs left to right in columns ranked along the wires; supplies stand at the top and grounds at the bottom,
 * as flags at each pin of their nets; two-pin parts that hang from a supply or a ground (a pull-up, a load, a shunt)
 * stand upright over or under the pin they feed, or beside the line they hang from; sources stand at the left; each
 * part is turned so its pins face the parts they join, and raised or lowered so its wires run straight.
 */
import { SYMBOLS } from '../symbols.js';
import { fieldOf, numberOf, ranksOf } from '../layout.js';
import { CIRC_GRID, CIRC_SIZES, circFacing, circFlag, circLabel, circPart, circRole, circRotation, circWords } from './circuit-parts.js';

export const CIRC_PLACE = { gap: 40, row: 40, stack: 30, hang: 10, lift: 20, over: 40 };
export const CIRC_TURNS = {
  battery: [0, 180], 'dc-source': [0, 180], 'ac-source': [0, 180], 'current-source': [0, 180], phototransistor: [0, 180],
  speaker: [0, 180], microphone: [0, 180], 'connector-2': [0, 180], 'connector-3': [0, 180], 'connector-4': [0, 180],
  spdt: [0, 180], dpdt: [0, 180], potentiometer: [0, 90, 180, 270], motor: [0], buzzer: [0], antenna: [0], 'not-gate': [0],
  'schmitt-inverter': [0], buffer: [0]
};
export const CIRC_UNIT = [[1, 0], [0, 1], [-1, 0], [0, -1]];

/** What the layout knows before any place: each part's symbol and role, the nets, each net's class, and the flag at each pin. */
export function circPlan(items, joins, names, loose) {
  const roles = new Map(items.map((item) => [item.id, circRole(names.get(item.id))]));
  const { netOf, members } = circUnion(items, joins, roles);
  const cls = members.map((list) => circClassOf(list, roles, names));
  const flags = circFlagsAt(joins, members, roles, loose);
  return { items, byId: new Map(items.map((item) => [item.id, item])), names, roles, joins, netOf, members, cls, flags, loose };
}

/** The nets: pins joined by wires, and net labels of one name joined to each other. @returns each pin's net, and each net's pins */
export function circUnion(items, joins, roles) {
  const root = new Map();
  const find = (key) => { let at = key; while (root.has(at) && root.get(at) !== at) at = root.get(at); return at; };
  const join = (p, q) => { const [a, b] = [find(p), find(q)]; if (a !== b) root.set(a, b); };
  const labels = items.filter((item) => roles.get(item.id) === 'label');
  const keys = [...new Set([...joins.flatMap(({ a, b }) => [`${a.id}:${a.pin}`, `${b.id}:${b.pin}`]), ...labels.map((item) => `${item.id}:0`)])];
  joins.forEach(({ a, b }) => join(`${a.id}:${a.pin}`, `${b.id}:${b.pin}`));
  labels.forEach((item) => join(`${item.id}:0`, `${labels.find((other) => other.title === item.title).id}:0`));
  const roots = [...new Set(keys.map(find))];
  const netOf = new Map(keys.map((key) => [key, roots.indexOf(find(key))]));
  const members = roots.map(() => []);
  for (const [key, net] of netOf) members[net].push({ id: key.slice(0, key.lastIndexOf(':')), pin: Number(key.slice(key.lastIndexOf(':') + 1)) });
  return { netOf, members };
}

/** A net's class: ground or rail (it has that flag), supply or return (a cell's + or − is on it, with no flag), else signal. */
export function circClassOf(list, roles, names) {
  if (list.some(({ id }) => roles.get(id) === 'ground')) return 'ground';
  if (list.some(({ id }) => roles.get(id) === 'rail')) return 'rail';
  const cell = ({ id }) => ['battery', 'dc-source'].includes(names.get(id));
  if (list.some((m) => cell(m) && m.pin === 0)) return 'supply';
  return list.some((m) => cell(m) && m.pin === 1) ? 'return' : 'signal';
}

/** The flag at each part's pin: a ground or rail flag the diagram does not place stands at every pin of its net; a net label at the pin it is joined to. */
export function circFlagsAt(joins, members, roles, loose) {
  const flags = new Map();
  const flag = (id) => ['ground', 'rail', 'label'].includes(roles.get(id));
  for (const list of members) {
    const head = list.find(({ id }) => loose.has(id) && ['ground', 'rail'].includes(roles.get(id)));
    if (head) list.filter(({ id }) => !flag(id)).forEach(({ id, pin }) => flags.set(`${id}:${pin}`, head.id));
  }
  for (const { a, b } of joins) {
    const [label, other] = roles.get(a.id) === 'label' ? [a, b] : [b, a];
    if (loose.has(label.id) && roles.get(label.id) === 'label' && !flag(other.id)) flags.set(`${other.id}:${other.pin}`, label.id);
  }
  return flags;
}

/** Whether a net is drawn by its flags alone, with no wires. */
export function circFlagged(plan, net) {
  return (plan.members[net] ?? []).some(({ id }) => plan.loose.has(id) && ['ground', 'rail'].includes(plan.roles.get(id)));
}

/** The turns a part may take: the one asked for, else those its symbol allows. */
export function circAllowed(plan, id) {
  const [item, name] = [plan.byId.get(id), plan.names.get(id)];
  if (Number.isFinite(Number(fieldOf(item, 'rotate', NaN)))) return [circRotation(numberOf(item, 'rotate'))];
  return CIRC_TURNS[name] ?? ((SYMBOLS[name]?.pins.length ?? 0) <= 2 ? [0, 90, 180, 270] : [0]);
}

/** Which way each pin of a part would face: up to a supply, down to a ground, else toward the columns (`keyOf`) of the parts it joins. */
export function circWants(plan, id, keyOf) {
  return (SYMBOLS[plan.names.get(id)]?.pins ?? []).map((_, k) => {
    const net = plan.netOf.get(`${id}:${k}`);
    if (['rail', 'supply'].includes(plan.cls[net])) return [0, -1];
    if (['ground', 'return'].includes(plan.cls[net])) return [0, 1];
    const keys = keyOf && net !== undefined ? plan.members[net].filter((m) => m.id !== id && keyOf.has(m.id)).map((m) => keyOf.get(m.id)) : [];
    const dx = keys.length ? keys.reduce((a, b) => a + b, 0) / keys.length - keyOf.get(id) : 0;
    return dx ? [Math.sign(dx), 0] : null;
  });
}

/** The turns among `among` that face most pins the way they want; ties keep their order. */
export function circBest(name, wants, among) {
  const pins = SYMBOLS[name]?.pins ?? [];
  const score = (turn) => pins.reduce((sum, pin, k) => {
    const [vx, vy] = CIRC_UNIT[(circFacing(pin) + turn / 90) % 4];
    return sum + (wants[k] ? vx * wants[k][0] + vy * wants[k][1] : 0);
  }, 0);
  const top = Math.max(...among.map(score));
  return among.filter((turn) => score(turn) === top);
}

/** Whether a part is a two-pin part that can stand with one pin up and the other down. */
export function circTwo(plan, id) {
  const name = plan.names.get(id);
  const pins = SYMBOLS[name]?.pins ?? [];
  if (plan.roles.get(id) !== 'part' || pins.length !== 2) return false;
  return circAllowed(plan, id).some((turn) => pins.map((pin) => (circFacing(pin) + turn / 90) % 4).sort().join() === '1,3');
}

/** The pin of a two-pin part on a supply (`up`) or a ground net, or -1. */
export function circRailPin(plan, id, up) {
  const want = up ? ['rail', 'supply'] : ['ground', 'return'];
  if (!circTwo(plan, id)) return -1;
  return [0, 1].find((k) => want.includes(plan.cls[plan.netOf.get(`${id}:${k}`)])) ?? -1;
}

/** Two-pin parts end to end from a supply or a ground, through nets of two pins. `near`: each one's pin toward the start. */
export function circWalk(plan, taken, start, from) {
  const walk = { ids: [start], near: [from], end: -1, closed: false };
  for (let [id, pin] = [start, 1 - from]; ;) {
    walk.end = plan.netOf.get(`${id}:${pin}`) ?? -1;
    if (walk.end < 0) return walk;
    if (plan.cls[walk.end] !== 'signal') return { ...walk, closed: true };
    const list = plan.members[walk.end];
    const next = list.length === 2 ? list.find((m) => m.id !== id) : null;
    if (!next || taken.has(next.id) || walk.ids.includes(next.id) || !circTwo(plan, next.id)) return walk;
    [walk.ids.push(next.id), walk.near.push(next.pin)];
    [id, pin] = [next.id, 1 - next.pin];
  }
}

/** The chains, each with how it stands: `alone` between a supply and a ground, `stack` on a pin facing it, else `hang` from its net. */
export function circChains(plan, ids, turns) {
  const [taken, walks, used] = [new Set(), [], new Set()];
  for (const up of [true, false]) {
    for (const id of ids) {
      const from = taken.has(id) ? -1 : circRailPin(plan, id, up);
      if (from < 0) continue;
      const walk = circWalk(plan, taken, id, from);
      walk.ids.forEach((one) => taken.add(one));
      walks.push({ ...walk, up });
    }
  }
  return walks.map((walk) => circHang(plan, turns, walk, taken, used));
}

/** How one chain stands. One that finds no pin to stand on keeps only its first part; the rest join the signal path. */
export function circHang(plan, turns, walk, taken, used) {
  if (walk.closed) return { ...walk, mode: 'alone' };
  const at = walk.end < 0 ? null : circFacingPin(plan, turns, walk.end, walk.up ? 3 : 1, taken, used);
  if (at) return [used.add(`${at.id}:${at.pin}`), { ...walk, mode: 'stack', at }][1];
  walk.ids.slice(1).forEach((id) => taken.delete(id));
  const end = plan.netOf.get(`${walk.ids[0]}:${1 - walk.near[0]}`) ?? -1;
  return { ...walk, ids: walk.ids.slice(0, 1), near: walk.near.slice(0, 1), end, mode: 'hang' };
}

/** A pin on a net, of a part whose turn is settled, facing `want` (3 up, 1 down), with no chain on it yet. */
export function circFacingPin(plan, turns, net, want, taken, used) {
  return plan.members[net].find(({ id, pin }) => {
    const turn = turns.get(id);
    if (!turn || turn.length !== 1 || taken.has(id) || used.has(`${id}:${pin}`)) return false;
    return (circFacing(SYMBOLS[plan.names.get(id)].pins[pin]) + turn[0] / 90) % 4 === want;
  }) ?? null;
}

/** The parts each net's wires leave (`from` ends) and reach (`to` ends), and the flow between parts on the path. */
export function circFlow(plan, spine) {
  const [outs, ins] = [new Map(), new Map()];
  const add = (map, net, id) => (map.get(net) ?? map.set(net, new Set()).get(net)).add(id);
  for (const { a, b } of plan.joins) {
    const net = plan.netOf.get(`${a.id}:${a.pin}`);
    if (plan.cls[net] === 'signal') [add(outs, net, a.id), add(ins, net, b.id)];
  }
  const edges = [...outs].flatMap(([net, from]) => [...from].flatMap((u) => [...(ins.get(net) ?? [])].filter((v) => v !== u && spine.has(u) && spine.has(v)).map((v) => ({ from: u, to: v }))));
  return { edges, ins };
}

/**
 * The column a hanging chain stands in: between the parts its net joins; beside a chain stacked on its net; before
 * the part its net feeds, or after the part that feeds it; past the path if its net joins no part on it.
 */
export function circHangKey(plan, chain, rank, flow, past, stacked) {
  const spine = (plan.members[chain.end] ?? []).filter(({ id }) => rank.has(id));
  if (!spine.length) return past;
  const ranks = spine.map(({ id }) => rank.get(id));
  const [lo, hi] = [Math.min(...ranks), Math.max(...ranks)];
  if (hi > lo || stacked.has(chain.end)) return lo + 0.5;
  return spine.some(({ id }) => flow.ins.get(chain.end)?.has(id)) ? lo - 0.5 : lo + 0.5;
}

/** A part as the layout moves it: its symbol, size and turn, and its middle relative to its group. */
export function circPiece(plan, id, turnOf, cx, cy) {
  const name = plan.names.get(id);
  return { id, name, size: CIRC_SIZES[name] ?? CIRC_GRID.size, rotate: turnOf.get(id) ?? 0, cx, cy };
}

/** A chain's parts from the end it stands on outward, each with its pin toward that end. */
export function circOutward(chain) {
  return chain.ids.map((id, k) => ({ id, from: 1 - chain.near[k] })).reverse();
}

/** Upright parts one over another from a point: each one's `from` pin at the point, the next a short wire on (`way` 1 down, -1 up). */
export function circStack(plan, turnOf, list, [x, y], way) {
  const pieces = [];
  let at = [x, y];
  for (const { id, from } of list) {
    const piece = circPiece(plan, id, turnOf, 0, 0);
    const probe = circPart(piece.name, 0, 0, piece.size, piece.rotate);
    const [p, q] = [probe.pins[from], probe.pins[1 - from]];
    pieces.push({ ...piece, cx: at[0] - p.x, cy: at[1] - p.y });
    at = [at[0] - p.x + q.x, at[1] - p.y + q.y + way * CIRC_PLACE.stack];
  }
  return pieces;
}

/**
 * A part on the signal path with the chains stacked on its pins, then its feedback parts over it and under it in
 * turn. `stacks`: where each chain begins, for chains that hang beside it.
 */
export function circSpineGroup(plan, id, chains, turnOf, over) {
  const pieces = [circPiece(plan, id, turnOf, 0, 0)];
  const own = circPart(pieces[0].name, 0, 0, pieces[0].size, pieces[0].rotate);
  const stacks = [];
  for (const chain of chains.filter((one) => one.mode === 'stack' && one.at.id === id)) {
    const [pin, way] = [own.pins[chain.at.pin], chain.up ? -1 : 1];
    pieces.push(...circStack(plan, turnOf, circOutward(chain), [pin.x, pin.y + way * CIRC_PLACE.stack], way));
    stacks.push({ net: chain.end, up: chain.up, y: pin.y + way * CIRC_PLACE.stack });
  }
  [...over].filter(([, host]) => host === id).forEach(([fb], k) => {
    const boxes = pieces.map((piece) => circPart(piece.name, piece.cx, piece.cy, piece.size, piece.rotate).box);
    const piece = circPiece(plan, fb, turnOf, 0, 0);
    const y = k % 2 ? Math.max(...boxes.map((b) => b.y + b.h)) + CIRC_PLACE.over + piece.size / 2 : Math.min(...boxes.map((b) => b.y)) - CIRC_PLACE.over - piece.size / 2;
    pieces.push({ ...piece, cy: y });
  });
  return { kind: 'spine', pieces, stacks };
}

/** Two-pin parts that join two pins of one part on the path (feedback round an amplifier, a crystal across an IC): each with that part. */
export function circFeedback(plan, spine) {
  const hosts = spine.filter((id) => (SYMBOLS[plan.names.get(id)]?.pins.length ?? 0) >= 3);
  const over = new Map();
  for (const id of spine.filter((one) => plan.roles.get(one) === 'part' && SYMBOLS[plan.names.get(one)]?.pins.length === 2)) {
    const nets = [0, 1].map((k) => plan.netOf.get(`${id}:${k}`));
    const sets = nets.map((net) => new Set(plan.cls[net] === 'signal' ? plan.members[net].map((m) => m.id) : []));
    const host = hosts.find((one) => one !== id && sets[0].has(one) && sets[1].has(one));
    if (host) over.set(id, host);
  }
  return over;
}

/** Every column, left to right: sources, then the signal path's ranks with chains hanging between them, then what stands alone. */
export function circBuild(plan, chains, spine, alone, rank, flow, turnOf, over) {
  const past = Math.max(0, ...spine.map((id) => rank.get(id))) + 1;
  const columns = new Map();
  const columnAt = (key, sub) => columns.get(`${key}|${sub}`) ?? columns.set(`${key}|${sub}`, { key, sub, groups: [] }).get(`${key}|${sub}`);
  spine.forEach((id) => columnAt(rank.get(id), 0).groups.push(circSpineGroup(plan, id, chains, turnOf, over)));
  alone.forEach((id) => columnAt(-1, 0).groups.push({ kind: 'alone', pieces: [circPiece(plan, id, turnOf, 0, 0)] }));
  const [bins, stacked] = [new Map(), new Set(chains.filter((one) => one.mode === 'stack').map((one) => one.end))];
  for (const chain of chains.filter((one) => one.mode === 'hang')) {
    const key = circHangKey(plan, chain, rank, flow, past, stacked);
    const bin = bins.get(`${key}|${chain.end}`) ?? bins.set(`${key}|${chain.end}`, { key, ups: [], downs: [], k: bins.size }).get(`${key}|${chain.end}`);
    const group = { kind: 'hang', net: chain.end, up: chain.up, pieces: circStack(plan, turnOf, circOutward(chain), [0, 0], chain.up ? -1 : 1) };
    (chain.up ? bin.ups : bin.downs).push(group);
  }
  for (const bin of bins.values()) bin.ups.forEach((group, j) => columnAt(bin.key, bin.k * 100 + j + 1).groups.push(group));
  for (const bin of bins.values()) bin.downs.forEach((group, j) => columnAt(bin.key, bin.k * 100 + j + 1).groups.push(group));
  chains.filter((chain) => chain.mode === 'alone').forEach((chain, k) => columnAt(past + 1, k).groups.push({
    kind: 'alone', pieces: circStack(plan, turnOf, chain.ids.map((id, j) => ({ id, from: chain.near[j] })), [0, 0], chain.up ? 1 : -1)
  }));
  return [...columns.values()].sort((p, q) => p.key - q.key || p.sub - q.sub);
}

/** The flag a pin of a placed part carries, if any. */
export function circFlagOf(plan, id, k, pin) {
  const flag = plan.flags.get(`${id}:${k}`);
  return flag ? [circFlag(plan.byId.get(flag), plan.names.get(flag), pin)] : [];
}

/** What a group covers about its origin: its parts' boxes, their words beside them, and the flags at their pins. */
export function circExtent(plan, pieces) {
  const boxes = pieces.flatMap((piece) => {
    const part = circPart(piece.name, piece.cx, piece.cy, piece.size, piece.rotate);
    const label = circLabel(part, circWords(plan.byId.get(piece.id)), []).rect;
    return [part.box, label, ...part.pins.flatMap((pin, k) => circFlagOf(plan, piece.id, k, pin).flatMap((flag) => flag.rects))];
  });
  return { x0: Math.min(...boxes.map((b) => b.x)), y0: Math.min(...boxes.map((b) => b.y)), x1: Math.max(...boxes.map((b) => b.x + b.w)), y1: Math.max(...boxes.map((b) => b.y + b.h)) };
}

/** Each column's place across: clear of the one before by a gap for wires. */
export function circAcross(columns) {
  let right = null;
  for (const column of columns) {
    const left = Math.max(...column.groups.map((group) => -group.ext.x0));
    column.x = right === null ? 0 : Math.ceil((right + CIRC_PLACE.gap + left) / 10) * 10;
    right = column.x + Math.max(...column.groups.map((group) => group.ext.x1));
  }
}

/** A part's height on the path: its first input lined up with the pin that feeds it, a short rise off a pin that faces up or down. */
export function circAim(plan, group, placed) {
  const piece = group.pieces[0];
  const part = circPart(piece.name, 0, 0, piece.size, piece.rotate);
  const order = part.pins.map((pin, k) => ({ pin, k })).sort((p, q) => (p.pin.dir === 2 ? 0 : 1) - (q.pin.dir === 2 ? 0 : 1) || p.k - q.k);
  for (const { pin, k } of order) {
    const net = plan.netOf.get(`${piece.id}:${k}`);
    const before = plan.cls[net] === 'signal' ? placed.get(net)?.[0] : null;
    const rise = (dir, sign) => (dir === 3 ? -sign : dir === 1 ? sign : 0) * CIRC_PLACE.lift;
    if (before) return before.y + rise(before.dir, 1) + rise(pin.dir, -1) - pin.y;
  }
  return null;
}

/** A placed group's pins recorded by net (nets with wires only), the pins that carry a rail flag (under `rail`), and where its stacked chains begin. */
export function circEnter(plan, group, x, placed, stacks) {
  for (const piece of group.pieces) {
    const part = circPart(piece.name, x + piece.cx, group.y + piece.cy, piece.size, piece.rotate);
    part.pins.forEach((pin, k) => {
      const net = plan.netOf.get(`${piece.id}:${k}`);
      if (net !== undefined && !circFlagged(plan, net)) placed.set(net, [...(placed.get(net) ?? []), pin]);
      if (plan.cls[net] === 'rail' && plan.flags.has(`${piece.id}:${k}`)) placed.set('rail', [...(placed.get('rail') ?? []), pin]);
    });
  }
  for (const stack of group.stacks ?? []) if (!stacks.has(`${stack.net}:${stack.up}`)) stacks.set(`${stack.net}:${stack.up}`, group.y + stack.y);
}

/** Groups in one column at their heights, in order of height, none over another. */
export function circSettle(groups, aimOf, enter) {
  const aims = groups.map((group, k) => ({ group, aim: aimOf(group), k })).sort((p, q) => (p.aim ?? Infinity) - (q.aim ?? Infinity) || p.k - q.k);
  let floor = -Infinity;
  for (const { group, aim } of aims) {
    const least = floor - group.ext.y0;
    group.y = Math.max(aim ?? (Number.isFinite(floor) ? least : 0), least);
    floor = group.y + group.ext.y1 + CIRC_PLACE.row;
    enter(group);
  }
}

/** A hanging chain's height: level with a chain stacked on its net, else a short rise off the net's line. */
export function circHangAt(group, placed, stacks) {
  const stacked = stacks.get(`${group.net}:${group.up}`);
  if (stacked !== undefined) return stacked;
  const line = placed.get(group.net) ?? [];
  const flat = line.find((pin) => pin.dir % 2 === 0) ?? line[0];
  return (flat ? flat.y : 0) + (group.up ? -1 : 1) * CIRC_PLACE.hang;
}

/**
 * What stands alone: level with the top of a supply it shares a wire with, else the bottom of a return, else its
 * rail flag on the row of the rail flags placed before it, else on the middle line.
 */
export function circAloneAt(plan, group, placed) {
  for (const piece of group.pieces) {
    const part = circPart(piece.name, piece.cx, piece.cy, piece.size, piece.rotate);
    const hit = part.pins.map((pin, k) => ({ pin, net: plan.netOf.get(`${piece.id}:${k}`) })).find(({ net }) => ['supply', 'return'].includes(plan.cls[net]) && placed.has(net));
    if (!hit) continue;
    const ys = placed.get(hit.net).map((pin) => pin.y);
    return (plan.cls[hit.net] === 'supply' ? Math.min(...ys) : Math.max(...ys)) - hit.pin.y;
  }
  return circRailRow(plan, group, placed.get('rail')) ?? -(group.ext.y0 + group.ext.y1) / 2;
}

/** The height that puts a group's first pin with a rail flag on the row of the highest rail flag already placed, or null. */
export function circRailRow(plan, group, rails) {
  if (!rails?.length) return null;
  for (const piece of group.pieces) {
    const part = circPart(piece.name, piece.cx, piece.cy, piece.size, piece.rotate);
    const k = part.pins.findIndex((_, n) => plan.cls[plan.netOf.get(`${piece.id}:${n}`)] === 'rail' && plan.flags.has(`${piece.id}:${n}`));
    if (k >= 0) return Math.min(...rails.map((pin) => pin.y)) - part.pins[k].y;
  }
  return null;
}

/** Every group at its height: the signal path column by column, then the hanging chains, then what stands alone. */
export function circDown(plan, columns) {
  const [placed, stacks] = [new Map(), new Map()];
  const enterAt = (x) => (group) => circEnter(plan, group, x, placed, stacks);
  for (const column of columns) circSettle(column.groups.filter((g) => g.kind === 'spine'), (g) => circAim(plan, g, placed), enterAt(column.x));
  for (const column of columns) circSettle(column.groups.filter((g) => g.kind === 'hang'), (g) => circHangAt(g, placed, stacks), enterAt(column.x));
  for (const column of columns) circSettle(column.groups.filter((g) => g.kind === 'alone'), (g) => circAloneAt(plan, g, placed), enterAt(column.x));
}

/** Each part's turn: chains upright with their supply end up (ground end down), feedback from its host's input to its output, the rest facing the columns they join. */
export function circTurnAll(plan, turns, chains, keyOf, over) {
  const turnOf = new Map();
  for (const [id, host] of over) {
    const input = (k) => (plan.members[plan.netOf.get(`${id}:${k}`)] ?? []).some((m) => m.id === host && (circFacing(SYMBOLS[plan.names.get(host)].pins[m.pin]) + turns.get(host)[0] / 90) % 4 === 2);
    turnOf.set(id, circBest(plan.names.get(id), [0, 1].map((k) => [input(k) ? -1 : 1, 0]), turns.get(id))[0]);
  }
  for (const chain of chains) {
    chain.ids.forEach((id, k) => {
      const wants = [0, 1].map((pin) => (pin === chain.near[k]) === chain.up ? [0, -1] : [0, 1]);
      turnOf.set(id, circBest(plan.names.get(id), wants, circAllowed(plan, id))[0]);
    });
  }
  for (const [id, among] of turns) if (!turnOf.has(id)) turnOf.set(id, circBest(plan.names.get(id), circWants(plan, id, keyOf), among)[0]);
  return turnOf;
}

/** Every part's place and turn when the diagram gives none. @returns a Map of id → { cx, cy, rotate, size } */
export function circAuto(plan) {
  const ids = plan.items.map((item) => item.id).filter((id) => !plan.loose.has(id));
  const turns = new Map(ids.map((id) => [id, circBest(plan.names.get(id), circWants(plan, id, null), circAllowed(plan, id))]));
  const chains = circChains(plan, ids, turns);
  const chained = new Set(chains.flatMap((chain) => chain.ids));
  const alone = ids.filter((id) => !chained.has(id) && (SYMBOLS[plan.names.get(id)]?.pins ?? []).every((_, k) => ['rail', 'supply', 'ground', 'return'].includes(plan.cls[plan.netOf.get(`${id}:${k}`)])));
  const path = ids.filter((id) => !chained.has(id) && !alone.includes(id));
  const over = circFeedback(plan, path);
  const spine = path.filter((id) => !over.has(id));
  const flow = circFlow(plan, new Set(spine));
  const { rank } = ranksOf(spine, flow.edges);
  const past = Math.max(0, ...spine.map((id) => rank.get(id))) + 1;
  const keyOf = new Map([...rank, ...alone.map((id) => [id, -1])]);
  const stacked = new Set(chains.filter((chain) => chain.mode === 'stack').map((chain) => chain.end));
  for (const chain of chains) chain.ids.forEach((id) => keyOf.set(id, chain.mode === 'stack' ? rank.get(chain.at.id) : chain.mode === 'alone' ? past + 1 : circHangKey(plan, chain, rank, flow, past, stacked)));
  over.forEach((host, id) => keyOf.set(id, rank.get(host)));
  const turnOf = circTurnAll(plan, turns, chains, keyOf, over);
  const columns = circBuild(plan, chains, spine, alone, rank, flow, turnOf, over);
  columns.forEach((column) => column.groups.forEach((group) => { group.ext = circExtent(plan, group.pieces); }));
  circAcross(columns);
  circDown(plan, columns);
  return new Map(columns.flatMap((column) => column.groups.flatMap((group) => group.pieces.map((p) => [p.id, { cx: column.x + p.cx, cy: group.y + p.cy, rotate: p.rotate, size: p.size }]))));
}
