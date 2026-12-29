/**
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * Maths in real Chromium, the way a tutor's transcript uses it: a page without
 * maths loads nothing of Temml; the tutor's own messages (its prompts' examples
 * and the matrix explanations it was recorded writing) render as laid-out
 * MathML, Temml's sheet drawing what MathML alone does not (`\cancel`, `\boxed`,
 * `\tag`, the `\mathscr` font) and a matrix's brackets stretched by a font with
 * a MATH table; and the transcript, a sticky scroll, stays at
 * its end while the equations fill in and grow it, until the reader scrolls up.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { loadChromium, PLAYWRIGHT_MISSING, startStaticServer } from './harness.js';

const chromium = await loadChromium();
const FIXTURE = '/tests/browser/fixtures/ui-math.html';
const ENGINE = /math-engine\.js|vendor\/temml/;

/** The tutor's messages: its prompts' examples, its markdown test, explanations recorded verbatim, and what needs Temml's sheet. */
const MESSAGES = Object.freeze([
  'The answer is $x$, with $\\alpha$ and $f(x)$.',
  'Inline \\(a^2 + b^2 = c^2\\) and $e^{i\\pi} + 1 = 0$ plus $\\theta$.\n\n\\[x + y = z\\]\n\n$$\\sum_{k=1}^{n} k$$',
  'For a $2\\times2$ matrix, $\\det\\begin{bmatrix}a&b\\\\c&d\\end{bmatrix}=ad-bc$. Here $3\\cdot2-6\\cdot1=0$. A square matrix is invertible exactly when its determinant is nonzero, so $M$ is singular. Its columns are also proportional, which matches the determinant-zero result.',
  'The Jacobian has one row per output and one column per input: $J_F=\\begin{pmatrix}2x&1\\\\y&x\\end{pmatrix}$. At $(1,2)$ this is $\\begin{pmatrix}2&1\\\\2&1\\end{pmatrix}$.',
  '$A-\\lambda I=\\begin{pmatrix}2-\\lambda&1\\\\1&2-\\lambda\\end{pmatrix}$, and for a $2\\times2$ matrix $\\det\\begin{pmatrix}p&q\\\\r&s\\end{pmatrix}=ps-qr$. So $$\\det(A-\\lambda I)=(2-\\lambda)^2-1\\cdot1=\\lambda^2-4\\lambda+3.$$ Its roots $\\lambda=1,3$ are the eigenvalues. Option $b$ drops the minus sign in $ps-qr$; $c$ subtracts the constant incorrectly; $d$ flips the sign of the linear term.',
  '雅可比矩阵按“第 $i$ 行 = 第 $i$ 个分量对所有自变量的偏导”排布：\n$$\nJ_{\\mathbf F}=\n\\begin{pmatrix}\n\\dfrac{\\partial (xy)}{\\partial x} & \\dfrac{\\partial (xy)}{\\partial y}\\\\[6pt]\n\\dfrac{\\partial (x+y^2)}{\\partial x} & \\dfrac{\\partial (x+y^2)}{\\partial y}\n\\end{pmatrix}\n=\n\\begin{pmatrix}\ny & x\\\\\n1 & 2y\n\\end{pmatrix}.\n$$\n注意 $\\partial(xy)/\\partial x=y$（$y$ 当常数），$\\partial(xy)/\\partial y=x$。',
  'Vektor eigen memenuhi $(A-\\lambda I)v=0$. Untuk $\\lambda=2$:\n$$(A-2I)v=\\begin{pmatrix}1&1\\\\0&0\\end{pmatrix}\\begin{pmatrix}v_1\\\\v_2\\end{pmatrix}=0\\;\\Rightarrow\\;v_1+v_2=0\\;\\Rightarrow\\;v=\\begin{pmatrix}1\\\\-1\\end{pmatrix}$$\n(bisa dikali skalar berapa pun).',
  'Struck $\\cancel{x}$, boxed $\\boxed{y}$, script $\\mathscr{A}$, and a numbered line:\n\n$$\nE = mc^2 \\tag{1}\n$$',
  'An unknown command keeps its source: $\\foo + 1$.'
]);

/** The browser and the static server, for the file's tests. */
const scope = { server: null, browser: null };

/** A fresh page on the fixture, every request it makes recorded; any page error or console error fails the test. */
async function open(t) {
  const page = await scope.browser.newPage({ viewport: { width: 1100, height: 900 } });
  const requests = [];
  const errors = [];
  page.on('request', (request) => requests.push(request.url()));
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
  });
  await page.goto(`${scope.server.url}${FIXTURE}`);
  await page.waitForFunction(() => window.ready === true);
  return { page, requests };
}

/** In the page: every equation's TeX, what it holds, its box and how it is displayed. */
function readEquations(nodes) {
  return nodes.map((math) => {
    const box = math.getBoundingClientRect();
    return {
      tex: math.getAttribute('alttext'), first: math.firstElementChild?.localName, tables: math.querySelectorAll('mtable').length,
      width: box.width, height: box.height, display: getComputedStyle(math).display, block: math.getAttribute('display') === 'block'
    };
  });
}

