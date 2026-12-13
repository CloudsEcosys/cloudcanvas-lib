/**
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * Spinner: something is under way, for as long as it takes.
 *
 *   const busy = createSpinner(host);
 *   busy.update({ label: 'Answering', size: 14 });
 *
 * A live region (`role="status"`) whose name is read, not shown: the ring is
 * hidden from assistive technology and the label (`'Loading'` unless the model
 * gives words) sits in a visually hidden span, so a reader hears what is under
 * way when the spinner appears and when its label changes. `size` is the ring's
 * side in pixels (16 unless a positive number is given); `hidden: true` takes it
 * off the page and out of the reading. Where the reader asks for reduced motion
 * the ring turns once every six seconds (`./css/controls.js`).
 *
 * The DOM control's twin on the board is the widget kit's spinner
 * (`cloudcanvas-lib/display`).
 */
import { SR_ONLY_CLASS, createLife, documentOf, el, svg, textNode, writeText } from './dom.js';
import { injectUiStyles } from './styles.js';

const CLASS = 'cloudcanvas-ui-spinner';
const DEFAULT_SIZE = 16;
const DEFAULT_LABEL = 'Loading';

/** The ring: a faint track and the arc that turns, drawn in the text colour. */
function ring(doc) {
  const node = svg(doc, 'svg', {
    class: `${CLASS}-ring`, width: DEFAULT_SIZE, height: DEFAULT_SIZE, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': 'true'
  });
  node.append(
    svg(doc, 'circle', { cx: 12, cy: 12, r: 9, stroke: 'currentColor', 'stroke-opacity': 0.22, 'stroke-width': 2.5 }),
    svg(doc, 'path', { d: 'M21 12a9 9 0 0 0-9-9', stroke: 'currentColor', 'stroke-width': 2.5, 'stroke-linecap': 'round' })
  );
  return node;
}

/**
 * @param {HTMLElement} host
 * @returns {{update(model: {label?: string, size?: number, hidden?: boolean}): void, destroy(): void}}
 */
export function createSpinner(host) {
  const doc = documentOf(host);
  injectUiStyles(doc);
  const life = createLife();
  const root = el(doc, 'span', { className: CLASS, attrs: { role: 'status' } });
  const face = ring(doc);
  const label = el(doc, 'span', { className: SR_ONLY_CLASS });
  const labelText = textNode(doc, label, DEFAULT_LABEL);
  root.append(face, label);
  host.append(root);
  return {
    update(model = {}) {
      if (life.dead) return;
      const size = String(Number(model.size) > 0 ? Number(model.size) : DEFAULT_SIZE);
      face.setAttribute('width', size);
      face.setAttribute('height', size);
      writeText(labelText, String(model.label ?? '').trim() || DEFAULT_LABEL);
      root.hidden = model.hidden === true;
    },
    destroy() {
      if (life.destroy()) root.remove();
    }
  };
}
