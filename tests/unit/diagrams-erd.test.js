// The entity-relationship diagram (IE crow's foot): marks by cardinality, identifying solid and non-identifying dashed,
// dependent tables rounded, keys and nulls in the tables, connectors square on the sides.
import assert from 'node:assert/strict';
import test from 'node:test';
import { KINDS, scene } from '../../diagrams/index.js';
import { erdColumns, erdEnds, erdKinds, erdRelations } from '../../diagrams/kinds/erd.js';
import { textWidth, TYPE } from '../../diagrams/scene.js';

const sample = KINDS.find((kind) => kind.name === 'erd').sample;
const boxes = (drawn) => drawn.shapes.filter((s) => s.t === 'box');
const connectors = (drawn) => drawn.shapes.filter((s) => s.t === 'line' && s.marks);
const tags = (drawn) => drawn.shapes.filter((s) => s.t === 'plate');
const onSide = ([x, y], box) => (Math.abs(x - box.x) < 0.5 || Math.abs(x - box.x - box.w) < 0.5) && y > box.y && y < box.y + box.h;
const meet = (p, q) => p.x < q.x + q.w && q.x < p.x + p.w && p.y < q.y + q.h && q.y < p.y + p.h;
const plate = (tag) => ({ x: tag.x - (textWidth(tag.text, TYPE.small) + 12) / 2, y: tag.y - 11, w: textWidth(tag.text, TYPE.small) + 12, h: 22 });

/** Whether a run between two points goes through the inside of a box (touching its edge is not). */
function through([x0, y0], [x1, y1], box) {
  const [left, right, top, bottom] = [Math.min(x0, x1), Math.max(x0, x1), Math.min(y0, y1), Math.max(y0, y1)];
  return right > box.x + 0.5 && left < box.x + box.w - 0.5 && bottom > box.y + 0.5 && top < box.y + box.h - 0.5;
}

/** A harder case: a table related to itself, a relationship skipping a column, many into one table, one with no card. */
const hard = {
  items: [
    { id: 'dept', title: 'departments', fields: { columns: 'id int PK\nname text' } },
    { id: 'emp', title: 'employees', fields: { columns: 'id int PK\nmanager_id int FK\ndept_id int FK' } },
    { id: 'proj', title: 'projects', fields: { columns: 'id int PK\ndept_id int FK' } },
    { id: 'task', title: 'tasks', fields: { columns: 'id int PK\nproj_id int FK\nemp_id int FK' } },
    { id: 'site', title: 'sites' }
  ],
  links: [
    { from: 'emp', to: 'emp', label: 'manages', fields: { card: '0..1:0..N' } },
    { from: 'dept', to: 'emp', label: 'employs', fields: { card: '1:N' } },
    { from: 'emp', to: 'proj', label: 'leads', fields: { card: '1:1' } },
    { from: 'proj', to: 'task', label: 'has', fields: { card: '1:N' } },
    { from: 'dept', to: 'task', label: 'audits', fields: { card: '1:0..N' } },
    { from: 'task', to: 'emp', label: 'assigned to', fields: { card: 'N:1' } },
    { from: 'site', to: 'dept', label: 'hosts' }
  ]
};

test('each cardinality reads as the crow\'s foot marks for its two sides', () => {
  const cases = { '1:1': ['one', 'one'], '1:N': ['one', 'many'], 'N:1': ['many', 'one'], 'N:M': ['many', 'many'], '0..1:N': ['zero-one', 'many'], '1:0..N': ['one', 'zero-many'], '1..N:0..1': ['one-many', 'zero-one'], '1:1..*': ['one', 'one-many'], ' 1 : n ': ['one', 'many'] };
  for (const [card, ends] of Object.entries(cases)) assert.deepEqual(erdEnds(card), ends, card);
  for (const odd of ['', 'lots', '1:2:3', undefined]) assert.deepEqual(erdEnds(odd), ['none', 'none'], String(odd));
});

