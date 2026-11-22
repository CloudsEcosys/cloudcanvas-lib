/**
 * Network diagram, drawn as a network engineer draws one with Cisco's topology icons: each device a card with its
 * role's icon (a router's diagonal arrows, a layer-2 switch's left-right arrows, a layer-3 switch's box with routing
 * arrows, a firewall's brick wall …), its name and its address; the internet and cloud services as clouds. Devices
 * stand in rows by their hops from the internet; a zone (LAN, DMZ, WAN, cloud) is a titled area round its devices,
 * with its VLAN and subnet; a redundant pair (HA firewalls, a switch stack) stands side by side in one outline. Each
 * link is its own line, styled by its medium and speed, its interface named at each end and its words on a plate;
 * a key to the media, the line weights and the pair outline stands under it all. Every word is at least the text
 * size, so it reads at 0.46.
 */
import { textWidth, TYPE, wrap } from '../scene.js';
import { fieldOf, nodeSize, reachOf, sceneOf } from '../layout.js';
import { CONSTANTS as ICON_CONSTANTS, FUNCTIONS as ICON_FUNCTIONS, netIcon, netPairShapes, netZoneKind, netZoneShapes } from './network-icons.js';
import { CONSTANTS as LAYOUT_CONSTANTS, FUNCTIONS as LAYOUT_FUNCTIONS, netLayout } from './network-layout.js';
import { CONSTANTS as WIRE_CONSTANTS, FUNCTIONS as WIRE_FUNCTIONS, NET_PORT, NET_WIRE } from './network-wires.js';
import { netLegend, netPlate, netPlateBox, netPlates, netPortLabels, netTextBox, netVlan, netWires } from './network-wires.js';

/** Each kind of device: its colour, and whether it is a cloud (drawn as one) or a card with its icon. */
const NET_DEVICES = {
  internet: { tone: 'blue', cloud: true },
  'cloud-service': { tone: 'violet', cloud: true },
  router: { tone: 'amber' },
  'l3-switch': { tone: 'green' },
  switch: { tone: 'green' },
  firewall: { tone: 'red' },
  loadbalancer: { tone: 'violet' },
  wifi: { tone: 'green' },
  server: { tone: 'blue' },
  database: { tone: 'amber' },
  storage: { tone: 'grey' },
  client: { tone: 'grey' }
};

/** A device's card: its padding, its icon's size [w, h] and the space under the icon. */
const NET_CARD = { pad: 10, icon: [56, 34], gap: 6 };

/** Rows: the least distance between them; a zone's title band, and what it grows by for a VLAN or subnet line, and for ports under it. */
const NET_ROW = { level: 104, head: 50, detail: 32, ports: 14 };

/** A device's kind, read loosely (`Wi-Fi`, `load balancer`, `L3 switch` will do), with its look; a kind not listed is a plain card. */
export function netDevice(item) {
  const said = String(fieldOf(item, 'device', '')).toLowerCase().replace(/[^a-z]/g, '');
  const name = Object.keys(NET_DEVICES).find((key) => key.replace(/[^a-z]/g, '') === said);
  return name ? { device: name, icon: !NET_DEVICES[name].cloud, ...NET_DEVICES[name] } : { device: said || 'device', tone: 'line', icon: false };
}

/** A card's words at a width: its name (up to two lines), and its address under it. */
export function netCardText(item, w) {
  const title = wrap(item.title, w - 16, TYPE.title, 2);
  const ip = String(fieldOf(item, 'ip', ''));
  const sub = ip ? wrap(ip, w - 16, TYPE.text, 2) : [];
  return { title, sub, height: (title.length * TYPE.title + sub.length * TYPE.text) * TYPE.line };
}