/** In the page: what Temml's sheet and the maths font draw - the strike, the box, the tag, the script font, each matrix's brackets. */
async function readSheet() {
  const style = (selector) => getComputedStyle(document.querySelector(selector));
  const stroke = document.querySelector('.tml-cancel').getBoundingClientRect();
  const tag = [...document.querySelectorAll('mtd')].find((cell) => cell.textContent === '(1)');
  const line = tag.closest('math').getBoundingClientRect();
  const fenced = [...document.querySelectorAll('mtable')].filter((table) => table.previousElementSibling?.localName === 'mo');
  const reach = (table) => table.previousElementSibling.getBoundingClientRect().height >= table.getBoundingClientRect().height * 0.9;
  return {
    cancel: [style('.tml-cancel').position, stroke.width > 0 && stroke.height > 0],
    box: style('math[alttext="\\\\boxed{y}"] [style*="border"]').borderTopWidth,
    tag: tag.getBoundingClientRect().right > line.left + line.width * 0.8,
    font: (await document.fonts.load('16px Temml', '\u{1D49C}')).length,
    script: style('.mathscr').fontFamily,
    stretched: fenced.map((table) => `${table.previousElementSibling.textContent} ${reach(table)}`).join(' ')
  };
}

/** In the page: where the transcript's viewport stands - its scroll, the room left below it, its content's height. */
function readScroll(node) {
  return { top: node.scrollTop, left: node.scrollHeight - node.scrollTop - node.clientHeight, height: node.scrollHeight };
}

/** In the page: whether the transcript's viewport is at its end, as the control counts it. */
function atEnd() {
  const node = document.querySelector('.cloudcanvas-ui-sticky-scroll-viewport');
  return node.scrollHeight - node.scrollTop - node.clientHeight <= 48;
}

if (!chromium) {
  console.warn(PLAYWRIGHT_MISSING);
  test('ui math browser', { skip: 'playwright is not installed' }, () => {});
} else {
  before(async () => {
    scope.server = await startStaticServer();
    scope.browser = await chromium.launch();
  });
  after(async () => {
    await scope.browser?.close();
    await scope.server?.close();
  });

  test('math: a page without maths loads nothing of Temml; the first equation loads it', async (t) => {
    const { page, requests } = await open(t);
    await page.waitForTimeout(300);
    assert.equal(await page.locator('#plain-host').textContent(), 'No maths here: bold, code, and $5 to spend.');
    assert.deepEqual(requests.filter((url) => ENGINE.test(url)), [], 'nothing of Temml before an equation');
    await page.evaluate(() => window.say('Now $x^2$.'));
    await page.waitForFunction(() => document.querySelector('math > msup') !== null);
    assert.equal(requests.filter((url) => ENGINE.test(url)).some((url) => url.includes('math-engine.js')), true);
  });

  test('math: the tutor\'s messages, matrices and all, as laid-out MathML; Temml\'s sheet draws cancel, box, tag and script', async (t) => {
    const { page } = await open(t);
    await page.evaluate((messages) => messages.forEach((source) => window.say(source)), MESSAGES);
    await page.evaluate(() => window.ui.loadMath());
    await page.waitForFunction(() => document.querySelectorAll('math > mtext').length === 0);
    const all = await page.$$eval('math', readEquations);
    assert.equal(all.length, 38, 'every $...$, \\(...\\), $$...$$ and \\[...\\] of the messages, and nothing else');
    assert.deepEqual(all.filter((math) => ['merror', 'mtext'].includes(math.first)).map((math) => [math.tex, math.first]), [['\\foo + 1', 'merror']]);
    for (const math of all) {
      assert.ok(math.width > 0 && math.height > 0, `${math.tex} is drawn ${math.width}x${math.height}`);
      if (math.tex.includes('\\begin{')) assert.ok(math.tables > 0, `${math.tex} holds its matrix as a table`);
      if (math.block) assert.equal(math.display, 'block math', math.tex);
    }
    assert.equal(all.filter((math) => math.block).length, 6, 'the display equations are blocks');
    assert.deepEqual(await page.evaluate(readSheet), {
      cancel: ['absolute', true], box: '1px', tag: true, font: 1, script: 'Temml',
      stretched: '[ true ( true ( true ( true ( true ( true ( true ( true ( true ( true'
    });
  });

  test('math: the transcript stays at its end while equations fill in and grow it, and lets go when the reader scrolls up', async (t) => {
    const { page } = await open(t);
    const viewport = page.locator('.cloudcanvas-ui-sticky-scroll-viewport');
    const jump = page.locator('.cloudcanvas-ui-sticky-scroll-jump');
    let release;
    const held = new Promise((resolve) => { release = resolve; });
    await page.route('**/ui/math-engine.js', async (route) => { await held; await route.continue(); });
    await page.evaluate((messages) => messages.forEach((source) => window.say(source)), MESSAGES);
    await page.waitForFunction(() => window.transcript.isAtBottom() && document.querySelector('.cloudcanvas-ui-sticky-scroll-viewport').scrollTop > 0);
    const before = await viewport.evaluate(readScroll);
    assert.ok(await page.locator('math > mtext').count() > 0, 'the equations wait as their TeX while Temml is on its way');
    release();
    await page.waitForFunction(() => document.querySelectorAll('math > mtext').length === 0);
    await page.waitForFunction(atEnd);
    const filled = await viewport.evaluate(readScroll);
    assert.ok(filled.height !== before.height, `the equations changed the transcript's height (${before.height} -> ${filled.height})`);
    assert.equal(await jump.isHidden(), true);
    const box = await viewport.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.wheel(0, -400);
    await jump.waitFor({ state: 'visible' });
    const away = await viewport.evaluate(readScroll);
    await page.evaluate(() => window.say('One more line, with $y$.'));
    await page.waitForTimeout(200);
    assert.equal((await viewport.evaluate(readScroll)).top, away.top, 'a reader who scrolled up is left where they read');
    await jump.click();
    await jump.waitFor({ state: 'hidden' });
    assert.ok((await viewport.evaluate(readScroll)).left <= 48, 'the jump goes back to the end');
  });
}
