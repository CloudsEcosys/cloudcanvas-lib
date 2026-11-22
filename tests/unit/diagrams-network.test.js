// The network diagram: the internet at the top, Cisco-style icons, zones and pairs round their devices, each link its
// own line styled by its medium, its ports at its ends and its words on a plate clear of everything else.
import assert from 'node:assert/strict';
import test from 'node:test';
import { KINDS, scene } from '../../diagrams/index.js';
import { CONSTANTS, netDevice, netRanks } from '../../diagrams/kinds/network.js';
import { netMedium, netWidth } from '../../diagrams/kinds/network-wires.js';
import { textWidth, TYPE } from '../../diagrams/scene.js';

const kind = KINDS.find((one) => one.name === 'network');
const sample = kind.sample;
const bare = (input) => ({ ...input, options: { ...(input.options ?? {}), legend: false } });
const boxes = (drawn) => drawn.shapes.filter((s) => s.t === 'box');
const wires = (drawn) => drawn.shapes.filter((s) => s.t === 'line');
/** The plates the kind draws (its ground, its outline, its words): each as its box, its centre and its words. */
const plates = (drawn) => drawn.shapes.flatMap((s, k) => (s.t === 'area' && s.tone === 'ground' ? [{ x: s.x, y: s.y, w: s.w, h: s.h, mid: [s.x + s.w / 2, s.y + s.h / 2], text: drawn.shapes[k + 2].text }] : []));
const texts = (drawn) => drawn.shapes.filter((s) => s.t === 'text');
const within = ([x, y], box) => x > box.x && x < box.x + box.w && y > box.y && y < box.y + box.h;
const holds = (area, box) => box.x >= area.x && box.y >= area.y && box.x + box.w <= area.x + area.w && box.y + box.h <= area.y + area.h;
const meet = (p, q) => p.x < q.x + q.w && q.x < p.x + p.w && p.y < q.y + q.h && q.y < p.y + p.h;
const textBox = (s) => {
  const w = textWidth(s.text, s.size ?? TYPE.text);
  return { x: s.anchor === 'end' ? s.x - w : s.anchor === 'middle' ? s.x - w / 2 : s.x, y: s.y - (s.size ?? TYPE.text), w, h: (s.size ?? TYPE.text) + 2 };
};
const box = (drawn, id) => boxes(drawn).find((s) => s.ref === id);
const ports = (drawn) => texts(drawn).filter((s) => s.size === TYPE.text && !s.muted && s.anchor !== 'middle');
const paired = (input, link) => {
  const pairOf = (id) => input.items.find((item) => item.id === id).fields.pair;
  return Boolean(pairOf(link.from)) && pairOf(link.from) === pairOf(link.to);
};

/** Whether a run between two points goes through the inside of a box. */
function through([x0, y0], [x1, y1], b) {
  const [left, right, top, bottom] = [Math.min(x0, x1), Math.max(x0, x1), Math.min(y0, y1), Math.max(y0, y1)];
  return right > b.x + 0.5 && left < b.x + b.w - 0.5 && bottom > b.y + 0.5 && top < b.y + b.h - 0.5;
}

