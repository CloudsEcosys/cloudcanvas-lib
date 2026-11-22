// The UML class diagram (UML 2.5.1): each relationship's ends, navigability, qualifiers, end names, association
// classes, notes, packages, templates, interfaces as balls and sockets, and members as UML writes them.
import assert from 'node:assert/strict';
import test from 'node:test';
import { KINDS, scene } from '../../diagrams/index.js';
import { TYPE, midOf } from '../../diagrams/scene.js';

const kind = KINDS.find((one) => one.name === 'uml-class');
const cls = (id, fields = {}) => ({ id, title: id.toUpperCase(), fields });
const link = (from, to, fields, label = '') => ({ from, to, label, fields });

/** An element's box (the one standing for it) in a scene. */
const boxOf = (drawn, id) => drawn.shapes.find((s) => s.t === 'box' && s.ref === id);
/** Whether a point lies on a box's outline. */
const onEdge = (box, [x, y]) => {
  const across = x >= box.x - 1 && x <= box.x + box.w + 1 && (Math.abs(y - box.y) < 1 || Math.abs(y - box.y - box.h) < 1);
  const upright = y >= box.y - 1 && y <= box.y + box.h + 1 && (Math.abs(x - box.x) < 1 || Math.abs(x - box.x - box.w) < 1);
  return across || upright;
};
/** Whether a straight run crosses the inside of a box. */
const through = (box, [x0, y0], [x1, y1]) => {
  const [left, right, top, bottom] = [box.x + 1, box.x + box.w - 1, box.y + 1, box.y + box.h - 1];
  if (x0 === x1) return x0 > left && x0 < right && Math.max(y0, y1) > top && Math.min(y0, y1) < bottom;
  return y0 > top && y0 < bottom && Math.max(x0, x1) > left && Math.min(x0, x1) < right;
};
const lines = (drawn) => drawn.shapes.filter((s) => s.t === 'line');
const texts = (drawn, text) => drawn.shapes.filter((s) => s.t === 'text' && s.text === text);
/** The words on a line's plate: the text standing at the middle of its path. */
const wordsOn = (drawn, line) => {
  const [x, y] = midOf(line.points);
  return drawn.shapes.find((s) => s.t === 'text' && Math.abs(s.x - x) < 1 && Math.abs(s.y - y - 6) < 1)?.text;
};
/** How often two lines cross, counting only their level and upright runs that pass through each other. */
const crossings = (a, b) => {
  const runs = (s) => s.points.slice(1).map((p, k) => [s.points[k], p]).filter(([p, q]) => p[0] === q[0] || p[1] === q[1]);
  const meet = ([p, q], [r, t]) => {
    if (p[1] === q[1] && r[0] === t[0] && p[0] !== q[0]) return Math.min(p[0], q[0]) < r[0] - 1 && r[0] + 1 < Math.max(p[0], q[0]) && Math.min(r[1], t[1]) < p[1] - 1 && p[1] + 1 < Math.max(r[1], t[1]);
    return p[0] === q[0] && r[1] === t[1] && r[0] !== t[0] && meet([r, t], [p, q]);
  };
  return runs(a).reduce((sum, one) => sum + runs(b).filter((two) => meet(one, two)).length, 0);
};
/** The box a text shape takes, as the renderer's width estimate puts it. */
const spanOf = (s) => {
  const w = String(s.text).length * (s.size ?? 15) * 0.56;
  const x = s.anchor === 'end' ? s.x - w : s.anchor === 'middle' ? s.x - w / 2 : s.x;
  return { x, y: s.y - (s.size ?? 15) * 0.8, w, h: (s.size ?? 15) };
};
const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

const every = {
  items: ['parent', 'child', 'face', 'impl', 'whole', 'part', 'bag', 'thing', 'from', 'to', 'user', 'used', 'client', 'supplier'].map((id) => cls(id)),
  links: [
    link('child', 'parent', { rel: 'generalization' }),
    link('impl', 'face', { rel: 'realization' }),
    link('whole', 'part', { rel: 'composition' }),
    link('bag', 'thing', { rel: 'aggregation' }),
    link('from', 'to', { rel: 'association', navigable: true }),
    link('user', 'used', { rel: 'dependency', keyword: 'create' }),
    link('client', 'supplier', { rel: 'usage' })
  ]
};

