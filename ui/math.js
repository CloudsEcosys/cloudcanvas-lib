/**
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * Maths: TeX as MathML, through Temml (`./vendor/temml.js`, MIT).
 *
 *   host.append(renderMath('e^{i\\pi} + 1 = 0'));
 *   host.append(renderMath('\\sum_{k=1}^{n} k', { display: true }));
 *
 * PAID FOR ON FIRST USE. Temml, its sheet and its font (`./math-engine.js`)
 * load by `import()` on the first equation, so a page without maths loads none
 * of it. Until then the `<math>` holds its TeX as text, and it is filled in
 * place when Temml arrives; every equation after that is built at once.
 * `loadMath()` starts the load ahead of time, or waits for it.
 *
 * BUILT THROUGH THE DOM. The `<math>` is created in the caller's document and
 * Temml's `render` fills it through `createElementNS` and `setAttribute`: no
 * markup string is parsed. Temml makes the inner nodes in the global
 * `document`; appending them adopts them, so a host inside an iframe works.
 * `trust` stays off, so `\href`, `\includegraphics`, `\class` and their kin are
 * refused.
 *
 * WHAT CANNOT BE READ SHOWS ITS SOURCE. TeX Temml refuses (an unknown command,
 * an unclosed group) becomes an `<merror>` holding the TeX. A load that fails
 * leaves the TeX as text and goes to the platform's `reportError`, once.
 *
 * READ AS MATHS. The `<math>` is MathML, which assistive technology reads as
 * maths, and carries its TeX in `alttext` for a reader without MathML. It is
 * not wrapped in `<semantics>` with a TeX annotation: Chromium sizes what is in
 * `<semantics>` to its content, so a `\tag` would no longer reach the right edge.
 *
 * Temml's sheet styles every `<math>` in a document. The first equation filled
 * in a document puts it there beside the kit sheet, with the kit sheet's nonce.
 */
import { injectSheet, injectUiStyles } from './styles.js';

const MATHML_NS = 'http://www.w3.org/1998/Math/MathML';
const CLASS = 'cloudcanvas-ui-math';

/** Id of the style element that holds Temml's sheet. */
export const MATH_STYLE_ID = 'cloudcanvas-ui-math-styles';

/** `./math-engine.js` once it has loaded. */
let engine = null;
let loading = null;

/**
 * Load Temml now rather than on the first equation; safe to call any number of
 * times. A load that failed is reported once and tried again on the next call.
 * @returns {Promise<boolean>} true once Temml is in, false when it could not be loaded
 */
export function loadMath() {
  loading ??= import('./math-engine.js').then((loaded) => {
    engine = loaded;
    return true;
  }, (error) => {
    loading = null;
    (globalThis.reportError ?? console.error)(error);
    return false;
  });
  return loading;
}

function mathNode(doc, tag, text) {
  const node = doc.createElementNS(MATHML_NS, tag);
  node.append(doc.createTextNode(text));
  return node;
}

/** Fill `math` with what Temml builds for `tex`, or with an `<merror>` holding the TeX. */
function fill(math, tex, display) {
  const doc = math.ownerDocument;
  const kit = injectUiStyles(doc);
  injectSheet(doc, MATH_STYLE_ID, engine.TEMML_SHEET, { nonce: kit?.nonce || kit?.getAttribute('nonce') });
  try {
    engine.temml.render(tex, math, { displayMode: display, throwOnError: true });
  } catch (error) {
    if (!(error instanceof engine.temml.ParseError)) (globalThis.reportError ?? console.error)(error);
    const failed = doc.createElementNS(MATHML_NS, 'merror');
    failed.append(mathNode(doc, 'mtext', tex));
    math.replaceChildren(failed);
  }
}

/**
 * A `<math>` element for `tex`: built now when Temml is loaded, else holding
 * the TeX as text and filled in place when it arrives.
 * @param {string} tex
 * @param {{display?: boolean, doc?: Document}} [options] `display: true` sets it as a block, as `$$...$$` is
 * @returns {Element}
 */
export function renderMath(tex, { display = false, doc = globalThis.document } = {}) {
  const source = String(tex ?? '');
  const block = display === true;
  const math = doc.createElementNS(MATHML_NS, 'math');
  // `tml-display` is Temml's own class for a block: its sheet sets one apart from the inline flow by it.
  math.setAttribute('class', block ? `${CLASS} tml-display` : CLASS);
  if (block) math.setAttribute('display', 'block');
  math.setAttribute('alttext', source);
  injectUiStyles(doc);
  if (engine) {
    fill(math, source, block);
    return math;
  }
  math.append(mathNode(doc, 'mtext', source));
  loadMath().then((loaded) => { if (loaded) fill(math, source, block); });
  return math;
}