/** A harder case: two routers, a firewall pair, two zones, a device outside any zone, a stack of three, ports, every medium. */
const hard = {
  items: [
    { id: 'i', title: 'Internet', fields: { device: 'internet' } },
    { id: 'r1', title: 'Router A', fields: { device: 'router', ip: '203.0.113.1' } },
    { id: 'r2', title: 'Router B', fields: { device: 'router', ip: '203.0.113.5' } },
    { id: 'fw1', title: 'Firewall A', fields: { device: 'firewall', pair: 'HA pair' } },
    { id: 'fw2', title: 'Firewall B', fields: { device: 'firewall', pair: 'HA pair' } },
    { id: 'lb', title: 'Load balancer', fields: { device: 'Load Balancer', zone: 'Web tier' } },
    { id: 'w1', title: 'Web 1', fields: { device: 'server', zone: 'Web tier' } },
    { id: 'w2', title: 'Web 2', fields: { device: 'server', zone: 'Web tier' } },
    { id: 's1', title: 'Stack 1', fields: { device: 'L3 switch', zone: 'Data', pair: 'Stack' } },
    { id: 's2', title: 'Stack 2', fields: { device: 'L3 switch', zone: 'Data', pair: 'Stack' } },
    { id: 's3', title: 'Stack 3', fields: { device: 'L3 switch', zone: 'Data', pair: 'Stack' } },
    { id: 'db', title: 'Orders DB', fields: { device: 'database', zone: 'Data' } },
    { id: 'st', title: 'Backups', fields: { device: 'storage', zone: 'Data' } },
    { id: 'api', title: 'Payments API', fields: { device: 'Cloud Service' } },
    { id: 'x', title: 'Printer', fields: { device: 'printer' } }
  ],
  links: [
    { from: 'i', to: 'r1', fields: { medium: 'wan', speed: '10G', toPort: 'Gi0/0' } }, { from: 'i', to: 'r2', fields: { medium: 'WAN', speed: '10G' } },
    { from: 'r1', to: 'fw1', fields: { fromPort: 'Gi0/1', toPort: 'eth1' } }, { from: 'r2', to: 'fw2', fields: { fromPort: 'Gi0/1', toPort: 'eth1' } },
    { from: 'r1', to: 'fw2', label: 'cross', fields: { fromPort: 'Gi0/2', toPort: 'eth2' } }, { from: 'fw1', to: 'fw2', label: 'sync', fields: { fromPort: 'eth9', toPort: 'eth9' } },
    { from: 'fw1', to: 'lb', fields: { vlan: '30', subnet: '10.30.0.0/24' } }, { from: 'lb', to: 'w1' }, { from: 'lb', to: 'w2' },
    { from: 'fw2', to: 's1', fields: { medium: 'fiber', speed: '40G', vlan: '40' } }, { from: 's1', to: 's2' }, { from: 's2', to: 's3' },
    { from: 's1', to: 'db', fields: { medium: 'fibre', speed: '10G' } }, { from: 's3', to: 'st' },
    { from: 'i', to: 'api', label: 'API over TLS', fields: { medium: 'vpn' } }, { from: 's2', to: 'x', label: 'print', fields: { medium: 'wireless' } }
  ],
  options: { zones: { Data: { type: 'lan', vlan: '40', subnet: '10.40.0.0/24' } } }
};

test('the internet stands at the top, and every device stands below the ones nearer the internet (a pair side by side)', () => {
  for (const input of [sample, hard]) {
    const drawn = scene('network', input);
    const internet = input.items.find((item) => item.fields.device === 'internet').id;
    for (const other of boxes(drawn)) if (other.ref !== internet) assert.ok(box(drawn, internet).y + box(drawn, internet).h <= other.y, `${other.ref} is below the internet`);
    const hops = netRanks(input.items, input.links);
    for (const { from, to } of input.links.filter((link) => !paired(input, link))) {
      const [near, far] = hops.get(from) <= hops.get(to) ? [from, to] : [to, from];
      if (hops.get(near) < hops.get(far)) assert.ok(box(drawn, near).y + box(drawn, near).h <= box(drawn, far).y, `${near} over ${far}`);
    }
  }
});

/** The area under a zone's title. */
const zoneArea = (drawn, name) => {
  const title = texts(drawn).find((s) => s.text === name && s.size === TYPE.title);
  return drawn.shapes.filter((s) => s.t === 'area' && within([title.x, title.y], s)).sort((p, q) => p.w * p.h - q.w * q.h)[0];
};

test('each zone is a titled area that holds its devices and no others, coloured by its kind, its VLAN and subnet clear of the links in', () => {
  for (const input of [sample, hard]) {
    const drawn = scene('network', input);
    const names = [...new Set(input.items.map((item) => item.fields.zone).filter(Boolean))];
    for (const name of names) {
      const area = zoneArea(drawn, name);
      for (const item of input.items) {
        const b = box(drawn, item.id);
        assert.equal(holds(area, b) ? 'inside' : meet(area, b) ? 'across' : 'outside', item.fields.zone === name ? 'inside' : 'outside', `${item.title} and ${name}`);
      }
    }
  }
  for (const input of [sample, hard]) {
    const drawn = scene('network', bare(input));
    const words = texts(drawn).filter((t) => drawn.shapes.some((a) => a.t === 'area' && within([t.x, t.y], a)) && (t.size === TYPE.title || t.muted) && t.anchor !== 'middle');
    for (const t of words) for (const wire of wires(drawn)) for (let k = 1; k < wire.points.length; k += 1) assert.ok(!through(wire.points[k - 1], wire.points[k], textBox(t)), `a link through ${t.text}`);
  }
  const drawn = scene('network', sample);
  assert.equal(zoneArea(drawn, 'DMZ').tone, 'amber');
  assert.equal(zoneArea(drawn, 'HQ LAN').tone, 'blue');
  assert.equal(zoneArea(drawn, 'WAN').dash, 'dotted');
  assert.equal(zoneArea(drawn, 'AWS VPC').tone, 'violet');
  for (const detail of ['VLAN 20 · 172.16.20.0/24', 'VLAN 10, 30 · 10.10.0.0/16', '10.50.0.0/16']) assert.ok(texts(drawn).some((s) => s.text === detail), detail);
});