test('each relationship has its marks at the right end and its own line', () => {
  const drawn = scene('uml-class', every);
  const ending = (id, mark) => lines(drawn).find((s) => s.ends?.[1] === mark && onEdge(boxOf(drawn, id), s.points.at(-1)));
  const starting = (id, mark) => lines(drawn).find((s) => s.ends?.[0] === mark && onEdge(boxOf(drawn, id), s.points[0]));
  const general = ending('parent', 'otriangle');
  assert.ok(general && general.dash !== 'dashed', 'generalization: solid, hollow triangle at the parent');
  const realization = ending('face', 'otriangle');
  assert.ok(realization && realization.dash === 'dashed', 'realization: dashed, hollow triangle at the interface');
  const composition = starting('whole', 'diamond');
  assert.ok(composition && composition.dash !== 'dashed' && onEdge(boxOf(drawn, 'part'), composition.points.at(-1)), 'composition: filled diamond at the whole');
  const aggregation = starting('bag', 'odiamond');
  assert.ok(aggregation && onEdge(boxOf(drawn, 'thing'), aggregation.points.at(-1)), 'aggregation: hollow diamond at the whole');
  const association = ending('to', 'open');
  assert.ok(association && association.dash !== 'dashed' && association.ends[0] === 'none', 'navigable association: solid, open arrow');
  const dependency = ending('used', 'open');
  assert.ok(dependency && dependency.dash === 'dashed' && wordsOn(drawn, dependency) === '«create»', 'dependency: dashed, open arrow, its keyword');
  const usage = ending('supplier', 'open');
  assert.ok(usage && usage.dash === 'dashed' && wordsOn(drawn, usage) === '«use»', 'usage: a dependency keyed «use»');
});

test('the earlier names still draw: inherits, implements, use', () => {
  const drawn = scene('uml-class', { items: [cls('a'), cls('b'), cls('c'), cls('d'), cls('e')], links: [link('a', 'b', { rel: 'inherits' }), link('c', 'd', { rel: 'implements' }), link('a', 'e', { rel: 'use' })] });
  assert.equal(lines(drawn).filter((s) => s.ends[1] === 'otriangle' && s.dash !== 'dashed').length, 1);
  assert.equal(lines(drawn).filter((s) => s.ends[1] === 'otriangle' && s.dash === 'dashed').length, 1);
  assert.ok(lines(drawn).some((s) => wordsOn(drawn, s) === '«use»'));
});

test('an association that is not navigable has no arrow, and an unknown relationship is an association', () => {
  const drawn = scene('uml-class', { items: [cls('a'), cls('b'), cls('c')], links: [link('a', 'b', { rel: 'association' }), link('b', 'c', { rel: 'knows' })] });
  const plain = lines(drawn).filter((s) => s.ends[0] === 'none' && s.ends[1] === 'none');
  assert.equal(plain.length, 2);
});

test('each end says its navigability: an open arrowhead, a small x, or nothing', () => {
  const input = { items: [cls('a'), cls('b'), cls('c'), cls('d')], links: [link('a', 'b', { fromNav: 'non-navigable', toNav: 'navigable' }), link('c', 'd', { rel: 'composition', fromNav: 'non-navigable' })] };
  const drawn = scene('uml-class', input);
  const ab = lines(drawn).find((s) => onEdge(boxOf(drawn, 'a'), s.points[0]) && s.ends);
  assert.deepEqual(ab.ends, ['none', 'open']);
  const crosses = (at, near) => lines(drawn).filter((s) => s.points.length === 2 && !s.ends && Math.abs(s.points[0][0] - s.points[1][0]) > 5 && Math.abs(s.points[0][1] - s.points[1][1]) > 5
    && Math.hypot((s.points[0][0] + s.points[1][0]) / 2 - at[0], (s.points[0][1] + s.points[1][1]) / 2 - at[1]) < near);
  assert.equal(crosses(ab.points[0], 16).length, 2, 'two strokes cross by the non-navigable end');
  const cd = lines(drawn).find((s) => s.ends?.[0] === 'diamond');
  const past = crosses(cd.points[0], 36).map((s) => Math.hypot((s.points[0][0] + s.points[1][0]) / 2 - cd.points[0][0], (s.points[0][1] + s.points[1][1]) / 2 - cd.points[0][1]));
  assert.equal(past.length, 2);
  assert.ok(past.every((d) => d > 22), 'the x stands past the diamond');
});