test('the marks stand at the right tables, whichever way the relationship is laid out', () => {
  for (const [card, [atA, atB]] of [['1:N', ['one', 'many']], ['N:1', ['many', 'one']], ['0..1:1..N', ['zero-one', 'one-many']], ['N:M', ['many', 'many']]]) {
    const drawn = scene('erd', { items: [{ id: 'a', title: 'a', fields: { columns: 'id int PK' } }, { id: 'b', title: 'b', fields: { columns: 'id int PK\na_id int FK' } }], links: [{ from: 'a', to: 'b', label: 'has', fields: { card } }] });
    const [line] = connectors(drawn);
    const box = (id) => boxes(drawn).find((s) => s.ref === id);
    const [first, last] = [line.points[0], line.points.at(-1)];
    const mark = (id) => (onSide(first, box(id)) ? line.marks[0] : onSide(last, box(id)) ? line.marks[1] : 'not at this table');
    assert.deepEqual([mark('a'), mark('b')], [atA, atB], card);
  }
});

test('tables carry their keys and nulls: the key columns first under their own rule, marked PK, FK and AKn, names and types beside', () => {
  const column = (name, type, pk, fk, keys, nullable) => ({ name, type, pk, fk, keys, nullable });
  assert.deepEqual(erdColumns({ fields: { columns: 'order_id int PK FK\n  quantity  int NOT NULL \n\nnote varchar(80) null\nemail text ak1 NN\nsku varchar(20) UK2 nullable' } }), [
    column('order_id', 'int', true, true, [], null), column('quantity', 'int', false, false, [], false), column('note', 'varchar(80)', false, false, [], true),
    column('email', 'text', false, false, ['AK1'], false), column('sku', 'varchar(20)', false, false, ['UK2'], true)
  ]);
  const drawn = scene('erd', sample);
  const table = (id) => boxes(drawn).find((s) => s.ref === id);
  assert.deepEqual(table('erd-orders').rows, [['PK'], ['FK', '', '']]);
  assert.deepEqual(table('erd-order-items').rows, [['PK FK', 'PK FK'], ['', '']]);
  assert.deepEqual(table('erd-customers').rows, [['PK'], ['', 'AK1', '']]);
  const inside = (text, box) => text.x > box.x && text.x <= box.x + box.w && text.y > box.y && text.y < box.y + box.h;
  for (const word of ['id', 'customer_id', 'placed_at', 'shipped_at', 'int', 'timestamp NULL']) {
    assert.ok(drawn.shapes.some((s) => s.t === 'text' && s.text === word && inside(s, table('erd-orders'))), `orders shows ${word}`);
  }
  assert.ok(drawn.shapes.some((s) => s.t === 'text' && s.text === 'varchar(80) NOT NULL' && inside(s, table('erd-customers'))), 'NOT NULL is shown');
  assert.equal(boxes(scene('erd', hard)).find((s) => s.ref === 'site').rows, undefined, 'a table with no columns is a plain box');
});

test('identifying relationships are solid and their children dependent (rounded); the rest are dashed and independent (square)', () => {
  const drawn = scene('erd', sample);
  const table = (id) => boxes(drawn).find((s) => s.ref === id);
  const solid = sample.links.filter((link) => link.fields.rel === 'identifying').length;
  assert.equal(connectors(drawn).filter((line) => !line.dash).length, solid);
  assert.equal(connectors(drawn).filter((line) => line.dash === 'dashed').length, sample.links.length - solid);
  assert.equal(table('erd-addresses').shape, 'round', 'the child of an identifying relationship is dependent');
  assert.equal(table('erd-orders').shape, 'rect', 'a table identified by itself is independent');
  assert.equal(table('erd-order-items').shape, 'round');
  const items = table('erd-order-items');
  assert.ok(drawn.shapes.some((s) => s.t === 'text' && s.text === 'associative' && s.size === TYPE.text && s.y > items.y && s.y < items.y + 20), 'associative is written over the name, at the text size');
  const rels = erdRelations([{ from: 'a', to: 'b', fields: { card: '1:N', rel: 'identifying' } }, { from: 'c', to: 'b', fields: { card: 'N:1', rel: 'Identifying' } }]);
  const kinds = erdKinds([{ id: 'a', fields: {} }, { id: 'b', fields: {} }, { id: 'c', fields: { entity: 'associative' } }, { id: 'd', fields: { entity: 'dependent' } }], rels);
  assert.deepEqual([...kinds], [['a', 'independent'], ['b', 'dependent'], ['c', 'associative'], ['d', 'dependent']]);
  const sizes = (kind) => scene('erd', { items: [{ id: 't', title: 't', fields: { entity: kind, columns: 'id int PK' } }] }).shapes.find((s) => s.t === 'box');
  assert.ok(sizes('associative').h > sizes('dependent').h, 'the associative mark has room above the name');
});