test('each kind of device has its own Cisco-style icon on its card, with its name and address under it', () => {
  const icons = Object.values(CONSTANTS.NET_ICONS).map((parts) => JSON.stringify(parts));
  assert.equal(new Set(icons).size, icons.length);
  for (const device of kind.choices.device) assert.ok(CONSTANTS.NET_DEVICES[device].cloud || CONSTANTS.NET_ICONS[device], `${device} has an icon`);
  assert.equal(netDevice({ fields: { device: 'Wi-Fi' } }).device, 'wifi');
  assert.equal(netDevice({ fields: { device: 'load balancer' } }).device, 'loadbalancer');
  assert.equal(netDevice({ fields: { device: 'L3 Switch' } }).device, 'l3-switch');
  const drawn = scene('network', sample);
  assert.equal(box(drawn, 'net-internet').shape, 'cloud');
  assert.equal(box(drawn, 'net-backup').shape, 'cloud');
  assert.equal(box(drawn, 'net-fw-a').tone, 'red');
  for (const item of sample.items.filter((one) => !CONSTANTS.NET_DEVICES[one.fields.device].cloud)) {
    const card = box(drawn, item.id);
    const icon = drawn.shapes.filter((s) => s.t === 'poly' && s.ref === item.id);
    assert.ok(icon.length > 0 && icon.every((s) => s.points.every((p) => within(p, card))), `${item.title} has its icon on its card`);
    for (const words of [item.title, item.fields.ip]) assert.ok(texts(drawn).some((s) => s.text === words && within([s.x, s.y], card)), `${item.title} shows ${words}`);
  }
  assert.equal(drawn.shapes.filter((s) => s.t === 'poly' && s.ref === 'net-db').length > 0, true);
});

test('links pass under no device but their own two, and leave and enter each device at a place of their own', () => {
  for (const input of [sample, hard]) {
    const drawn = scene('network', bare(input));
    assert.equal(wires(drawn).length, input.links.length);
    for (const wire of wires(drawn)) {
      const ends = boxes(drawn).filter((b) => within(wire.points[0], b) || within(wire.points.at(-1), b));
      assert.equal(ends.length, 2, `a link from one device to another: ${JSON.stringify(wire.points)}`);
      for (let k = 1; k < wire.points.length; k += 1) for (const b of boxes(drawn).filter((one) => !ends.includes(one))) assert.ok(!through(wire.points[k - 1], wire.points[k], b), `a run under ${b.title}`);
    }
    const down = wires(drawn).filter((wire) => wire.points[0][1] !== wire.points.at(-1)[1]);
    for (const end of [(wire) => wire.points[0], (wire) => wire.points.at(-1)]) {
      const places = down.map((wire) => `${Math.round(end(wire)[0])},${Math.round(end(wire)[1])}`);
      assert.equal(new Set(places).size, places.length, 'no two links leave or enter a device at one place');
    }
  }
});

test('no two links run along one another', () => {
  for (const input of [sample, hard]) {
    const runs = wires(scene('network', bare(input))).flatMap((wire, n) => wire.points.slice(1).map((q, k) => ({ n, p: wire.points[k], q })));
    const flat = runs.filter(({ p, q }) => Math.abs(p[1] - q[1]) < 0.5 && Math.abs(p[0] - q[0]) > 0.5);
    for (const a of flat) {
      for (const b of flat.filter((one) => one.n > a.n && Math.abs(one.p[1] - a.p[1]) < 0.5)) {
        const overlap = Math.min(Math.max(a.p[0], a.q[0]), Math.max(b.p[0], b.q[0])) - Math.max(Math.min(a.p[0], a.q[0]), Math.min(b.p[0], b.q[0]));
        assert.ok(overlap < 1, `two links run together at y ${a.p[1]}`);
      }
    }
  }
});