test('parents stand above their children; their lines meet in one triangle', () => {
  const drawn = scene('uml-class', { items: [cls('base'), cls('left'), cls('right')], links: [link('left', 'base', { rel: 'generalization' }), link('right', 'base', { rel: 'generalization' })] });
  const [base, left, right] = ['base', 'left', 'right'].map((id) => boxOf(drawn, id));
  assert.ok(base.y + base.h < left.y && base.y + base.h < right.y);
  assert.equal(lines(drawn).filter((s) => s.ends[1] === 'otriangle').length, 1, 'one trunk with one triangle');
});

test('multiplicities stand by their own ends, the end names on the other side of the line', () => {
  const drawn = scene('uml-class', { items: [cls('a'), cls('b')], links: [link('a', 'b', { rel: 'association', fromMult: '1', toMult: '0..*', fromRole: '+owner', toRole: '+items' }, 'owns')] });
  const line = lines(drawn).find((s) => wordsOn(drawn, s) === 'owns');
  const near = (text, end) => {
    const [mark] = texts(drawn, text);
    assert.ok(mark, `${text} is drawn`);
    const [x, y] = line.points[end === 0 ? 0 : line.points.length - 1];
    const [ox, oy] = line.points[end === 0 ? line.points.length - 1 : 0];
    assert.ok(Math.hypot(mark.x - x, mark.y - y) < 30, `${text} is by its end`);
    assert.ok(Math.hypot(mark.x - x, mark.y - y) < Math.hypot(mark.x - ox, mark.y - oy), `${text} is nearer its own end`);
    return mark;
  };
  const y = line.points[0][1];
  assert.ok(near('1', 0).y < y && near('+owner', 0).y > y, 'multiplicity above, end name below');
  assert.ok(near('0..*', 1).y < y && near('+items', 1).y > y);
});

test('an association\'s name carries the triangle that says which way it reads', () => {
  const input = (reading) => ({ items: [cls('a'), cls('b')], links: [link('a', 'b', { reading }, 'serves')] });
  const said = (reading) => { const drawn = scene('uml-class', input(reading)); return lines(drawn).map((s) => wordsOn(drawn, s)).find(Boolean); };
  assert.equal(said('forward'), 'serves ▶');
  assert.equal(said('backward'), '◀ serves');
  assert.equal(said(''), 'serves');
});

test('a qualifier is a box against its class at the end it qualifies, the line going on from it', () => {
  const drawn = scene('uml-class', { items: [cls('bank'), cls('person')], links: [link('bank', 'person', { fromQualifier: 'accountNo: String', toMult: '0..1' })] });
  const bank = boxOf(drawn, 'bank');
  const [words] = texts(drawn, 'accountNo: String');
  const qualifier = drawn.shapes.find((s) => s.t === 'box' && !s.ref && words.x > s.x && words.x < s.x + s.w && words.y > s.y && words.y < s.y + s.h);
  assert.ok(qualifier, 'the qualifier\'s attribute stands in its box');
  assert.ok(Math.abs(qualifier.x - (bank.x + bank.w)) < 1 && qualifier.h < bank.h, 'the box stands against the class, smaller than it');
  const line = lines(drawn).find((s) => s.ends);
  assert.ok(Math.abs(line.points[0][0] - (qualifier.x + qualifier.w)) < 1, 'the line starts at the qualifier\'s far side');
});

