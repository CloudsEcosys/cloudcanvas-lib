/**
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * One live label field. The graph never writes the underlying title: the host
 * supplies it on its next update. A stale edit cannot follow a removed item.
 */
import { clamp, input } from '../dom.js';

function place(g, edit) {
  const box = g.positions.get(edit.id);
  if (!box) return;
  const { field } = edit;
  const { x, y, k } = g.view;
  const { clientWidth, clientHeight } = g.viewport;
  const width = Math.min(clientWidth || 320, Math.max(168, Math.min(420, box.width * k)));
  const height = field.offsetHeight || 36;
  const left = x + (box.x + box.width / 2) * k - width / 2;
  const top = y + (box.y + box.height / 2) * k - height / 2;
  field.style.width = width + 'px';
  field.style.left = clamp(left, 0, Math.max(0, clientWidth - width)) + 'px';
  field.style.top = clamp(top, 0, Math.max(0, clientHeight - height)) + 'px';
}

function focusNode(g, id) {
  const node = Array.from(g.nodeLayer.children).find(item => item.getAttribute('data-ui-id') === id);
  node?.focus({ preventScroll: true });
}

function detach(g, edit, focus = false) {
  if (g.edit !== edit) return;
  g.edit = null;
  edit.field.remove();
  if (focus && !g.life.dead) focusNode(g, edit.id);
}

function failed(g, edit) {
  if (g.edit !== edit) return;
  edit.field.readOnly = false;
  edit.field.removeAttribute('aria-busy');
  edit.field.setAttribute('aria-invalid', 'true');
  g.say(g.labels.renameFailed ?? 'Rename not applied. Check the title and try again.');
}

async function submit(g, edit, focus) {
  if (g.edit !== edit || edit.field.readOnly) return;
  const next = edit.field.value.trim();
  if (!next && focus) {
    edit.field.setAttribute('aria-invalid', 'true');
    g.say(g.labels.emptyTitle ?? 'Enter a title.');
    return;
  }
  if (!next || next === edit.original.trim()) return detach(g, edit, focus);
  // Neither Enter followed by blur nor a key repeat replays the request.
  edit.field.readOnly = true;
  edit.field.setAttribute('aria-busy', 'true');
  try {
    const result = await g.callbacks.onRename(edit.id, next);
    if (result === false || result?.tag === 'conflict') return failed(g, edit);
    detach(g, edit, focus && g.doc.activeElement === edit.field);
  } catch {
    failed(g, edit);
  }
}

function listen(g, edit) {
  const { field } = edit;
  field.addEventListener('input', () => field.removeAttribute('aria-invalid'));
  field.addEventListener('keydown', event => {
    event.stopPropagation();
    if (event.isComposing || event.key !== 'Escape' && event.key !== 'Enter') return;
    event.preventDefault();
    if (event.key === 'Escape') detach(g, edit, true);
    else void submit(g, edit, true);
  });
  field.addEventListener('blur', () => { void submit(g, edit, false); });
}

export function labelEditor(g) {
  const cancel = () => { if (g.edit) detach(g, g.edit); };
  g.life.add(cancel);
  return {
    open(id) {
      if (g.edit || !g.positions.has(id)) return false;
      const original = g.byId.get(id).label;
      g.views.reveal(id, { report: true });
      const field = input(g.doc, { className: 'cloudcanvas-ui-graph-rename',
        label: g.labels.rename ?? 'Rename topic', value: original, attrs: { autocomplete: 'off' } });
      g.edit = { id, original, field };
      g.viewport.append(field);
      place(g, g.edit);
      listen(g, g.edit);
      field.focus({ preventScroll: true });
      field.select();
      return true;
    },
    cancel,
    sync() {
      if (!g.edit) return;
      const node = g.byId.get(g.edit.id);
      if (!node || node.capabilities?.rename === false || node.label !== g.edit.original) cancel();
    },
    reposition() { if (g.edit) place(g, g.edit); }
  };
}
