// The UML sequence diagram (UML 2.5.1): messages top to bottom in their order, each sort's arrow, activation bars from
// a call to its reply, creation and destruction, found and lost messages, combined fragments, interaction uses,
// notes, and the sd frame with its gates.
import assert from 'node:assert/strict';
import test from 'node:test';
import { KINDS, scene } from '../../diagrams/index.js';

const kind = KINDS.find((one) => one.name === 'uml-sequence');
const message = (from, to, label, fields = {}) => ({ from, to, label, fields });
const life = (id, fields = {}) => ({ id, title: id.toUpperCase(), fields });

/** A lifeline's x: the middle of its head. */
const lifeline = (drawn, id) => { const head = drawn.shapes.find((s) => s.t === 'box' && s.ref === id); return head.x + head.w / 2; };
/** The messages' arrows, top to bottom. */
const arrows = (drawn) => drawn.shapes.filter((s) => s.t === 'line' && s.ends?.[1] && s.ends[1] !== 'none').sort((a, b) => a.points[0][1] - b.points[0][1]);
/** The words of a message. */
const words = (drawn, text) => drawn.shapes.find((s) => s.t === 'text' && s.text === text);
/** The arrow under some words. */
const arrowOf = (drawn, text) => { const said = words(drawn, text); return arrows(drawn).find((s) => Math.abs(s.points[0][1] - said.y - 9) < 1); };
/** The activation bars. */
const bars = (drawn) => drawn.shapes.filter((s) => s.t === 'box' && !s.ref && s.shape !== 'note');
/** The box a text shape takes, as the renderer's width estimate puts it. */
const spanOf = (s) => {
  const w = String(s.text).length * (s.size ?? 15) * 0.56;
  const x = s.anchor === 'end' ? s.x - w : s.anchor === 'middle' ? s.x - w / 2 : s.x;
  return { x, y: s.y - (s.size ?? 15) * 0.8, w, h: (s.size ?? 15) };
};
const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

test('messages run top to bottom by their order; those without one follow in theirs', () => {
  const items = [life('a'), life('b'), life('c')];
  const links = [
    message('b', 'c', 'third', { order: 3 }),
    message('a', 'b', 'first', { order: 1 }),
    message('c', 'b', 'unordered one'),
    message('b', 'a', 'second', { order: 2, kind: 'async' }),
    message('b', 'a', 'unordered two', { kind: 'reply' })
  ];
  const drawn = scene('uml-sequence', { items, links });
  const ys = ['first', 'second', 'third', 'unordered one', 'unordered two'].map((text) => words(drawn, text).y);
  assert.deepEqual([...ys].sort((p, q) => p - q), ys);
  assert.equal(arrows(drawn).length, 5);
  arrows(drawn).forEach((arrow, k) => assert.ok(Math.abs(arrow.points[0][1] - ys[k] - 9) < 1, 'each message\'s words sit over its own arrow'));
});

test('each sort has its arrow: sync solid and filled, async solid and open, reply and create dashed and open, self a loop back', () => {
  const items = [life('a'), life('b')];
  const links = [message('a', 'b', 'call()'), message('a', 'b', 'signal', { kind: 'async' }), message('b', 'b', 'own()'), message('b', 'a', 'answer', { kind: 'reply' })];
  const drawn = scene('uml-sequence', { items, links });
  const [sync, async, self, reply] = ['call()', 'signal', 'own()', 'answer'].map((text) => arrowOf(drawn, text));
  assert.deepEqual([sync.ends[1], sync.dash], ['arrow', 'solid']);
  assert.deepEqual([async.ends[1], async.dash], ['open', 'solid']);
  assert.deepEqual([reply.ends[1], reply.dash], ['open', 'dashed']);
  assert.ok(sync.points[0][0] < sync.points[1][0] && reply.points[0][0] > reply.points[1][0], 'calls run from caller to callee, replies back');
  assert.equal(self.points.length, 4);
  const b = lifeline(drawn, 'b');
  assert.ok(Math.abs(self.points[0][0] - b) < 20 && Math.abs(self.points.at(-1)[0] - b) < 20, 'a self-call leaves and returns to its own lifeline');
  assert.ok(self.points.at(-1)[1] > self.points[0][1] && self.points[1][0] > self.points[0][0], 'out to the right, back lower down');
});