test('an association class stands between its ends, a dashed line joining it to the association', () => {
  const input = { items: [cls('student'), cls('course'), cls('enrollment')], links: [link('student', 'course', { assocClass: 'enrollment', fromMult: '*', toMult: '1..*' })] };
  const drawn = scene('uml-class', input);
  const [s, c, e] = ['student', 'course', 'enrollment'].map((id) => boxOf(drawn, id));
  assert.ok(s.x + s.w < e.x && e.x + e.w < c.x, 'between its ends');
  const association = lines(drawn).find((one) => one.dash !== 'dashed' && one.ends);
  const join = lines(drawn).find((one) => one.dash === 'dashed');
  assert.ok(onEdge(e, join.points.at(-1)), 'the dashed line reaches the class');
  const [x, y] = join.points[0];
  assert.ok(association.points.slice(1).some((p, k) => {
    const q = association.points[k];
    return Math.min(p[0], q[0]) - 1 <= x && x <= Math.max(p[0], q[0]) + 1 && Math.min(p[1], q[1]) - 1 <= y && y <= Math.max(p[1], q[1]) + 1;
  }), 'the dashed line starts on the association\'s path');
});

test('a note is a folded-corner box under what it annotates, joined by a dashed line with no arrow', () => {
  const drawn = scene('uml-class', { items: [cls('a'), { id: 'n', title: 'Holds one per user', fields: { kind: 'note' } }], links: [link('n', 'a', {})] });
  const [a, note] = [boxOf(drawn, 'a'), boxOf(drawn, 'n')];
  assert.equal(note.shape, 'note');
  assert.equal(texts(drawn, 'Holds one per user').length, 1);
  assert.ok(note.y > a.y + a.h, 'the note stands under its element');
  const anchor = lines(drawn).find((s) => s.dash === 'dashed');
  assert.deepEqual(anchor.ends, ['none', 'none']);
  assert.ok(onEdge(note, anchor.points[0]) && onEdge(a, anchor.points.at(-1)));
});

test('a package is a folder round its classes, its name in the tab; one holding none is a folder with its name', () => {
  const input = {
    items: [{ id: 'p', title: 'Billing', fields: { kind: 'package' } }, { id: 'q', title: 'Lone', fields: { kind: 'package' } }, cls('a', { package: 'p' }), cls('b', { package: 'p' }), cls('c'), cls('d', { package: 'p' })],
    links: [link('a', 'c', {}), link('d', 'b', { rel: 'generalization' })]
  };
  const drawn = scene('uml-class', input);
  const frame = drawn.shapes.find((s) => s.t === 'area' && s.ref === 'p');
  assert.ok(frame, 'the package is a frame');
  for (const id of ['a', 'b', 'd']) {
    const box = boxOf(drawn, id);
    assert.ok(box.x > frame.x && box.x + box.w < frame.x + frame.w && box.y > frame.y && box.y + box.h < frame.y + frame.h, `${id} stands inside its package`);
  }
  assert.ok(!overlap(frame, boxOf(drawn, 'c')), 'a class of no package stands outside it');
  const [name] = texts(drawn, 'Billing');
  assert.ok(name.y < frame.y && name.x >= frame.x, 'the name in the tab on its top left');
  assert.equal(boxOf(drawn, 'q').shape, 'folder');
});

test('a template\'s parameters stand in a dashed box over its upper right corner', () => {
  const drawn = scene('uml-class', { items: [cls('list', { params: 'T' })], links: [] });
  const box = boxOf(drawn, 'list');
  const [words] = texts(drawn, 'T');
  const dashed = drawn.shapes.find((s) => s.t === 'poly' && s.dash === 'dashed');
  const xs = dashed.points.map((p) => p[0]);
  const ys = dashed.points.map((p) => p[1]);
  assert.ok(Math.min(...xs) < box.x + box.w && Math.max(...xs) > box.x + box.w, 'across the right side');
  assert.ok(Math.min(...ys) < box.y && Math.max(...ys) > box.y, 'across the top');
  assert.ok(words.x > Math.min(...xs) && words.x < Math.max(...xs));
});

