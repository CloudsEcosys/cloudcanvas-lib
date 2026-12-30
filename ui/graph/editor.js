/**
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * The layout editor belongs to one graph lifetime, not to an account or a
 * document. Actions on records are requests; only visual state is local.
 */
import { arrangement, boxesOf, branches, translate } from './arrange.js';
import { obstructed, releaseBranch } from './drop.js';
import { drawDraft } from './edges.js';
import { copyPlacements, layoutHistory } from './history.js';
import { labelEditor } from './rename.js';
import { graphSelection } from './selection.js';

const TOOLS = ['pan', 'box', 'lasso'];
const LAYOUT_EDITS = ['arrange', 'balance', 'reset', 'align', 'distribute'];

function allowed(g, id, action) {
  const node = g.byId.get(id);
  if (!node || g.state.capabilities?.[action] === false || node.capabilities?.[action] === false) return false;
  const cb = g.callbacks;
  switch (action) {
    case 'activities': return g.state.organicEditing && node.activityCount > 0 && typeof cb.onAction === 'function';
    case 'topicDrop': return g.state.organicEditing && typeof cb.onTopicDrop === 'function'
      && g.state.capabilities?.connect !== false && node.capabilities.connect !== false;
    case 'rename': return typeof cb.onRename === 'function';
    case 'delete': return typeof cb.onDelete === 'function' && g.state.selectedIds.size <= 1;
    case 'connect': return typeof cb.onConnect === 'function';
    case 'child':
    case 'sibling':
      if (node.capabilities?.create === false || g.state.capabilities?.create === false) return false;
      return typeof cb.onCreate === 'function' || (action === 'child' && typeof cb.onAdd === 'function');
    default: return false;
  }
}

function enabled(g, history, name, id = g.state.selectedId) {
  if (g.life.dead || !g.state.layout) return false;
  const count = g.state.selectedIds.size;
  if (TOOLS.includes(name)) return true;
  if (name === 'fitBranch') return g.byId.has(id);
  if (name === 'fitSelection' || name === 'clear') return count > 0;
  if (name === 'selectAll') return g.byId.size > 0;
  if (name === 'connect' && id && id === g.state.connectId) return true;
  if (g.state.capabilities?.arrange === false) return allowed(g, id, name);
  switch (name) {
    case 'undo':
    case 'redo': return history.can(name);
    case 'align': return count >= 2;
    case 'distribute': return count >= 3;
    case 'arrange': return count > 0;
    case 'balance': return g.byId.size > 0;
    case 'reset': return Object.keys(g.state.placements).length > 0;
    case 'move': return g.byId.has(id);
    default: return allowed(g, id, name);
  }
}

function setTool(g, name, id = null) {
  if (g.state.connectId) drawDraft(g, g.state.connectId, null);
  g.state.tool = name;
  g.state.connectId = id;
  if (g.state.layout) g.root.setAttribute('data-tool', name);
  else g.root.removeAttribute('data-tool');
}

function tool(g, name, id) {
  setTool(g, name, id);
  g.paint();
  if (name === 'connect') g.say(g.labels.pickTarget ?? 'Choose a second topic to connect. Escape cancels.');
  return true;
}

function join(g, from, to) {
  if (from === to || !allowed(g, from, 'connect') || !allowed(g, to, 'connect')) return false;
  g.callbacks.onConnect(from, to);
  return true;
}

function connect(g, id) {
  const from = g.state.connectId;
  if (!from) return tool(g, 'connect', id);
  tool(g, 'pan');
  return from === id || join(g, from, id);
}

function publish(g, placements) {
  if (!placements) return false;
  const { layout } = g.state;
  g.state.placements = placements;
  g.render();
  g.callbacks.onArrange?.(copyPlacements(placements), layout);
  return true;
}