test('a creation points dashed at the head of the lifeline it makes, which stands at its height; a destruction ends a lifeline in an X', () => {
  const items = [life('a'), life('b'), life('c')];
  const links = [message('a', 'b', 'go()', { order: 1 }), message('a', 'c', 'new()', { kind: 'create', order: 2 }), message('a', 'c', 'kill()', { kind: 'destroy', order: 3 }), message('b', 'b', '', { kind: 'destroy', order: 4 })];
  const drawn = scene('uml-sequence', { items, links });
  const [a, c] = ['a', 'c'].map((id) => drawn.shapes.find((s) => s.ref === id));
  const create = arrowOf(drawn, 'new()');
  assert.deepEqual([create.ends[1], create.dash], ['open', 'dashed']);
  assert.ok(Math.abs(create.points[1][0] - c.x) < 1, 'the arrow ends at the new head\'s side');
  assert.ok(c.y > a.y + a.h && create.points[0][1] > c.y && create.points[0][1] < c.y + c.h, 'the new head stands lower, at the creation');
  const crossing = (x, y) => drawn.shapes.filter((s) => s.t === 'line' && !s.ends && s.points.length === 2 && Math.abs((s.points[0][0] + s.points[1][0]) / 2 - x) < 1 && Math.abs((s.points[0][1] + s.points[1][1]) / 2 - y) < 1 && s.points[0][0] !== s.points[1][0]);
  for (const [id, text] of [['c', 'kill()'], ['b', '«destroy»']]) {
    const x = lifeline(drawn, id);
    const line = drawn.shapes.find((s) => s.t === 'line' && s.dash === 'dashed' && s.points[0][0] === x && s.points[1][0] === x);
    const y = line.points[1][1];
    assert.equal(crossing(x, y).length, 2, `${id}: an X where its lifeline ends`);
    if (id === 'c') assert.ok(Math.abs(arrowOf(drawn, text).points[0][1] - y) < 1, 'at the destroying message');
  }
  assert.ok(!words(drawn, '«destroy»'), 'a lifeline ending itself draws no message');
});

test('a found message starts from a dot, a lost one ends in a dot', () => {
  const drawn = scene('uml-sequence', { items: [life('a'), life('b')], links: [message('b', 'b', 'tick()', { outside: 'found', order: 1 }), message('a', 'a', 'gone()', { outside: 'lost', kind: 'async', order: 2 })] });
  const dots = drawn.shapes.filter((s) => s.t === 'dot');
  const [found, lost] = [arrowOf(drawn, 'tick()'), arrowOf(drawn, 'gone()')];
  assert.ok(dots.some((d) => Math.abs(d.x - found.points[0][0]) < 1 && Math.abs(d.y - found.points[0][1]) < 1), 'the dot at the found message\'s start');
  assert.ok(found.points[1][0] > found.points[0][0] && Math.abs(found.points[1][0] - lifeline(drawn, 'b')) < 10, 'into its receiver');
  assert.ok(dots.some((d) => Math.abs(d.x - lost.points[1][0]) < 8 && Math.abs(d.y - lost.points[1][1]) < 1), 'the dot at the lost message\'s arrowhead');
});

test('an activation bar spans each call to its reply, on the lifeline called', () => {
  const drawn = scene('uml-sequence', kind.sample);
  const links = kind.sample.links;
  const calls = links.filter((link) => (link.fields.kind ?? 'sync') === 'sync' && link.from !== link.to);
  assert.equal(calls.length, 3);
  for (const call of calls) {
    const reply = links.find((link) => link.fields.order > call.fields.order && link.fields.kind === 'reply' && link.from === call.to && link.to === call.from);
    const [y0, y1] = [arrowOf(drawn, call.label).points[0][1], arrowOf(drawn, reply.label).points[0][1]];
    const x = lifeline(drawn, call.to);
    const bar = bars(drawn).find((one) => one.x <= x && one.x + one.w >= x && one.y <= y0 && one.y + one.h >= y1);
    assert.ok(bar, `${call.label}: a bar on ${call.to} from the call to "${reply.label}"`);
    assert.ok(bar.y + bar.h - y1 < 12 && y0 - bar.y < 12, `${call.label}: the bar ends at its reply`);
  }
  assert.ok(!bars(drawn).some((one) => one.x <= lifeline(drawn, 'us-user') && one.x + one.w >= lifeline(drawn, 'us-user')), 'no bar on the actor, who is never called');
});