test('members as UML writes them: {static} underlined, {abstract} in italics; keywords over the name; an abstract class in italics', () => {
  const item = { id: 'shape', title: 'Shape', fields: { kind: 'interface', stereotype: 'remote', attributes: '+ id: UUID\n{static} # count: Integer', methods: ['{abstract} + area(): Double', '~ draw(): void'] } };
  const drawn = scene('uml-class', { items: [item, cls('plain'), cls('base', { abstract: true }), cls('old', { stereotype: 'abstract' }), cls('color', { kind: 'enumeration', literals: 'RED\nGREEN' }), cls('ops', { methods: '+ run(): void' })], links: [] });
  const box = boxOf(drawn, 'shape');
  assert.deepEqual(box.rows, [['+ id: UUID', { text: '# count: Integer', underline: true }], [{ text: '+ area(): Double', italic: true }, '~ draw(): void']]);
  assert.equal(box.over, '«interface» «remote»');
  assert.deepEqual(boxOf(drawn, 'plain').rows, [], 'one rule for every kind: an empty compartment is suppressed, so a class with no members shows its name alone');
  assert.deepEqual(boxOf(drawn, 'ops').rows, [['+ run(): void']], 'operations alone, no empty attributes compartment above them');
  assert.ok(boxOf(drawn, 'base').italic && !boxOf(drawn, 'base').over, 'abstract: italic name, no keyword');
  assert.ok(boxOf(drawn, 'old').italic && !boxOf(drawn, 'old').over, 'the earlier «abstract» stereotype is read as abstract');
  assert.deepEqual([boxOf(drawn, 'color').over, boxOf(drawn, 'color').rows], ['«enumeration»', [['RED', 'GREEN']]]);
});

test('provided interfaces are balls on sticks to the right, required ones sockets to the left, each named', () => {
  const drawn = scene('uml-class', { items: [cls('svc', { provides: ['Api'], requires: 'Store' })], links: [] });
  const box = boxOf(drawn, 'svc');
  const ball = drawn.shapes.find((s) => s.t === 'box' && s.shape === 'circle');
  assert.ok(ball.x > box.x + box.w, 'the ball stands right of the class');
  assert.ok(texts(drawn, 'Api')[0].x > ball.x + ball.w);
  const socket = drawn.shapes.find((s) => s.t === 'poly' && !s.closed);
  assert.ok(Math.max(...socket.points.map((p) => p[0])) < box.x, 'the socket stands left of the class');
  assert.ok(texts(drawn, 'Store')[0].x < Math.min(...socket.points.map((p) => p[0])));
});

const crowded = {
  items: [
    { id: 'pkg', title: 'Shapes', fields: { kind: 'package' } },
    ...['shape', 'face', 'circle', 'rect', 'square', 'poly'].map((id) => cls(id, { package: 'pkg', attributes: ['- x: Integer'] })),
    cls('group', { params: 'S', attributes: ['- x: Integer'] }), cls('canvas', { provides: ['Paint'], requires: ['Device'] }), cls('layer'), { id: 'note', title: 'drawn in order', fields: { kind: 'note' } }
  ],
  links: [
    link('circle', 'shape', { rel: 'generalization' }), link('rect', 'shape', { rel: 'generalization' }), link('poly', 'shape', { rel: 'generalization' }),
    link('square', 'rect', { rel: 'generalization' }), link('circle', 'face', { rel: 'realization' }), link('rect', 'face', { rel: 'realization' }),
    link('group', 'shape', { rel: 'aggregation', fromMult: '0..1', toMult: '*', toRole: '+members', fromNav: 'non-navigable' }, 'members'),
    link('circle', 'poly', { rel: 'association', toQualifier: 'index: Integer', reading: 'forward' }, 'near'),
    link('square', 'canvas', { rel: 'dependency', keyword: 'call' }), link('group', 'face', { rel: 'usage' }),
    link('group', 'canvas', { assocClass: 'layer', fromMult: '*', toMult: '1' }), link('shape', 'canvas', { rel: 'composition', fromQualifier: 'key: String', toRole: '+on' }),
    link('note', 'shape', {})
  ]
};