test('the type column and the end marks read at 0.46: types at the text size, marks heavier than a line, a ring hollow', () => {
  const drawn = scene('erd', sample);
  const types = drawn.shapes.filter((s) => s.t === 'text' && s.muted);
  assert.ok(types.length > 10 && types.every((s) => s.size === TYPE.text), 'every type is at the text size');
  assert.ok(connectors(drawn).every((line) => !line.ends), 'the base draws no ends: the kind draws them');
  const bars = drawn.shapes.filter((s) => s.t === 'poly');
  assert.ok(bars.length > 0 && bars.every((s) => s.width >= 3), 'bars and crows\' feet are 3 px');
  const rings = drawn.shapes.filter((s) => s.t === 'dot');
  const zeros = connectors(drawn).flatMap((line) => line.marks).filter((end) => end.startsWith('zero')).length;
  assert.equal(rings.length, zeros * 2, 'each zero is a ring: an outer dot and its hollow');
  for (let k = 0; k < rings.length; k += 2) assert.ok(rings[k].r - rings[k + 1].r >= 3 && rings[k + 1].tone === 'panel', 'a ring 3 px wide, hollow');
});

test('the sample keeps its keys and nulls true: a 1:0..1 child\'s key is unique, and every column not in a key says NULL or NOT NULL', () => {
  const columns = (id) => erdColumns(sample.items.find((item) => item.id === id));
  assert.deepEqual(columns('erd-payments').find((c) => c.name === 'order_id').keys, ['AK1'], 'payments.order_id is unique, so an order has at most one payment');
  for (const item of sample.items) for (const c of erdColumns(item).filter((one) => !one.pk)) assert.notEqual(c.nullable, null, `${item.title}.${c.name} says whether it may be null`);
});

test('the kind declares its vocabulary, and every choice draws', () => {
  const kind = KINDS.find((one) => one.name === 'erd');
  assert.match(kind.standard, /Information Engineering/);
  assert.equal(kind.choices.card.length, 25);
  for (const card of kind.choices.card) assert.ok(erdEnds(card).every((end) => end !== 'none'), card);
  for (const rel of kind.choices.rel) assert.equal(erdRelations([{ from: 'a', to: 'b', fields: { card: '1:N', rel } }])[0].identifying, rel === 'identifying');
  assert.deepEqual(Object.keys(kind.linkFields).sort(), ['card', 'rel']);
});

test('connectors meet the tables square on at their sides and pass through none of them', () => {
  for (const input of [sample, hard]) {
    const drawn = scene('erd', input);
    assert.equal(connectors(drawn).length, input.links.length);
    for (const line of connectors(drawn)) {
      const [first, last] = [line.points[0], line.points.at(-1)];
      assert.ok(boxes(drawn).some((box) => onSide(first, box)) && boxes(drawn).some((box) => onSide(last, box)), `ends on table sides: ${JSON.stringify(line.points)}`);
      assert.equal(line.points[1][1], first[1], 'leaves its table level');
      assert.equal(line.points.at(-2)[1], last[1], 'meets its table level');
      for (let k = 1; k < line.points.length; k += 1) for (const box of boxes(drawn)) assert.ok(!through(line.points[k - 1], line.points[k], box), `a run through ${box.title}`);
    }
  }
});

test('each verb phrase stands on a plate clear of the tables and of the other phrases, on a straight run of its line, hiding no bend', () => {
  for (const input of [sample, hard]) {
    const drawn = scene('erd', input);
    const plates = tags(drawn).map(plate);
    for (const tag of tags(drawn)) {
      const line = connectors(drawn)[input.links.findIndex((link) => link.label === tag.text)];
      if (line.points[0][0] === line.points.at(-1)[0]) continue;
      assert.ok(line.points.slice(1, -1).every((p) => !meet({ x: p[0] - 6, y: p[1] - 6, w: 12, h: 12 }, plate(tag))), `${tag.text} hides a bend of its line`);
    }
    assert.deepEqual(tags(drawn).map((tag) => tag.text).sort(), input.links.map((link) => link.label).filter(Boolean).sort());
    for (const p of plates) for (const box of boxes(drawn)) assert.ok(!meet(p, box), `a plate on ${box.title}`);
    plates.forEach((p, k) => plates.slice(k + 1).forEach((q) => assert.ok(!meet(p, q), 'two plates meet')));
  }
});

test('the same tables always draw the same diagram', () => {
  assert.deepEqual(scene('erd', hard), scene('erd', structuredClone(hard)));
});
