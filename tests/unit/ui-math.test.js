/**
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * Maths: TeX shown as text until Temml loads, then the same `<math>` filled
 * with MathML for a fixed corpus (from the tutor's prompts and its recorded
 * explanations), TeX Temml refuses shown as its source, no markup ever parsed,
 * and the MathML read as maths. Matrices set inline styles, which the test DOM's
 * MathML elements cannot hold: they are proven in Chromium (`tests/browser/ui-math.test.js`).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MATH_STYLE_ID, UI_STYLE_ID, injectUiStyles, loadMath, renderMarkdown, renderMath } from '../../ui/index.js';

/** A MathML subtree as `tag(child,...)`, a leaf as `tag:text`. */
const shape = (node) => (node.children.length
  ? `${node.localName}(${[...node.children].map(shape).join(',')})`
  : `${node.localName}:${node.textContent}`);

/** What Temml built for the TeX: the one child of the `<math>`. */
const built = (math) => {
  assert.equal(math.children.length, 1, shape(math));
  return shape(math.firstElementChild);
};

/** TeX the tutor writes (its prompts' `$x$`, `$\alpha$`, `$f(x)$`, and its recorded explanations), and the MathML each must be. */
const CORPUS = Object.freeze([
  [String.raw`x`, 'mi:x'],
  [String.raw`\alpha`, 'mi:α'],
  [String.raw`f(x)`, 'mrow(mi:f,mrow(mo:(,mi:x,mo:)))'],
  [String.raw`\theta`, 'mi:θ'],
  [String.raw`a^2 + b^2 = c^2`, 'mrow(msup(mi:a,mn:2),mo:+,msup(mi:b,mn:2),mo:=,msup(mi:c,mn:2))'],
  [String.raw`e^{i\pi} + 1 = 0`, 'mrow(msup(mi:e,mrow(mi:i,mi:π)),mo:+,mn:1,mo:=,mn:0)'],
  [String.raw`2\times2`, 'mrow(mn:2,mo:×,mn:2)'],
  [String.raw`3\cdot2-6\cdot1=0`, 'mrow(mn:3,mo:⋅,mn:2,mo:−,mn:6,mo:⋅,mn:1,mo:=,mn:0)'],
  [String.raw`P(D \mid +)`, 'mrow(mi:P,mrow(mo:(,mi:D,mo:|,mo:+,mo:)))'],
  [String.raw`\frac{99}{594} = \frac{1}{6}`, 'mrow(mfrac(mn:99,mn:594),mo:=,mfrac(mn:1,mn:6))']
]);

/** Every way a string could become markup, wrapped for the rest of the test; returns the calls seen. */
function htmlSinks(t) {
  const calls = [];
  const wrap = (proto, name, kind) => {
    let owner = proto;
    while (owner && !Object.hasOwn(owner, name)) owner = Object.getPrototypeOf(owner);
    assert.ok(owner, `the test DOM has no ${name} to watch`);
    const descriptor = Object.getOwnPropertyDescriptor(owner, name);
    const spy = kind === 'set'
      ? { ...descriptor, set(value) { calls.push(name); descriptor.set.call(this, value); } }
      : { ...descriptor, value(...args) { calls.push(name); return descriptor.value.apply(this, args); } };
    Object.defineProperty(owner, name, spy);
    t.after(() => Object.defineProperty(owner, name, descriptor));
  };
  for (const name of ['innerHTML', 'outerHTML']) wrap(Element.prototype, name, 'set');
  wrap(Element.prototype, 'insertAdjacentHTML', 'call');
  wrap(DOMParser.prototype, 'parseFromString', 'call');
  wrap(Range.prototype, 'createContextualFragment', 'call');
  return calls;
}

test('math: before Temml loads the <math> holds its TeX as text, and the same element is filled when it arrives', async () => {
  const math = renderMath(String.raw`e^{i\pi} + 1 = 0`);
  assert.equal(math.namespaceURI, 'http://www.w3.org/1998/Math/MathML');
  assert.equal(shape(math), String.raw`math(mtext:e^{i\pi} + 1 = 0)`);
  assert.equal(await loadMath(), true);
  assert.equal(built(math), 'mrow(msup(mi:e,mrow(mi:i,mi:π)),mo:+,mn:1,mo:=,mn:0)');
  assert.equal(await loadMath(), true, 'a second call waits on the same load');
});