test('each medium has its own line: copper solid, fibre amber, wireless dotted, WAN a lightning bolt, VPN dashed; speed thickens it', () => {
  assert.deepEqual(kind.choices.medium, Object.keys(CONSTANTS.NET_MEDIA));
  assert.equal(netMedium({ fields: { medium: 'Fiber' } }), 'fibre');
  assert.equal(netMedium({ fields: {} }), 'copper');
  assert.deepEqual(['100M', '1 Gbps', '10G', '40GbE', '100G', ''].map((speed) => netWidth({ fields: { speed } })), [2, 2, 3.5, 4.5, 4.5, 2]);
  const drawn = scene('network', bare(hard));
  const lineOf = (from, to) => wires(drawn)[hard.links.findIndex((link) => link.from === from && link.to === to)];
  assert.equal(lineOf('r1', 'fw1').dash, undefined);
  assert.equal(lineOf('s1', 'db').tone, 'amber');
  assert.equal(lineOf('s2', 'x').dash, 'dotted');
  assert.equal(lineOf('i', 'api').dash, 'dashed');
  assert.equal(lineOf('fw2', 's1').width, 4.5);
  for (const wan of [lineOf('i', 'r1'), lineOf('i', 'r2')]) assert.ok(wan.points.slice(1).some((q, k) => Math.abs(q[0] - wan.points[k][0]) > 0.5 && Math.abs(q[1] - wan.points[k][1]) > 0.5), 'a WAN link zigzags');
});

test('each link\'s words stand on a plate on its line, clear of the devices, the zones\' titles, the ports and each other', () => {
  for (const input of [sample, hard]) {
    const drawn = scene('network', bare(input));
    const on = ([x, y], [x0, y0], [x1, y1]) => x >= Math.min(x0, x1) - 0.5 && x <= Math.max(x0, x1) + 0.5 && y >= Math.min(y0, y1) - 0.5 && y <= Math.max(y0, y1) + 0.5;
    const linked = plates(drawn).filter((s) => wires(drawn).some((wire) => wire.points.slice(1).some((q, k) => on(s.mid, wire.points[k], q))));
    const words = input.links.filter((link) => link.label || paired(input, link) || Object.keys(link.fields ?? {}).some((key) => ['speed', 'vlan', 'subnet'].includes(key)));
    assert.equal(linked.length, words.length, 'every link with words has a plate on its line');
    const titles = texts(drawn).filter((s) => s.anchor !== 'middle').map(textBox);
    for (const p of plates(drawn)) for (const other of [...boxes(drawn), ...titles]) assert.ok(!meet(p, other), `a plate on ${other.title ?? 'a title or port'}`);
    plates(drawn).forEach((p, k, all) => all.slice(k + 1).forEach((q) => assert.ok(!meet(p, q), 'two plates meet')));
  }
});

test('each port is named beside its own end of its link, clear of the devices and the other ports', () => {
  for (const input of [sample, hard]) {
    const drawn = scene('network', bare(input));
    const said = input.links.flatMap((link) => ['fromPort', 'toPort'].map((side) => link.fields?.[side]).filter(Boolean));
    assert.deepEqual(ports(drawn).map((s) => s.text).sort(), said.sort());
    const rects = ports(drawn).map(textBox);
    for (const r of rects) for (const b of boxes(drawn)) assert.ok(!meet(r, b), `a port's name on ${b.title}`);
    rects.forEach((p, k) => rects.slice(k + 1).forEach((q) => assert.ok(!meet(p, q), 'two ports meet')));
  }
  const drawn = scene('network', sample);
  const name = ports(drawn).find((s) => s.text === 'Gi0/1');
  const router = box(drawn, 'net-router');
  assert.ok(name.y > router.y + router.h && name.y < router.y + router.h + 20, 'Gi0/1 is under the edge router');
});

test('a redundant pair stands side by side in one outline, its name on the link between them or alone between them', () => {
  const drawn = scene('network', hard);
  const [a, b] = ['fw1', 'fw2'].map((id) => box(drawn, id));
  assert.equal(a.y + a.h / 2, b.y + b.h / 2);
  const outline = drawn.shapes.filter((s) => s.t === 'area' && s.r === 10 && holds(s, a));
  assert.equal(outline.length, 1);
  assert.ok(holds(outline[0], b) && boxes(drawn).filter((one) => holds(outline[0], one)).length === 2, 'the outline holds the pair and nothing else');
  const sync = plates(drawn).find((s) => s.text === 'HA pair · sync');
  assert.ok(sync.x > a.x + a.w && sync.x + sync.w < b.x, 'the pair\'s link carries its name between them');
  const stack = ['s1', 's2', 's3'].map((id) => box(drawn, id));
  assert.ok(stack[0].x + stack[0].w < stack[1].x && stack[1].x + stack[1].w < stack[2].x && stack.every((s) => s.y === stack[0].y), 'a stack of three stands in one row');
  const alone = scene('network', { items: [{ id: 'p', title: 'P', fields: { device: 'switch', pair: 'Stack' } }, { id: 'q', title: 'Q', fields: { device: 'switch', pair: 'Stack' } }] });
  assert.ok(plates(alone).some((s) => s.text === 'Stack'), 'a pair with no link between them still shows its name');
});