test('a self-call opens a nested bar stepped right of the one it runs in', () => {
  const drawn = scene('uml-sequence', kind.sample);
  const auth = lifeline(drawn, 'us-auth');
  const onAuth = bars(drawn).filter((one) => one.x < auth + 12 && one.x + one.w > auth - 12).sort((a, b) => a.x - b.x);
  assert.equal(onAuth.length, 2);
  const [outer, inner] = onAuth;
  assert.ok(inner.x > outer.x && inner.y > outer.y && inner.y + inner.h < outer.y + outer.h);
});

test('lifelines stand left to right, a dashed line down from each head; heads are rectangles, actors or the analysis icons', () => {
  const drawn = scene('uml-sequence', kind.sample);
  const xs = kind.sample.items.filter((item) => !item.fields?.type).map((item) => lifeline(drawn, item.id));
  assert.deepEqual([...xs].sort((a, b) => a - b), xs);
  assert.equal(drawn.shapes.find((s) => s.ref === 'us-user').shape, 'actor');
  assert.equal(drawn.shapes.find((s) => s.ref === 'us-api').shape, 'rect');
  for (const id of ['us-browser', 'us-auth', 'us-session']) assert.equal(drawn.shapes.find((s) => s.ref === id).shape, 'circle', `${id}: an icon`);
  for (const x of xs) assert.ok(drawn.shapes.some((s) => s.t === 'line' && s.dash === 'dashed' && s.points[0][0] === x && s.points[1][0] === x), 'a lifeline');
});

const fragments = {
  title: 'Checkout',
  items: [
    life('a'), life('b'), life('c'), life('d'),
    { id: 'loop', title: 'loop', fields: { operator: 'loop', args: '1,3', start: 2, end: 5, guard: 'items left' } },
    { id: 'alt', title: 'alt', fields: { operator: 'alt', start: 3, end: 4, guard: 'in stock', operands: [{ at: 4, guard: 'else' }] } },
    { id: 'ref', title: 'Audit', fields: { operator: 'ref', order: 6, covers: ['c', 'd'] } },
    { id: 'note', title: 'cached for a minute', fields: { type: 'note', on: 'd', order: 7 } }
  ],
  links: [
    message('a', 'b', 'start()', { order: 1, outside: 'gate-in' }), message('b', 'c', 'next()', { order: 2 }), message('c', 'd', 'take()', { order: 3, kind: 'async' }),
    message('c', 'd', 'order()', { order: 4, kind: 'async' }), message('c', 'b', 'item', { order: 5, kind: 'reply' }), message('b', 'a', 'done', { order: 8, kind: 'reply', outside: 'gate-out' })
  ]
};

test('a combined fragment frames its messages with its operator in the corner, guards in brackets, operands divided by a dashed line', () => {
  const drawn = scene('uml-sequence', fragments);
  const frameOf = (id) => drawn.shapes.find((s) => s.t === 'area' && s.ref === id);
  const [loop, alt] = [frameOf('loop'), frameOf('alt')];
  for (const [frame, held] of [[loop, ['next()', 'take()', 'order()', 'item']], [alt, ['take()', 'order()']]]) {
    for (const text of held) {
      const arrow = arrowOf(drawn, text);
      assert.ok(arrow.points.every(([x, y]) => x > frame.x && x < frame.x + frame.w && y > frame.y && y < frame.y + frame.h), `${text} inside its fragment`);
    }
  }
  assert.ok(!(arrowOf(drawn, 'next()').points[0][1] > alt.y), 'a message before the fragment stands above it');
  assert.ok(alt.x > loop.x && alt.x + alt.w < loop.x + loop.w && alt.y > loop.y && alt.y + alt.h < loop.y + loop.h, 'the inner fragment inside the outer');
  for (const [tag, frame] of [['loop(1,3)', loop], ['alt', alt]]) {
    const said = words(drawn, tag);
    assert.ok(said && said.x > frame.x && said.x < frame.x + 20 && said.y > frame.y && said.y < frame.y + 24, `${tag} in the corner`);
  }
  const [inStock, otherwise] = [words(drawn, '[in stock]'), words(drawn, '[else]')];
  const split = drawn.shapes.find((s) => s.t === 'line' && s.dash === 'dashed' && s.points[0][1] === s.points[1][1] && s.points[0][0] === alt.x);
  assert.ok(inStock && otherwise && split, 'both guards and a separator');
  assert.ok(arrowOf(drawn, 'take()').points[0][1] < split.points[0][1] && arrowOf(drawn, 'order()').points[0][1] > split.points[0][1], 'the separator between the operands');
  assert.ok(otherwise.y > split.points[0][1], 'the second guard under the separator');
});