test('math: the corpus as MathML, inline by default and a block on request', async () => {
  await loadMath();
  for (const [tex, expected] of CORPUS) {
    const math = renderMath(tex);
    assert.equal(built(math), expected, tex);
    assert.equal(math.hasAttribute('display'), false, tex);
  }
  const block = renderMath(String.raw`\sum_{k=1}^{n} k`, { display: true });
  assert.equal(built(block), 'mrow(mrow(munderover(mo:∑,mrow(mi:k,mo:=,mn:1),mi:n)),mi:k)');
  assert.equal(block.getAttribute('display'), 'block');
  assert.deepEqual(block.getAttribute('class').split(' '), ['cloudcanvas-ui-math', 'tml-display']);
});

test('math: TeX Temml refuses - an unknown command, an unclosed group - shows its source, and is no error of the page', async (t) => {
  await loadMath();
  const reported = [];
  const original = globalThis.reportError;
  globalThis.reportError = (error) => reported.push(error);
  t.after(() => { globalThis.reportError = original; });
  for (const tex of [String.raw`\foo + 1`, String.raw`\frac{a`, String.raw`x^`]) {
    const math = renderMath(tex);
    assert.equal(shape(math), `math(merror(mtext:${tex}))`, tex);
    assert.equal(math.getAttribute('alttext'), tex);
  }
  assert.deepEqual(reported, []);
});

test('math: no markup string is parsed, by the module, the markdown around it or Temml', async (t) => {
  await loadMath();
  const calls = htmlSinks(t);
  for (const [tex] of CORPUS) renderMath(tex, { display: true });
  renderMarkdown('Inline $x^2$, \\(a+b\\) and\n\n$$\n\\frac{1}{2}\n$$\n\n<b>$y$</b>', { math: true });
  assert.deepEqual(calls, []);
  const sinks = /\.innerHTML\s*=|\.outerHTML\s*=|insertAdjacentHTML\s*\(|new\s+DOMParser|createContextualFragment\s*\(|\.write(ln)?\s*\(/;
  for (const file of ['math.js', 'math-engine.js', 'markdown.js', 'markdown-inline.js', 'vendor/temml.js']) {
    assert.doesNotMatch(readFileSync(new URL(`../../ui/${file}`, import.meta.url), 'utf8'), sinks, file);
  }
});

test('math: read as maths - MathML a reader takes as maths, the TeX as alttext, nothing hiding or renaming it', async () => {
  await loadMath();
  const tex = String.raw`\frac{a}{b}`;
  const math = renderMath(tex, { display: true });
  assert.equal(math.localName, 'math');
  assert.equal(math.getAttribute('alttext'), tex);
  assert.equal(built(math), 'mfrac(mi:a,mi:b)', 'a fraction is a fraction, not text that looks like one');
  for (const name of ['aria-hidden', 'aria-label', 'role']) assert.equal(math.hasAttribute(name), false, name);
  const pending = renderMath(tex, { doc: document.implementation.createHTMLDocument('other') });
  assert.equal(pending.getAttribute('alttext'), tex, 'the TeX is said even before Temml fills an equation');
});

test('math: built in the caller\'s document, with Temml\'s sheet put there once, its font inlined and the kit sheet\'s nonce', async () => {
  await loadMath();
  const doc = document.implementation.createHTMLDocument('frame');
  injectUiStyles(doc, { nonce: 'n0nce' });
  const first = renderMath('x', { doc });
  renderMath('y', { doc });
  assert.equal(first.ownerDocument, doc);
  assert.equal(doc.querySelectorAll(`#${MATH_STYLE_ID}`).length, 1);
  const sheet = doc.getElementById(MATH_STYLE_ID);
  assert.equal(sheet.getAttribute('nonce'), 'n0nce');
  assert.match(sheet.textContent, /src: url\('data:font\/woff2;base64,[A-Za-z0-9+/=]+'\) format\('woff2'\)/);
  assert.doesNotMatch(sheet.textContent, /url\('Temml\.woff2'\)/, 'the font is no file beside the page');
  assert.match(sheet.textContent, /math\.tml-display \{/);
  assert.ok(doc.getElementById(UI_STYLE_ID), 'the kit sheet is there too');
});