/** The size a device needs: its icon, its name and address, the room its shape takes, and at least `need` across for its ports. */
export function netSize(item, look, need = 0) {
  const ip = String(fieldOf(item, 'ip', ''));
  const words = Math.max(textWidth(item.title, TYPE.title), textWidth(ip, TYPE.text));
  if (look.cloud) {
    const base = nodeSize(item.title, { least: 150, most: 230, sub: ip });
    return { w: Math.round(Math.max(base.w + 40, Math.min(200, words) * 1.8 + 40, need)), h: base.h + 36 + (ip ? 4 : 0) };
  }
  const w = Math.max(150, Math.min(230, words + 32), need);
  const icon = look.icon ? NET_CARD.icon[1] + NET_CARD.gap : 0;
  return { w: Math.round(w), h: Math.round(NET_CARD.pad * 2 + icon + netCardText(item, w).height) };
}

/**
 * A device as shapes: a cloud or a card (with its icon), its name and its address under it, all standing for its
 * card. The words are the kind's own, so the address is at the text size (a box's own sub-line is smaller).
 */
export function netDeviceShapes(item, box, look) {
  const ref = item.card ? item.id : undefined;
  const text = netCardText(item, look.cloud ? box.w * 0.7 : box.w);
  const icon = look.icon ? NET_CARD.icon[1] + NET_CARD.gap : 0;
  const [cx, top] = [box.x + box.w / 2, box.y + (box.h - icon - text.height) / 2];
  const shapes = [{ t: 'box', x: box.x, y: box.y, w: box.w, h: box.h, title: '', tone: look.tone, ref, ...(look.cloud ? { shape: 'cloud' } : {}) }];
  if (look.icon) shapes.push(...netIcon(look.device, [cx - NET_CARD.icon[0] / 2, top, ...NET_CARD.icon], look.tone, ref));
  shapes.push({ t: 'text', x: cx, y: top + icon + TYPE.title * 0.95, text: text.title.join('\n'), size: TYPE.title, weight: 600, anchor: 'middle' });
  const under = top + icon + text.title.length * TYPE.title * TYPE.line + TYPE.text;
  if (text.sub.length) shapes.push({ t: 'text', x: cx, y: under, text: text.sub.join('\n'), size: TYPE.text, anchor: 'middle', muted: true });
  return shapes;
}

/** Each device's hops from the internet (from the first device of any part the internet does not reach). */
export function netRanks(items, links) {
  const near = new Map(items.map((item) => [item.id, []]));
  for (const link of links) [near.get(link.from).push(link.to), near.get(link.to).push(link.from)];
  const rank = new Map();
  const flood = (start) => {
    const queue = start.filter((id) => !rank.has(id));
    queue.forEach((id) => rank.set(id, 0));
    for (let k = 0; k < queue.length; k += 1) {
      for (const next of near.get(queue[k]).filter((id) => !rank.has(id))) [rank.set(next, rank.get(queue[k]) + 1), queue.push(next)];
    }
  };
  flood(items.filter((item) => netDevice(item).device === 'internet').map((item) => item.id));
  items.forEach((item) => flood([item.id]));
  return rank;
}

/** How wide each device must be for the ports named at its top and at its bottom to stand side by side. */
export function netPortRoom(items, links, rank) {
  const sides = new Map(items.map((item) => [item.id, { up: [], down: [] }]));
  for (const link of links.filter((one) => rank.get(one.from) !== rank.get(one.to))) {
    const down = rank.get(link.from) < rank.get(link.to);
    sides.get(link.from)[down ? 'down' : 'up'].push(textWidth(String(fieldOf(link, 'fromPort', '')), TYPE.text));
    sides.get(link.to)[down ? 'up' : 'down'].push(textWidth(String(fieldOf(link, 'toPort', '')), TYPE.text));
  }
  const need = (list) => (Math.max(0, ...list) > 0 ? list.length * (Math.max(...list) + 16) : 0);
  return new Map([...sides].map(([id, side]) => [id, Math.max(need(side.up), need(side.down))]));
}

/** The distance between rows: room under a row for each link's turn, then its words, then the ports over the next row. */
export function netLevel(links, rank) {
  const count = new Map();
  for (const link of links.filter((one) => rank.get(one.from) !== rank.get(one.to))) {
    const r = Math.min(rank.get(link.from), rank.get(link.to));
    count.set(r, (count.get(r) ?? 0) + 1);
  }
  const ports = links.some((link) => fieldOf(link, 'fromPort', '') || fieldOf(link, 'toPort', ''));
  return Math.max(NET_ROW.level, NET_WIRE.bend + NET_WIRE.stagger * (Math.max(1, ...count.values()) - 1) + 48 + (ports ? NET_PORT.room : 0));
}