test('a key under the diagram names each medium its links use, each heavier weight they use, and the pair outline where there is one', () => {
  const keyOf = (drawn) => {
    const heading = texts(drawn).find((s) => s.text === 'Key' && s.muted);
    const bottom = Math.max(...drawn.shapes.filter((s) => s.t === 'box' || (s.t === 'area' && s.y < heading.y)).map((s) => s.y + s.h));
    assert.ok(heading.y > bottom, 'the key stands under the diagram');
    return texts(drawn).filter((s) => s.y > heading.y).map((s) => s.text);
  };
  assert.deepEqual(keyOf(scene('network', sample)), ['Copper (Ethernet)', 'Fibre', 'Wireless', 'WAN (serial)', 'VPN tunnel', '10G and up', '40G and up', 'Redundant pair or stack']);
  const drawn = scene('network', sample);
  const weight = (title) => drawn.shapes[drawn.shapes.findIndex((s) => s.t === 'text' && s.text === title) - 1];
  assert.deepEqual([weight('10G and up').width, weight('40G and up').width], [3.5, 4.5], 'each weight is shown at its width');
  assert.equal(weight('Redundant pair or stack').dash, 'dashed', 'the pair outline is shown dashed');
  const copper = scene('network', { items: [{ id: 'a', title: 'A' }, { id: 'b', title: 'B' }], links: [{ from: 'a', to: 'b' }] });
  assert.deepEqual(keyOf(copper), ['Copper (Ethernet)'], 'a plain network\'s key names only copper');
  assert.equal(texts(scene('network', bare({ items: [{ id: 'a', title: 'A' }, { id: 'b', title: 'B' }], links: [{ from: 'a', to: 'b' }] }))).filter((s) => s.text === 'Key').length, 0);
});

test('every word reads at 0.46: nothing under the text size, and no plate or sub-line of the base\'s smaller type', () => {
  for (const input of [sample, hard]) {
    const drawn = scene('network', input);
    assert.ok(texts(drawn).every((s) => s.size >= TYPE.text), texts(drawn).filter((s) => s.size < TYPE.text).map((s) => s.text).join(', '));
    assert.ok(!drawn.shapes.some((s) => s.t === 'plate' || (s.t === 'box' && s.sub)), 'no base plate or sub-line');
    for (const item of input.items.filter((one) => one.fields.ip)) assert.ok(texts(drawn).some((s) => s.text === item.fields.ip && s.size === TYPE.text), `${item.title}'s address`);
  }
});

test('a row starts just under what it hangs from, not under the tallest of the row above, and zones never meet', () => {
  const drawn = scene('network', sample);
  const branch = zoneArea(drawn, 'Branch LAN');
  const ha = drawn.shapes.find((s) => s.t === 'area' && s.r === 10 && holds(s, box(drawn, 'net-fw-a')));
  for (const name of ['DMZ', 'HQ LAN', 'AWS VPC']) {
    const zone = zoneArea(drawn, name);
    assert.ok(zone.y < branch.y + branch.h, `${name} starts above the bottom of the Branch LAN`);
    assert.ok(zone.y - (ha.y + ha.h) < 160, `${name} starts just under the HA pair`);
  }
  for (const input of [sample, hard]) {
    const one = scene('network', input);
    const zones = [...new Set(input.items.map((item) => item.fields.zone).filter(Boolean))].map((name) => zoneArea(one, name));
    zones.forEach((p, k) => zones.slice(k + 1).forEach((q) => assert.ok(!meet(p, q), 'two zones meet')));
  }
});

test('the kind declares its vocabulary, and every device and medium it lists draws', () => {
  assert.match(kind.standard, /Cisco/);
  assert.deepEqual(Object.keys(kind.linkFields).sort(), ['fromPort', 'medium', 'speed', 'subnet', 'toPort', 'vlan']);
  const items = kind.choices.device.map((device, k) => ({ id: `d${k}`, title: device, fields: { device } }));
  const links = items.slice(1).map((item, k) => ({ from: items[k].id, to: item.id, fields: { medium: kind.choices.medium[k % kind.choices.medium.length] } }));
  const drawn = scene('network', { items, links });
  assert.equal(boxes(drawn).length, items.length);
  assert.ok(!texts(drawn).some((s) => /could not be drawn/.test(s.text)));
});

test('the same network always draws the same diagram', () => {
  assert.deepEqual(scene('network', hard), scene('network', structuredClone(hard)));
});