test('no fragment\'s frame runs by a lifeline it does not cover', () => {
  for (const input of [kind.sample, fragments]) {
    const drawn = scene('uml-sequence', input);
    const xs = input.items.filter((item) => !item.fields?.type && !item.fields?.operator).map((item) => lifeline(drawn, item.id));
    const frames = drawn.shapes.filter((s) => s.t === 'area' && s.ref && input.items.find((item) => item.id === s.ref)?.fields?.operator);
    for (const frame of frames) for (const x of xs) assert.ok(Math.abs(frame.x - x) > 18 && Math.abs(frame.x + frame.w - x) > 18, `${frame.ref}'s side stands clear of the lifeline at ${x}`);
  }
});

test('an interaction use is a frame tagged ref over the lifelines it covers; a note stands over its lifeline', () => {
  const drawn = scene('uml-sequence', fragments);
  const ref = drawn.shapes.find((s) => s.t === 'area' && s.ref === 'ref');
  const [c, d] = [lifeline(drawn, 'c'), lifeline(drawn, 'd')];
  assert.ok(ref.x < c && ref.x + ref.w > d && ref.x > lifeline(drawn, 'b'), 'over c and d only');
  assert.ok(words(drawn, 'ref') && words(drawn, 'Audit'), 'its tag and the interaction\'s name');
  const note = drawn.shapes.find((s) => s.ref === 'note');
  assert.equal(note.shape, 'note');
  assert.ok(note.x < d && note.x + note.w > d);
});

test('the diagram stands in a frame tagged sd and its name; gates are on the frame', () => {
  const drawn = scene('uml-sequence', fragments);
  const frame = drawn.shapes.find((s) => s.t === 'area' && !s.ref && s.fill === 0);
  assert.ok(words(drawn, 'sd Checkout'), 'sd and the name');
  for (const s of drawn.shapes.filter((one) => one.t === 'box')) assert.ok(s.x >= frame.x && s.x + s.w <= frame.x + frame.w && s.y >= frame.y && s.y + s.h <= frame.y + frame.h, 'everything inside the frame');
  const [start, done] = [arrowOf(drawn, 'start()'), arrowOf(drawn, 'done')];
  assert.equal(start.points[0][0], frame.x, 'a message in through a gate starts on the frame');
  assert.equal(done.points[1][0], frame.x, 'a message out through a gate ends on the frame');
  const bare = scene('uml-sequence', { ...fragments, options: { frame: false } });
  assert.ok(!words(bare, 'sd Checkout'), 'no frame when the option says so');
});

test('no words stand on others, in the sample or with fragments', () => {
  for (const input of [kind.sample, fragments]) {
    const drawn = scene('uml-sequence', input);
    const all = drawn.shapes.filter((s) => s.t === 'text').map(spanOf);
    for (const [k, a] of all.entries()) assert.ok(!all.slice(k + 1).some((b) => overlap(a, b)), `words overlap near ${Math.round(a.x)},${Math.round(a.y)}`);
  }
});

test('the frame is named for the interaction, not the kind: "UML sequence diagram: Checkout" is sd Checkout; the name option wins', () => {
  assert.ok(words(scene('uml-sequence', { ...fragments, title: 'UML sequence diagram: Checkout' }), 'sd Checkout'));
  assert.ok(words(scene('uml-sequence', { ...fragments, title: 'Sequence diagram: Checkout' }), 'sd Checkout'));
  assert.ok(words(scene('uml-sequence', { ...fragments, options: { name: 'Pay' } }), 'sd Pay'));
});

