/**
 * CloudCanvas - NeoTec, LLC, Richard Christopher
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * `cc-slotted`: the project-agnostic widget for multi-region slotted cards.
 * Each region names a stack section (`header`, `body`, `meta`, `footer`, ...)
 * and carries `{ key, kind, value }` fields rendered via safe DOM Text nodes.
 */

import { type } from 'cloudcanvas';
import { CLS, mountType } from '../plugins/types.js';
import { leadingText, setText, setVisible, widget } from '../plugins/widget.js';
import { TYPE_NAME_KEY } from '../sandbox/reserved-keys.js';
import { asArray } from './json.js';
import { injectWorldStyles } from './styles.js';

export const SLOTTED_TYPE = 'cc-slotted';

const KEYS = /* @__PURE__ */ Object.freeze(['slots', TYPE_NAME_KEY]);
const STACK_CLASS = 'cloudcanvas-card-slots';
const SLOT_CLASS = 'cloudcanvas-card-slot';
const FIELD_CLASS = 'cloudcanvas-card-slot-field';
const SCOPE_CLASS = CLS.SCOPE;

function makeElement(tag, className) {
  const element = document.createElement(tag);
  element.className = className;
  return element;
}

function fieldText(field) {
  if (!field || typeof field !== 'object') return '';
  const { value } = field;
  if (value === undefined || value === null) return '';
  if (typeof value === 'boolean') return value ? '✓' : '';
  return String(value);
}

function shapeOf(slots) {
  const text = (value) => (typeof value === 'string' ? value : '');
  return slots.map((slot) => ({
    name: text(slot?.name),
    keys: asArray(slot?.fields).map((field) => text(field?.key))
  }));
}

function shapeType(shape) {
  const name = `${SLOTTED_TYPE}:${JSON.stringify(shape)}`;
  const known = type(name);
  if (known) return known.el;
  const template = document.createElement('template');
  for (const slot of shape) {
    const region = makeElement('section', SLOT_CLASS);
    region.dataset.slotName = slot.name;
    for (const key of slot.keys) {
      const line = makeElement('div', FIELD_CLASS);
      line.dataset.slotFieldKey = key;
      region.appendChild(line);
    }
    template.content.appendChild(region);
  }
  return type(name, { template }).el;
}

function bind(root) {
  const stack = Array.from(root.querySelectorAll(`.${STACK_CLASS}`))
    .find((candidate) => candidate.closest('[data-blit]') === root);
  return { stack };
}

function mountShape(stack, shape) {
  mountType(shapeType(shape), stack);
  const regions = Array.from(stack.children);
  return shape.map((_slot, slotIndex) => Array.from(regions[slotIndex].children, (element) => ({
    element, node: leadingText(element)
  })));
}

function paintSlotLines(lines, fields) {
  lines.forEach((line, fieldIndex) => {
    const text = fieldText(fields[fieldIndex]);
    setText(line.node, text);
    setVisible(line.element, text !== '');
  });
}

function render(bindings, contents, cache) {
  const slots = asArray(contents.get('slots'));
  const shape = shapeOf(slots);
  const signature = JSON.stringify(shape);
  if (cache.shape !== signature || !cache.lines) {
    cache.lines = mountShape(bindings.stack, shape);
    cache.shape = signature;
  }
  cache.lines.forEach((lines, slotIndex) => {
    paintSlotLines(lines, asArray(slots[slotIndex]?.fields));
  });
}

/** Render slotted markup to a standalone HTML string for static snapshots. */
export function slottedMarkup(fill) {
  const stack = makeElement('div', STACK_CLASS);
  render({ stack }, new Map(Object.entries(fill || {})), {});
  return stack.outerHTML;
}

const SPEC = /* @__PURE__ */ Object.freeze({
  name: SLOTTED_TYPE,
  defaults: /* @__PURE__ */ Object.freeze({ layout: 'free' }),
  html: `<div class="${STACK_CLASS}"></div><div class="${SCOPE_CLASS}" data-scope></div>`,
  keys: KEYS,
  bind,
  render
});

/** Register the `cc-slotted` widget once. @returns {object} its potential blit */
export function registerSlottedType() {
  injectWorldStyles();
  return widget(SPEC);
}