/** Each zone's name, kind, VLAN and subnet (from the diagram's `zones`), and its title band: taller for a VLAN or subnet line, and for ports under it. */
export function netZoneInfo(items, links, zones) {
  const zoneOf = new Map(items.map((item) => [item.id, String(fieldOf(item, 'zone', '')).trim()]));
  const names = [...new Set(zoneOf.values())].filter(Boolean);
  const entered = (name) => links.some((link) => [[link.to, link.from, 'toPort'], [link.from, link.to, 'fromPort']].some(([a, b, side]) => zoneOf.get(a) === name && zoneOf.get(b) !== name && fieldOf(link, side, '')));
  return new Map(names.map((name) => {
    const said = zones?.[name] ?? {};
    const detail = [netVlan(said.vlan), String(said.subnet ?? '').trim()].filter(Boolean).join(' · ');
    const head = NET_ROW.head + (detail ? NET_ROW.detail : 0) + (entered(name) ? NET_ROW.ports : 0);
    return [name, { name, kind: netZoneKind(name, said.type), detail, head }];
  }));
}

/** Everything but the key, from the bottom up: zones and pairs, links, devices, ports, the links' words, zones' names. */
export function netShapes(items, looks, placed, routes) {
  const { at, zones, outlines } = placed;
  const tones = new Map([...looks].map(([id, look]) => [id, look.tone]));
  const entries = routes.filter((r) => r.b.zone && r.b.zone !== r.a.zone).map((r) => ({ zone: r.b.zone, x: r.level ? r.b.x : r.x1 }));
  const { areas, titles } = netZoneShapes(zones, entries);
  const joined = (a, b) => routes.some((r) => (r.u === a && r.v === b) || (r.u === b && r.v === a));
  const pairs = netPairShapes(outlines, at, tones, joined);
  const ports = netPortLabels(routes);
  const blocked = [...at.values(), ...titles.map(netTextBox), ...ports.map(netTextBox), ...pairs.plates.map((p) => netPlateBox(p.x, p.y, p.text))];
  const plates = netPlates(routes, blocked);
  const devices = items.flatMap((item) => netDeviceShapes(item, at.get(item.id), looks.get(item.id)));
  return [...areas, ...pairs.areas, ...routes.map((r) => r.line), ...devices, ...ports, ...[...pairs.plates, ...plates].flatMap(netPlate), ...titles];
}

/** The diagram: devices in rows from the internet down, in their zones and pairs, their links, and the key to the links under it all. */
export function drawNetwork(input) {
  const { items, options } = input;
  const links = input.links.filter((link) => link.from !== link.to);
  const rank = netRanks(items, links);
  const looks = new Map(items.map((item) => [item.id, netDevice(item)]));
  const room = netPortRoom(items, links, rank);
  const sizes = new Map(items.map((item) => [item.id, netSize(item, looks.get(item.id), room.get(item.id))]));
  const zones = netZoneInfo(items, links, options.zones);
  const placed = netLayout(items, links, rank, (id) => sizes.get(id), { level: netLevel(links, rank), zones });
  const pairOf = new Map(placed.outlines.flatMap((pair) => pair.ids.map((id) => [id, pair])));
  const routes = netWires(links, placed.at, placed.rows, pairOf);
  const shapes = netShapes(items, looks, placed, routes);
  const bottom = Math.max(...shapes.map((s) => reachOf(s).y));
  const legend = options.legend === false || !routes.length ? [] : netLegend(routes, bottom + 34, sceneOf(shapes, 0).w, placed.outlines.length > 0);
  return sceneOf([...shapes, ...legend], TYPE.text);
}