test('a boundary, control or entity head carries its keyword under its name, as UML 2.5.1 has no such icons', () => {
  const drawn = scene('uml-sequence', kind.sample);
  for (const [id, keyword] of [['us-browser', '«boundary»'], ['us-auth', '«control»'], ['us-session', '«entity»']]) {
    const said = words(drawn, keyword);
    const name = words(drawn, kind.sample.items.find((item) => item.id === id).title);
    assert.ok(said && Math.abs(said.x - lifeline(drawn, id)) < 1 && said.y > name.y, `${keyword} under ${name.text}`);
    const line = drawn.shapes.find((s) => s.t === 'line' && s.dash === 'dashed' && s.points[0][0] === said.x && s.points[1][0] === said.x);
    assert.ok(line.points[0][1] > said.y, 'the lifeline starts under the keyword');
  }
  assert.ok(!words(drawn, '«object»') && !words(drawn, '«actor»'));
});

test('a fragment shows its title beside its operator tag, unless the title only repeats the operator', () => {
  const drawn = scene('uml-sequence', kind.sample);
  for (const [id, title] of [['us-check', 'Password check'], ['us-remember', 'Remember me']]) {
    const frame = drawn.shapes.find((s) => s.t === 'area' && s.ref === id);
    const said = words(drawn, title);
    assert.ok(said && said.x > frame.x + 30 && said.x + said.text.length * said.size * 0.56 < frame.x + frame.w && said.y > frame.y && said.y < frame.y + 24, `${title} by its tag`);
  }
  assert.equal(drawn.shapes.filter((s) => s.t === 'text' && s.text === 'alt').length, 1, 'alt once, in its tag');
  assert.equal(scene('uml-sequence', fragments).shapes.filter((s) => s.t === 'text' && s.text === 'alt').length, 1, 'a fragment titled by its operator shows it once');
});

test('each guard covers the lifeline its operand\'s first event occurs on (17.6.4.2), above that event', () => {
  const drawn = scene('uml-sequence', kind.sample);
  for (const [guard, id, first] of [['[hash matches]', 'us-auth', 'new(userId)'], ['[else]', 'us-auth', 'alert(failure)'], ['[remember me]', 'us-browser', 'saveCookie()']]) {
    const said = words(drawn, guard);
    const chip = drawn.shapes.find((s) => s.t === 'area' && s.tone === 'ground' && s.x < said.x && s.x + s.w > said.x && s.y < said.y && s.y + s.h > said.y);
    const x = lifeline(drawn, id);
    assert.ok(chip.x < x - 6 && chip.x + chip.w > x + 6, `${guard} covers ${id}'s lifeline and bar`);
    assert.ok(chip.y + chip.h < words(drawn, first).y - 13, `${guard} stands above ${first}`);
  }
});

test('an interaction use is drawn over the bars and lifelines it covers', () => {
  const drawn = scene('uml-sequence', kind.sample);
  const at = drawn.shapes.findIndex((s) => s.t === 'area' && s.ref === 'us-lookup');
  const ref = drawn.shapes[at];
  const under = drawn.shapes.map((s, k) => [s, k]).filter(([s]) => (s.t === 'box' && !s.ref) || (s.t === 'line' && s.dash === 'dashed' && s.points[0][0] === s.points[1][0]));
  const crossed = under.filter(([s]) => (s.x ?? s.points[0][0]) > ref.x && (s.x ?? s.points[0][0]) < ref.x + ref.w);
  assert.ok(crossed.length >= 3, 'the Auth service bar and the Auth service and Database lifelines run under it');
  assert.ok(crossed.every(([, k]) => k < at), 'each drawn before it, so it covers them');
});

test('message words and guards read at 0.46: a step over the base text size', () => {
  const drawn = scene('uml-sequence', kind.sample);
  for (const text of ['POST /login', 'checkHash(password)', '[hash matches]', 'Password check']) assert.ok(words(drawn, text).size >= 17, text);
});