test('no line runs through an element, elements and packages do not overlap, and no words stand on others', () => {
  for (const input of [kind.sample, crowded]) {
    const drawn = scene('uml-class', input);
    const boxes = drawn.shapes.filter((s) => s.t === 'box');
    for (const s of lines(drawn)) {
      for (let k = 1; k < s.points.length; k += 1) assert.ok(!boxes.some((box) => through(box, s.points[k - 1], s.points[k])), `a line runs through a box at ${s.points[k - 1]} → ${s.points[k]}`);
    }
    for (const [k, a] of boxes.entries()) assert.ok(!boxes.slice(k + 1).some((b) => overlap(a, b)), 'boxes do not overlap');
    const frames = drawn.shapes.filter((s) => s.t === 'area' && s.ref);
    for (const [k, a] of frames.entries()) assert.ok(!frames.slice(k + 1).some((b) => overlap(a, b)), 'package frames do not overlap');
    const words = drawn.shapes.filter((s) => s.t === 'text').map(spanOf);
    for (const [k, a] of words.entries()) assert.ok(!words.slice(k + 1).some((b) => overlap(a, b)), `words overlap near ${Math.round(a.x)},${Math.round(a.y)}`);
  }
});

test('a template binding is a dashed «bind» arrow from the bound class to the template, its substitutions written T -> Order (7.3.4)', () => {
  const drawn = scene('uml-class', kind.sample);
  const bind = lines(drawn).find((s) => wordsOn(drawn, s) === '«bind» <T -> Order>');
  assert.ok(bind, 'the binding draws with its keyword and substitution');
  assert.deepEqual([bind.dash, bind.ends], ['dashed', ['none', 'open']]);
  assert.ok(onEdge(boxOf(drawn, 'uc-orders'), bind.points[0]) && onEdge(boxOf(drawn, 'uc-repo'), bind.points.at(-1)), 'from OrderRepository to Repository');
  assert.ok(!drawn.shapes.some((s) => s.t === 'text' && /→/.test(s.text)), 'no arrow character stands for ->');
});

test('lines routed over a row nest instead of crossing: the farther out and higher', () => {
  const drawn = scene('uml-class', kind.sample);
  const routed = lines(drawn).filter((s) => s.points.length > 2);
  for (const [k, a] of routed.entries()) for (const b of routed.slice(k + 1)) assert.equal(crossings(a, b), 0, `${a.points[0]} and ${b.points[0]} cross`);
  const top = (s) => Math.min(...s.points.map((p) => p[1]));
  const [use, wallet] = [lines(drawn).find((s) => wordsOn(drawn, s) === '«use»'), lines(drawn).find((s) => s.ends?.[0] === 'diamond')];
  assert.ok(top(wallet) < top(use), 'the composition from Customer, the wider, runs above the «use» from Order');
  assert.ok(top(use) - top(wallet) >= 30, 'and well apart from it');
});

test('groups that share no relationship or package are packed: under a wide group when that keeps the whole smaller, else side by side, tops in line', () => {
  const drawn = scene('uml-class', kind.sample);
  const ordering = drawn.shapes.find((s) => s.t === 'area' && s.ref === 'uc-ordering');
  const repo = boxOf(drawn, 'uc-repo');
  assert.ok(repo.y > ordering.y + ordering.h && repo.x < ordering.x + ordering.w, 'Repository stands under the Ordering package');
  assert.ok(drawn.w < 2500, 'the drawing is narrower than one long row');
  const loose = scene('uml-class', { items: [cls('a', { attributes: ['- x: Integer'] }), cls('b'), cls('c'), cls('d')], links: [link('c', 'd', { fromMult: '1', toMult: '*' })] });
  const tops = ['a', 'b', 'c', 'd'].map((id) => boxOf(loose, id).y);
  assert.ok(tops.every((y) => Math.abs(y - tops[0]) < 1), 'lone classes and pairs stand in line');
});

test('the adornments read at 0.46: multiplicities, end names, line words and template parameters a step over the members', () => {
  const drawn = scene('uml-class', kind.sample);
  for (const text of ['0..*', '+wallet', '«use»', '«create»', 'T']) assert.ok(texts(drawn, text).every((s) => s.size > TYPE.text), `${text} is larger than the members`);
});