export const FUNCTIONS = [netDevice, netCardText, netSize, netDeviceShapes, netRanks, netPortRoom, netLevel, netZoneInfo, netShapes, drawNetwork, ...ICON_FUNCTIONS, ...LAYOUT_FUNCTIONS, ...WIRE_FUNCTIONS];

export const CONSTANTS = { NET_DEVICES, NET_CARD, NET_ROW, ...ICON_CONSTANTS, ...LAYOUT_CONSTANTS, ...WIRE_CONSTANTS };

export const KINDS = [{
  name: 'network', title: 'Network diagram', area: 'software',
  about: 'devices and how they connect, top down from the internet: each item a device (with its icon, address, zone and any redundant pair), each link a connection with its medium, speed, VLAN, subnet and the interface at each end',
  standard: "Cisco's network topology icons, the de facto set (no formal standard exists): diagonal arrows for routing (a router's round puck, a layer-3 switch's box), left-right arrows for layer-2 switching, a brick wall for a firewall, radio waves over an access point, a cloud for an outside network; Ethernet as a solid line and a WAN (serial) link as a lightning bolt; a dashed VPN tunnel, dotted wireless and amber fibre, the heavier lines of 10G and 40G links and a redundant pair's dashed outline, all named in the key",
  fields: {
    device: 'what it is: internet, cloud-service, router, l3-switch (a multilayer switch), switch (layer 2), firewall, loadbalancer, wifi (an access point), server, database, storage or client',
    ip: 'its address, under its name',
    zone: 'the zone it stands in (HQ LAN, DMZ, WAN, AWS VPC …), drawn as a titled area round its devices. Its kind (lan, dmz, wan or cloud) is read from its name or given in the `zones` option, with its VLAN and subnet: zones: { "DMZ": { type: "dmz", vlan: "20", subnet: "172.16.20.0/24" } }',
    pair: 'the name of the redundant pair or stack it belongs to (HA, Core stack): devices of one zone that share it stand side by side in one outline'
  },
  linkFields: {
    medium: 'copper (Ethernet, the default: solid), fibre (amber), wireless (dotted), wan (a lightning bolt) or vpn (a dashed tunnel)',
    speed: 'its speed, on its plate (100M, 1G, 10G …); the line is thicker from 10G and thicker again from 40G',
    vlan: 'its VLAN or VLANs (10, or 10,20 for a trunk), on its plate',
    subnet: 'its subnet in CIDR (a point-to-point 10.0.0.0/30), on its plate',
    fromPort: 'the interface at its first device (Gi0/1, eth0 …), beside its end there',
    toPort: 'the interface at its second device, beside its end there'
  },
  choices: {
    device: Object.keys(NET_DEVICES),
    medium: ['copper', 'fibre', 'wireless', 'wan', 'vpn']
  },
  options: { zones: {}, legend: true },
  draw: drawNetwork,
  sample: {
    title: 'Head office and branch',
    items: [
      { id: 'net-internet', title: 'Internet', fields: { device: 'internet', zone: 'WAN' } },
      { id: 'net-router', title: 'Edge router', fields: { device: 'router', ip: '203.0.113.2' } },
      { id: 'net-branch', title: 'Branch router', fields: { device: 'router', ip: '198.51.100.6' } },
      { id: 'net-fw-a', title: 'Firewall A', fields: { device: 'firewall', ip: '10.0.0.2', pair: 'HA' } },
      { id: 'net-fw-b', title: 'Firewall B', fields: { device: 'firewall', ip: '10.0.0.3', pair: 'HA' } },
      { id: 'net-lb', title: 'Load balancer', fields: { device: 'loadbalancer', ip: '172.16.20.5', zone: 'DMZ' } },
      { id: 'net-web', title: 'Web server', fields: { device: 'server', ip: '172.16.20.10', zone: 'DMZ' } },
      { id: 'net-core-1', title: 'Core 1', fields: { device: 'l3-switch', ip: '10.10.0.2', zone: 'HQ LAN', pair: 'Stack' } },
      { id: 'net-core-2', title: 'Core 2', fields: { device: 'l3-switch', ip: '10.10.0.3', zone: 'HQ LAN', pair: 'Stack' } },
      { id: 'net-wifi', title: 'Wi-Fi AP', fields: { device: 'wifi', ip: '10.10.30.5', zone: 'HQ LAN' } },
      { id: 'net-laptops', title: 'Laptops', fields: { device: 'client', ip: '10.10.30.0/24', zone: 'HQ LAN' } },
      { id: 'net-nas', title: 'File storage', fields: { device: 'storage', ip: '10.10.10.20', zone: 'HQ LAN' } },
      { id: 'net-db', title: 'Orders DB', fields: { device: 'database', ip: '10.10.10.30', zone: 'HQ LAN' } },
      { id: 'net-backup', title: 'Backup', fields: { device: 'cloud-service', ip: '10.50.1.10', zone: 'AWS VPC' } },
      { id: 'net-branch-switch', title: 'Branch switch', fields: { device: 'switch', ip: '10.20.0.2', zone: 'Branch LAN' } },
      { id: 'net-branch-desks', title: 'Branch PCs', fields: { device: 'client', ip: '10.20.0.100–150', zone: 'Branch LAN' } }
    ],
    links: [
      { from: 'net-internet', to: 'net-router', fields: { medium: 'wan', speed: '1G', subnet: '203.0.113.0/30', toPort: 'Gi0/0' } },
      { from: 'net-internet', to: 'net-branch', fields: { medium: 'wan', speed: '100M', toPort: 'Gi0/0' } },
      { from: 'net-router', to: 'net-branch', label: 'IPsec', fields: { medium: 'vpn', fromPort: 'Tu0', toPort: 'Tu0' } },
      { from: 'net-router', to: 'net-fw-a', fields: { speed: '1G', fromPort: 'Gi0/1', toPort: 'port1' } },
      { from: 'net-router', to: 'net-fw-b', fields: { speed: '1G', fromPort: 'Gi0/2', toPort: 'port1' } },
      { from: 'net-fw-a', to: 'net-fw-b', label: 'failover', fields: { fromPort: 'port4', toPort: 'port4' } },
      { from: 'net-fw-a', to: 'net-lb', fields: { speed: '1G', vlan: '20', fromPort: 'port2' } },
      { from: 'net-lb', to: 'net-web', fields: { speed: '1G' } },
      { from: 'net-fw-a', to: 'net-core-1', fields: { medium: 'fibre', speed: '10G', vlan: '10,30', fromPort: 'port3', toPort: 'Te1/1/1' } },
      { from: 'net-fw-b', to: 'net-core-2', fields: { medium: 'fibre', speed: '10G', vlan: '10,30', fromPort: 'port3', toPort: 'Te2/1/1' } },
      { from: 'net-fw-b', to: 'net-backup', label: 'IPsec', fields: { medium: 'vpn' } },
      { from: 'net-core-1', to: 'net-core-2', fields: { speed: '80G' } },
      { from: 'net-core-1', to: 'net-wifi', label: 'PoE', fields: { speed: '1G', vlan: '30' } },
      { from: 'net-wifi', to: 'net-laptops', label: 'Wi-Fi 6', fields: { medium: 'wireless' } },
      { from: 'net-core-2', to: 'net-nas', fields: { medium: 'fibre', speed: '10G' } },
      { from: 'net-core-2', to: 'net-db', fields: { medium: 'fibre', speed: '10G' } },
      { from: 'net-branch', to: 'net-branch-switch', fields: { speed: '1G', fromPort: 'Gi0/1' } },
      { from: 'net-branch-switch', to: 'net-branch-desks', fields: { speed: '1G', vlan: '10' } }
    ],
    options: {
      zones: {
        WAN: { type: 'wan' },
        DMZ: { vlan: '20', subnet: '172.16.20.0/24' },
        'HQ LAN': { vlan: '10, 30', subnet: '10.10.0.0/16' },
        'AWS VPC': { type: 'cloud', subnet: '10.50.0.0/16' },
        'Branch LAN': { vlan: '10', subnet: '10.20.0.0/24' }
      }
    }
  }
}];