function nodeCommand(g, label, name, id) {
  switch (name) {
    case 'activities': {
      const face = Array.from(g.nodeLayer.children).find(node => node.getAttribute('data-ui-id') === id);
      if (!face) return false;
      const { left: x, bottom: y } = face.getBoundingClientRect();
      g.callbacks.onAction(id, name, { x, y });
      break;
    }
    case 'rename': return label.open(id);
    case 'connect': return connect(g, id);
    case 'fitBranch': return g.fitIds(branches([id], g.state.edges));
    case 'delete': g.callbacks.onDelete(id); break;
    case 'child':
    case 'sibling':
      if (g.callbacks.onCreate) g.callbacks.onCreate(id, name);
      else g.callbacks.onAdd(id);
      break;
    default: return false;
  }
  return true;
}

function run(g, history, label, name, arg) {
  if (g.drag) return false;
  if (name === 'undo' || name === 'redo') return publish(g, history.step(name));
  if (LAYOUT_EDITS.includes(name)) {
    const organic = g.state.organicEditing && g.state.layout === 'organic';
    const changes = organic && name === 'arrange' ? releaseBranch(g) : arrangement(g, name, arg);
    const balance = name === 'balance' || name === 'reset';
    const rebuild = balance && organic;
    if (rebuild) g.layoutCache = null;
    const changed = publish(g, history.edit(changes));
    if (rebuild && !changed) g.render();
    if (balance) return g.fit({ report: true }) || changed;
    return changed;
  }
  if (TOOLS.includes(name)) return tool(g, name === g.state.tool ? 'pan' : name);
  if (name === 'fitSelection') return g.fitIds(g.state.selectedIds);
  if (name === 'selectAll' || name === 'clear') {
    const ids = name === 'clear' ? [] : [...g.byId.keys()];
    g.select(ids.length ? g.state.selectedId ?? ids[0] : null, { ids, focus: false });
    return true;
  }
  return nodeCommand(g, label, name, arg ?? g.state.selectedId);
}

function adopt(g, model, replaced, tools) {
  const { state } = g;
  const reset = replaced || tools.key !== model.sessionKey;
  const switched = reset || tools.layout !== state.layout;
  if (tools.layout || state.layout) g.cancelInput?.();
  if (tools.key !== model.sessionKey) {
    state.selectedId = model.selectedId ?? null;
    state.focusId = model.focusId ?? state.selectedId;
    g.wait.selectedId = state.selectedId;
    g.wait.focusId = model.focusId ?? null;
  }
  if (switched) {
    tools.label.cancel();
    setTool(g, 'pan');
  }
  tools.key = model.sessionKey;
  tools.layout = state.layout;
  state.capabilities = model.capabilities;
  state.placements = tools.history.adopt(state.layout, model.placements, reset);
  tools.selection.adopt(model, reset);
}

export function createEditor(g) {
  const history = layoutHistory();
  const label = labelEditor(g);
  const selection = graphSelection(g);
  const tools = { history, label, selection };
  const can = (name, id) => enabled(g, history, name, id);
  const commit = changes => publish(g, history.edit(changes));
  setTool(g, 'pan');
  return {
    adopt: (model, replaced) => adopt(g, model, replaced, tools),
    sync() {
      selection.sync();
      label.sync();
      if (g.state.capabilities?.rename === false) label.cancel();
      if (g.state.connectId && !allowed(g, g.state.connectId, 'connect')) setTool(g, 'pan');
    },
    select: selection.select,
    can,
    command(name, arg) {
      return can(name, arg) && run(g, history, label, name, arg);
    },
    commit,
    nudge(id, dx, dy) {
      if (g.drag || !can('move', id)) return false;
      const ids = g.state.selectedIds.has(id) ? g.state.selectedIds : [id];
      const changes = translate(boxesOf(g.positions, ids), dx, dy);
      if (obstructed(g, changes)) { g.say('Space reserved'); return true; }
      const changed = commit(changes);
      if (changed) g.views.reveal(id, { report: true });
      return changed;
    },
    join: (from, to) => join(g, from, to),
    reposition: label.reposition
  };
}
