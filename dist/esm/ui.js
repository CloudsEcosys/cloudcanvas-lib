/*!
 * CloudCanvas lib v0.8.1 - CloudCanvas plugins: every add-on, the UI kit and the widgets, one entry each
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 * MIT License. https://github.com/CloudsEcosys/cloudcanvas-lib#readme
 */
import{b as ge,c as be}from"./chunk-6NTHXNSG.js";import{d as Ee}from"./chunk-JTQFFYDL.js";import{d as Sr,e as $r,h as qt,i as Tr,j as Ir}from"./chunk-S42QFYJ5.js";import{c as j,d as Wc}from"./chunk-EUXSZCOC.js";import{a as Ar}from"./chunk-R35XMYHZ.js";import{b as U}from"./chunk-QWUJDWHP.js";import"./chunk-3QKPFG2P.js";function v(e){let t=e?.ownerDocument??null;if(!e||typeof e.append!="function"||!t?.createElement)throw new TypeError("A host element attached to a document is required");return t}function Vc(e,t){for(let[n,a]of Object.entries(t??{}))a==null||a===!1||e.setAttribute(n,a===!0?"":String(a))}function d(e,t,{className:n="",text:a,attrs:r}={}){let o=e.createElement(t);return n&&(o.className=n),a!=null&&o.append(e.createTextNode(String(a))),Vc(o,r),o}var Xc="http://www.w3.org/2000/svg";function y(e,t,n={}){let a=e.createElementNS(Xc,t);for(let[r,o]of Object.entries(n))a.setAttribute(r,String(o));return a}function x(e,t,n=""){let a=e.createTextNode(String(n??""));return t.append(a),a}function h(e,t){let n=String(t??"");e.data!==n&&(e.data=n)}var qn="cloudcanvas-ui-button";function Nr(e){return e.getAttribute("aria-disabled")==="true"}function Er(e,t){t?e.setAttribute("aria-disabled","true"):e.removeAttribute("aria-disabled")}function S(e,{label:t,className:n="",ariaLabel:a,title:r,disabled:o=!1,off:i=!1,onClick:s,signal:c,attrs:l}={}){let u=d(e,"button",{className:n?`${qn} ${n}`:qn,text:t,attrs:l});return u.type="button",a&&u.setAttribute("aria-label",a),r&&(u.title=r),u.disabled=!!o,Er(u,i),typeof s=="function"&&u.addEventListener("click",f=>{Nr(u)||s(f)},c?{signal:c}:void 0),u}var xt="cloudcanvas-ui-field",ie="cloudcanvas-ui-sr-only";function Le(e,t={}){let{type:n="text",label:a,value:r,placeholder:o,name:i,className:s="",required:c=!1}=t,l=s?`${xt} ${s}`:xt,u=d(e,n==="textarea"?"textarea":"input",{className:l,attrs:t.attrs});return n!=="textarea"&&(u.type=n),a&&!u.hasAttribute("aria-labelledby")&&u.setAttribute("aria-label",String(a)),o&&(u.placeholder=String(o)),i&&(u.name=String(i)),r!=null&&(u.value=String(r)),u.required=!!c,typeof t.onInput=="function"&&u.addEventListener("input",()=>t.onInput(u.value),t.signal?{signal:t.signal}:void 0),u}function N(e,t,n){return Math.min(n,Math.max(t,e))}function Ve(e){let t=e.visualViewport;return{left:t?.offsetLeft??0,top:t?.offsetTop??0,width:t?.width??e.innerWidth,height:t?.height??e.innerHeight}}var Lr="data-ui-id",Dr="data-ui-for";function Xe(e,t=null){let a=(e?.nodeType===3?e.parentElement:e)?.closest?.(`[${Lr}], [${Dr}]`)??null;return a&&(t===null||t.contains(a))?a:null}function se(e){let t=Xe(e);return t?t.getAttribute(Lr)??t.getAttribute(Dr):null}function Z(e,t){e.classList.toggle("is-selected",t),t?e.setAttribute("aria-current","true"):e.removeAttribute("aria-current")}function L(e,t){if(!Array.isArray(e))throw new TypeError(`${t} items must be an array`);let n=new Set;for(let a of e){let r=a?.id;if(typeof r!="string"||r.trim()===""||n.has(r))throw new TypeError(`Invalid or duplicate ${t} id: ${String(r)}`);n.add(r)}return e}function ae(e){return Array.from(e.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')).filter(n=>!n.disabled&&!n.closest("[hidden]")&&n.getAttribute("tabindex")!=="-1")}var Mr=0;function M(e){return Mr+=1,`${e}-${Mr}`}function g(){let e=new AbortController,t=new Set,n=[];return{get signal(){return e.signal},get dead(){return e.signal.aborted},on(a,r,o,i={}){e.signal.aborted||a.addEventListener(r,o,{...i,signal:e.signal})},later(a,r){if(e.signal.aborted)return()=>{};let o=setTimeout(()=>{t.delete(o),a()},r);return t.add(o),()=>{clearTimeout(o),t.delete(o)}},add(a){n.push(a)},destroy(){if(e.signal.aborted)return!1;e.abort();for(let a of t)clearTimeout(a);t.clear();for(let a of n.splice(0).reverse())a();return!0}}}function Yc(e,t){let n=String(t??"");return e.ownerDocument.activeElement===e||e.value===n?!1:(e.value=n,!0)}function Zc(e,t){let n=String(t??""),a=!1;for(let r of["aria-label","title"])e.getAttribute(r)!==n&&(e.setAttribute(r,n),a=!0);return a}function Qc(e,t){let n=!t;return e.hidden===n?!1:(e.hidden=n,!0)}function ce(e,t){return!t||typeof t.focus!="function"||!e.contains(t)||t.ownerDocument.activeElement===t?!1:(t.focus(),!0)}function le(e,t){for(t.forEach((n,a)=>{let r=e.childNodes[a]??null;r!==n&&e.insertBefore(n,r)});e.childNodes.length>t.length;)e.lastChild.remove()}function Jc(e,t,n,a){if(e.has(a))return e.get(a);let r=t(n);if(!r?.node)throw new TypeError(`rowCache: create() returned no node for key "${a}"`);return e.set(a,r),r}function yt({create:e,update:t,key:n=a=>a.id}={}){if(typeof e!="function")throw new TypeError("rowCache: create must be a function");let a=new Map;return{sync(r){let o=new Set,i=[];for(let s of r){let c=String(n(s));if(o.has(c))throw new TypeError(`Duplicate row key: ${c}`);o.add(c);let l=Jc(a,e,s,c);t?.(l,s),i.push(l.node)}for(let s of[...a.keys()])o.has(s)||a.delete(s);return i},get:r=>a.get(String(r))??null}}var el=Object.freeze({horizontal:{ArrowLeft:-1,ArrowRight:1},vertical:{ArrowUp:-1,ArrowDown:1},both:{ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}});function Q(e,t,n,{orientation:a="vertical",wrap:r=!1}={}){if(n<=0)return null;if(e==="Home")return 0;if(e==="End")return n-1;let o=el[a]?.[e];if(o===void 0)return null;let s=(t<0?o>0?-1:n:t)+o;return r?(s+n)%n:Math.min(n-1,Math.max(0,s))}function C(e,t){for(let n of e)n.setAttribute("tabindex",n===t?"0":"-1")}function tl(e){let t=e.target;return!t||typeof t.closest!="function"?!1:!!t.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]')}var Cr=`${Ar}/* ------------------ UI KIT: CONTROLS ------------------ */

.cloudcanvas-ui-button {
  min-height: var(--cc-control-min, 28px);
  padding: var(--cc-space-1, 4px) var(--cc-space-3, 12px);
  font: inherit;
  font-size: var(--cc-type-md, 13px);
  color: var(--cc-btn-text, #7dd3fc);
  background: var(--cc-btn-bg, rgba(56, 189, 248, 0.12));
  border: 1px solid var(--cc-btn-border, rgba(56, 189, 248, 0.35));
  border-radius: var(--cc-radius-sm, 6px);
  cursor: pointer;
}
.cloudcanvas-ui-button:hover:not(:disabled):not([aria-disabled="true"]) { background: var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22)); }
.cloudcanvas-ui-button.is-primary { color: var(--cc-ui-on-accent, #0f172a); background: var(--cc-accent, #38bdf8); }
/* A danger button keeps the page's ink and says so by its border: the tone's colour is not one ink that clears 4.5:1 on both the dark and the light page. */
.cloudcanvas-ui-button.is-danger { color: var(--cc-text, #e2e8f0); border-color: var(--cc-tone-danger, #f87171); border-width: 2px; font-weight: var(--cc-weight-semibold, 600); }
/* Off is unavailable for now: drawn as disabled is, and still there to be focused and read. */
.cloudcanvas-ui-button:disabled, .cloudcanvas-ui-button[aria-disabled="true"] { opacity: 0.5; cursor: not-allowed; }
.cloudcanvas-ui-field {
  box-sizing: border-box;
  min-height: var(--cc-control-min, 28px);
  padding: var(--cc-space-1, 4px) var(--cc-space-2, 8px);
  font: inherit;
  font-size: var(--cc-type-md, 13px);
  color: var(--cc-text, #e2e8f0);
  background: var(--cc-input-bg, rgba(255, 255, 255, 0.06));
  border: 1px solid var(--cc-input-border, rgba(255, 255, 255, 0.16));
  border-radius: var(--cc-radius-sm, 6px);
}
:is(.cloudcanvas-ui-button, .cloudcanvas-ui-field, .cloudcanvas-ui-splitter, .cloudcanvas-ui-results-option,
  .cloudcanvas-ui-dialog-panel, .cloudcanvas-ui-kanban-card, .cloudcanvas-ui-kanban-label[data-ui-id], .cloudcanvas-ui-calendar-day, .cloudcanvas-ui-calendar-day-head,
  .cloudcanvas-ui-calendar-event, .cloudcanvas-ui-calendar-more, .cloudcanvas-ui-calendar-scroller, .cloudcanvas-ui-timeline-bar, .cloudcanvas-ui-timeline-group-label, .cloudcanvas-ui-graph-node,
  .cloudcanvas-ui-breadcrumbs-open, .cloudcanvas-ui-tree-row, .cloudcanvas-ui-chips-toggle, .cloudcanvas-ui-chips-remove,
  .cloudcanvas-ui-navbar-link):focus-visible {
  outline: var(--cc-focus-ring-width, 2px) solid var(--cc-focus-ring, var(--cc-accent, #38bdf8));
  outline-offset: var(--cc-focus-ring-offset, 2px);
}
/* Its parent clips what is drawn outside it, so the hour grid wears the ring inside. */
.cloudcanvas-ui-calendar-scroller:focus-visible { outline-offset: calc(-1 * var(--cc-focus-ring-width, 2px)); }
.cloudcanvas-ui-dialog, .cloudcanvas-ui-tabs, .cloudcanvas-ui-results, .cloudcanvas-ui-status, .cloudcanvas-ui-toasts,
.cloudcanvas-ui-composer, .cloudcanvas-ui-voice, .cloudcanvas-ui-markdown, .cloudcanvas-ui-breadcrumbs, .cloudcanvas-ui-tree,
.cloudcanvas-ui-progress, .cloudcanvas-ui-chips, .cloudcanvas-ui-navbar, .cloudcanvas-ui-empty, .cloudcanvas-ui-menu-panel {
  font-family: var(--cc-font, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif);
  color: var(--cc-text, #e2e8f0);
}
[class^="cloudcanvas-ui-"][hidden], [class*=" cloudcanvas-ui-"][hidden] { display: none; }
.cloudcanvas-ui-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}

/* Centred by its own margin: a host that resets every margin takes the browser's away. One that is not modal stands above the toasts. */
.cloudcanvas-ui-dialog {
  z-index: var(--cc-z-ui-dialog, 1350);
  width: min(var(--cc-ui-dialog-width, 36rem), calc(100vw - 2rem));
  max-height: calc(100dvh - 2rem);
  margin: auto;
  padding: 0;
  background: transparent;
  border: 0;
  overflow: visible;
}
.cloudcanvas-ui-dialog::backdrop { background: var(--cc-ui-backdrop, rgba(2, 6, 23, 0.6)); }
.cloudcanvas-ui-dialog.is-modal:not([open]) { display: none; }
.cloudcanvas-ui-dialog-panel {
  display: grid;
  gap: var(--cc-space-3, 12px);
  max-height: calc(100dvh - 2rem);
  overflow: auto;
  padding: var(--cc-space-4, 16px);
  background: var(--cc-ui-surface, var(--cc-card-bg, rgba(30, 41, 59, 0.85)));
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  border-radius: var(--cc-radius-md, 10px);
  box-shadow: var(--cc-shadow-2, 0 12px 32px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.09));
  backdrop-filter: blur(var(--cc-card-blur, 12px));
}
.cloudcanvas-ui-dialog-header { display: flex; align-items: center; justify-content: space-between; gap: var(--cc-space-2, 8px); }
.cloudcanvas-ui-dialog-title { margin: 0; font-size: var(--cc-type-lg, 15px); font-weight: var(--cc-weight-semibold, 600); }
.cloudcanvas-ui-dialog-description { margin: 0; color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-dialog-body { min-width: 0; }

/* A drawer's place and size are the host's; the sheet says where it folds to: its control's aim, or its own top edge. */
.cloudcanvas-ui-drawer { transform-origin: var(--drawer-origin-x, 50%) var(--drawer-origin-y, 0%); }

.cloudcanvas-ui-splitter { flex: none; position: relative; min-width: 8px; min-height: 8px; touch-action: none; cursor: col-resize; }
.cloudcanvas-ui-splitter[aria-orientation="horizontal"] { cursor: row-resize; }
.cloudcanvas-ui-splitter::before {
  content: "";
  position: absolute;
  inset: 0;
  margin: auto;
  width: 2px;
  background: var(--cc-card-border, rgba(255, 255, 255, 0.1));
}
.cloudcanvas-ui-splitter[aria-orientation="horizontal"]::before { width: auto; height: 2px; }
.cloudcanvas-ui-splitter:hover::before, .cloudcanvas-ui-splitter.is-dragging::before { background: var(--cc-accent, #38bdf8); }

.cloudcanvas-ui-results-list { display: grid; gap: 2px; }
.cloudcanvas-ui-results-option {
  display: grid;
  padding: var(--cc-space-2, 8px);
  border-radius: var(--cc-radius-sm, 6px);
  cursor: pointer;
}
.cloudcanvas-ui-results-option[aria-selected="true"], .cloudcanvas-ui-results-option:hover { background: var(--cc-ui-selected, var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22))); }
.cloudcanvas-ui-results-detail { font-size: var(--cc-type-sm, 12px); color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-results-empty { margin: 0; padding: var(--cc-space-2, 8px); color: var(--cc-text-muted, #94a3b8); }

.cloudcanvas-ui-status { display: flex; flex-wrap: wrap; align-items: center; gap: var(--cc-space-2, 8px); }
.cloudcanvas-ui-status-message { color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-status[data-status="error"] .cloudcanvas-ui-status-label { color: var(--cc-tone-danger, #f87171); }
.cloudcanvas-ui-status[data-status="unavailable"] .cloudcanvas-ui-status-label { color: var(--cc-tone-warning, #eab308); }

/* Held off each edge by a token of its own, and by nothing else: no margin a host gives its sections moves it. */
.cloudcanvas-ui-toasts {
  position: fixed;
  inset: auto var(--cc-ui-toast-inset-right, var(--cc-space-3, 12px)) var(--cc-ui-toast-inset-bottom, var(--cc-ui-toast-offset, 16px)) var(--cc-ui-toast-inset-left, var(--cc-space-3, 12px));
  z-index: var(--cc-z-ui-toast, 1300);
  display: grid;
  justify-items: center;
  margin: 0;
  gap: var(--cc-space-2, 8px);
  pointer-events: none;
}
.cloudcanvas-ui-toast {
  display: flex;
  align-items: center;
  gap: var(--cc-space-2, 8px);
  max-width: min(32rem, 100%);
  padding: var(--cc-space-2, 8px) var(--cc-space-3, 12px);
  color: var(--cc-text, #e2e8f0);
  background: var(--cc-ui-surface, var(--cc-card-bg, rgba(30, 41, 59, 0.85)));
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  border-left: 4px solid var(--cc-tone-info, #38bdf8);
  border-radius: var(--cc-radius-md, 10px);
  box-shadow: var(--cc-shadow-2, 0 12px 32px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.09));
  pointer-events: auto;
}
.cloudcanvas-ui-toast[data-tone="success"] { border-left-color: var(--cc-tone-success, #22c55e); }
.cloudcanvas-ui-toast[data-tone="warning"] { border-left-color: var(--cc-tone-warning, #eab308); }
.cloudcanvas-ui-toast[data-tone="danger"] { border-left-color: var(--cc-tone-danger, #f87171); }
.cloudcanvas-ui-toast-message { flex: 1; }

.cloudcanvas-ui-composer { display: grid; gap: var(--cc-space-2, 8px); }
.cloudcanvas-ui-composer-input { width: 100%; min-height: 4.5rem; resize: vertical; }
.cloudcanvas-ui-composer-actions { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: flex-end; gap: var(--cc-space-2, 8px); }
.cloudcanvas-ui-composer-voice { margin-right: auto; }
.cloudcanvas-ui-composer.is-pending .cloudcanvas-ui-composer-input { opacity: 0.7; }

.cloudcanvas-ui-voice { display: grid; gap: var(--cc-space-2, 8px); justify-items: start; }
.cloudcanvas-ui-voice.is-listening .cloudcanvas-ui-voice-mic { color: var(--cc-ui-on-accent, #0f172a); background: var(--cc-tone-danger, #f87171); }
.cloudcanvas-ui-voice-consent, .cloudcanvas-ui-voice-review { display: flex; flex-wrap: wrap; gap: var(--cc-space-2, 8px); align-items: center; }
.cloudcanvas-ui-voice-consent-text { flex-basis: 100%; margin: 0; font-size: var(--cc-type-sm, 12px); color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-voice-status { margin: 0; font-size: var(--cc-type-sm, 12px); color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-voice-status:empty { display: none; }
.cloudcanvas-ui-voice-preview { flex-basis: 100%; min-height: 3rem; }

.cloudcanvas-ui-markdown { line-height: 1.5; overflow-wrap: anywhere; }
.cloudcanvas-ui-markdown :is(p, ul, ol, blockquote, pre) { margin: 0 0 var(--cc-space-2, 8px); }
.cloudcanvas-ui-markdown :is(h1, h2, h3, h4, h5, h6) { margin: var(--cc-space-3, 12px) 0 var(--cc-space-1, 4px); font-weight: var(--cc-weight-semibold, 600); }
.cloudcanvas-ui-markdown :is(ul, ol) { padding-left: var(--cc-space-4, 16px); }
.cloudcanvas-ui-markdown blockquote {
  padding: 0 var(--cc-space-3, 12px);
  color: var(--cc-text-muted, #94a3b8);
  border-left: 3px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
}
.cloudcanvas-ui-markdown :is(code, pre) { font-family: var(--cc-font-mono, ui-monospace, SFMono-Regular, Menlo, monospace); font-size: var(--cc-type-sm, 12px); }
.cloudcanvas-ui-markdown pre { padding: var(--cc-space-2, 8px); overflow-x: auto; background: var(--cc-input-bg, rgba(255, 255, 255, 0.06)); border-radius: var(--cc-radius-sm, 6px); }
.cloudcanvas-ui-markdown a { color: var(--cc-accent, #38bdf8); }
.cloudcanvas-ui-markdown-task-item { list-style: none; }
.cloudcanvas-ui-markdown-mention { color: var(--cc-accent, #38bdf8); font-weight: var(--cc-weight-medium, 500); }
.cloudcanvas-ui-markdown-math { margin: 0 0 var(--cc-space-2, 8px); overflow-x: auto; }
/* Maths is set in a font with a MATH table, the system's own: without one a matrix's brackets do not stretch and a sum is no larger than its terms. The stack names such fonts on Windows, macOS and Linux before the platform's math family. */
math.cloudcanvas-ui-math { font-family: var(--cc-ui-font-math, "Latin Modern Math", "STIX Two Math", "Cambria Math", "Noto Sans Math", "DejaVu Math TeX Gyre", math); }
/* Temml's sheet makes every <math> inline-flex and its block one display: block; Chromium lays maths out only as block math. A browser that does not know the value drops the line and Temml's block stands. */
math.cloudcanvas-ui-math[display="block"] { display: block math; }
/* TeX that could not be read keeps the page's ink and ground (the browser's own is a red box on pale yellow), marked by a line in the danger tone, as a danger button is. */
math.cloudcanvas-ui-math merror { background: transparent; border: 0; text-decoration: underline wavy var(--cc-tone-danger, #f87171); }

.cloudcanvas-ui-breadcrumbs { font-size: var(--cc-type-sm, 12px); color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-breadcrumbs-list { display: flex; flex-wrap: wrap; align-items: center; gap: var(--cc-space-1, 4px); margin: 0; padding: 0; list-style: none; }
.cloudcanvas-ui-breadcrumbs-item { position: relative; display: inline-flex; align-items: center; gap: var(--cc-space-1, 4px); min-width: 0; overflow-wrap: anywhere; }
.cloudcanvas-ui-breadcrumbs-item + .cloudcanvas-ui-breadcrumbs-item::before {
  content: "";
  flex: none;
  width: 0.4em;
  height: 0.4em;
  border-top: 1px solid var(--cc-text-muted, #94a3b8);
  border-right: 1px solid var(--cc-text-muted, #94a3b8);
  transform: rotate(45deg);
}
.cloudcanvas-ui-breadcrumbs-open {
  padding: 0 var(--cc-space-1, 4px);
  font: inherit;
  color: var(--cc-accent, #38bdf8);
  background: transparent;
  border: 0;
  border-radius: var(--cc-radius-sm, 6px);
  cursor: pointer;
}
.cloudcanvas-ui-breadcrumbs-open:hover { text-decoration: underline; }
.cloudcanvas-ui-breadcrumbs-item[aria-current="page"] { color: var(--cc-text, #e2e8f0); font-weight: var(--cc-weight-semibold, 600); }

.cloudcanvas-ui-badge {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 1.25rem;
  height: 1.25rem;
  padding: 0 var(--cc-space-1, 4px);
  font: inherit;
  font-size: var(--cc-type-xs, 11px);
  font-weight: var(--cc-weight-semibold, 600);
  line-height: 1;
  color: var(--cc-ui-on-accent, #0f172a);
  background: var(--cc-accent, #38bdf8);
  border-radius: var(--cc-radius-pill, 9999px);
  box-sizing: border-box;
}
.cloudcanvas-ui-badge.is-dot {
  min-width: 0.5rem;
  width: 0.5rem;
  height: 0.5rem;
  padding: 0;
}
.cloudcanvas-ui-badge[data-tone="danger"] { background: var(--cc-tone-danger, #f87171); }
.cloudcanvas-ui-badge[data-tone="warning"] { background: var(--cc-tone-warning, #eab308); }
.cloudcanvas-ui-badge[data-tone="success"] { background: var(--cc-tone-success, #22c55e); }
/* A flag is its SVG: the box keeps only the tone, stands in front of what it is planted on, and rises by what a host gives it. */
.cloudcanvas-ui-badge[data-shape="flag"] {
  z-index: var(--cc-z-ui-raised, 2);
  width: auto;
  min-width: 0;
  height: auto;
  padding: 0;
  color: var(--cc-accent, #38bdf8);
  background: transparent;
  border-radius: 0;
  transform: translateY(calc(-1 * var(--cc-ui-flag-rise, 0px)));
}
.cloudcanvas-ui-badge[data-shape="flag"][data-tone="danger"] { color: var(--cc-tone-danger, #f87171); }
.cloudcanvas-ui-badge[data-shape="flag"][data-tone="warning"] { color: var(--cc-tone-warning, #eab308); }
.cloudcanvas-ui-badge[data-shape="flag"][data-tone="success"] { color: var(--cc-tone-success, #22c55e); }
.cloudcanvas-ui-badge-flag { display: block; flex: none; overflow: visible; filter: drop-shadow(0 1px 1px var(--cc-ui-flag-shadow, rgba(2, 6, 23, 0.4))); }
.cloudcanvas-ui-badge-flag-pennant { fill: currentColor; }
.cloudcanvas-ui-badge-flag-staff { fill: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-badge-flag-lit { fill: var(--cc-ui-flag-light, #ffffff); stop-color: var(--cc-ui-flag-light, #ffffff); }
.cloudcanvas-ui-badge-flag-shaded { fill: var(--cc-ui-flag-shade, #020617); stop-color: var(--cc-ui-flag-shade, #020617); }
.cloudcanvas-ui-badge-flag-figure { fill: var(--cc-ui-on-accent, #0f172a); font-variant-numeric: tabular-nums; text-anchor: middle; }

/* One column as wide as the tree, whatever its rows hold: a label the tree has no room for ends in an ellipsis (and is said whole in its row's title), it does not widen the tree. */
.cloudcanvas-ui-tree { display: grid; grid-template-columns: minmax(0, 1fr); gap: 2px; }
.cloudcanvas-ui-tree-row {
  display: flex;
  align-items: center;
  gap: var(--cc-space-1, 4px);
  width: 100%;
  min-height: var(--cc-control-min, 28px);
  padding: 0 var(--cc-space-2, 8px);
  font: inherit;
  text-align: left;
  color: inherit;
  background: transparent;
  border: 0;
  border-left: 3px solid transparent;
  border-radius: var(--cc-radius-sm, 6px);
  cursor: pointer;
}
.cloudcanvas-ui-tree-row:hover, .cloudcanvas-ui-tree-row[aria-selected="true"] { background: var(--cc-ui-selected, var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22))); }
.cloudcanvas-ui-tree-row[aria-selected="true"] { font-weight: var(--cc-weight-semibold, 600); }
.cloudcanvas-ui-tree-indent { flex: none; width: calc(var(--tree-level, 0) * var(--cc-space-4, 16px)); }
.cloudcanvas-ui-tree-twisty { flex: none; display: inline-grid; place-items: center; width: 1.25em; height: 1.25em; visibility: hidden; }
.cloudcanvas-ui-tree-twisty::before {
  content: "";
  width: 0.4em;
  height: 0.4em;
  border-top: 1px solid var(--cc-text-muted, #94a3b8);
  border-right: 1px solid var(--cc-text-muted, #94a3b8);
  transform: rotate(45deg);
}
.cloudcanvas-ui-tree-row[aria-expanded] .cloudcanvas-ui-tree-twisty { visibility: visible; }
.cloudcanvas-ui-tree-row[aria-expanded="true"] .cloudcanvas-ui-tree-twisty::before { transform: rotate(135deg); }
.cloudcanvas-ui-tree-label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cloudcanvas-ui-tree-count { flex: none; font-size: var(--cc-type-xs, 11px); color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-tree-row > .cloudcanvas-ui-badge { flex: none; }
.cloudcanvas-ui-tree[data-movable] .cloudcanvas-ui-tree-row { cursor: grab; }
.cloudcanvas-ui-tree.is-drag-active { cursor: grabbing; }
.cloudcanvas-ui-tree-row.is-dragging { pointer-events: none; opacity: 0.6; }
.cloudcanvas-ui-tree-row.is-drop-target { outline: 2px dashed var(--cc-ui-drop, var(--cc-accent, #38bdf8)); outline-offset: -2px; }
.cloudcanvas-ui-tree-row.is-unmatched { opacity: 0.45; }
/* What a search that found nothing says, beside the rows: a polite live region, in the words the tree holds; empty, it takes no room. */
.cloudcanvas-ui-tree-status:empty { padding: 0; }
.cloudcanvas-ui-tree-status { margin: 0; padding: var(--cc-space-1, 4px) var(--cc-space-2, 8px); font-family: var(--cc-font, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif); font-size: var(--cc-type-xs, 11px); color: var(--cc-text-muted, #94a3b8); }

.cloudcanvas-ui-progress { display: grid; gap: var(--cc-space-1, 4px); }
.cloudcanvas-ui-progress-label { font-size: var(--cc-type-sm, 12px); color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-progress-bar { width: 100%; height: 0.5rem; accent-color: var(--cc-accent, #38bdf8); }
.cloudcanvas-ui-spinner { display: inline-flex; align-items: center; color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-spinner-ring { animation: cloudcanvas-ui-spin 0.85s linear infinite; }
@keyframes cloudcanvas-ui-spin { to { transform: rotate(360deg); } }
/* Slowed rather than stopped, as the widget kit's spinner is: a frozen ring says the opposite of "still working". */
@media (prefers-reduced-motion: reduce) {
  .cloudcanvas-ui-spinner-ring { animation-duration: 6s; }
}
.cloudcanvas-ui-sticky-scroll { position: relative; display: flex; flex-direction: column; flex: 1 1 auto; min-height: 0; }
.cloudcanvas-ui-sticky-scroll-viewport { flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; }
.cloudcanvas-ui-sticky-scroll-jump {
  position: absolute;
  right: var(--cc-space-4, 16px);
  bottom: var(--cc-space-3, 12px);
  z-index: var(--cc-z-ui-raised, 2);
  border-radius: var(--cc-radius-pill, 9999px);
  box-shadow: var(--cc-shadow-1, 0 4px 16px rgba(0, 0, 0, 0.4));
}

.cloudcanvas-ui-chips { display: flex; flex-wrap: wrap; gap: var(--cc-space-1, 4px); }
.cloudcanvas-ui-chips-chip {
  display: inline-flex;
  align-items: stretch;
  max-width: 100%;
  font-size: var(--cc-type-sm, 12px);
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  border-radius: var(--cc-radius-sm, 6px);
}
.cloudcanvas-ui-chips-chip[data-tone] { border-left-width: 3px; }
.cloudcanvas-ui-chips-toggle, .cloudcanvas-ui-chips-label, .cloudcanvas-ui-chips-remove {
  display: inline-flex;
  align-items: center;
  min-height: var(--cc-control-min, 28px);
  padding: 0 var(--cc-space-2, 8px);
  font: inherit;
  color: inherit;
  background: transparent;
  border: 0;
}
.cloudcanvas-ui-chips-toggle, .cloudcanvas-ui-chips-remove { cursor: pointer; }
.cloudcanvas-ui-chips-toggle:hover, .cloudcanvas-ui-chips-remove:hover { background: var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22)); }
.cloudcanvas-ui-chips-toggle[aria-pressed="true"] {
  font-weight: var(--cc-weight-semibold, 600);
  background: var(--cc-ui-selected, var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22)));
}
.cloudcanvas-ui-chips-remove { padding: 0 var(--cc-space-1, 4px); color: var(--cc-text-muted, #94a3b8); }

.cloudcanvas-ui-navbar-list {
  display: flex;
  gap: var(--cc-space-1, 4px);
  margin: 0;
  padding: 0;
  padding-top: var(--cc-ui-flag-rise, 0px);
  overflow-x: auto;
  list-style: none;
}
.cloudcanvas-ui-navbar-item { flex: none; }
.cloudcanvas-ui-navbar-icon { display: inline-flex; flex: none; }
/* A kit icon is as large as the text beside it and drawn in that text's colour, so what recolours the text recolours it. */
.cloudcanvas-ui-icon { flex: none; width: 1.25em; height: 1.25em; }
.cloudcanvas-ui-navbar-link {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--cc-space-1, 4px);
  width: 100%;
  min-height: var(--cc-control-min, 28px);
  padding: var(--cc-space-1, 4px) var(--cc-space-3, 12px);
  font: inherit;
  color: var(--cc-text-muted, #94a3b8);
  background: transparent;
  border: 0;
  border-bottom: 2px solid transparent;
  cursor: pointer;
}
.cloudcanvas-ui-navbar-link:hover { color: var(--cc-text, #e2e8f0); }
.cloudcanvas-ui-navbar-link[aria-current="page"] {
  font-weight: var(--cc-weight-semibold, 600);
  color: var(--cc-text, #e2e8f0);
  border-bottom-color: var(--cc-accent, #38bdf8);
}
.cloudcanvas-ui-navbar[data-placement="bottom"] .cloudcanvas-ui-navbar-list { gap: 0; overflow-x: visible; }
.cloudcanvas-ui-navbar[data-placement="bottom"] .cloudcanvas-ui-navbar-item { flex: 1; min-width: 0; }
.cloudcanvas-ui-navbar[data-placement="bottom"] .cloudcanvas-ui-navbar-link { border-bottom: 0; border-top: 2px solid transparent; }
.cloudcanvas-ui-navbar[data-placement="bottom"] .cloudcanvas-ui-navbar-link[aria-current="page"] { border-top-color: var(--cc-accent, #38bdf8); }

.cloudcanvas-ui-empty { display: grid; justify-items: center; gap: var(--cc-space-2, 8px); padding: var(--cc-space-4, 16px); text-align: center; }
/* The icon is a graphic, told by its tone: muted for nothing and for loading, the info tone for what needs something first, the danger tone for what failed. */
.cloudcanvas-ui-empty-icon { display: inline-flex; color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-empty-icon > .cloudcanvas-ui-icon { width: 2.5rem; height: 2.5rem; }
.cloudcanvas-ui-empty[data-kind="locked"] .cloudcanvas-ui-empty-icon { color: var(--cc-tone-info, #38bdf8); }
.cloudcanvas-ui-empty[data-kind="error"] .cloudcanvas-ui-empty-icon { color: var(--cc-tone-danger, #f87171); }
.cloudcanvas-ui-empty-title { margin: 0; font-size: var(--cc-type-lg, 15px); font-weight: var(--cc-weight-semibold, 600); }
.cloudcanvas-ui-empty-body { margin: 0; color: var(--cc-text-muted, #94a3b8); }

.cloudcanvas-ui-combobox {
  position: absolute;
  z-index: var(--cc-z-ui-raised, 2);
  display: flex;
  flex-direction: column;
  max-width: min(24rem, calc(100vw - 2rem));
  max-height: 16rem;
  overflow: hidden;
  padding: var(--cc-space-1, 4px);
  background: var(--cc-ui-surface, var(--cc-card-bg, rgba(30, 41, 59, 0.85)));
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  border-radius: var(--cc-radius-md, 10px);
  box-shadow: var(--cc-shadow-2, 0 12px 32px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.09));
  backdrop-filter: blur(var(--cc-card-blur, 12px));
}
/* The list is what scrolls, not the popup around it: the field controls the list (aria-controls), the one scroller a keyboard need not reach, since the field is operated through aria-activedescendant. The popup's max-height, the kit's or a host's, is what the list gives way to. */
.cloudcanvas-ui-combobox > .cloudcanvas-ui-results { display: flex; flex-direction: column; min-height: 0; }
.cloudcanvas-ui-combobox .cloudcanvas-ui-results-list { min-height: 0; overflow: auto; }

@media (pointer: coarse) {
  :is(.cloudcanvas-ui-button, .cloudcanvas-ui-field, .cloudcanvas-ui-breadcrumbs-open,
    .cloudcanvas-ui-tree-row, .cloudcanvas-ui-chips-toggle, .cloudcanvas-ui-chips-remove, .cloudcanvas-ui-navbar-link) { min-height: var(--cc-control-min-coarse, 44px); }
  /* A toast's controls say so themselves, whatever a host does to its buttons. */
  .cloudcanvas-ui-toast :is(.cloudcanvas-ui-toast-action, .cloudcanvas-ui-toast-dismiss) { min-width: var(--cc-control-min-coarse, 44px); min-height: var(--cc-control-min-coarse, 44px); }
  .cloudcanvas-ui-splitter { min-width: 20px; min-height: 20px; }
}
@media (max-width: 40rem) {
  .cloudcanvas-ui-dialog { width: 100vw; max-width: 100vw; margin: auto 0 0; }
  .cloudcanvas-ui-dialog-panel { border-radius: var(--cc-radius-md, 10px) var(--cc-radius-md, 10px) 0 0; }
}
`;var Or=`
/* ------------------ UI KIT: SETTINGS ROWS ------------------ */

/* The words take the row; the box keeps its own column at the end. The row is the target, so the box can stay small. */
.cloudcanvas-ui-switch { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; column-gap: var(--cc-space-3, 12px); min-height: 2.75rem; font: inherit; color: inherit; cursor: pointer; }
.cloudcanvas-ui-switch-text { display: flex; flex-wrap: wrap; align-items: baseline; min-width: 0; }
.cloudcanvas-ui-switch-label { min-width: 0; overflow-wrap: anywhere; }
.cloudcanvas-ui-switch-box { grid-column: 2; margin: 0; width: 1.25rem; height: 1.25rem; accent-color: var(--cc-accent, #38bdf8); cursor: inherit; }
.cloudcanvas-ui-switch-detail { flex-basis: 100%; font-size: var(--cc-type-sm, 12px); color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-switch-detail[hidden] { display: none; }
/* The status is there before it has words, so it takes no room and no gap until it has some. Its words are the page's own ink: a tone's colour is a marker, never the only ink a note has. */
.cloudcanvas-ui-switch-status { font-size: var(--cc-type-sm, 12px); color: var(--cc-text, #e2e8f0); }
.cloudcanvas-ui-switch-status:not(:empty) { margin-inline-start: var(--cc-space-2, 8px); }
/* The marker a tone is told by: one dot, before the words of a status and of an invalid select's error. It is a :where(), with no specificity of its own, so the rule for each tone that follows it is the one that colours it. */
:where(.cloudcanvas-ui-switch-status:not(:empty), .cloudcanvas-ui-select-status:not(:empty), .cloudcanvas-ui-select[data-invalid] .cloudcanvas-ui-select-hint)::before {
  content: "";
  display: inline-block;
  width: 0.5em;
  height: 0.5em;
  margin-inline-end: 0.4em;
  border-radius: var(--cc-radius-pill, 9999px);
  background: var(--cc-text-muted, #94a3b8);
}
.cloudcanvas-ui-switch-status[data-tone="success"]::before, .cloudcanvas-ui-select-status[data-tone="success"]::before { background: var(--cc-tone-success, #22c55e); }
.cloudcanvas-ui-switch-status[data-tone="warning"]::before, .cloudcanvas-ui-select-status[data-tone="warning"]::before { background: var(--cc-tone-warning, #eab308); }
.cloudcanvas-ui-switch-status[data-tone="danger"]::before, .cloudcanvas-ui-select-status[data-tone="danger"]::before { background: var(--cc-tone-danger, #f87171); }
.cloudcanvas-ui-switch-status[data-tone="muted"]::before, .cloudcanvas-ui-select-status[data-tone="muted"]::before { background: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-switch-status[aria-live="assertive"], .cloudcanvas-ui-select-status[aria-live="assertive"] { font-weight: var(--cc-weight-semibold, 600); }
.cloudcanvas-ui-switch:has(.cloudcanvas-ui-switch-box:disabled) { opacity: 0.6; cursor: default; }
.cloudcanvas-ui-switch-box:focus-visible { outline: var(--cc-focus-ring-width, 2px) solid var(--cc-focus-ring, var(--cc-accent, #38bdf8)); outline-offset: 2px; }

/* The select reads as the switch does: words first, the control at the end of the line. The row wraps, so on a phone the control stands under its words and never reaches past the row. */
.cloudcanvas-ui-select { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--cc-space-1, 4px) var(--cc-space-3, 12px); min-height: 2.75rem; font: inherit; color: inherit; }
.cloudcanvas-ui-select-label { flex: 1 1 10rem; min-width: 0; overflow-wrap: anywhere; }
.cloudcanvas-ui-select-control { flex: 0 1 14rem; min-width: 0; max-width: 100%; }
.cloudcanvas-ui-select-hint { flex-basis: 100%; margin: 0; font-size: var(--cc-type-sm, 12px); color: var(--cc-text, #e2e8f0); }
.cloudcanvas-ui-select-hint[hidden] { display: none; }
/* The status is a line of its own under the hint. Empty it is out of the row and not hidden: a region that comes with its words is not reliably read. */
.cloudcanvas-ui-select-status { flex-basis: 100%; margin: 0; font-size: var(--cc-type-sm, 12px); color: var(--cc-text, #e2e8f0); }
.cloudcanvas-ui-select-status:empty { position: absolute; flex-basis: auto; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.cloudcanvas-ui-select[data-invalid] .cloudcanvas-ui-select-control { border-color: var(--cc-tone-danger, #f87171); }
.cloudcanvas-ui-select[data-invalid] .cloudcanvas-ui-select-hint::before { background: var(--cc-tone-danger, #f87171); }
`;var Rr=`
/* ------------------ UI KIT: OVERLAYS ------------------ */

.cloudcanvas-ui-confirm-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--cc-space-2, 8px); }

/* A popover stands in the viewport, sized by its content and held by the screen's width: placed by the control, so no ancestor clips it. */
.cloudcanvas-ui-popover {
  position: fixed;
  z-index: var(--cc-z-ui-popover, 1375);
  box-sizing: border-box;
  width: max-content;
  overflow: auto;
  overscroll-behavior: contain;
  padding: var(--cc-space-3, 12px);
  font-family: var(--cc-font, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif);
  color: var(--cc-text, #e2e8f0);
  background: var(--cc-ui-surface, var(--cc-card-bg, rgba(30, 41, 59, 0.85)));
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  border-radius: var(--cc-radius-md, 10px);
  box-shadow: var(--cc-shadow-2, 0 12px 32px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.09));
}
/* The popover clips what is drawn outside it, so it wears its ring inside. */
.cloudcanvas-ui-popover:focus-visible {
  outline: var(--cc-focus-ring-width, 2px) solid var(--cc-focus-ring, var(--cc-accent, #38bdf8));
  outline-offset: calc(-1 * var(--cc-focus-ring-width, 2px));
}
`;var nl='var(--cc-font, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif)',J="var(--cc-ui-grid-line, var(--cc-card-border, rgba(255, 255, 255, 0.1)))",_r=`/* ------------------ UI KIT: VIEWS ------------------ */

.cloudcanvas-ui-kanban, .cloudcanvas-ui-calendar, .cloudcanvas-ui-timeline, .cloudcanvas-ui-graph {
  font-family: ${nl};
  color: var(--cc-text, #e2e8f0);
}
:is(.cloudcanvas-ui-calendar, .cloudcanvas-ui-timeline, .cloudcanvas-ui-graph) { --item-more-size: 1.5rem; --item-more-room: calc(var(--item-more-size) + 6px); }
.cloudcanvas-ui-item-more {
  position: absolute;
  z-index: var(--cc-z-ui-raised, 2);
  box-sizing: border-box;
  display: grid;
  place-items: center;
  width: var(--item-more-size);
  height: var(--item-more-size);
  padding: 0;
  font: inherit;
  color: var(--cc-text, #e2e8f0);
  background: var(--cc-ui-surface, var(--cc-card-bg, rgba(30, 41, 59, 0.85)));
  border: 1px solid ${J};
  border-radius: var(--cc-radius-pill, 9999px);
  cursor: pointer;
}
.cloudcanvas-ui-item-more > .cloudcanvas-ui-icon { width: 1rem; height: 1rem; }
.cloudcanvas-ui-item-more:is(:hover, :focus-visible) { background: var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22)); }
.cloudcanvas-ui-item-more:focus-visible { outline: var(--cc-focus-ring-width, 2px) solid var(--cc-focus-ring, var(--cc-accent, #38bdf8)); outline-offset: var(--cc-focus-ring-offset, 2px); }
:is(.cloudcanvas-ui-kanban-card, .cloudcanvas-ui-calendar-event, .cloudcanvas-ui-timeline-bar, .cloudcanvas-ui-graph-node)[data-tone="success"] { border-left-color: var(--cc-tone-success, #22c55e); }
:is(.cloudcanvas-ui-kanban-card, .cloudcanvas-ui-calendar-event, .cloudcanvas-ui-timeline-bar, .cloudcanvas-ui-graph-node)[data-tone="warning"] { border-left-color: var(--cc-tone-warning, #eab308); }
:is(.cloudcanvas-ui-kanban-card, .cloudcanvas-ui-calendar-event, .cloudcanvas-ui-timeline-bar, .cloudcanvas-ui-graph-node)[data-tone="danger"] { border-left-color: var(--cc-tone-danger, #f87171); }
/* Category tones one to eight: the host's own palette, on the same edge. */
:is(.cloudcanvas-ui-kanban-card, .cloudcanvas-ui-calendar-event, .cloudcanvas-ui-timeline-bar, .cloudcanvas-ui-chips-chip, .cloudcanvas-ui-tree-row)[data-tone="1"] { border-left-color: var(--cc-ui-tone-1, #60a5fa); }
:is(.cloudcanvas-ui-kanban-card, .cloudcanvas-ui-calendar-event, .cloudcanvas-ui-timeline-bar, .cloudcanvas-ui-chips-chip, .cloudcanvas-ui-tree-row)[data-tone="2"] { border-left-color: var(--cc-ui-tone-2, #a78bfa); }
:is(.cloudcanvas-ui-kanban-card, .cloudcanvas-ui-calendar-event, .cloudcanvas-ui-timeline-bar, .cloudcanvas-ui-chips-chip, .cloudcanvas-ui-tree-row)[data-tone="3"] { border-left-color: var(--cc-ui-tone-3, #f472b6); }
:is(.cloudcanvas-ui-kanban-card, .cloudcanvas-ui-calendar-event, .cloudcanvas-ui-timeline-bar, .cloudcanvas-ui-chips-chip, .cloudcanvas-ui-tree-row)[data-tone="4"] { border-left-color: var(--cc-ui-tone-4, #fb923c); }
:is(.cloudcanvas-ui-kanban-card, .cloudcanvas-ui-calendar-event, .cloudcanvas-ui-timeline-bar, .cloudcanvas-ui-chips-chip, .cloudcanvas-ui-tree-row)[data-tone="5"] { border-left-color: var(--cc-ui-tone-5, #facc15); }
:is(.cloudcanvas-ui-kanban-card, .cloudcanvas-ui-calendar-event, .cloudcanvas-ui-timeline-bar, .cloudcanvas-ui-chips-chip, .cloudcanvas-ui-tree-row)[data-tone="6"] { border-left-color: var(--cc-ui-tone-6, #4ade80); }
:is(.cloudcanvas-ui-kanban-card, .cloudcanvas-ui-calendar-event, .cloudcanvas-ui-timeline-bar, .cloudcanvas-ui-chips-chip, .cloudcanvas-ui-tree-row)[data-tone="7"] { border-left-color: var(--cc-ui-tone-7, #2dd4bf); }
:is(.cloudcanvas-ui-kanban-card, .cloudcanvas-ui-calendar-event, .cloudcanvas-ui-timeline-bar, .cloudcanvas-ui-chips-chip, .cloudcanvas-ui-tree-row)[data-tone="8"] { border-left-color: var(--cc-ui-tone-8, #94a3b8); }
:is(.cloudcanvas-ui-kanban-item, .cloudcanvas-ui-calendar-event, .cloudcanvas-ui-timeline-bar, .cloudcanvas-ui-graph-node).is-grabbed,
.cloudcanvas-ui-kanban-item.is-grabbed .cloudcanvas-ui-kanban-card {
  outline: 2px dashed var(--cc-ui-drop, var(--cc-accent, #38bdf8));
  outline-offset: 2px;
}
/* Selected: a ring inside the item. */
:is(.cloudcanvas-ui-kanban-card, .cloudcanvas-ui-kanban-label[data-ui-id], .cloudcanvas-ui-calendar-event, .cloudcanvas-ui-timeline-bar, .cloudcanvas-ui-timeline-group-label).is-selected {
  box-shadow: var(--cc-ui-selected-ring, inset 0 0 0 2px var(--cc-accent, #38bdf8));
}
/* A heading that stands for an item: a button that reads as the heading it is. */
:is(.cloudcanvas-ui-kanban-label[data-ui-id], .cloudcanvas-ui-timeline-group-label) {
  padding: 0 var(--cc-space-1, 4px);
  font: inherit;
  text-align: start;
  color: var(--cc-text, #e2e8f0);
  background: transparent;
  border: 0;
  border-radius: var(--cc-radius-sm, 6px);
  cursor: pointer;
}

/* Kanban */
.cloudcanvas-ui-kanban-lane {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(15rem, 1fr);
  gap: var(--cc-space-3, 12px);
  overflow-x: auto;
  scroll-snap-type: x proximity;
  isolation: isolate;
}
.cloudcanvas-ui-kanban-column {
  display: flex;
  flex-direction: column;
  min-height: 8rem;
  padding: var(--cc-space-2, 8px);
  background: var(--cc-scope-bg, rgba(0, 0, 0, 0.2));
  border: 1px solid ${J};
  border-radius: var(--cc-radius-md, 10px);
  scroll-snap-align: start;
}
.cloudcanvas-ui-kanban-column.is-drop-target { outline: 2px dashed var(--cc-ui-drop, var(--cc-accent, #38bdf8)); }
.cloudcanvas-ui-kanban-column.is-refused { outline: 2px dashed var(--cc-tone-danger, #f87171); }
.cloudcanvas-ui-kanban-heading {
  display: flex;
  justify-content: space-between;
  margin: 0 0 var(--cc-space-2, 8px);
  font-size: var(--cc-type-sm, 12px);
  font-weight: var(--cc-weight-semibold, 600);
}
.cloudcanvas-ui-kanban-count { color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-kanban-cards { flex: 1; display: grid; align-content: start; gap: var(--cc-space-2, 8px); margin: 0; padding: 0; list-style: none; }
.cloudcanvas-ui-kanban-item.is-dragging { position: relative; z-index: var(--cc-z-ui-raised, 2); pointer-events: none; opacity: 0.85; }
.cloudcanvas-ui-kanban-card {
  display: grid;
  gap: 2px;
  width: 100%;
  padding: var(--cc-space-2, 8px) var(--cc-space-3, 12px);
  font: inherit;
  text-align: left;
  color: var(--cc-text, #e2e8f0);
  background: var(--cc-card-bg, rgba(30, 41, 59, 0.85));
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  border-left: 4px solid var(--cc-accent, #38bdf8);
  border-radius: var(--cc-radius-sm, 6px);
  cursor: grab;
  touch-action: manipulation;
}
.cloudcanvas-ui-kanban-title { font-weight: var(--cc-weight-medium, 500); }
.cloudcanvas-ui-kanban-detail, .cloudcanvas-ui-kanban-meta { font-size: var(--cc-type-sm, 12px); color: var(--cc-text-muted, #94a3b8); }

/* Calendar */
.cloudcanvas-ui-calendar { display: grid; gap: var(--cc-space-2, 8px); }
.cloudcanvas-ui-calendar-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--cc-space-2, 8px); }
.cloudcanvas-ui-calendar-nav, .cloudcanvas-ui-calendar-views { display: flex; gap: var(--cc-space-1, 4px); }
.cloudcanvas-ui-calendar-title { flex: 1 1 10rem; margin: 0; font-size: var(--cc-type-lg, 15px); font-weight: var(--cc-weight-semibold, 600); }
:is(.cloudcanvas-ui-calendar-view, .cloudcanvas-ui-timeline-scale)[aria-pressed="true"] { color: var(--cc-ui-on-accent, #0f172a); background: var(--cc-accent, #38bdf8); }
:is(.cloudcanvas-ui-calendar-month, .cloudcanvas-ui-calendar-time) { border: 1px solid ${J}; border-radius: var(--cc-radius-md, 10px); overflow: hidden; }
:is(.cloudcanvas-ui-calendar-weekdays, .cloudcanvas-ui-calendar-week) { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); }
.cloudcanvas-ui-calendar-weekday { padding: var(--cc-space-1, 4px); font-size: var(--cc-type-xs, 11px); text-align: center; color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-calendar-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  min-height: 5.5rem;
  padding: var(--cc-space-1, 4px);
  border-top: 1px solid ${J};
  border-left: 1px solid ${J};
  cursor: pointer;
}
.cloudcanvas-ui-calendar-cell:first-child { border-left: 0; }
.cloudcanvas-ui-calendar-cell.is-outside { opacity: 0.55; }
:is(.cloudcanvas-ui-calendar-day, .cloudcanvas-ui-calendar-day-head, .cloudcanvas-ui-calendar-more) {
  font: inherit;
  font-size: var(--cc-type-sm, 12px);
  color: var(--cc-text, #e2e8f0);
  background: transparent;
  border: 0;
  cursor: pointer;
}
.cloudcanvas-ui-calendar-day { align-self: flex-end; min-width: 1.75rem; min-height: 1.75rem; border-radius: var(--cc-radius-pill, 9999px); }
:is(.cloudcanvas-ui-calendar-cell.is-today .cloudcanvas-ui-calendar-day, .cloudcanvas-ui-calendar-day-head.is-today) {
  color: var(--cc-ui-on-accent, #0f172a);
  background: var(--cc-ui-today, var(--cc-accent, #38bdf8));
}
.cloudcanvas-ui-calendar-more { padding: 0 var(--cc-space-1, 4px); text-align: left; color: var(--cc-accent, #38bdf8); }
.cloudcanvas-ui-calendar-events { display: grid; gap: 2px; min-width: 0; }
.cloudcanvas-ui-calendar-event {
  position: relative;
  display: flex;
  gap: var(--cc-space-1, 4px);
  min-width: 0;
  padding: 0 var(--cc-space-1, 4px);
  overflow: hidden;
  font: inherit;
  font-size: var(--cc-type-xs, 11px);
  text-align: left;
  white-space: nowrap;
  color: var(--cc-ui-bar-text, var(--cc-text, #e2e8f0));
  background: var(--cc-ui-bar, var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22)));
  border: 0;
  border-left: 3px solid var(--cc-accent, #38bdf8);
  border-radius: var(--cc-radius-sm, 6px);
  cursor: pointer;
}
.cloudcanvas-ui-calendar-event[data-movable] { cursor: grab; }
.cloudcanvas-ui-calendar-event-title { overflow: hidden; text-overflow: ellipsis; }
.cloudcanvas-ui-calendar-event-time { opacity: 0.8; }
:is(.cloudcanvas-ui-calendar-time-head, .cloudcanvas-ui-calendar-allday, .cloudcanvas-ui-calendar-time-grid) {
  display: grid;
  grid-template-columns: 3.5rem repeat(var(--calendar-days), minmax(0, 1fr));
}
.cloudcanvas-ui-calendar-day-head { padding: var(--cc-space-1, 4px); border-left: 1px solid ${J}; }
.cloudcanvas-ui-calendar-gutter { padding: var(--cc-space-1, 4px); font-size: var(--cc-type-xs, 11px); color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-calendar-allday { border-top: 1px solid ${J}; }
.cloudcanvas-ui-calendar-allday-cell { display: grid; align-content: start; gap: 2px; min-height: 1.75rem; min-width: 0; padding: var(--cc-space-1, 4px); border-left: 1px solid ${J}; }
.cloudcanvas-ui-calendar-scroller { max-height: var(--cc-ui-time-height, 32rem); overflow-y: auto; border-top: 1px solid ${J}; }
.cloudcanvas-ui-calendar-time-grid { height: calc(var(--calendar-hours) * var(--cc-ui-hour-height, 48px)); }
.cloudcanvas-ui-calendar-hours { display: grid; grid-template-rows: repeat(var(--calendar-hours), 1fr); }
.cloudcanvas-ui-calendar-hour { padding: 0 var(--cc-space-1, 4px); font-size: var(--cc-type-xs, 11px); color: var(--cc-text-muted, #94a3b8); border-top: 1px solid ${J}; }
.cloudcanvas-ui-calendar-column {
  position: relative;
  min-width: 0;
  border-left: 1px solid ${J};
  background-image: var(--cc-ui-hour-lines, repeating-linear-gradient(to bottom, rgba(255, 255, 255, 0.06) 0 1px, transparent 1px var(--cc-ui-hour-height, 48px)));
  cursor: pointer;
}
.cloudcanvas-ui-calendar-timed {
  position: absolute;
  top: calc(var(--calendar-top) * var(--cc-ui-hour-height, 48px) / 60);
  left: calc(var(--calendar-lane) * 100% / var(--calendar-lanes) + 1px);
  width: calc(100% / var(--calendar-lanes) - 2px);
  height: calc(var(--calendar-length) * var(--cc-ui-hour-height, 48px) / 60 - 2px);
  flex-direction: column;
  white-space: normal;
}

@media (max-width: 40rem) {
  .cloudcanvas-ui-kanban-lane { grid-auto-columns: 85%; }
  :is(.cloudcanvas-ui-calendar-time-head, .cloudcanvas-ui-calendar-allday, .cloudcanvas-ui-calendar-time-grid) {
    grid-template-columns: 2.5rem repeat(var(--calendar-days), minmax(0, 1fr));
  }
  .cloudcanvas-ui-calendar-cell { min-height: 4rem; }
}
@media (pointer: coarse) {
  /*
   * A button a view's toolbar draws is 44px wide as it is tall: the glyphs (zoom, previous, next) and the short words (Fit).
   * A day's number and a day's heading keep what is drawn - the number's circle, the heading's fill - and the rest of the
   * 44px is transparent border round it, which is part of the button and takes the press; a "more" link is as tall as a finger.
   */
  :is(.cloudcanvas-ui-graph-toolbar, .cloudcanvas-ui-calendar-toolbar, .cloudcanvas-ui-timeline-toolbar) .cloudcanvas-ui-button { min-width: var(--cc-control-min-coarse, 44px); }
  .cloudcanvas-ui-calendar-day { min-width: var(--cc-control-min-coarse, 44px); min-height: var(--cc-control-min-coarse, 44px); padding: 0; border: calc((var(--cc-control-min-coarse, 44px) - 1.75rem) / 2) solid transparent; }
  .cloudcanvas-ui-calendar-day-head { min-height: var(--cc-control-min-coarse, 44px); border-block: calc((var(--cc-control-min-coarse, 44px) - 2.25rem) / 2) solid transparent; }
  :is(.cloudcanvas-ui-calendar-cell.is-today .cloudcanvas-ui-calendar-day, .cloudcanvas-ui-calendar-day-head.is-today) { background-clip: padding-box; }
  .cloudcanvas-ui-calendar-more { min-height: var(--cc-control-min-coarse, 44px); }
  :is(.cloudcanvas-ui-kanban-label[data-ui-id], .cloudcanvas-ui-timeline-group-label) { min-height: var(--cc-control-min-coarse, 44px); }
  /* Room for one whole target: the all-day strip, and a day of the month under its number. A timeline row sets its own height, in ./timeline.js: its rule comes later in the sheet. */
  .cloudcanvas-ui-calendar-allday-cell { min-height: calc(var(--cc-control-min-coarse, 44px) + 2 * var(--cc-space-1, 4px)); }
  .cloudcanvas-ui-calendar-cell { min-height: 6.25rem; }

  /* The 44px targets of what is drawn smaller: see the head of this file. */
  :is(.cloudcanvas-ui-calendar, .cloudcanvas-ui-timeline, .cloudcanvas-ui-graph) { --target: var(--cc-control-min-coarse, 44px); --target-under: -1; }
  :is(.cloudcanvas-ui-calendar, .cloudcanvas-ui-timeline) { --item-more-size: var(--cc-control-min-coarse, 44px); }
  .cloudcanvas-ui-item-more > .cloudcanvas-ui-icon { width: 1.25rem; height: 1.25rem; }
  .cloudcanvas-ui-graph-node { --target: calc(var(--cc-control-min-coarse, 44px) / var(--graph-k, 1)); }
  .cloudcanvas-ui-calendar-month { isolation: isolate; }
  .cloudcanvas-ui-calendar-day { position: relative; z-index: var(--cc-z-ui-raised, 2); }
  :is(.cloudcanvas-ui-calendar-events, .cloudcanvas-ui-calendar-allday-cell, .cloudcanvas-ui-calendar-column, .cloudcanvas-ui-timeline-track, .cloudcanvas-ui-graph-nodes) { isolation: isolate; }
  :is(.cloudcanvas-ui-calendar-event, .cloudcanvas-ui-timeline-bar.is-point) { overflow: visible; }
  /* A chip cuts nothing itself now: its time does, as its title does, and still gives way last. */
  .cloudcanvas-ui-calendar-event-time { flex: none; max-width: 100%; max-height: 100%; overflow: hidden; }
  .cloudcanvas-ui-timeline-bar.is-point::before { border-radius: inherit; }
  :is(.cloudcanvas-ui-calendar-event, .cloudcanvas-ui-timeline-bar.is-point, .cloudcanvas-ui-graph-node)::after {
    content: "";
    position: absolute;
    top: 50%;
    left: calc(50% - 1.5px);
    z-index: var(--target-under);
    width: max(100%, var(--target));
    height: max(100%, var(--target));
    translate: -50% -50%;
  }
  .cloudcanvas-ui-calendar .cloudcanvas-ui-calendar-event::after { top: 0; translate: -50% 0; }
  .cloudcanvas-ui-calendar .cloudcanvas-ui-calendar-timed::after { left: 0; width: 100%; translate: none; }
  .cloudcanvas-ui-timeline-bar.is-point::after { rotate: -45deg; }
  /* A dimmed node is faded by opacity, a stacking context of its own: its reach could not lie under the node drawn before it, so it has none. */
  .cloudcanvas-ui-graph-node:is(.is-dim, .is-unmatched)::after { pointer-events: none; }
}
`;var Wn="var(--cc-ui-grid-line, var(--cc-card-border, rgba(255, 255, 255, 0.1)))",q="var(--cc-accent, #38bdf8)",zr="max(100%, calc(var(--cc-control-min-coarse, 44px) / var(--graph-k, 1)))",Ye=e=>`max(100%, min(calc(24px / var(--graph-k, 1)), ${e}))`,Br=`/* ------------------ UI KIT: GRAPH ------------------ */

.cloudcanvas-ui-graph { display: grid; gap: var(--cc-space-2, 8px); min-width: 0; }
.cloudcanvas-ui-graph-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--cc-space-1, 4px); }
.cloudcanvas-ui-graph-search { flex: 1 1 10rem; min-width: 0; max-width: 20rem; }
.cloudcanvas-ui-graph-hint { margin: 0; font-size: var(--cc-type-xs, 11px); color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-graph-viewport {
  position: relative;
  height: var(--cc-ui-graph-height, 24rem);
  overflow: hidden;
  touch-action: none;
  background: var(--cc-scope-bg, rgba(0, 0, 0, 0.2));
  border: 1px solid ${Wn};
  border-radius: var(--cc-radius-md, 10px);
  cursor: grab;
}
.cloudcanvas-ui-graph-viewport:is(.is-panning, .is-drag-active) { cursor: grabbing; }
:is(.cloudcanvas-ui-graph-world, .cloudcanvas-ui-graph-edges, .cloudcanvas-ui-graph-nodes) { position: absolute; top: 0; left: 0; transform-origin: 0 0; overflow: visible; }
.cloudcanvas-ui-graph-edges { pointer-events: none; }
.cloudcanvas-ui-graph-overlay { z-index: var(--cc-z-ui-raised, 2); }

.cloudcanvas-ui-graph-edge { fill: none; stroke: var(--cc-connector, rgba(56, 189, 248, 0.6)); stroke-width: 1.5; }
.cloudcanvas-ui-graph-edge.is-related { stroke-dasharray: 6 5; }
.cloudcanvas-ui-graph-edge.is-depends-on { stroke: ${q}; stroke-width: 2; }
.cloudcanvas-ui-graph-arrow { fill: ${q}; }
/* A label is a chip on its edge: the surface's colour behind its words, so the line does not run through them. */
.cloudcanvas-ui-graph-edge-label-back { fill: var(--cc-ui-surface, var(--cc-card-bg, rgba(30, 41, 59, 0.85))); stroke: ${Wn}; stroke-width: 1px; }
.cloudcanvas-ui-graph-edge-label-text { fill: var(--cc-text-muted, #94a3b8); font-size: var(--cc-type-xs, 11px); }
.cloudcanvas-ui-graph-draft { fill: none; stroke: ${q}; stroke-width: 2; stroke-dasharray: 4 4; }

.cloudcanvas-ui-graph-node {
  position: absolute;
  top: var(--graph-y);
  left: var(--graph-x);
  box-sizing: border-box;
  display: grid;
  grid-template-rows: auto auto;
  align-content: space-between;
  padding: var(--cc-space-1, 4px) var(--cc-space-2, 8px);
  font: inherit;
  font-size: var(--cc-type-md, 13px);
  line-height: 1.3;
  text-align: left;
  color: var(--cc-text, #e2e8f0);
  background: var(--cc-card-bg, rgba(30, 41, 59, 0.85));
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  border-left: 4px solid ${q};
  border-radius: var(--cc-radius-md, 10px);
  box-shadow: var(--cc-shadow-1, 0 4px 16px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.06));
  cursor: pointer;
  user-select: none;
}
.cloudcanvas-ui-graph[data-can-move] .cloudcanvas-ui-graph-node { cursor: grab; }
/* Two lines of the title, then an ellipsis: the node's tooltip and name hold the rest. */
.cloudcanvas-ui-graph-node-label {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  overflow: hidden;
  overflow-wrap: anywhere;
  font-weight: var(--cc-weight-medium, 500);
}
.cloudcanvas-ui-graph-node-meta { display: flex; align-items: center; gap: var(--cc-space-1, 4px); min-width: 0; font-size: var(--cc-type-xs, 11px); color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-graph-status {
  flex: none;
  max-width: 50%;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  padding: 0 var(--cc-space-1, 4px);
  color: var(--cc-text, #e2e8f0);
  background: var(--cc-btn-bg, rgba(56, 189, 248, 0.12));
  border-radius: var(--cc-radius-pill, 9999px);
}
.cloudcanvas-ui-graph-time { flex: 0 1 auto; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.cloudcanvas-ui-graph-toggle {
  position: relative;
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  margin-left: auto;
  padding: 0 var(--cc-space-1, 4px);
  font-variant-numeric: tabular-nums;
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  border-radius: var(--cc-radius-pill, 9999px);
}
/* A toggle that folds wears a chevron after its count: right to open what is folded, left to fold it back. */
.cloudcanvas-ui-graph[data-can-fold] .cloudcanvas-ui-graph-toggle { cursor: pointer; }
.cloudcanvas-ui-graph[data-can-fold] .cloudcanvas-ui-graph-toggle::before {
  content: "";
  order: 1;
  width: 0.35em;
  height: 0.35em;
  border-top: 1px solid currentColor;
  border-right: 1px solid currentColor;
  rotate: -135deg;
}
.cloudcanvas-ui-graph[data-can-fold] .cloudcanvas-ui-graph-node[aria-expanded="false"] .cloudcanvas-ui-graph-toggle::before { rotate: 45deg; }
.cloudcanvas-ui-graph-node[aria-expanded="false"] .cloudcanvas-ui-graph-toggle { color: var(--cc-ui-on-accent, #0f172a); background: ${q}; border-color: ${q}; }
.cloudcanvas-ui-graph-handle {
  position: absolute;
  top: 50%;
  right: 0;
  display: none;
  width: 12px;
  height: 12px;
  box-sizing: border-box;
  translate: 50% -50%;
  background: var(--cc-card-bg, rgba(30, 41, 59, 0.85));
  border: 2px solid ${q};
  border-radius: var(--cc-radius-pill, 9999px);
  opacity: 0;
  cursor: crosshair;
}
.cloudcanvas-ui-graph[data-can-link] .cloudcanvas-ui-graph-handle { display: block; }
.cloudcanvas-ui-graph-node:is(:hover, :focus-visible, .is-selected) .cloudcanvas-ui-graph-handle { opacity: 1; }
/* A mouse gets a whole target of what is drawn small: the fold toggle (24x16) and the link handle (12) reach 24px on the screen, kept within the node's own room - 30 world units tall, so a map at the first view's least scale, 0.8, still has them whole. The reach of the handle starts at its own edge and runs out from the node. */
:where(.cloudcanvas-ui-graph[data-can-fold]) .cloudcanvas-ui-graph-toggle::after {
  content: "";
  position: absolute;
  top: 50%;
  left: 50%;
  width: ${Ye("40px")};
  height: ${Ye("30px")};
  translate: -50% -50%;
}
.cloudcanvas-ui-graph-handle::after {
  content: "";
  position: absolute;
  top: 50%;
  left: -2px;
  width: ${Ye("40px")};
  height: ${Ye("30px")};
  translate: 0 -50%;
}

/* The "more" button of the selected node: its top right corner, the title keeping its room. Its reach is its own. */
.cloudcanvas-ui-graph-more { top: 3px; right: 3px; }
.cloudcanvas-ui-graph-more::after {
  content: "";
  position: absolute;
  top: 50%;
  left: 50%;
  width: ${Ye("36px")};
  height: ${Ye("36px")};
  translate: -50% -50%;
}
/* Drawn at the graph's zoom it would shrink to a dot on a map zoomed out to the 0.5 a big one opens at: it holds 16px on the screen, up to 36 of the graph's own units. */
.cloudcanvas-ui-graph-node { --item-more-size: min(max(1.5rem, calc(16px / var(--graph-k, 1))), 2.25rem); --item-more-room: calc(var(--item-more-size) + 4px); }
.cloudcanvas-ui-graph[data-can-menu] .cloudcanvas-ui-graph-node.is-selected .cloudcanvas-ui-graph-node-label { padding-right: var(--item-more-room); }

.cloudcanvas-ui-graph-node.is-selected {
  box-shadow: var(--cc-ui-selected-ring, inset 0 0 0 2px ${q}), var(--cc-shadow-1, 0 4px 16px rgba(0, 0, 0, 0.4));
}
.cloudcanvas-ui-graph-node.is-path { border-color: ${q}; }
:is(.cloudcanvas-ui-graph-node, .cloudcanvas-ui-graph-edge, .cloudcanvas-ui-graph-edge-label).is-dim, .cloudcanvas-ui-graph-node.is-unmatched { opacity: 0.4; }
.cloudcanvas-ui-graph-node.is-drop-target { outline: 2px dashed var(--cc-ui-drop, ${q}); outline-offset: 3px; }
.cloudcanvas-ui-graph-node.is-dragging {
  z-index: var(--cc-z-ui-raised, 2);
  pointer-events: none;
  opacity: 0.85;
  box-shadow: var(--cc-shadow-2, 0 12px 32px rgba(0, 0, 0, 0.55));
}

.cloudcanvas-ui-graph-minimap {
  position: absolute;
  right: var(--cc-space-2, 8px);
  bottom: var(--cc-space-2, 8px);
  z-index: var(--cc-z-ui-raised, 2);
  width: 10rem;
  height: 6.25rem;
  overflow: hidden;
  background: var(--cc-ui-surface, var(--cc-card-bg, rgba(30, 41, 59, 0.85)));
  border: 1px solid ${Wn};
  border-radius: var(--cc-radius-sm, 6px);
  box-shadow: var(--cc-shadow-1, 0 4px 16px rgba(0, 0, 0, 0.4));
  touch-action: none;
  cursor: pointer;
}
.cloudcanvas-ui-graph-minimap-picture { display: block; width: 100%; height: 100%; }
.cloudcanvas-ui-graph-minimap-node { fill: var(--cc-text-muted, #94a3b8); fill-opacity: 0.6; }
.cloudcanvas-ui-graph-minimap-node.is-selected { fill: ${q}; fill-opacity: 1; }
.cloudcanvas-ui-graph-minimap-view { fill: var(--cc-btn-bg, rgba(56, 189, 248, 0.12)); stroke: ${q}; stroke-width: 2; vector-effect: non-scaling-stroke; }

@media (max-width: 40rem) {
  .cloudcanvas-ui-graph-minimap { width: 6.5rem; height: 4.25rem; }
}
@media (pointer: coarse) {
  /* The toggle and the handle are drawn small, at the graph's zoom: a finger gets 44px of each on the screen. */
  :is(.cloudcanvas-ui-graph-toggle, .cloudcanvas-ui-graph-handle)::after {
    content: "";
    position: absolute;
    top: 50%;
    left: 50%;
    width: ${zr};
    height: ${zr};
    translate: -50% -50%;
  }
  /* The handle's reach starts at the node's right edge and runs out from it, never over the node: the pill is the pill's, a node's middle is the node's. It is there for the node that is pointed at, focused or selected, as the handle is drawn. */
  .cloudcanvas-ui-graph-handle { pointer-events: none; }
  .cloudcanvas-ui-graph-node:is(:hover, :focus-visible, .is-selected) .cloudcanvas-ui-graph-handle { pointer-events: auto; }
  .cloudcanvas-ui-graph-handle::after { left: 7px; translate: 0 -50%; }
  /* The button is drawn at 24px and reaches a finger's 44px, which the room at a node's corner allows. */
  .cloudcanvas-ui-graph-more::after { width: max(100%, min(calc(var(--cc-control-min-coarse, 44px) / var(--graph-k, 1)), 52px)); height: max(100%, min(calc(var(--cc-control-min-coarse, 44px) / var(--graph-k, 1)), 52px)); }
  .cloudcanvas-ui-graph-node { --item-more-room: calc(var(--item-more-size) + 14px); }
}
`;var Ze="var(--cc-ui-grid-line, var(--cc-card-border, rgba(255, 255, 255, 0.1)))",Qe="var(--cc-ui-surface, var(--cc-card-bg, rgba(30, 41, 59, 0.85)))",ve="var(--cc-accent, #38bdf8)",Vn="var(--cc-focus-ring-width, 2px) solid var(--cc-focus-ring, var(--cc-accent, #38bdf8))",Pr=`/* ------------------ UI KIT: TIMELINE ------------------ */

.cloudcanvas-ui-timeline { --timeline-gutter: var(--cc-ui-gutter, 10rem); display: grid; gap: var(--cc-space-2, 8px); min-width: 0; }
.cloudcanvas-ui-timeline-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--cc-space-2, 8px); }
.cloudcanvas-ui-timeline-scales { display: flex; gap: var(--cc-space-1, 4px); }
.cloudcanvas-ui-timeline-range { font-size: var(--cc-type-sm, 12px); color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-timeline-hint { margin: 0; font-size: var(--cc-type-xs, 11px); color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-timeline-sheet { position: relative; isolation: isolate; max-height: var(--cc-ui-timeline-height, 28rem); overflow: auto; touch-action: pan-x pan-y; border: 1px solid ${Ze}; border-radius: var(--cc-radius-md, 10px); }
.cloudcanvas-ui-timeline-sheet.is-drag-active { user-select: none; }
.cloudcanvas-ui-timeline-grid { position: relative; width: calc(var(--timeline-gutter) + var(--timeline-width)); min-width: 100%; padding-bottom: var(--cc-space-2, 8px); }
.cloudcanvas-ui-timeline-axis { position: sticky; top: 0; z-index: var(--cc-z-ui-sticky, 3); display: flex; height: 1.75rem; background: ${Qe}; border-bottom: 1px solid ${Ze}; }
.cloudcanvas-ui-timeline-corner { position: sticky; left: 0; z-index: var(--cc-z-ui-raised, 2); flex: none; width: var(--timeline-gutter); background: ${Qe}; }
.cloudcanvas-ui-timeline-ticks { position: relative; flex: none; width: var(--timeline-width); }
.cloudcanvas-ui-timeline-tick {
  position: absolute;
  top: 0;
  bottom: 0;
  left: var(--timeline-x);
  padding: var(--cc-space-1, 4px);
  font-size: var(--cc-type-xs, 11px);
  white-space: nowrap;
  color: var(--cc-text-muted, #94a3b8);
  border-left: 1px solid ${Ze};
}

/* The gutter's separator: a grip on the corner's edge, a cursor that says what a drag does. */
.cloudcanvas-ui-timeline-gutter-handle { position: absolute; top: 0; right: -3px; bottom: 0; width: 6px; cursor: col-resize; touch-action: none; border-radius: var(--cc-radius-sm, 6px); }
.cloudcanvas-ui-timeline-gutter-handle::after { content: ""; position: absolute; top: 6px; bottom: 6px; left: 2px; width: 2px; border-radius: var(--cc-radius-sm, 6px); background: var(--cc-text-muted, #94a3b8); opacity: 0.5; }
.cloudcanvas-ui-timeline-gutter-handle:is(:hover, :focus-visible, .is-grabbed)::after { background: ${ve}; opacity: 1; }
/* The separator is drawn 6px wide and takes a mouse 24px: it stands on the axis alone, so its reach has no neighbour to take a press from. */
.cloudcanvas-ui-timeline-gutter-handle::before { content: ""; position: absolute; top: 0; bottom: 0; left: 50%; width: 24px; translate: -50% 0; }
.cloudcanvas-ui-timeline-gutter-handle:focus-visible { outline: ${Vn}; outline-offset: 0; }

/* A group's heading: a row of its own, level 1 of the treegrid. */
/* It is as wide as the sheet's content, so the empty track beside its name takes a dragged span; the name stays in view as the sheet is scrolled. */
.cloudcanvas-ui-timeline-group { position: relative; display: flex; }
.cloudcanvas-ui-timeline-group > .cloudcanvas-ui-timeline-track { position: absolute; top: 0; bottom: 0; left: var(--timeline-gutter); height: auto; }
/* The heading's cell is the title column's, as a row's title is: at least as wide, on its surface, so a summary or a band scrolled under it is hidden as a bar is under a title. */
.cloudcanvas-ui-timeline-group-cell { position: sticky; left: 0; z-index: var(--cc-z-ui-raised, 2); flex: none; box-sizing: border-box; min-width: var(--timeline-gutter); display: flex; align-items: center; gap: var(--cc-space-1, 4px); padding: var(--cc-space-1, 4px) var(--cc-space-2, 8px); font-size: var(--cc-type-sm, 12px); font-weight: var(--cc-weight-semibold, 600); color: var(--cc-text-muted, #94a3b8); background: ${Qe}; }
.cloudcanvas-ui-timeline-group-label:focus-visible { outline: ${Vn}; outline-offset: var(--cc-focus-ring-offset, 2px); }
/* The chevron: drawn, not written, so the heading's words are its name alone; it points down when the group is open and right when it is folded. */
.cloudcanvas-ui-timeline-group-toggle {
  position: relative;
  order: -1;
  flex: none;
  width: 1.5rem;
  height: 1.5rem;
  padding: 0;
  color: inherit;
  background: transparent;
  border: 0;
  border-radius: var(--cc-radius-sm, 6px);
  cursor: pointer;
}
.cloudcanvas-ui-timeline-group-toggle::before {
  content: "";
  position: absolute;
  top: calc(50% - 4px);
  left: calc(50% - 3px);
  width: 6px;
  height: 6px;
  border-right: 2px solid currentcolor;
  border-bottom: 2px solid currentcolor;
  rotate: 45deg;
}
.cloudcanvas-ui-timeline-group-toggle[aria-expanded="false"]::before { top: calc(50% - 3px); left: calc(50% - 4px); rotate: -45deg; }
.cloudcanvas-ui-timeline-group-toggle:is(:hover, :focus-visible) { color: var(--cc-text, #e2e8f0); background: var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22)); }
.cloudcanvas-ui-timeline-group-toggle:focus-visible { outline: ${Vn}; outline-offset: 0; }
.cloudcanvas-ui-timeline-group-count { padding: 0 var(--cc-space-1, 4px); font-weight: var(--cc-weight-medium, 500); color: var(--cc-text-muted, #94a3b8); border: 1px solid ${Ze}; border-radius: var(--cc-radius-sm, 6px); }

.cloudcanvas-ui-timeline-row { display: flex; align-items: center; min-height: 2.25rem; border-bottom: 1px solid ${Ze}; }
.cloudcanvas-ui-timeline-label {
  position: sticky;
  left: 0;
  z-index: var(--cc-z-ui-raised, 2);
  flex: none;
  box-sizing: border-box;
  width: var(--timeline-gutter);
  padding: 0 var(--cc-space-2, 8px);
  overflow: hidden;
  font-size: var(--cc-type-sm, 12px);
  white-space: nowrap;
  text-overflow: ellipsis;
  background: ${Qe};
  cursor: pointer;
}
.cloudcanvas-ui-timeline-label::after { content: ""; position: absolute; top: 0; right: 0; bottom: 0; border-right: 1px solid ${Ze}; }
.cloudcanvas-ui-timeline-row.is-current .cloudcanvas-ui-timeline-label { font-weight: var(--cc-weight-semibold, 600); }
.cloudcanvas-ui-timeline-track { position: relative; flex: none; width: var(--timeline-width); height: 2.25rem; }
.cloudcanvas-ui-timeline[data-can-create] .cloudcanvas-ui-timeline-track { cursor: crosshair; }
/* The span being made: a band of the days it covers - its border within them - and its dates in a tag of their own. A title drawn beside a short bar or a milestone is centred on the row, where a band over those days would write its dates too, so the tag hangs below that line: its top is the row's middle (the band's own) and 0.85em down, past a title's half height at the line height of 1.6 a page may inherit, which on the last row is below the row, so the grid keeps room for it and the sheet does not grow when it is drawn - on the sheet's surface so it is read at 4.5:1 whatever is under it, in the page's text colour (see the calendar's band). */
.cloudcanvas-ui-timeline-draft {
  position: absolute;
  top: 6px;
  bottom: 6px;
  left: var(--timeline-x);
  width: var(--timeline-w);
  box-sizing: border-box;
  overflow: visible;
  background: var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22));
  border: 2px dashed var(--cc-ui-drop, ${ve});
  border-radius: var(--cc-radius-sm, 6px);
  pointer-events: none;
}
.cloudcanvas-ui-timeline-draft-words {
  position: absolute;
  top: calc(50% + 0.85em);
  left: -2px;
  padding: 0 var(--cc-space-1, 4px);
  font-size: var(--cc-type-xs, 11px);
  line-height: 1;
  white-space: nowrap;
  color: var(--cc-text, #e2e8f0);
  background: ${Qe};
  border-radius: var(--cc-radius-sm, 6px);
}

/* A folded group's summary: the days its items cover, its name and count in the page's text; a press opens the group's item, so it points, and it is no row to drag a span across. */
.cloudcanvas-ui-timeline-summary {
  position: absolute;
  top: 4px;
  bottom: 4px;
  left: var(--timeline-x);
  width: var(--timeline-w);
  box-sizing: border-box;
  display: flex;
  align-items: center;
  padding: 0 var(--cc-space-2, 8px);
  font-size: var(--cc-type-xs, 11px);
  color: var(--cc-text, #e2e8f0);
  background: ${Qe};
  border: 1px dashed var(--cc-text-muted, #94a3b8);
  border-left: 4px solid var(--cc-text-muted, #94a3b8);
  border-radius: var(--cc-radius-sm, 6px);
  cursor: pointer;
}
.cloudcanvas-ui-timeline-summary-title { min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }

/* A bar: its title inside (or beside it), its status in its outline and fill, its progress as the fill that is done. */
.cloudcanvas-ui-timeline-bar {
  position: absolute;
  top: 6px;
  bottom: 6px;
  left: var(--timeline-x);
  width: var(--timeline-w);
  min-width: 1.25rem;
  display: flex;
  align-items: center;
  padding: 0 var(--cc-space-2, 8px);
  font: inherit;
  font-size: var(--cc-type-xs, 11px);
  color: var(--cc-ui-bar-text, var(--cc-text, #e2e8f0));
  background: var(--cc-ui-bar, var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22)));
  border: 1px solid var(--timeline-tone, ${ve});
  border-left-width: 4px;
  border-radius: var(--cc-radius-sm, 6px);
  cursor: pointer;
}
.cloudcanvas-ui-timeline-bar[data-movable] { cursor: grab; }
.cloudcanvas-ui-timeline-bar[data-status-tone="success"] { --timeline-tone: var(--cc-tone-success, #22c55e); }
.cloudcanvas-ui-timeline-bar[data-status-tone="warning"] { --timeline-tone: var(--cc-tone-warning, #eab308); }
.cloudcanvas-ui-timeline-bar[data-status-tone="danger"] { --timeline-tone: var(--cc-tone-danger, #f87171); }
.cloudcanvas-ui-timeline-bar[data-status-tone="muted"] { --timeline-tone: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-timeline-bar::before {
  content: "";
  position: absolute;
  inset: 0 auto 0 0;
  width: calc(var(--timeline-progress, 0) * 100%);
  background: var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22));
  border-radius: inherit;
}
.cloudcanvas-ui-timeline-bar[data-status-tone]::before { background: color-mix(in oklab, var(--timeline-tone) var(--timeline-fill, 40%), transparent); }
.cloudcanvas-ui-timeline-bar.is-point { top: 50%; bottom: auto; left: calc(var(--timeline-x) - 7px); width: 14px; height: 14px; padding: 0; translate: 0 -50%; rotate: 45deg; }
.cloudcanvas-ui-timeline-bar.is-short { padding: 0; }
.cloudcanvas-ui-timeline-bar-title { position: relative; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }

/* The title of a milestone, or of a bar too short to hold it: beside it, a part of the same item. */
.cloudcanvas-ui-timeline-outside {
  position: absolute;
  top: 50%;
  left: calc(var(--timeline-x) + var(--timeline-w) + 22px);
  translate: 0 -50%;
  font-size: var(--cc-type-xs, 11px);
  white-space: nowrap;
  color: var(--cc-text, #e2e8f0);
  cursor: pointer;
}
.cloudcanvas-ui-timeline-outside.is-point { left: calc(var(--timeline-x) + 12px); }
.cloudcanvas-ui-timeline[data-can-link] .cloudcanvas-ui-timeline-outside { left: calc(var(--timeline-x) + var(--timeline-w) + 30px); }
.cloudcanvas-ui-timeline[data-can-link] .cloudcanvas-ui-timeline-outside.is-point { left: calc(var(--timeline-x) + 32px); }

/* The handle a link is dragged from: beside a bar's right edge, drawn when the host can link and the row is hovered, focused or selected. */
.cloudcanvas-ui-timeline-link {
  position: absolute;
  top: 50%;
  left: calc(var(--timeline-x) + var(--timeline-w) + 6px);
  width: 12px;
  height: 12px;
  box-sizing: border-box;
  z-index: var(--cc-z-ui-raised, 2);
  translate: 0 -50%;
  background: var(--cc-card-bg, rgba(30, 41, 59, 0.85));
  border: 2px solid ${ve};
  border-radius: var(--cc-radius-pill, 9999px);
  opacity: 0;
  cursor: crosshair;
}
.cloudcanvas-ui-timeline-link.is-point { left: calc(var(--timeline-x) + 16px); }
/* A mouse gets 24px of the handle: from the bar's edge, a whole target, clear of the title drawn beside it. */
.cloudcanvas-ui-timeline-link::after { content: ""; position: absolute; top: 50%; left: -6px; width: 24px; height: 24px; translate: 0 -50%; }
.cloudcanvas-ui-timeline-row:is(:hover, :focus-within, .is-current) .cloudcanvas-ui-timeline-link { opacity: 1; }
.cloudcanvas-ui-timeline-bar.is-drop-target { outline: 2px dashed var(--cc-ui-drop, ${ve}); outline-offset: 2px; }

/* The dependencies: connectors in a layer of their own over the bars, a picture the pointer passes through everywhere - the bars are the pointer's, and so is the handle a link is dragged from, which stands above the layer where a connector starts. */
.cloudcanvas-ui-timeline-links {
  position: absolute;
  top: 0;
  left: var(--timeline-gutter);
  z-index: var(--cc-z-ui-raised, 2);
  width: var(--timeline-width);
  height: 100%;
  overflow: visible;
  pointer-events: none;
}
.cloudcanvas-ui-timeline-connector-line { fill: none; stroke: var(--cc-connector, rgba(56, 189, 248, 0.6)); stroke-width: 1.5; }
.cloudcanvas-ui-timeline-arrow { fill: ${ve}; }
.cloudcanvas-ui-timeline-draft-link { fill: none; stroke: ${ve}; stroke-width: 2; stroke-dasharray: 6 5; }

/* The handles at a bar's ends: each resizes, and says so under the pointer. */
:is(.cloudcanvas-ui-timeline-handle, .cloudcanvas-ui-timeline-handle-start) { position: absolute; top: 0; bottom: 0; width: min(10px, 30%); cursor: ew-resize; background: ${ve}; opacity: 0.4; }
.cloudcanvas-ui-timeline-handle { right: 0; border-radius: 0 var(--cc-radius-sm, 6px) var(--cc-radius-sm, 6px) 0; }
.cloudcanvas-ui-timeline-handle-start { left: 0; border-radius: var(--cc-radius-sm, 6px) 0 0 var(--cc-radius-sm, 6px); }
.cloudcanvas-ui-timeline-row:is(:hover, :focus-within, .is-current) :is(.cloudcanvas-ui-timeline-handle, .cloudcanvas-ui-timeline-handle-start) { opacity: 0.75; }
/* A mouse gets 24px of each end: inward from the bar's edge, never past a third of what is inside its borders (4px at the start, 1px at the end), so its middle is its own to move - a bar of half an hour is 20px wide, and its body is still its body; the handle is as tall as the bar. */
:is(.cloudcanvas-ui-timeline-handle, .cloudcanvas-ui-timeline-handle-start)::after { content: ""; position: absolute; top: 50%; width: min(24px, calc((var(--timeline-w) - 5px) / 3)); height: max(100%, 24px); translate: 0 -50%; }
.cloudcanvas-ui-timeline-handle::after { right: 0; }
.cloudcanvas-ui-timeline-handle-start::after { left: 0; }

/* The "more" button of the selected bar: where a title beside the bar would begin, which the selected row's title gives way to. */
.cloudcanvas-ui-timeline-more { top: 50%; left: calc(var(--timeline-x) + var(--timeline-w) + 22px); translate: 0 -50%; }
.cloudcanvas-ui-timeline[data-can-link] .cloudcanvas-ui-timeline-more { left: calc(var(--timeline-x) + var(--timeline-w) + 30px); }
.cloudcanvas-ui-timeline-more.is-point { left: calc(var(--timeline-x) + 12px); }
.cloudcanvas-ui-timeline[data-can-link] .cloudcanvas-ui-timeline-more.is-point { left: calc(var(--timeline-x) + 32px); }
.cloudcanvas-ui-timeline[data-can-menu] .cloudcanvas-ui-timeline-row.is-current:not(.is-crowded) .cloudcanvas-ui-timeline-outside { margin-left: var(--item-more-room); }
.cloudcanvas-ui-timeline-now {
  position: absolute;
  top: 0;
  bottom: 0;
  left: calc(var(--timeline-gutter) + var(--timeline-x));
  width: 2px;
  pointer-events: none;
  background: var(--cc-tone-danger, #f87171);
}

@media (max-width: 40rem) {
  .cloudcanvas-ui-timeline { --timeline-gutter: var(--cc-ui-gutter, 6rem); }
}
@media (pointer: coarse) {
  /* A finger gets a whole target at everything that is dragged or pressed: the toggle, the separator, a bar's handles. */
  .cloudcanvas-ui-timeline-group-toggle { width: var(--cc-control-min-coarse, 44px); height: var(--cc-control-min-coarse, 44px); }
  .cloudcanvas-ui-timeline-gutter-handle { right: calc(-0.5 * var(--cc-control-min-coarse, 44px)); width: var(--cc-control-min-coarse, 44px); }
  .cloudcanvas-ui-timeline-gutter-handle::after { left: calc(50% - 1px); }
  :is(.cloudcanvas-ui-timeline-handle, .cloudcanvas-ui-timeline-handle-start) { width: min(14px, 30%); }
  /* A bar's ends reach inward a third of the bar at most, so its body keeps a third; a bar too short for three targets is one, its ends inert. */
  :is(.cloudcanvas-ui-timeline-handle, .cloudcanvas-ui-timeline-handle-start)::after {
    content: "";
    position: absolute;
    top: 50%;
    width: min(var(--cc-control-min-coarse, 44px), calc(var(--timeline-w) / 3));
    height: var(--cc-control-min-coarse, 44px);
    translate: 0 -50%;
  }
  .cloudcanvas-ui-timeline-bar.is-short :is(.cloudcanvas-ui-timeline-handle, .cloudcanvas-ui-timeline-handle-start) { pointer-events: none; }
  /* The grab area of a bar drawn narrower than a finger is padding round it: it lies under the bar, so the bar keeps its own look. A folded group's summary is a whole target the same way. */
  .cloudcanvas-ui-timeline-bar { overflow: visible; }
  /* A milestone's reach stands over the title drawn beside it - a part of the same item - so a finger 12 to 22px from its middle moves the milestone, not just opens it. */
  .cloudcanvas-ui-timeline-bar.is-point { z-index: var(--cc-z-ui-raised, 2); }
  .cloudcanvas-ui-timeline-bar:not(.is-point)::after, .cloudcanvas-ui-timeline-summary::after {
    content: "";
    position: absolute;
    top: 50%;
    left: 50%;
    z-index: var(--target-under);
    width: max(100%, var(--target));
    height: max(100%, var(--target));
    translate: -50% -50%;
  }
  .cloudcanvas-ui-timeline-handle::after { right: 0; }
  .cloudcanvas-ui-timeline-handle-start::after { left: 0; }
  /*
   * THE LINK HANDLE'S REACH lies past the bar's right end - the whole 44px of it, starting at the bar's edge (a milestone's
   * right corner) - never over the bar: the middle of every bar is the bar's, to tap, to hold and to drag. Where a bar is
   * narrower than two targets the handle is there only for the item that is selected or focused; its title, drawn beside
   * it, stands clear of the reach.
   */
  .cloudcanvas-ui-timeline-link::after { content: ""; position: absolute; top: 50%; left: -6px; width: var(--cc-control-min-coarse, 44px); height: var(--cc-control-min-coarse, 44px); translate: 0 -50%; }
  .cloudcanvas-ui-timeline-link.is-point::after { left: 0; }
  .cloudcanvas-ui-timeline-link.is-narrow { pointer-events: none; }
  .cloudcanvas-ui-timeline-row:is(.is-current, :focus-within) .cloudcanvas-ui-timeline-link.is-narrow { pointer-events: auto; }
  .cloudcanvas-ui-timeline[data-can-link] .cloudcanvas-ui-timeline-outside { left: calc(var(--timeline-x) + var(--timeline-w) + var(--cc-control-min-coarse, 44px) + 8px); }
  .cloudcanvas-ui-timeline[data-can-link] .cloudcanvas-ui-timeline-outside.is-point { left: calc(var(--timeline-x) + var(--cc-control-min-coarse, 44px) + 20px); }
  .cloudcanvas-ui-timeline[data-can-link] .cloudcanvas-ui-timeline-more { left: calc(var(--timeline-x) + var(--timeline-w) + var(--cc-control-min-coarse, 44px) + 8px); }
  .cloudcanvas-ui-timeline[data-can-link] .cloudcanvas-ui-timeline-more.is-point { left: calc(var(--timeline-x) + var(--cc-control-min-coarse, 44px) + 20px); }
  .cloudcanvas-ui-timeline[data-can-link] .cloudcanvas-ui-timeline-row.is-current .cloudcanvas-ui-timeline-link { opacity: 1; }
  /* A row is one whole target tall, and so is its track: a bar's grab area and the link handle's reach lie within it. */
  .cloudcanvas-ui-timeline-row { min-height: var(--cc-control-min-coarse, 44px); }
  .cloudcanvas-ui-timeline-track { height: var(--cc-control-min-coarse, 44px); }
  /* The axis is a target tall too, for the separator on its corner: 44px of content and its 1px rule below, whichever box a host sizes by. A row's title in the gutter, and the title beside a short bar, are the bar's: the whole height of the row. */
  .cloudcanvas-ui-timeline-axis { box-sizing: content-box; height: var(--cc-control-min-coarse, 44px); }
  .cloudcanvas-ui-timeline-tick { display: flex; align-items: center; }
  .cloudcanvas-ui-timeline-label { align-self: stretch; line-height: var(--cc-control-min-coarse, 44px); }
  .cloudcanvas-ui-timeline-outside { min-width: var(--cc-control-min-coarse, 44px); line-height: var(--cc-control-min-coarse, 44px); }
}
`;var Hr=`/* ------------------ UI KIT: CALENDAR ------------------ */

/* A drag across the grid selects no text on its way. */
.cloudcanvas-ui-calendar-body.is-drag-active { user-select: none; }

/* The line under the toolbar: what the selection can do. */
.cloudcanvas-ui-calendar-hint { margin: 0; font-size: var(--cc-type-xs, 11px); color: var(--cc-text-muted, #94a3b8); }

/* The handle on a timed event's bottom edge: it resizes, and says so under the pointer. */
.cloudcanvas-ui-calendar-event-handle { position: absolute; right: 0; bottom: 0; left: 0; height: 6px; cursor: ns-resize; }
.cloudcanvas-ui-calendar-event-handle::before {
  content: "";
  position: absolute;
  bottom: 2px;
  left: calc(50% - 7px);
  width: 14px;
  height: 2px;
  background: currentcolor;
  border-radius: var(--cc-radius-sm, 6px);
  opacity: 0;
}
.cloudcanvas-ui-calendar-event:is(:hover, :focus-visible, .is-selected, .is-grabbed) .cloudcanvas-ui-calendar-event-handle::before { opacity: 0.7; }

/* The "more" button of the selected event, and the room its chip keeps for it. */
:is(.cloudcanvas-ui-calendar-events, .cloudcanvas-ui-calendar-allday-cell) { position: relative; }
.cloudcanvas-ui-calendar-event.is-holding-more { padding-right: var(--item-more-room); }
:is(.cloudcanvas-ui-calendar-events, .cloudcanvas-ui-calendar-allday-cell) > .cloudcanvas-ui-calendar-more-actions { grid-column: 1 / 2; top: 50%; right: 3px; translate: 0 -50%; }
.cloudcanvas-ui-calendar-more-actions.is-timed {
  top: calc(var(--calendar-top) * var(--cc-ui-hour-height, 48px) / 60 + 2px);
  right: auto;
  left: calc((var(--calendar-lane) + 1) * 100% / var(--calendar-lanes) - var(--item-more-size) - 3px);
  translate: none;
}

/* The range being made: a band of slots with their times in it down a column; the days of a month or the strip, lit. Its words are the page's text: the band is a wash over the page, and a bar's text colour is for a bar's accent fill. */
.cloudcanvas-ui-calendar-draft {
  position: absolute;
  top: calc(var(--calendar-top) * var(--cc-ui-hour-height, 48px) / 60);
  right: 1px;
  left: 1px;
  height: calc(var(--calendar-length) * var(--cc-ui-hour-height, 48px) / 60);
  padding: 0 var(--cc-space-1, 4px);
  overflow: hidden;
  font-size: var(--cc-type-xs, 11px);
  white-space: nowrap;
  color: var(--cc-text, #e2e8f0);
  background: var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22));
  border: 2px dashed var(--cc-ui-drop, var(--cc-accent, #38bdf8));
  border-radius: var(--cc-radius-sm, 6px);
  pointer-events: none;
}
.cloudcanvas-ui-calendar-cell.is-range, .cloudcanvas-ui-calendar-allday-cell.is-range { background: var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22)); outline: 2px dashed var(--cc-ui-drop, var(--cc-accent, #38bdf8)); outline-offset: -2px; }

@media (pointer: coarse) {
  .cloudcanvas-ui-calendar-event-handle { height: 14px; }
  /* The handle's reach runs on from it, down over the ground below the event and out over its edge: under every event, so a neighbour below keeps its own. */
  .cloudcanvas-ui-calendar-event-handle::after { content: ""; position: absolute; top: 0; right: 0; left: -3px; z-index: var(--target-under); height: var(--cc-control-min-coarse, 44px); }
}
`;var Ur=`
.cloudcanvas-ui-context-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--cc-space-1, 4px);
}
.cloudcanvas-ui-context-actions-pin[aria-pressed="true"] {
  background: var(--cc-ui-selected, var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22)));
  font-weight: var(--cc-weight-semibold, 600);
}
.cloudcanvas-ui-context-window {
  position: fixed;
  box-sizing: border-box;
  top: calc(var(--context-viewport-top, 0px) + var(--context-viewport-height, 100dvh) - var(--cc-space-2, 8px) - env(safe-area-inset-bottom, 0px));
  right: calc(var(--context-viewport-right, 0px) + var(--cc-space-2, 8px) + env(safe-area-inset-right, 0px));
  transform: translateY(-100%);
  z-index: var(--cc-z-ui-context, 1200);
  width: min(28rem, calc(var(--context-viewport-width, 100vw) - 2 * var(--cc-space-2, 8px) - env(safe-area-inset-left, 0px) - env(safe-area-inset-right, 0px)));
  max-height: calc(var(--context-viewport-height, 100dvh) - 2 * var(--cc-space-2, 8px) - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px));
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--cc-space-2, 8px);
  overflow: auto;
  padding: var(--cc-space-3, 12px);
  font-family: var(--cc-font, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif);
  color: var(--cc-text, #e2e8f0);
  background: var(--cc-ui-surface, var(--cc-card-bg, rgba(30, 41, 59, 0.85)));
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  border-radius: var(--cc-radius-md, 10px);
  box-shadow: var(--cc-shadow-2, 0 12px 32px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.09));
  backdrop-filter: blur(var(--cc-card-blur, 12px));
  overflow-wrap: anywhere;
}
.cloudcanvas-ui-context-window:focus-visible {
  outline: var(--cc-focus-ring-width, 2px) solid var(--cc-focus-ring, var(--cc-accent, #38bdf8));
  outline-offset: calc(-1 * var(--cc-focus-ring-width, 2px));
}
.cloudcanvas-ui-context-window-header, .cloudcanvas-ui-context-window-tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--cc-space-2, 8px);
  min-width: 0;
  flex: none;
}
.cloudcanvas-ui-context-window-header { justify-content: space-between; }
.cloudcanvas-ui-context-window-title {
  flex: 1 1 100%;
  min-width: 0;
  margin: 0;
  font-size: var(--cc-type-lg, 15px);
  font-weight: var(--cc-weight-semibold, 600);
}
.cloudcanvas-ui-context-window-tools { justify-content: flex-end; width: 100%; }
.cloudcanvas-ui-context-window-description { flex: none; margin: 0; color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-context-window-body { min-width: 0; min-height: 0; overflow: auto; }
.cloudcanvas-ui-context-window-body > * { max-width: 100%; box-sizing: border-box; }
`;var jr=`
/* ------------------ UI KIT: MENU ------------------ */

/* The menu's own box draws nothing and takes no room where it is mounted: the control places its panels in the viewport. */
.cloudcanvas-ui-menu { display: contents; }
.cloudcanvas-ui-menu-panel {
  position: fixed;
  z-index: var(--cc-z-ui-menu, 1400);
  box-sizing: border-box;
  display: grid;
  min-width: var(--cc-menu-min-width, 168px);
  overflow: auto;
  padding: var(--cc-space-1, 4px);
  font-size: var(--cc-type-md, 13px);
  background: var(--cc-ui-surface, var(--cc-card-bg, rgba(30, 41, 59, 0.85)));
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  border-radius: var(--cc-radius-md, 10px);
  box-shadow: var(--cc-shadow-2, 0 12px 32px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.09));
  backdrop-filter: blur(var(--cc-card-blur, 12px));
}
.cloudcanvas-ui-menu-item {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--cc-space-3, 12px);
  min-width: 0;
  min-height: var(--cc-control-min, 28px);
  padding: var(--cc-space-1, 4px) var(--cc-space-3, 12px);
  font: inherit;
  text-align: start;
  white-space: nowrap;
  color: inherit;
  background: transparent;
  border: 0;
  border-left: 3px solid transparent;
  border-radius: var(--cc-radius-sm, 6px);
  cursor: pointer;
}
.cloudcanvas-ui-menu-label { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.cloudcanvas-ui-menu-icon { display: inline-flex; flex: none; }
/* One highlight: the pointer moves focus, so the item under it and the item the keys are on are the same item. An open submenu's item keeps it. */
.cloudcanvas-ui-menu-item:is(:hover, :focus, [aria-expanded="true"]):not(:disabled) { background: var(--cc-ui-selected, var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22))); }
.cloudcanvas-ui-menu-item:disabled { opacity: 0.5; cursor: not-allowed; }
/* The panel clips what is drawn outside it, so an item - and a menu with nothing to choose - wears the ring inside. */
:is(.cloudcanvas-ui-menu-item, .cloudcanvas-ui-menu-panel):focus-visible {
  outline: var(--cc-focus-ring-width, 2px) solid var(--cc-focus-ring, var(--cc-accent, #38bdf8));
  outline-offset: calc(-1 * var(--cc-focus-ring-width, 2px));
}
/* A dangerous item wears its tone as text. Under the highlight that tone loses its contrast: there the label is text again, and the edge carries the tone. */
.cloudcanvas-ui-menu-item[data-tone="danger"] { color: var(--cc-tone-danger, #f87171); }
.cloudcanvas-ui-menu-item[data-tone="danger"]:is(:hover, :focus):not(:disabled) { color: inherit; border-left-color: var(--cc-tone-danger, #f87171); }
.cloudcanvas-ui-menu-item[aria-haspopup="menu"]::after {
  content: "";
  flex: none;
  width: 0.4em;
  height: 0.4em;
  border-top: 1px solid currentColor;
  border-right: 1px solid currentColor;
  transform: rotate(45deg);
}
.cloudcanvas-ui-menu-separator { height: 1px; margin: var(--cc-space-1, 4px) 0; background: var(--cc-card-border, rgba(255, 255, 255, 0.1)); }

@media (pointer: coarse) {
  .cloudcanvas-ui-menu-item { min-height: var(--cc-control-min-coarse, 44px); }
}
`;var Fr=`
/* ------------------ UI KIT: TABS ------------------ */

/* A strip that scrolls clips, so it keeps the room a risen flag stands in. */
.cloudcanvas-ui-tabs {
  --tab-close: var(--cc-control-min, 28px);
  --tab-close-back: calc(-1 * var(--tab-close));
  display: flex;
  gap: var(--cc-space-1, 4px);
  padding-top: var(--cc-ui-flag-rise, 0px);
  overflow-x: auto;
  scroll-snap-type: x proximity;
  scrollbar-width: thin;
}
.cloudcanvas-ui-tabs-item { display: inline-flex; align-items: center; flex: none; overflow-x: clip; scroll-snap-align: start; }
.cloudcanvas-ui-tabs-tab, .cloudcanvas-ui-tabs-close {
  min-height: var(--cc-control-min, 28px);
  font: inherit;
  color: var(--cc-text, #e2e8f0);
  background: transparent;
  border: 0;
  cursor: pointer;
}
/* A tab is one row: its mark, its label, its badge. The label is what gives way. */
.cloudcanvas-ui-tabs-tab {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--cc-space-1, 4px);
  max-width: var(--cc-ui-tab-width, 16rem);
  padding: var(--cc-space-1, 4px) var(--cc-space-3, 12px);
  white-space: nowrap;
  border-bottom: 2px solid transparent;
}
.cloudcanvas-ui-tabs-label { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
/* The icon is a mark in the tab's own ink; it never shrinks, so the label is what gives way. A kit icon is as large as the label's text, so it makes no tab taller; a host's own element is as large as the host draws it. */
.cloudcanvas-ui-tabs-icon { display: inline-flex; flex: none; }
.cloudcanvas-ui-tabs-icon > .cloudcanvas-ui-icon { width: 1em; height: 1em; }
.cloudcanvas-ui-tabs-tab > .cloudcanvas-ui-badge { flex: none; }
.cloudcanvas-ui-tabs-tab[aria-selected="true"] { border-bottom-color: var(--cc-accent, #38bdf8); font-weight: var(--cc-weight-semibold, 600); }
.cloudcanvas-ui-tabs-tab:disabled { opacity: 0.5; cursor: not-allowed; }
/* A badge needs the height a tab's padding takes: the label is centred in the whole tab instead, where it already sat. */
.cloudcanvas-ui-tabs-tab.is-badged { padding-top: 0; padding-bottom: 0; }
/* A pinned tab stays put and cannot be closed: a small mark before its label says so, in the label's own colour. */
.cloudcanvas-ui-tabs-tab[data-pinned="true"]::before {
  content: "";
  flex: none;
  width: 0.375em;
  height: 0.375em;
  background: currentColor;
  border-radius: var(--cc-radius-pill, 9999px);
}
/* The close control stands back over the far end of its tab, in the room the tab keeps for it. */
.cloudcanvas-ui-tabs .is-closable > .cloudcanvas-ui-tabs-tab { padding-right: var(--tab-close); }
.cloudcanvas-ui-tabs-close { position: relative; flex: none; align-self: stretch; width: var(--tab-close); margin-left: var(--tab-close-back); padding: 0; }
/* The ring is worn inside: a strip cuts what is drawn outside its tabs. */
.cloudcanvas-ui-tabs-tab:focus-visible {
  outline: var(--cc-focus-ring-width, 2px) solid var(--cc-focus-ring, var(--cc-accent, #38bdf8));
  outline-offset: calc(-1 * var(--cc-focus-ring-width, 2px));
}

/* The folder face: opaque, the tab in front of whatever is behind it in its row. */
.cloudcanvas-ui-tabs[data-face="folder"] {
  --tab-face: linear-gradient(var(--cc-ui-surface, var(--cc-card-bg, rgba(30, 41, 59, 0.85))), var(--cc-ui-surface, var(--cc-card-bg, rgba(30, 41, 59, 0.85))));
  --layer-shade: linear-gradient(var(--cc-ui-tab-layer, var(--cc-scope-bg, rgba(0, 0, 0, 0.2))), var(--cc-ui-tab-layer, var(--cc-scope-bg, rgba(0, 0, 0, 0.2))));
}
.cloudcanvas-ui-tabs[data-face="folder"] .cloudcanvas-ui-tabs-tab {
  position: relative;
  align-self: stretch;
  background-color: var(--cc-bg, #0f1117);
  background-image: var(--tab-face);
  border-top: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  border-left: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  border-right: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  border-radius: var(--cc-radius-sm, 6px) var(--cc-radius-sm, 6px) 0 0;
  box-shadow: var(--cc-ui-tab-layer-shadow, var(--cc-shadow-1, 0 4px 16px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.06)));
}
/* One step back: a step lower, under one wash of shade. A flag that rises keeps its height. */
.cloudcanvas-ui-tabs[data-face="folder"] .cloudcanvas-ui-tabs-item:not(.is-active) { padding-top: var(--cc-ui-tab-layer-step, 3px); }
.cloudcanvas-ui-tabs[data-face="folder"] .cloudcanvas-ui-tabs-item:not(.is-active) > .cloudcanvas-ui-tabs-tab { background-image: var(--layer-shade), var(--tab-face); }
.cloudcanvas-ui-tabs[data-face="folder"] .cloudcanvas-ui-tabs-item:not(.is-active) .cloudcanvas-ui-badge[data-shape="flag"] {
  transform: translateY(calc(-1 * (var(--cc-ui-flag-rise, 0px) + min(var(--cc-ui-flag-rise, 0px), var(--cc-ui-tab-layer-step, 3px)))));
}

/* A tab in hand, and the bar where it would land. */
.cloudcanvas-ui-tabs.is-drag-active, .cloudcanvas-ui-tabs.is-drag-active button { cursor: grabbing; }
.cloudcanvas-ui-tabs-item.is-dragging > .cloudcanvas-ui-tabs-tab {
  outline: var(--cc-focus-ring-width, 2px) dashed var(--cc-ui-drop, var(--cc-accent, #38bdf8));
  outline-offset: calc(-1 * var(--cc-focus-ring-width, 2px));
}
.cloudcanvas-ui-tabs-item[data-drop] { position: relative; }
.cloudcanvas-ui-tabs-item[data-drop]::after {
  content: "";
  position: absolute;
  inset: 0 auto 0 0;
  z-index: var(--cc-z-ui-raised, 2);
  width: var(--cc-focus-ring-width, 2px);
  background: var(--cc-ui-drop, var(--cc-accent, #38bdf8));
  outline: 1px solid var(--cc-bg, #0f1117);
}
.cloudcanvas-ui-tabs-item[data-drop="after"]::after { inset: 0 0 0 auto; }

/* Under a finger a tab is 44px tall and its close control 44px wide. */
@media (pointer: coarse) {
  .cloudcanvas-ui-tabs { --tab-close: var(--cc-control-min-coarse, 44px); }
  .cloudcanvas-ui-tabs-tab, .cloudcanvas-ui-tabs-close { min-height: var(--cc-control-min-coarse, 44px); }
}
`;var Kr=`
/* ------------------ UI KIT: TAB LAYERS ------------------ */

.cloudcanvas-ui-tabs-layers { display: inline-flex; align-self: stretch; }
.cloudcanvas-ui-tabs-layer {
  position: relative;
  flex: none;
  box-sizing: border-box;
  min-height: var(--cc-control-min, 28px);
  padding: 0;
  font: inherit;
  font-size: var(--cc-type-sm, 12px);
  color: var(--cc-text, #e2e8f0);
  background: transparent;
  border: 0;
  cursor: pointer;
}
.cloudcanvas-ui-tabs-layer:disabled { opacity: 0.5; cursor: not-allowed; }
/* The face carries the label, and cuts one that is too long for it. */
.cloudcanvas-ui-tabs-layer-face { box-sizing: border-box; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
/* The ring is the face's, inside it: on a folder strip the face is in front of every neighbour by then, and wider than the place it left. */
.cloudcanvas-ui-tabs-layer:focus-visible { outline: none; }
.cloudcanvas-ui-tabs-layer:focus-visible > .cloudcanvas-ui-tabs-layer-face {
  outline: var(--cc-focus-ring-width, 2px) solid var(--cc-focus-ring, var(--cc-accent, #38bdf8));
  outline-offset: calc(-1 * var(--cc-focus-ring-width, 2px));
}
/* The fold's menu is mounted beside the strip and takes no room there. */
.cloudcanvas-ui-tabs-menu { display: contents; }

/* On a line strip: the label in line, then a mark that points on to the tab. */
.cloudcanvas-ui-tabs[data-face="line"] .cloudcanvas-ui-tabs-layer {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--cc-space-1, 4px);
  max-width: var(--cc-ui-tab-layer-width, 12rem);
}
.cloudcanvas-ui-tabs[data-face="line"] .cloudcanvas-ui-tabs-layer-face { min-width: 0; padding: var(--cc-space-1, 4px) var(--cc-space-2, 8px); border-radius: var(--cc-radius-sm, 6px); }
.cloudcanvas-ui-tabs[data-face="line"] .cloudcanvas-ui-tabs-layer::after {
  content: "";
  flex: none;
  width: 0.4em;
  height: 0.4em;
  border-top: 1px solid currentColor;
  border-right: 1px solid currentColor;
  transform: rotate(45deg);
}
.cloudcanvas-ui-tabs[data-face="line"] .cloudcanvas-ui-tabs-layer:is(:hover, :focus-visible):not(:disabled) > .cloudcanvas-ui-tabs-layer-face { background: var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22)); }

/* On a folder strip: a stack. The button is what peeks out; its face is free of the row. */
.cloudcanvas-ui-tabs[data-face="folder"] .cloudcanvas-ui-tabs-layer { width: var(--cc-ui-tab-layer-peek, 4.5rem); }
.cloudcanvas-ui-tabs[data-face="folder"] .cloudcanvas-ui-tabs-layer.is-fold { width: var(--cc-control-min, 28px); }
/* The label starts at the face's near edge, at its top as on a folder's tab, and ends before the corner the face is tucked under. */
.cloudcanvas-ui-tabs[data-face="folder"] .cloudcanvas-ui-tabs-layer-face {
  position: absolute;
  inset: var(--cc-ui-tab-layer-step, 3px) auto 0 0;
  width: max-content;
  min-width: calc(100% + var(--cc-radius-sm, 6px));
  max-width: calc(100% + var(--cc-radius-sm, 6px));
  padding: var(--cc-space-1, 4px) var(--cc-space-3, 12px) 0 var(--cc-space-2, 8px);
  line-height: 1.2;
  text-align: start;
  background-color: var(--cc-bg, #0f1117);
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  border-width: 1px 0 0 1px;
  border-radius: var(--cc-radius-sm, 6px) var(--cc-radius-sm, 6px) 0 0;
  box-shadow: var(--cc-ui-tab-layer-shadow, var(--cc-shadow-1, 0 4px 16px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.06)));
}
.cloudcanvas-ui-tabs[data-face="folder"] .cloudcanvas-ui-tabs-layer.is-fold > .cloudcanvas-ui-tabs-layer-face { padding-right: var(--cc-space-2, 8px); text-align: center; }
/* One step back, one step lower and one wash of shade more over the tab's own face. */
.cloudcanvas-ui-tabs[data-face="folder"] .cloudcanvas-ui-tabs-layer[data-depth="1"] > .cloudcanvas-ui-tabs-layer-face { background-image: var(--layer-shade), var(--tab-face); }
.cloudcanvas-ui-tabs[data-face="folder"] .cloudcanvas-ui-tabs-layer[data-depth="2"] > .cloudcanvas-ui-tabs-layer-face {
  top: calc(2 * var(--cc-ui-tab-layer-step, 3px));
  background-image: var(--layer-shade), var(--layer-shade), var(--tab-face);
}
.cloudcanvas-ui-tabs[data-face="folder"] .cloudcanvas-ui-tabs-layer[data-depth="3"] > .cloudcanvas-ui-tabs-layer-face {
  top: calc(3 * var(--cc-ui-tab-layer-step, 3px));
  background-image: var(--layer-shade), var(--layer-shade), var(--layer-shade), var(--tab-face);
}
/* Behind a tab a step back: one wash more. No heavier than the rules above, so a layer brought forward is still lit. */
.cloudcanvas-ui-tabs[data-face="folder"] :where(.cloudcanvas-ui-tabs-item:not(.is-active)) .cloudcanvas-ui-tabs-layer[data-depth="1"] > .cloudcanvas-ui-tabs-layer-face { background-image: var(--layer-shade), var(--layer-shade), var(--tab-face); }
.cloudcanvas-ui-tabs[data-face="folder"] :where(.cloudcanvas-ui-tabs-item:not(.is-active)) .cloudcanvas-ui-tabs-layer[data-depth="2"] > .cloudcanvas-ui-tabs-layer-face { background-image: var(--layer-shade), var(--layer-shade), var(--layer-shade), var(--tab-face); }
.cloudcanvas-ui-tabs[data-face="folder"] :where(.cloudcanvas-ui-tabs-item:not(.is-active)) .cloudcanvas-ui-tabs-layer[data-depth="3"] > .cloudcanvas-ui-tabs-layer-face {
  background-image: var(--layer-shade), var(--layer-shade), var(--layer-shade), var(--layer-shade), var(--tab-face);
}
/* Under the pointer or the keys a layer comes to the front and opens out to its label, over what stood in front of it:
   whole now, and lit as a control is under the pointer rather than shaded as something behind. */
.cloudcanvas-ui-tabs[data-face="folder"] .cloudcanvas-ui-tabs-layer:is(:hover, :focus-visible):not(:disabled) { z-index: var(--cc-z-ui-raised, 2); }
.cloudcanvas-ui-tabs[data-face="folder"] .cloudcanvas-ui-tabs-layer:is(:hover, :focus-visible):not(:disabled) > .cloudcanvas-ui-tabs-layer-face {
  max-width: var(--cc-ui-tab-layer-width, 12rem);
  background-image: linear-gradient(var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22)), var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22))), var(--tab-face);
  border-right-width: 1px;
}

/* A folder layer eases open only for a user who has not asked for less motion. */
@media (prefers-reduced-motion: no-preference) {
  .cloudcanvas-ui-tabs[data-face="folder"] .cloudcanvas-ui-tabs-layer-face { transition: max-width 120ms ease-out; }
}
@media (pointer: coarse) {
  .cloudcanvas-ui-tabs-layer { min-width: var(--cc-control-min-coarse, 44px); min-height: var(--cc-control-min-coarse, 44px); }
}
`;var Gr="cloudcanvas-ui-styles",qr=`${Cr}${Or}${Rr}${_r}${Hr}${Br}${Pr}${Ur}${jr}${Fr}${Kr}`;function Xn(e,t,n,{nonce:a}={}){if(!e?.createElement||!e.head)return null;let r=e.getElementById(t);if(r)return r;let o=e.createElement("style");return o.id=t,a&&o.setAttribute("nonce",String(a)),o.textContent=n,e.head.append(o),o}function b(e=globalThis.document,{nonce:t}={}){return Xn(e,Gr,qr,{nonce:t})}var w=Object.freeze({COLOR:"color",SIZE:"size",SHADOW:"shadow",TYPE:"type",Z_INDEX:"z-index"}),al=Object.freeze({"--cc-ui-surface":{category:w.COLOR,purpose:"Surface of dialogs, toasts and sticky timeline chrome"},"--cc-ui-backdrop":{category:w.COLOR,purpose:"Dimming layer behind a modal dialog"},"--cc-ui-selected":{category:w.COLOR,purpose:"Fill of a highlighted result option"},"--cc-ui-on-accent":{category:w.COLOR,purpose:"Text on an accent fill (primary button, pressed view, today)"},"--cc-ui-grid-line":{category:w.COLOR,purpose:"Rules between calendar, board and timeline cells"},"--cc-ui-hour-lines":{category:w.COLOR,purpose:"Hour-rule background pattern of the week and day grids"},"--cc-ui-bar":{category:w.COLOR,purpose:"Fill of a calendar event and a timeline bar"},"--cc-ui-bar-text":{category:w.COLOR,purpose:"Text on a calendar event and a timeline bar"},"--cc-ui-drop":{category:w.COLOR,purpose:"Outline of a drop target and of an item being moved"},"--cc-ui-today":{category:w.COLOR,purpose:"Fill marking today's date"},"--cc-ui-flag-light":{category:w.COLOR,purpose:"Light on a flag badge: its sheen, its top edge and the lit side of its staff"},"--cc-ui-flag-shade":{category:w.COLOR,purpose:"Shade on a flag badge: under its sheen, at its staff and in its folded tail"},"--cc-ui-flag-shadow":{category:w.COLOR,purpose:"Shadow a flag badge casts on what it is planted on"},"--cc-ui-tab-layer":{category:w.COLOR,purpose:"Shade a folder layer behind a tab takes, once for each step back it stands"},"--cc-ui-tone-1":{category:w.COLOR,purpose:"Category tone 1 of 8: the edge of a card, event, bar, chip or tree item marked tone 1"},"--cc-ui-tone-2":{category:w.COLOR,purpose:"Category tone 2 of 8: the edge of a card, event, bar, chip or tree item marked tone 2"},"--cc-ui-tone-3":{category:w.COLOR,purpose:"Category tone 3 of 8: the edge of a card, event, bar, chip or tree item marked tone 3"},"--cc-ui-tone-4":{category:w.COLOR,purpose:"Category tone 4 of 8: the edge of a card, event, bar, chip or tree item marked tone 4"},"--cc-ui-tone-5":{category:w.COLOR,purpose:"Category tone 5 of 8: the edge of a card, event, bar, chip or tree item marked tone 5"},"--cc-ui-tone-6":{category:w.COLOR,purpose:"Category tone 6 of 8: the edge of a card, event, bar, chip or tree item marked tone 6"},"--cc-ui-tone-7":{category:w.COLOR,purpose:"Category tone 7 of 8: the edge of a card, event, bar, chip or tree item marked tone 7"},"--cc-ui-tone-8":{category:w.COLOR,purpose:"Category tone 8 of 8: the edge of a card, event, bar, chip or tree item marked tone 8"},"--cc-ui-dialog-width":{category:w.SIZE,purpose:"Maximum width of a dialog panel"},"--cc-ui-flag-rise":{category:w.SIZE,purpose:"How far a flag badge stands out of the top of what holds it; tabs and the nav bar keep that room"},"--cc-ui-tab-width":{category:w.SIZE,purpose:"Most room a tab takes; a longer label is cut with an ellipsis"},"--cc-ui-tab-layer-peek":{category:w.SIZE,purpose:"How much of a folder layer shows past whatever stands in front of it"},"--cc-ui-tab-layer-step":{category:w.SIZE,purpose:"How much lower a folder layer stands for each step back from its tab"},"--cc-ui-tab-layer-width":{category:w.SIZE,purpose:"Most room a folder layer takes when it comes forward to be read"},"--cc-ui-toast-offset":{category:w.SIZE,purpose:"Gap between the toast stack and the bottom of the viewport"},"--cc-ui-toast-inset-bottom":{category:w.SIZE,purpose:"Room kept clear under the toast stack, for a bar or a button a host floats there; the toast offset when unset"},"--cc-ui-toast-inset-left":{category:w.SIZE,purpose:"Room kept clear to the left of the toast stack"},"--cc-ui-toast-inset-right":{category:w.SIZE,purpose:"Room kept clear to the right of the toast stack"},"--cc-ui-hour-height":{category:w.SIZE,purpose:"Height of one hour in the week and day grids"},"--cc-ui-time-height":{category:w.SIZE,purpose:"Visible height of the scrolling hour grid"},"--cc-ui-timeline-height":{category:w.SIZE,purpose:"Visible height of the timeline sheet"},"--cc-ui-gutter":{category:w.SIZE,purpose:"Width of the timeline label column"},"--cc-ui-graph-height":{category:w.SIZE,purpose:"Height of the relationship-graph viewport"},"--cc-ui-tab-layer-shadow":{category:w.SHADOW,purpose:"Shadow a folder tab casts on the layer behind it"},"--cc-ui-selected-ring":{category:w.SHADOW,purpose:"Ring inside a card, chip, bar or heading a view marks as the selected item"},"--cc-z-ui-context":{category:w.Z_INDEX,purpose:"Nonmodal floating context windows: the lowest of the floating layers, below toasts, dialogs and menus"},"--cc-z-ui-toast":{category:w.Z_INDEX,purpose:"Toast stack: above the floating context windows, below a dialog and below a menu, which it must not cover"},"--cc-z-ui-dialog":{category:w.Z_INDEX,purpose:"A dialog that is not modal: above toasts, below a menu opened over it (a modal dialog is in the top layer)"},"--cc-z-ui-popover":{category:w.Z_INDEX,purpose:"Popovers: above a dialog that is not modal and the toasts, below a menu opened from one"},"--cc-z-ui-menu":{category:w.Z_INDEX,purpose:"Menus: the top floating layer, above the context windows, toasts and dialogs one may be opened over"},"--cc-z-ui-raised":{category:w.Z_INDEX,purpose:"Parts raised inside a UI view: sticky labels, a card being dragged"},"--cc-z-ui-sticky":{category:w.Z_INDEX,purpose:"Sticky headers inside a UI view, above raised parts (the timeline axis)"},"--cc-ui-font-math":{category:w.TYPE,purpose:"Font stack for maths: a font with an OpenType MATH table stretches brackets and sets large operators"}});var rl=4,ol=350,il=10;function Yn(e){return{x:e.clientX,y:e.clientY}}function sl(e,t){return Math.hypot(t.clientX-e.x,t.clientY-e.y)}function cl(e,t){let n=a=>{a.preventDefault(),a.stopPropagation()};t.addEventListener("click",n,{capture:!0,once:!0,signal:e.signal}),e.later(()=>t.removeEventListener("click",n,{capture:!0}),0)}function ll(e,t,n){e.dragging=!0;try{t.setPointerCapture?.(e.press.id)}catch{}t.classList.add("is-drag-active"),n.onStart?.(e.press.item,{x:e.press.x,y:e.press.y},e.press.target)}function wt(e,t,n,a){let r=e.dragging;return e.cancelTouch?.(),e.cancelTouch=null,e.press=null,e.dragging=!1,t.classList.remove("is-drag-active"),r&&n.onEnd?.(a),r}function dl(e,t,n,a,r){if(r.button!==0||t.press)return;let o=r.target.closest?.(a.selector);if(!o||!n.contains(o)||a.canStart?.(o,r)===!1)return;let i=r.pointerType==="touch";t.press={id:r.pointerId,item:o,target:r.target,x:r.clientX,y:r.clientY,touch:i,ready:!i},i&&(t.cancelTouch=e.later(()=>{t.press&&(t.press.ready=!0)},a.touchDelay??350))}function ul(e,t){return e.touch&&e.ready?t.touchThreshold??10:t.threshold??4}function fl(e,t,n,a){let r=e.press;if(!(!r||a.pointerId!==r.id)){if(e.dragging){n.onMove?.(Yn(a));return}if(!(sl(r,a)<=ul(r,n))){if(!r.ready){wt(e,t,n,null);return}ll(e,t,n),n.onMove?.(Yn(a))}}}function D(e,t,n){let a={press:null,dragging:!1,cancelTouch:null};e.on(t,"pointerdown",o=>dl(e,a,t,n,o)),e.on(t,"pointermove",o=>fl(a,t,n,o)),e.on(t,"pointerup",o=>{a.press?.id===o.pointerId&&wt(a,t,n,Yn(o))&&cl(e,t)}),e.on(t,"pointercancel",o=>{a.press?.id===o.pointerId&&wt(a,t,n,null)}),e.on(t,"touchmove",o=>{(a.dragging||a.press?.touch&&a.press.ready)&&o.preventDefault()},{passive:!1}),e.on(t,"contextmenu",o=>{a.press?.touch&&o.preventDefault()});let r=t.ownerDocument;return e.on(r,"keydown",o=>{o.key==="Escape"&&a.dragging&&(o.preventDefault(),wt(a,t,n,null))}),e.add(()=>{a.cancelTouch?.(),a.press=null,a.dragging=!1}),{cancel(){wt(a,t,n,null)},get dragging(){return a.dragging}}}var de="cloudcanvas-ui-dialog";function pl(e,t,n){let a=d(e,"dialog",{className:de}),r=d(e,"div",{className:`${de}-panel`,attrs:{tabindex:"-1"}}),o=d(e,"div",{className:`${de}-header`}),i=d(e,"h2",{className:`${de}-title`,attrs:{id:M(de)}}),s=x(e,i),c=S(e,{className:`${de}-close`,label:"Close",signal:t.signal,onClick:()=>n("button")}),l=d(e,"p",{className:`${de}-description`,attrs:{id:M(de),hidden:!0}}),u=d(e,"div",{className:`${de}-body`});return o.append(i,c),r.append(o,l,u),a.append(r),a.setAttribute("aria-labelledby",i.id),{root:a,panel:r,title:i,titleText:s,close:c,description:l,body:u}}function ml(e,t){let n=ae(t.panel);if(n.length===0){e.preventDefault(),t.panel.focus();return}let a=t.root.ownerDocument.activeElement,r=n[0],o=n[n.length-1];e.shiftKey&&(a===r||!t.panel.contains(a)||a===t.panel)?(e.preventDefault(),o.focus()):!e.shiftKey&&(a===o||!t.panel.contains(a))&&(e.preventDefault(),r.focus())}function hl(e,t,n,a){e.on(t.root,"keydown",r=>{r.key==="Escape"?(r.preventDefault(),r.stopPropagation(),n.escapeHandled=!0,queueMicrotask(()=>{n.escapeHandled=!1}),n.dismissible&&a("escape")):r.key==="Tab"&&n.modal&&ml(r,t)}),e.on(t.root,"cancel",r=>{r.preventDefault(),!n.escapeHandled&&n.dismissible&&a("escape")}),e.on(t.root,"click",r=>{r.target===t.root&&n.dismissible&&a("backdrop")})}function gl(e,t,n){h(e.titleText,n.title??""),e.close.hidden=n.closeButton===!1,e.close.setAttribute("aria-label",String(n.closeLabel??"Close")),h(e.close.firstChild,n.closeLabel??"Close");let a=n.description?String(n.description):"";e.description.hidden=a==="",e.description.textContent=a,a?e.root.setAttribute("aria-describedby",e.description.id):e.root.removeAttribute("aria-describedby"),t.dismissible=n.dismissible!==!1,t.modal=n.modal!==!1,n.content&&e.body.firstChild!==n.content&&e.body.replaceChildren(n.content)}function bl(e,t,n){let a=t.root.ownerDocument;n.previous=a.activeElement,t.root.isConnected||e.append(t.root),n.modal&&typeof t.root.showModal=="function"?t.root.showModal():typeof t.root.show=="function"?t.root.show():t.root.setAttribute("open",""),t.root.classList.toggle("is-modal",n.modal),(ae(t.body)[0]??t.panel).focus()}function Wr(e,t){typeof e.root.close=="function"&&e.root.open&&e.root.close(),e.root.removeAttribute("open");let n=t.previous;t.previous=null,n?.isConnected&&typeof n.focus=="function"&&n.focus()}function Zn(e,{onClose:t}={}){let n=v(e);b(n);let a=g(),r={open:!1,modal:!0,dismissible:!0,previous:null,escapeHandled:!1},o=s=>{!a.dead&&r.open&&t?.(s)},i=pl(n,a,o);return hl(a,i,r,o),{body:i.body,update(s={}){a.dead||(gl(i,r,s),s.open&&!r.open?bl(e,i,r):!s.open&&r.open&&Wr(i,r),r.open=!!s.open)},destroy(){a.destroy()&&(r.open&&Wr(i,r),r.open=!1,i.root.remove())}}}var Qn="cloudcanvas-ui-confirm";function vl({title:e,body:t,confirmLabel:n,cancelLabel:a}){let r=String(e??"").trim();if(r==="")throw new TypeError("A confirmation needs a title");return{heading:r,body:String(t??""),confirm:String(n??"Confirm"),cancel:String(a??"Cancel")}}function xl(e,t,n,a,r){let o=d(e,"div",{className:`${Qn}-actions`}),i=S(e,{label:n.cancel,className:`${Qn}-cancel`,signal:t.signal,onClick:()=>r(!1)}),s=S(e,{label:n.confirm,className:`${Qn}-confirm ${a?"is-danger":"is-primary"}`,signal:t.signal,onClick:()=>r(!0)});return o.append(i,s),{row:o,cancel:i,confirm:s}}function yl(e,t){let n=vl(e),a=e.host??globalThis.document?.body,r=v(a),o=g(),i=null,s=f=>{o.dead||(i.update({open:!1,title:n.heading}),i.destroy(),o.destroy(),t(f))};i=Zn(a,{onClose:()=>s(!1)});let{row:c,cancel:l,confirm:u}=xl(r,o,n,e.danger===!0,s);return i.update({open:!0,title:n.heading,description:n.body,closeButton:!1,content:c}),(e.danger===!0?l:u).focus(),s}function wl(e={}){let t=()=>{},n=new Promise(a=>{t=yl(e,a)});return Object.assign(n,{close:(a=!1)=>t(!!a)})}var Yr="cloudcanvas-ui-context-actions";function Vr(e,t,n,a,r){let o=S(e,{className:`${Yr}-${n}`,label:a,signal:t.signal,onClick:()=>{!t.dead&&!o.disabled&&r?.()}});return o}function Xr(e,t,n){h(e.firstChild,t),e.setAttribute("aria-label",String(t)),e.disabled=!!n}function Jn(e,{onPin:t,onExpand:n}={}){let a=v(e);b(a);let r=g(),o=d(a,"div",{className:Yr}),i=Vr(a,r,"pin","Pin",t),s=Vr(a,r,"expand","Expand",n);return i.setAttribute("aria-pressed","false"),o.append(i,s),e.append(o),{update(c={}){r.dead||(o.setAttribute("aria-busy",String(!!c.busy)),i.setAttribute("aria-pressed",String(!!c.pinned)),Xr(i,c.pinLabel??"Pin",c.busy||c.pinDisabled),Xr(s,c.expandLabel??"Expand",c.busy||c.expandDisabled))},destroy(){r.destroy()&&o.remove()}}}function kl(e,t){let{left:n,top:a,width:r,height:o}=Ve(t);r>0&&o>0&&(e.style.setProperty("--context-viewport-width",`${r}px`),e.style.setProperty("--context-viewport-height",`${o}px`),e.style.setProperty("--context-viewport-top",`${Math.max(0,a)}px`),e.style.setProperty("--context-viewport-right",`${Math.max(0,t.innerWidth-n-r)}px`))}function Zr(e,t){let n=e.ownerDocument.defaultView;if(!n)return;let a=()=>kl(e,n);t.on(n,"resize",a),n.visualViewport&&(t.on(n.visualViewport,"resize",a),t.on(n.visualViewport,"scroll",a)),a()}var re="cloudcanvas-ui-context-window";function Al(e,t,n){let a=d(e,"section",{className:re,attrs:{role:"dialog","aria-modal":"false",tabindex:"-1",hidden:!0,"data-cc-control":!0}}),r=d(e,"div",{className:`${re}-header`}),o=d(e,"h2",{className:`${re}-title`,attrs:{id:M(re)}}),i=x(e,o),s=d(e,"div",{className:`${re}-tools`}),c=d(e,"div",{className:`${re}-actions`}),l=S(e,{className:`${re}-close`,label:"Close",signal:t.signal,onClick:()=>n("button")}),u=d(e,"p",{className:`${re}-description`,attrs:{id:M(re),hidden:!0}}),f=d(e,"div",{className:`${re}-body`});return s.append(c,l),r.append(o,s),a.append(r,u,f),a.setAttribute("aria-labelledby",o.id),{root:a,titleText:i,close:l,description:u,body:f,actionHost:c}}function Sl(e,t,n,a){h(e.titleText,a.title??""),h(e.close.firstChild,a.closeLabel??"Close"),e.close.setAttribute("aria-label",String(a.closeLabel??"Close"));let r=a.description?String(a.description):"";e.description.hidden=r==="",e.description.textContent!==r&&(e.description.textContent=r),r?e.root.setAttribute("aria-describedby",e.description.id):e.root.removeAttribute("aria-describedby"),e.root.setAttribute("aria-busy",String(!!a.busy)),t.dismissible=a.dismissible!==!1,Object.hasOwn(a,"content")&&e.body.firstChild!==a.content&&e.body.replaceChildren(...a.content==null?[]:[a.content]),n.update(a)}function Qr(e,t){let n=e.root.contains(e.root.ownerDocument.activeElement);e.root.hidden=!0;let a=t.previous;t.previous=null,n&&a?.isConnected&&typeof a.focus=="function"&&a.focus()}function $l(e,t){t.previous=e.root.ownerDocument.activeElement,e.root.hidden=!1,(ae(e.body)[0]??e.root).focus()}function Tl(e,t,n,a){e.on(t.root,"keydown",r=>{r.key!=="Escape"||r.defaultPrevented||!n.open||(r.preventDefault(),r.stopPropagation(),n.dismissible&&a("escape"))})}function Il(e,{onClose:t,onPin:n,onExpand:a}={}){let r=v(e);b(r);let o=g(),i={open:!1,dismissible:!0,previous:null},s=u=>{!o.dead&&i.open&&t?.(u)},c=Al(r,o,s),l=Jn(c.actionHost,{onPin:()=>{i.open&&n?.()},onExpand:()=>{i.open&&a?.()}});return o.add(()=>l.destroy()),e.append(c.root),Tl(o,c,i,s),Zr(c.root,o),{body:c.body,update(u={}){o.dead||(!u.open&&i.open&&Qr(c,i),Sl(c,i,l,u),u.open&&!i.open&&$l(c,i),i.open=!!u.open)},destroy(){o.dead||(i.open&&Qr(c,i),i.open=!1,o.destroy(),c.root.remove())}}}var Jr="cloudcanvas-ui-drawer",Ml=160,Nl=Object.freeze([{transform:"translateY(0)"},{transform:"translateY(-100%)"}]),El=Object.freeze([{opacity:1,transform:"scale(1)"},{opacity:0,transform:"scale(0.2)"}]),eo="--drawer-origin-x",to="--drawer-origin-y",Je=new WeakMap;function ao(e){return Je.get(e)?.at(-1)??null}function ro(e){let t=ao(e);if(!t){e.removeAttribute("aria-expanded"),e.removeAttribute("aria-controls");return}e.setAttribute("aria-controls",t.root.id),e.setAttribute("aria-expanded",String(t.state.open===!0))}function Ll(e,t){let n=t?.getBoundingClientRect();if(!n||!(n.width>0)||!(n.height>0)){e.style.removeProperty(eo),e.style.removeProperty(to);return}let a=e.getBoundingClientRect();e.style.setProperty(eo,`${n.left+n.width/2-a.left}px`),e.style.setProperty(to,`${n.top+n.height/2-a.top}px`)}function Dl(e,t){let n=e.contains(e.ownerDocument.activeElement);e.hidden=!0,e.inert=!0,n&&t?.isConnected&&typeof t.focus=="function"&&t.focus()}function Cl(e){e.hidden=!1,e.inert=!1}function ea(e){let{root:t,state:n}=e;n.open||Dl(t,n.anchor),n.motion?.cancel(),n.motion=null}function Ol(e,t){let{root:n,state:a}=e;if(a.motion){a.motion.reverse();return}if(a.open&&Cl(n),!t||Ee()){ea(e);return}Ll(n,a.anchor),a.motion=n.animate(a.direction==="up"?Nl:El,{duration:Ml,easing:"ease-in",fill:"both",direction:a.open?"reverse":"normal"}),a.motion.onfinish=()=>ea(e)}function no(e){let t=e.motion;t&&(e.motion=null,t.onfinish=null,t.finish(),t.cancel())}function oo(e){let t=e.state.anchor;if(!t)return;e.state.anchor=null,e.press&&t.removeEventListener("click",e.press);let n=Je.get(t).filter(a=>a!==e);n.length>0?Je.set(t,n):Je.delete(t),ro(t)}function Rl(e,t){e.state.anchor!==t&&(oo(e),e.state.anchor=t,t&&(Je.set(t,[...Je.get(t)??[],e]),e.press&&t.addEventListener("click",e.press)))}function _l(e,{onToggle:t}={}){let n=v(e);b(n);let a=g(),r=d(n,"div",{className:Jr,attrs:{id:M(Jr),role:"region",hidden:!0,inert:!0}});e.append(r);let o={open:null,anchor:null,motion:null,direction:"anchor"},i={root:r,state:o,press:null};return typeof t=="function"&&(i.press=()=>{ao(o.anchor)===i&&t(!o.open)}),a.add(()=>oo(i)),a.add(()=>no(o)),{panel:r,update(s={}){if(a.dead)return;let c=o.open,l=s.collapseDirection??"anchor";if(!["up","anchor"].includes(l))throw new TypeError("Invalid drawer collapse direction");l!==o.direction&&(no(o),ea(i)),o.direction=l,o.open=!!s.open,r.setAttribute("aria-label",String(s.label??"Side panel")),Rl(i,s.collapseTo??null),o.anchor&&ro(o.anchor),o.open!==c&&Ol(i,c!==null)},destroy(){a.destroy()&&r.remove()}}}var W="cloudcanvas-ui-badge-flag",ue=Object.freeze({height:20,top:2,bottom:18,hoist:3,pad:3,glyph:6.5,notch:4,min:19}),De=Object.freeze({sheen:.26,under:.18,edge:.3,staff:.45,glint:.7,hoist:.25,fold:.18});function zl(e){let{hoist:t,pad:n,glyph:a,notch:r,min:o}=ue;return Math.max(o,Math.ceil(t+n*2+e.length*a+r))}function Bl(e){let{top:t,bottom:n,hoist:a,notch:r}=ue;return`M${a} ${t}H${e-1}Q${e} ${t} ${e-.5} ${t+.9}L${e-r} ${(t+n)/2}L${e-.5} ${n-.9}Q${e} ${n} ${e-1} ${n}H${a}Z`}function Pl(e){let{top:t,bottom:n,notch:a}=ue;return`M${e-a} ${(t+n)/2}L${e-.5} ${n-.9}Q${e} ${n} ${e-1} ${n}H${e-a-2}Z`}function Hl(e,t){let n=y(e,"linearGradient",{id:t,x1:0,y1:0,x2:0,y2:1}),a=[[0,"lit",De.sheen],[.55,"lit",0],[.55,"shaded",0],[1,"shaded",De.under]];n.append(...a.map(([o,i,s])=>y(e,"stop",{class:`${W}-${i}`,offset:o,"stop-opacity":s})));let r=y(e,"defs");return r.append(n),r}function Ul(e){let{height:t,top:n,hoist:a}=ue;return{rod:[y(e,"rect",{class:`${W}-staff`,x:1,y:1,width:a-1,height:t-1,rx:1}),y(e,"rect",{class:`${W}-lit`,x:1,y:n+1,width:1,height:t-n-2,opacity:De.staff})],finial:[y(e,"circle",{class:`${W}-staff`,cx:2,cy:2,r:2}),y(e,"circle",{class:`${W}-lit`,cx:1.5,cy:1.5,r:.8,opacity:De.glint})]}}function jl(e,t){let{top:n,bottom:a,hoist:r}=ue;return{pennant:y(e,"path",{class:`${W}-pennant`}),sheen:y(e,"path",{fill:`url(#${t})`}),hoist:y(e,"rect",{class:`${W}-shaded`,x:r,y:n,width:1,height:a-n,opacity:De.hoist}),fold:y(e,"path",{class:`${W}-shaded`,opacity:De.fold}),edge:y(e,"rect",{class:`${W}-lit`,x:r,y:n,height:1,opacity:De.edge})}}function Fl(e,t,n,a){let{height:r,hoist:o,notch:i}=ue,s=Bl(a);e.setAttribute("width",String(a)),e.setAttribute("viewBox",`0 0 ${a} ${r}`),t.pennant.setAttribute("d",s),t.sheen.setAttribute("d",s),t.fold.setAttribute("d",Pl(a)),t.edge.setAttribute("width",String(a-o-1)),n.setAttribute("x",String((o+a-i)/2))}function io(e){let t=M(W),n=y(e,"svg",{class:W,height:ue.height,"aria-hidden":"true",focusable:"false"}),a=Ul(e),r=jl(e,t),o=y(e,"text",{class:`${W}-figure`,y:(ue.top+ue.bottom)/2,dy:"0.35em"}),i=x(e,o);n.append(Hl(e,t),...a.rod,...Object.values(r),...a.finial,o);let s=0;return{node:n,write(c){let l=zl(c);h(i,c),l!==s&&(s=l,Fl(n,r,o,l))}}}var so="cloudcanvas-ui-badge",co=99,Kl=new Set(["success","warning","danger"]);function lo(e){let t=Number(e);return Number.isFinite(t)?Math.max(0,Math.floor(t)):null}function uo(e,t=co){let n=lo(e);if(n===null)return"";let a=Number(t),r=Number.isFinite(a)&&a>=1?Math.floor(a):co;return n>r?`${r}+`:String(n)}function fo(e,t){return typeof e=="function"?String(e(t)??""):typeof e=="string"&&e!==""?e.replaceAll("{count}",String(t)):String(t)}function ta(e){return typeof e=="number"?{count:e}:e&&typeof e=="object"?e:{}}function Wt(e,t,n){if(n==null)return e?.destroy(),null;let a=e??Vt(t);return a.update(ta(n)),a}function Gl(e){let t=d(e,"span",{className:so,attrs:{hidden:!0}}),n=d(e,"span",{className:`${so}-figure`,attrs:{"aria-hidden":"true"}}),a=d(e,"span",{className:ie});return t.append(n,a),{root:t,figure:n,figureText:x(e,n),spoken:x(e,a),flag:null}}function ql(e,t,n){if(h(e.figureText,t?"":n),!t){e.root.removeAttribute("data-shape"),e.flag?.node.remove();return}e.root.setAttribute("data-shape","flag"),e.flag??=io(e.root.ownerDocument),e.flag.write(n),e.flag.node.parentNode!==e.figure&&e.figure.append(e.flag.node)}function Wl(e,t){t?(e.setAttribute("role","status"),e.setAttribute("aria-live","polite")):(e.removeAttribute("role"),e.removeAttribute("aria-live"))}function Vl(e,t){let n=lo(t.count)??0,a=n>0||t.showZero===!0,r=t.dot===!0;e.root.hidden=!a,e.root.classList.toggle("is-dot",r),Kl.has(t.tone)?e.root.setAttribute("data-tone",t.tone):e.root.removeAttribute("data-tone"),ql(e,t.shape==="flag",r?"":uo(n,t.max)),h(e.spoken,a?fo(t.label,n):"")}function Vt(e){let t=v(e);b(t);let n=g(),a=Gl(t);return e.append(a.root),{update(r={}){n.dead||(Wl(a.root,r.live===!0),Vl(a,r))},destroy(){n.destroy()&&a.root.remove()}}}var na=Object.freeze({back:["m12 19-7-7 7-7","M19 12H5"],check:["M20 6 9 17l-5-5"],close:["M18 6 6 18","m6 6 12 12"],empty:["M22 12h-6l-2 3h-4l-2-3H2","M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"],error:["M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z","M12 8v4","M12 16h.01"],info:["M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z","M12 16v-4","M12 8h.01"],loading:["M21 12a9 9 0 1 1-6.219-8.56"],locked:["M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z","M7 11V7a5 5 0 0 1 10 0v4"],more:["M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z","M19 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z","M5 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"],open:["M7 7h10v10","M7 17 17 7"],plus:["M12 5v14","M5 12h14"],search:["M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z","m21 21-4.34-4.34"]}),aa=Object.freeze(Object.keys(na)),mo="cloudcanvas-ui-icon";function Xt(e,t){let n=na[t];if(!Object.hasOwn(na,t))throw new TypeError(`The kit has no icon named ${String(t)}`);let a=y(e,"svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":1.7,"stroke-linecap":"round","stroke-linejoin":"round","aria-hidden":"true",focusable:"false",class:mo,"data-icon":t});for(let r of n)a.append(y(e,"path",{d:r}));return a}var po=new WeakMap;function xe(e,t){return d(e,"span",{className:t,attrs:{"aria-hidden":"true",hidden:!0}})}function ye(e,t){let n=t===void 0||t===""?null:t;if(n===(po.get(e)??null))return;if(n!==null&&typeof n!="string"&&typeof n!="object")throw new TypeError("An icon is a kit icon name or an element");let a=typeof n=="string"?Xt(e.ownerDocument,n):n;a?e.replaceChildren(a):e.replaceChildren(),po.set(e,n),e.hidden=a===null}var fe="cloudcanvas-ui-menu",ra='[role="menuitem"]';function Yt(e){return Array.isArray(e?.items)&&e.items.length>0}function ho(e){let t=L(e,"menu").flatMap(n=>n.items??[]);if(t.some(Yt))throw new TypeError("A menu has one level of submenu: an item inside one cannot have items of its own");return L([...e,...t],"menu"),e}function Xl(e){return e.flatMap((t,n)=>{let a={key:`item:${t.id}`,item:t};return t.separatorBefore===!0&&n>0?[{key:`separator:${t.id}`,item:null},a]:[a]})}function Yl(e,t){if(!t.item)return{node:d(e,"div",{className:`${fe}-separator`,attrs:{role:"separator"}})};let n=d(e,"button",{className:`${fe}-item`,attrs:{type:"button",role:"menuitem",tabindex:"-1","data-ui-id":t.item.id}}),a=xe(e,`${fe}-icon`),r=d(e,"span",{className:`${fe}-label`});return n.append(a,r),{node:n,slot:a,text:x(e,r)}}function Zl(e,t){if(!t){for(let n of["aria-haspopup","aria-expanded","aria-controls"])e.removeAttribute(n);return}e.setAttribute("aria-haspopup","menu"),e.hasAttribute("aria-expanded")||e.setAttribute("aria-expanded","false")}function Ql(e,{item:t}){t&&(h(e.text,t.label??t.id),ye(e.slot,t.icon),t.title?e.node.setAttribute("title",String(t.title)):e.node.removeAttribute("title"),e.node.disabled=t.disabled===!0,t.danger===!0?e.node.setAttribute("data-tone","danger"):e.node.removeAttribute("data-tone"),Zl(e.node,Yt(t)))}function oa(e,t){let n=d(e,"div",{className:t,attrs:{id:M(fe),role:"menu",tabindex:"-1"}}),a=yt({key:r=>r.key,create:r=>Yl(e,r),update:Ql});return{node:n,draw(r,o){n.setAttribute("aria-label",String(r)),le(n,a.sync(Xl(o)))},item:r=>a.get(`item:${r}`)?.node??null,reachable:()=>[...n.querySelectorAll(ra)].filter(r=>!r.disabled)}}var we=8;function go(e,t,n){return Math.max(t,Math.min(e,n))}function bo(e){let t=e.ownerDocument.defaultView;if(!t)return null;let n=Ve(t);return e.style.maxWidth=`${n.width-2*we}px`,e.style.maxHeight=`${n.height-2*we}px`,e.style.left="0px",e.style.top="0px",{room:n,at:e.getBoundingClientRect()}}function ia(e,{room:t,at:n},a,r){let o=go(a,t.left+we,t.left+t.width-n.width-we),i=go(r,t.top+we,t.top+t.height-n.height-we);e.style.left=`${o-n.left}px`,e.style.top=`${i-n.top}px`}function vo(e,t,n){let a=bo(e);if(!a)return;if(Number.isFinite(t?.x)&&Number.isFinite(t?.y)){ia(e,a,t.x,t.y);return}let r=n?.isConnected?n.getBoundingClientRect():null;ia(e,a,r?.left??0,r?.bottom??0)}function xo(e,t){let n=bo(e);if(!n)return;let{room:a,at:r}=n,o=t.getBoundingClientRect(),i=o.right+r.width<=a.left+a.width-we,s=o.left-r.width>=a.left+we;ia(e,n,i||!s?o.right:o.left-r.width,o.top)}function Jl(e){let t=oa(e,`${fe}-panel`),n=d(e,"div",{className:fe,attrs:{hidden:!0,role:"region","aria-labelledby":t.node.id,"data-cc-control":!0}}),a=oa(e,`${fe}-panel is-submenu`);return a.node.hidden=!0,n.append(t.node,a.node),{root:n,panel:t,flyout:a}}function yo(e){return!!e?.isConnected&&e.disabled!==!0&&!e.closest("[hidden]")}function At(e){e?.focus({preventScroll:!0})}function wo(e){return e?.getAttribute("aria-haspopup")==="menu"}function ca(e){At(e.reachable()[0]??e.node)}function ko(e){return[e.anchor,e.previous].find(t=>t?.isConnected&&typeof t.focus=="function")??null}function la({nodes:e,state:t}){let n=e.panel.item(t.sub);return t.sub=null,e.flyout.node.hidden=!0,n?.setAttribute("aria-expanded","false"),n}function da(e){let t=e.nodes.flyout.node.contains(e.doc.activeElement),n=la(e);t&&At(n)}function Ao({nodes:e,state:t}){let n=t.items.find(r=>r.id===t.sub),a=e.panel.item(n.id);e.flyout.draw(n.label??n.id,n.items),e.flyout.node.hidden=!1,a.setAttribute("aria-expanded","true"),a.setAttribute("aria-controls",e.flyout.node.id),xo(e.flyout.node,a)}function So(e,t){e.state.sub!==null&&la(e),e.state.sub=t,Ao(e),ca(e.nodes.flyout)}function $o(e){let{doc:t,nodes:n,state:a}=e,r=n.root.contains(t.activeElement),o=ko(a);a.sub!==null&&la(e),a.opening.destroy(),Object.assign(a,{open:!1,opening:null,anchor:null,previous:null}),n.root.hidden=!0,r&&At(o)}function kt(e,t,n){$o(e),e.callbacks.onClose?.(t),n!==void 0&&e.callbacks.onSelect?.(n)}function ed(e){let{doc:t,nodes:n,state:a}=e,r=t.activeElement===t.body?null:t.activeElement;Object.assign(a,{open:!0,previous:r,opening:g()}),n.root.hidden=!1,a.opening.on(t,"pointerdown",o=>{n.root.contains(o.target)||kt(e,"outside")},{capture:!0})}function td(e,t){let{doc:n,nodes:a,state:r}=e;t&&(yo(t)&&ce(a.root,t)||a.root.contains(n.activeElement)&&yo(n.activeElement)||ca(r.sub===null?a.panel:a.flyout))}function nd(e,t,n){let{doc:a,nodes:r,state:o}=e,i=!o.open;i&&ed(e);let s=n.find(l=>l.id===o.sub);o.sub!==null&&!(Yt(s)&&s.disabled!==!0)&&da(e);let c=r.root.contains(a.activeElement)?a.activeElement:null;o.items=n,o.anchor=t.anchor??null,r.panel.draw(t.label??"Menu",n),vo(r.panel.node,t.at,ko(o)),o.sub!==null&&Ao(e),i?ca(r.panel):td(e,c)}function To(e,t){let n=t.getAttribute("data-ui-id");wo(t)?e.state.sub===n?da(e):So(e,n):kt(e,"select",n)}function ad(e,t,n){let a=e.reachable(),r=Q(n,a.indexOf(t),a.length,{orientation:"vertical",wrap:!0});return r===null?!1:(At(a[r]),!0)}function sa(e){let t=e.target.closest?.(ra)??null;return t&&!t.disabled?t:null}function rd(e,t){let{panel:n,flyout:a}=e.nodes,{key:r}=t,o=a.node.contains(t.target),i=sa(t);if(r==="Tab")kt(e,"tab");else if(o&&(r==="Escape"||r==="ArrowLeft"))da(e);else if(r==="Escape")kt(e,"escape");else if(r==="ArrowRight"&&wo(i))So(e,i.getAttribute("data-ui-id"));else if(i&&(r==="Enter"||r===" "))To(e,i);else return ad(o?a:n,i,r);return!0}function od(e,t){let{nodes:n,state:a}=t;e.on(n.root,"keydown",r=>{!a.open||!rd(t,r)||(r.preventDefault(),r.stopPropagation())}),e.on(n.root,"click",r=>{let o=sa(r);a.open&&o&&To(t,o)}),e.on(n.root,"pointerover",r=>{let o=sa(r);!a.open||!o||a.sub!==null&&n.panel.node.contains(o)||At(o)})}function ua(e,{onSelect:t,onClose:n}={}){let a=v(e);b(a);let r=g(),o=Jl(a);e.append(o.root);let i={open:!1,items:[],sub:null,anchor:null,previous:null,opening:null},s={doc:a,nodes:o,state:i,callbacks:{onSelect:t,onClose:n}};return od(r,s),{update(c={}){if(r.dead)return;let l=c.open?ho(c.items??[]):[];l.length>0?nd(s,c,l):i.open&&kt(s,"update")},destroy(){r.dead||(i.open&&$o(s),r.destroy(),o.root.remove())}}}var St="cloudcanvas-ui-tabs",fa=3;function Mo(e){return L(e.layers??[],"tab layer")}function No(e){return e.length<=fa?{folded:[],shown:e}:{folded:e.slice(0,1-fa),shown:e.slice(1-fa)}}var Zt=e=>String(e.label??e.id);function Io(e,t,n){let a=d(e,"button",{className:t,attrs:{type:"button",...n}}),r=d(e,"span",{className:`${St}-layer-face`});return a.append(r),{node:a,text:x(e,r)}}function id(e,t){h(e.text,Zt(t)),e.node.setAttribute("aria-label",`Up to ${Zt(t)}`),e.node.title=Zt(t)}function sd(e,t){let n=d(e,"div",{className:`${St}-layers`,attrs:{role:"group","data-ui-layers":t}}),a=Io(e,`${St}-layer is-fold`,{"data-ui-fold":t,"aria-haspopup":"menu","aria-expanded":"false"});h(a.text,"…");let r=yt({create:o=>Io(e,`${St}-layer`,{"data-ui-layer":o.id}),update:id});return{group:n,fold:a.node,rows:r}}function Eo(e,t,n,a){let{folded:r,shown:o}=No(n.layers??[]);if(o.length===0){t.layers?.group.remove(),t.layers=null;return}t.layers??=sd(e,n.id);let{group:i,fold:s,rows:c}=t.layers;i.setAttribute("aria-label",`Parent scopes of ${String(n.label)}`),s.setAttribute("aria-label",`${r.length} more parent scopes`);let l=r.length>0?[s,...c.sync(o)]:c.sync(o);le(i,l),l.forEach((u,f)=>{u.setAttribute("data-depth",String(l.length-f)),u.setAttribute("tabindex",a?"0":"-1"),u.disabled=n.disabled===!0}),i.parentNode!==t.row&&t.row.insertBefore(i,t.tab)}function pa(e){return e.views.get(e.tabId)?.layers?.fold??null}function Lo(e,t){e.open=t,pa(e)?.setAttribute("aria-expanded",String(t))}function Qt(e){e.shut?.life.destroy(),e.shut=null}function cd(e){Qt(e),e.shut={tabId:e.tabId,life:g()};let t=e.host.ownerDocument;e.shut.life.on(t,"pointerdown",()=>Qt(e),{capture:!0}),e.shut.life.on(t,"click",()=>Qt(e))}function ld(e){e.mount=d(e.host.ownerDocument,"div",{className:`${St}-menu`}),e.host.append(e.mount),e.menu=ua(e.mount,{onClose(t){Lo(e,!1),t==="outside"&&cd(e)},onSelect:t=>e.callbacks.onLayer?.(e.tabId,t)})}function Do(e,t){if(!e.open)return;let n=t.find(r=>r.id===e.tabId),a=n&&n.disabled!==!0?No(n.layers??[]).folded:[];if(a.length===0){e.menu.update({open:!1});return}Lo(e,!0),e.menu.update({open:!0,label:`More parent scopes of ${String(n.label)}`,anchor:pa(e),items:a.map(r=>({id:r.id,label:Zt(r)}))})}function dd(e,t,n){if(e.shut?.tabId===t)return;let a=e.open&&e.tabId===t;e.open&&e.menu.update({open:!1}),!a&&(e.menu||ld(e),Object.assign(e,{tabId:t,open:!0}),Do(e,n))}function Co(e,t,n){let a={host:e,views:t,callbacks:n,mount:null,menu:null,tabId:null,open:!1,shut:null};return{get open(){return a.open},holds:r=>!!r&&a.mount?.contains(r)===!0,button:()=>pa(a),press:(r,o)=>dd(a,r,o),sync:r=>Do(a,r),destroy(){Qt(a),a.menu?.destroy(),a.mount?.remove()}}}var ud="cloudcanvas-ui-tabs",ma=`.${ud}-item`,fd=Object.freeze({ArrowLeft:-1,ArrowRight:1});function ha(e,t,n){let a=e.findIndex(o=>o.id===t);if(a===-1||e[a].pinned===!0)return;let r=Math.max(0,Math.min(n,e.length));for(;r<e.length&&e[r].pinned===!0;)r+=1;if(!(r===a||r===a+1))return r<e.length?e[r].id:null}function pd(e,t,n){if(n>0)return t+2;for(let a=t-1;a>=0;a-=1)if(e[a].pinned!==!0)return a;return t}function Oo(e,t){let n=Array.from(e.querySelectorAll(ma)),a=n.findIndex(r=>{let o=r.getBoundingClientRect();return t<o.left+o.width/2});return a===-1?n.length:a}function Ro(e){for(let t of e.querySelectorAll("[data-drop]"))t.removeAttribute("data-drop")}function md(e,t,n,a){Ro(e);let r=ha(t.items,n,Oo(e,a));if(r===void 0)return;let o=Array.from(e.querySelectorAll(ma));(r===null?o.at(-1):o[t.items.findIndex(s=>s.id===r)])?.setAttribute("data-drop",r===null?"after":"before")}function hd(e,t,n,a){let r=null;D(e,t,{selector:'[role="tab"]',canStart:i=>!i.disabled&&i.getAttribute("data-pinned")!=="true",onStart(i){r={id:i.getAttribute("data-ui-id"),row:i.closest(ma)},r.row.classList.add("is-dragging")},onMove:i=>md(t,n,r.id,i.x),onEnd:i=>{let{id:s,row:c}=r;r=null,c.classList.remove("is-dragging"),Ro(t);let l=i?ha(n.items,s,Oo(t,i.x)):void 0;l!==void 0&&a(s,l)}})}function _o(e,t,n,a){let r=a.onReorder;return typeof r!="function"?{key:()=>!1}:(t.setAttribute("data-reorder","true"),hd(e,t,n,r),{key(o,i){let s=o.altKey?fd[o.key]:void 0;if(s===void 0)return!1;let c=n.items.findIndex(u=>u.id===i),l=c===-1?void 0:ha(n.items,i,pd(n.items,c,s));return l!==void 0&&r(i,l),!0}})}function gd(e){let t=e.items.find(n=>n.id===e.activeId);return t?JSON.stringify([t.id,...(t.layers??[]).map(n=>n.id)]):null}function bd(e,t,n){return e>=0&&t<=n?0:e<0||t-e>n?e:t-n}function vd(e,t){let n=e.getBoundingClientRect().left,a=e.clientWidth,r=t.row.getBoundingClientRect().right-n,o=t.tab.getBoundingClientRect().left-n,i=t.layers?.group.lastElementChild??null,s=i?i.getBoundingClientRect().left-n:o;return bd(r-s<=a?s:o,r,a)}function zo(e,t){let n,a=!1;return{sync(r){let o=gd(r);if(o===n)return;let i=t.get(r.activeId);if(i&&e.clientWidth<=0||(n=o,!i))return;let s=vd(e,i);s!==0&&e.scrollTo({left:e.scrollLeft+s,behavior:a&&!Ee()?"smooth":"instant"}),a=!0}}}var Ce="cloudcanvas-ui-tabs",Bo=Object.freeze(["line","folder"]);function xd(e){let t=e??Bo[0];if(!Bo.includes(t))throw new TypeError(`A tab strip's face is 'line' or 'folder', not ${String(t)}`);return t}function yd(e){let t=d(e,"div",{className:`${Ce}-item`,attrs:{role:"presentation"}}),n=d(e,"button",{className:`${Ce}-tab`,attrs:{id:M("ui-tab"),role:"tab",type:"button"}}),a=d(e,"span",{className:`${Ce}-label`});n.append(a);let r=d(e,"button",{className:`${Ce}-close`,text:"×",attrs:{type:"button",tabindex:"-1"}});return t.append(n,r),{row:t,tab:n,name:a,label:x(e,a),close:r,icon:null,badge:null,layers:null}}function wd(e,t,n){if(n==null||n===""){t.icon?.remove();return}t.icon??=xe(e,`${Ce}-icon`),ye(t.icon,n),t.icon.parentNode!==t.tab&&t.tab.prepend(t.icon)}function ga(e){return e?.closable===!0&&e.pinned!==!0}function kd(e,t,n){e.close.setAttribute("data-ui-close",t.id),e.close.setAttribute("data-ui-for",t.id),e.close.setAttribute("aria-label",`${n} ${String(t.label)}`),e.close.hidden=!ga(t),e.row.classList.toggle("is-closable",ga(t)),t.pinned===!0?e.close.remove():e.close.parentNode!==e.row&&e.row.append(e.close)}function Ad(e,t){e.badge=Wt(e.badge,e.tab,t),e.tab.classList.toggle("is-badged",e.badge!==null)}function Po(e,t){t===null?e.removeAttribute("title"):e.title=t}function Sd(e,t){let n=String(t.label??"");h(e.label,n),Po(e.tab,e.badge===null?n:null),Po(e.name,e.badge===null?null:n)}function $d(e,t,n,a){let r=n.id===a.activeId;t.tab.setAttribute("data-ui-id",n.id),t.tab.setAttribute("aria-selected",String(r)),t.row.classList.toggle("is-active",r),n.panelId?t.tab.setAttribute("aria-controls",String(n.panelId)):t.tab.removeAttribute("aria-controls"),n.pinned===!0?t.tab.setAttribute("data-pinned","true"):t.tab.removeAttribute("data-pinned"),t.tab.disabled=n.disabled===!0,wd(e,t,n.icon),Ad(t,n.badge),Sd(t,n),kd(t,n,a.closeLabel),Eo(e,t,n,r)}function Td(e,t){let n=e.get(t);n.badge?.destroy(),n.row.remove(),e.delete(t)}function Ho(e){return e.items.filter(t=>t.disabled!==!0)}function Id(e){return(e.items.find(n=>n.id===e.activeId)??Ho(e)[0]??e.items[0])?.id??null}function Md(e,t,n,a){let r=new Set(a.items.map(o=>o.id));for(let o of[...n.keys()])r.has(o)||Td(n,o);a.items.some(o=>(o.layers??[]).length>0)?e.setAttribute("data-layered","true"):e.removeAttribute("data-layered"),le(e,a.items.map(o=>{n.has(o.id)||n.set(o.id,yd(t));let i=n.get(o.id);return $d(t,i,o,a),i.row})),n.has(a.focusId)||(a.focusId=Id(a)),C([...n.values()].map(o=>o.tab),n.get(a.focusId)?.tab??null)}function Nd(e,t,n){let a=t.activeElement,r=n.holds(a),o=e.contains(a)?a:null,i=r?n.button():o,s=i?.closest(`.${Ce}-item`)?.querySelector('[role="tab"]')??null;return{node:i,inMenu:r,tabId:s?.getAttribute("data-ui-id")??null}}function Ed(e,t,n,a,r){if(!r.node||r.inMenu&&a.open)return;if(e.contains(r.node)){ce(e,r.node);return}let o=t.get(r.tabId)?.tab;o&&!o.disabled&&(n.focusId=r.tabId,C([...t.values()].map(i=>i.tab),o)),t.get(n.focusId)?.tab.focus()}function Ld(e,t,n,a){let r=n.items.map(o=>t.get(o.id).tab.id);e.setAttribute("aria-label",a),e.setAttribute("aria-orientation","horizontal"),e.hidden=r.length===0,r.length?e.setAttribute("aria-owns",r.join(" ")):e.removeAttribute("aria-owns")}function Dd(e,t,n,a,r){let o=e.target.closest?.('[role="tab"]');if(!o)return;let i=o.getAttribute("data-ui-id");if(a.key(e,i)){e.preventDefault();return}let s=Ho(n),c=n.items.find(u=>u.id===i);if(e.key==="Delete"&&ga(c)){e.preventDefault(),r.onClose?.(i);return}if((e.key==="Enter"||e.key===" ")&&c?.disabled!==!0){e.preventDefault(),i!==n.activeId&&r.onSelect?.(i);return}let l=Q(e.key,s.findIndex(u=>u.id===i),s.length,{orientation:"horizontal",wrap:!0});l!==null&&(e.preventDefault(),n.focusId=s[l].id,C([...t.values()].map(u=>u.tab),t.get(n.focusId).tab),t.get(n.focusId).tab.focus(),n.activation==="auto"&&n.focusId!==n.activeId&&r.onSelect?.(n.focusId))}function Cd(e,t,n,a){let r=u=>e.target.closest?.(u)??null,o=r("[data-ui-close]"),i=r("[data-ui-layer]"),s=r("[data-ui-fold]"),c=r('[role="tab"]'),l=c?.getAttribute("data-ui-id");o&&!o.hidden?a.onClose?.(o.getAttribute("data-ui-close")):i?a.onLayer?.(i.parentElement.getAttribute("data-ui-layers"),i.getAttribute("data-ui-layer")):s?n.press(s.getAttribute("data-ui-fold"),t.items):l&&!c.disabled&&l!==t.activeId&&a.onSelect?.(l)}function Od(e,t,n,a,r,o){let i=_o(e,t,a,o);e.on(t,"click",s=>Cd(s,a,r,o)),e.on(t,"keydown",s=>Dd(s,n,a,i,o))}function Rd({icon:e}){if(!(e==null||e===""||typeof e=="object"||aa.includes(e)))throw new TypeError(typeof e=="string"?`The kit has no icon named ${e}`:"A tab's icon is a kit icon name or an element")}function _d(e){for(let t of L(e,"tab"))Mo(t),Rd(t);return e}function zd(e,t={}){let n=v(e),a=xd(t.face);b(n);let r=g(),o=d(n,"div",{className:Ce,attrs:{"data-face":a}}),i=d(n,"div",{className:ie,attrs:{role:"tablist",hidden:!0}});e.append(i,o);let s=new Map,c={items:[],activeId:null,focusId:null,activation:"auto",closeLabel:"Close"},l=Co(e,s,t),u=zo(o,s);return Od(r,o,s,c,l,t),{update(f={}){if(r.dead)return;c.items=_d(f.items??[]),c.activeId!==(f.activeId??null)&&(c.focusId=f.activeId??null),c.activeId=f.activeId??null,c.activation=f.activation==="manual"?"manual":"auto",c.closeLabel=String(f.closeLabel??"Close");let k=Nd(o,n,l);Md(o,n,s,c),l.sync(c.items),Ed(o,s,c,l,k),Ld(i,s,c,String(f.label??"Tabs")),u.sync(c)},destroy(){if(r.destroy()){l.destroy();for(let f of s.values())f.badge?.destroy();s.clear(),o.remove(),i.remove()}}}}var et=8,Jt=4,Bd=80;function Pd(e){let t=typeof e?.getBoundingClientRect=="function"?e.getBoundingClientRect():e;if(!t||typeof t!="object")return null;let n=Number.isFinite(t.left)?t.left:t.x,a=Number.isFinite(t.top)?t.top:t.y,r=Number.isFinite(t.right)?t.right:n+t.width,o=Number.isFinite(t.bottom)?t.bottom:a+t.height;return![n,a,r,o].every(Number.isFinite)||r<=n||o<=a?null:{left:n,top:a,right:r,bottom:o}}function Hd(e){return[e].flat().map(Pd).filter(Boolean)}var Ud=(e,t)=>e.left<t.right&&t.left<e.right&&e.top<t.bottom&&t.top<e.bottom,jd=(e,t,n)=>e.filter(a=>a.left<n&&t<a.right);function Fd(e,{down:t,height:n,avoid:a}){return[...a].sort((o,i)=>t?o.top-i.top:i.bottom-o.bottom).reduce((o,i)=>(t?i.bottom>o&&i.top<o+n:i.top<o&&i.bottom>o-n)?t?i.bottom+Jt:i.top-Jt:o,e)}function Uo(e,{anchor:t,size:n,inner:a,avoid:r},o=!1){let i=Math.min(n.width,a.right-a.left),s=N(t.left,a.left,a.right-i),c=e==="bottom",l=c?t.bottom+Jt:t.top-Jt,u=o?Fd(l,{down:c,height:n.height,avoid:jd(r,s,s+i)}):l,f=c?Math.max(u,a.top):Math.min(u,a.bottom),k=Math.max(0,c?a.bottom-f:f-a.top),$=Math.min(n.height,k),E=c?Math.min(f,a.bottom-$):f-$,Ne={left:s,top:E,right:s+i,bottom:E+$};return{side:e,left:s,top:E,width:i,height:$,maxWidth:a.right-a.left,maxHeight:k,space:k,fits:n.height<=k,clear:!r.some(Gn=>Ud(Ne,Gn))}}var Fo=e=>e.reduce((t,n)=>n.space>(t?.space??-1)?n:t,null),jo=e=>e.find(t=>t.clear&&t.fits)??Fo(e.filter(t=>t.clear&&t.space>=Bd));function Kd({anchor:e,size:t,room:n,avoid:a=[],prefer:r="bottom"}){let o={left:n.left+et,top:n.top+et,right:n.left+n.width-et,bottom:n.top+n.height-et},i=r==="top"?["top","bottom"]:["bottom","top"],s={anchor:e,size:t,inner:o,avoid:a},c=i.map(u=>Uo(u,s)),l=a.length>0?i.map(u=>Uo(u,s,!0)):[];return jo(c)??jo(l)??c.find(u=>u.fits)??Fo(c)}function Ko(e,t,{avoid:n,prefer:a="bottom"}={}){let r=e.ownerDocument.defaultView;if(!r)return null;let o=Ve(r);e.style.maxWidth=`${Math.max(0,o.width-2*et)}px`,e.style.maxHeight=`${Math.max(0,o.height-2*et)}px`,e.style.left="0px",e.style.top="0px";let i=e.getBoundingClientRect(),s=t.getBoundingClientRect(),c=Kd({anchor:{left:s.left,top:s.top,right:s.right,bottom:s.bottom},size:{width:i.width,height:i.height},room:o,avoid:Hd(n),prefer:a});return e.style.maxWidth=`${c.maxWidth}px`,e.style.maxHeight=`${c.maxHeight}px`,e.style.left=`${c.left-i.left}px`,e.style.top=`${c.top-i.top}px`,e.setAttribute("data-side",c.side),c}var Gd="cloudcanvas-ui-popover";function qd(e){return e.options.host??e.anchor.closest?.("dialog")??e.doc.body}function ba(e){let{options:t,state:n}=e;Ko(e.root,e.anchor,{avoid:n.avoid??t.avoid,prefer:n.placement??t.placement})}function en(e,t,n=!0){let{doc:a,root:r,state:o}=e,i=r.contains(a.activeElement);o.opening?.destroy(),Object.assign(o,{open:!1,opening:null}),r.remove(),i&&e.anchor.focus({preventScroll:!0}),n&&e.options.onClose?.(t)}function Go(e,t){t.key==="Escape"&&(t.preventDefault(),t.stopPropagation(),en(e,"escape"))}function Wd(e,t,n){t&&(e.on(t,"resize",n),e.on(t,"scroll",n))}function Vd(e){let{doc:t,root:n,anchor:a}=e,r=g(),o=()=>ba(e);r.on(t,"pointerdown",s=>{!n.contains(s.target)&&!a.contains(s.target)&&en(e,"outside")},{capture:!0}),r.on(n,"keydown",s=>Go(e,s)),r.on(a,"keydown",s=>Go(e,s));let i=t.defaultView;return i&&(r.on(i,"resize",o),r.on(t,"scroll",o,{capture:!0,passive:!0}),Wd(r,i.visualViewport,o)),r}function Xd(e){let{root:t,state:n}=e;qd(e).append(t),n.open=!0,n.opening=Vd(e),ba(e),(ae(t)[0]??t).focus({preventScroll:!0})}function Yd(e,t){let n=String(t.label??"").trim();if(n==="")throw new TypeError("A popover needs a label");if(!t.content||typeof t.content!="object")throw new TypeError("A popover needs content");e.root.setAttribute("aria-label",n),(e.root.childNodes.length!==1||e.root.firstChild!==t.content)&&e.root.replaceChildren(t.content),e.state.avoid=t.avoid,e.state.placement=t.placement}function Zd(e,t={}){let n=v(e);b(n);let a=g(),r=d(n,"div",{className:Gd,attrs:{role:"dialog",tabindex:"-1"}}),o={doc:n,anchor:e,root:r,options:t,state:{open:!1,opening:null,avoid:void 0,placement:void 0}};return{update(i={}){if(!a.dead){if(!i.open){o.state.open&&en(o,"update");return}Yd(o,i),o.state.open?ba(o):Xd(o)}},destroy(){a.destroy()&&o.state.open&&en(o,"update",!1)}}}var Qd="cloudcanvas-ui-splitter";function $t(e){let t=Number.isFinite(e.min)?N(e.min,0,100):0,n=Number.isFinite(e.max)?N(e.max,t,100):100,a=N(Number.isFinite(e.value)?e.value:50,t,n);return{min:t,max:n,value:a}}function qo(e,t){let{min:n,max:a,value:r}=$t(t),o=Number.isFinite(t.step)&&t.step>0?t.step:1,i=t.orientation!=="horizontal",s=i?"ArrowRight":"ArrowDown",c=i?"ArrowLeft":"ArrowUp",l={Home:n,End:a,PageUp:r-10,PageDown:r+10,[s]:r+o,[c]:r-o};return Object.hasOwn(l,e)?N(l[e],n,a):null}function Jd(e,t,n,a){let r=a.model.orientation!=="horizontal",o=n.getBoundingClientRect(),i=r?o.width:o.height;i>0&&(e.preventDefault(),t.setPointerCapture?.(e.pointerId),a.drag={id:e.pointerId,vertical:r,length:i,start:r?e.clientX:e.clientY,value:$t(a.model).value},t.classList.add("is-dragging"))}function eu(e,t,n,a,r){e.on(t,"keydown",i=>{let s=qo(i.key,a.model);s!==null&&(i.preventDefault(),r?.(s))}),e.on(t,"pointerdown",i=>{i.button===0&&Jd(i,t,n,a)}),e.on(t,"pointermove",i=>{let s=a.drag;if(!s||i.pointerId!==s.id)return;let c=(s.vertical?i.clientX:i.clientY)-s.start,{min:l,max:u}=$t(a.model);r?.(N(Math.round(s.value+c/s.length*100),l,u))});let o=i=>{a.drag?.id===i.pointerId&&(a.drag=null,t.classList.remove("is-dragging"))};e.on(t,"pointerup",o),e.on(t,"pointercancel",o),e.on(t,"lostpointercapture",o)}function tu(e,{onChange:t}={}){let n=v(e);b(n);let a=g(),r=d(n,"div",{className:Qd,attrs:{role:"separator",tabindex:"0",[j]:!0}});e.append(r);let o={model:{value:50},drag:null};return eu(a,r,e,o,t),{update(i={}){if(a.dead)return;o.model=i;let{min:s,max:c,value:l}=$t(i);r.setAttribute("aria-orientation",i.orientation==="horizontal"?"horizontal":"vertical"),r.setAttribute("aria-label",String(i.label??"Resize panes")),r.setAttribute("aria-valuemin",String(s)),r.setAttribute("aria-valuemax",String(c)),r.setAttribute("aria-valuenow",String(l)),i.controls?r.setAttribute("aria-controls",String(i.controls)):r.removeAttribute("aria-controls")},destroy(){a.destroy()&&(o.drag=null,r.remove())}}}var Oe="cloudcanvas-ui-results";function nu(e,t){let n=d(e,"div",{className:`${Oe}-option`,attrs:{role:"option",[j]:!0}}),a=d(e,"span",{className:`${Oe}-label`}),r=d(e,"span",{className:`${Oe}-detail`});return n.append(a,r),n._uiText={label:x(e,a),detail:x(e,r),listId:t},n}function au(e,t,n){e.id=`${e._uiText.listId}-${t.id}`,e.setAttribute("data-ui-id",t.id),e.setAttribute("aria-selected",String(t.id===n.highlightId)),e.classList.toggle("is-active",t.id===n.activeId),h(e._uiText.label,t.label),h(e._uiText.detail,t.detail??""),e._uiText.detail.parentNode.hidden=!t.detail}function va(e,t,n,{focus:a}){let r=t.highlightId!==n;t.highlightId=n;let o=e.find(i=>i.getAttribute("data-ui-id")===n)??null;for(let i of e)i.setAttribute("aria-selected",String(i===o));t.input?(o?t.input.setAttribute("aria-activedescendant",o.id):t.input.removeAttribute("aria-activedescendant"),o?.scrollIntoView?.({block:"nearest"})):(C(e,o??e[0]??null),a&&o?.focus()),r&&t.onHighlight?.(n)}function Wo(e,t,n){let a=Array.from(t.children),r=a.findIndex(s=>s.getAttribute("data-ui-id")===n.highlightId);if((e.key==="Enter"||e.key===" "&&!n.input)&&n.highlightId){e.preventDefault(),n.onActivate?.(n.highlightId);return}if(e.key==="Escape"&&n.input&&n.highlightId){e.preventDefault(),va(a,n,null,{focus:!1});return}if(!(n.input?["ArrowUp","ArrowDown"]:["ArrowUp","ArrowDown","Home","End"]).includes(e.key))return;let i=Q(e.key,r,a.length,{orientation:"vertical"});i!==null&&(e.preventDefault(),va(a,n,a[i].getAttribute("data-ui-id"),{focus:!n.input}))}function ru(e,t,n,a,r){let o=U(n,r.items,{key:c=>c.id,create:()=>nu(e,n.id),update:(c,l)=>au(c,l,r)}),i=c=>r.items.some(l=>l.id===c),s=r.highlightId;i(s)||(s=r.activeId??null),i(s)||(s=r.input?null:r.items[0]?.id??null),va(o,r,s,{focus:!1}),a.hidden=r.items.length>0||!r.emptyText,a.textContent=r.emptyText,t.classList.toggle("is-empty",r.items.length===0)}function xa(e,{onActivate:t,onHighlight:n}={}){let a=v(e);b(a);let r=g(),o=d(a,"div",{className:Oe}),i=d(a,"div",{className:`${Oe}-list`,attrs:{role:"listbox",id:M(Oe)}}),s=d(a,"p",{className:`${Oe}-empty`,attrs:{role:"status",hidden:!0}});o.append(i,s),e.append(o);let c={items:[],activeId:null,highlightId:null,emptyText:"",input:null,onActivate:t,onHighlight:n};return r.on(i,"click",l=>{let u=l.target.closest?.('[role="option"]');u&&t?.(u.getAttribute("data-ui-id"))}),r.on(i,"keydown",l=>{c.input||Wo(l,i,c)}),{update(l={}){r.dead||(c.items=L(l.items??[],"result"),c.activeId!==(l.activeId??null)&&(c.highlightId=l.activeId??null),c.activeId=l.activeId??null,c.emptyText=String(l.emptyText??""),i.setAttribute("aria-label",String(l.label??"Results")),ru(a,o,i,s,c),c.input?.setAttribute("aria-expanded",String(c.items.length>0)))},attachInput(l){if(r.dead)return()=>{};c.input=l,l.setAttribute("role","combobox"),l.setAttribute("aria-controls",i.id),l.setAttribute("aria-autocomplete","list"),l.setAttribute("aria-expanded",String(c.items.length>0));let u=f=>Wo(f,i,c);return l.addEventListener("keydown",u,{signal:r.signal}),()=>{l.removeEventListener("keydown",u);for(let f of["role","aria-controls","aria-autocomplete","aria-expanded","aria-activedescendant"])l.removeAttribute(f);c.input===l&&(c.input=null)}},destroy(){r.destroy()&&(c.input?.removeAttribute("aria-activedescendant"),c.input=null,o.remove())}}}var tn="cloudcanvas-ui-status",ya=Object.freeze({idle:"",loading:"Loading",empty:"Nothing here yet",error:"Something went wrong",unavailable:"Unavailable",ready:""});function ou(e,t,n){let a=d(e,"div",{className:tn,attrs:{role:"status","aria-live":"polite"}}),r=d(e,"strong",{className:`${tn}-label`}),o=d(e,"span",{className:`${tn}-message`}),i=S(e,{className:`${tn}-retry`,label:"Retry",signal:t.signal,onClick:()=>n.retry?.()});return a.append(r,o,i),{root:a,label:r,labelText:x(e,r),message:o,messageText:x(e,o),retry:i}}function iu(e,t){let n=v(e);b(n);let{labels:a,retryLabel:r}=t??{},o=g(),i={retry:null},s=ou(n,o,i);e.append(s.root);let c=l=>{let u=l.status??"idle";if(!Object.hasOwn(ya,u))throw new TypeError(`Unknown status: ${String(u)}`);let f=String(l.labels?.[u]??a?.[u]??ya[u]),k=String(l.message??"");s.root.setAttribute("data-status",u),s.root.setAttribute("aria-live",u==="error"?"assertive":"polite"),s.root.classList.toggle("is-quiet",f===""&&k===""),h(s.labelText,f),s.label.hidden=f==="",h(s.messageText,k),s.message.hidden=k==="";let $=(u==="error"||u==="unavailable")&&typeof l.retry=="function";i.retry=$?l.retry:null,s.retry.hidden=!$,h(s.retry.firstChild,l.retryLabel??r??"Retry")};return c({}),{update(l={}){o.dead||c(l)},destroy(){o.destroy()&&(i.retry=null,s.root.remove())}}}var Tt="cloudcanvas-ui-breadcrumbs";function su(e){let t=L(e.items??[],"breadcrumb");for(let n of t)if(String(n.label??"").trim()==="")throw new TypeError(`A breadcrumb needs a label: ${n.id}`);return t}function cu(e){if(e.message)return[{kind:"message",key:"message",label:e.message}];if(e.items.length===0)return[];let t=e.items.map(n=>({kind:"crumb",key:`crumb:${n.id}`,id:n.id,label:n.label}));return e.complete||t.unshift({kind:"more",key:"more",label:e.moreLabel}),e.current&&t.push({kind:"current",key:"current",label:e.current}),t}function lu(e,t,n){let a=d(e,"li",{className:`${Tt}-item`}),r=a;return t.kind==="more"?(a.append(d(e,"span",{text:"…",attrs:{"aria-hidden":"true"}})),r=d(e,"span",{className:ie})):t.kind==="crumb"&&n?r=d(e,"button",{className:`${Tt}-open`,attrs:{type:"button","data-ui-id":t.id}}):t.kind==="current"&&a.setAttribute("aria-current","page"),r!==a&&a.append(r),a._uiText=x(e,r),a}function du(e,t,n){t.items=su(n),t.current=String(n.current??""),t.complete=n.complete!==!1,t.message=String(n.message??""),t.moreLabel=String(n.moreLabel??"Earlier levels are not shown"),e.setAttribute("aria-label",String(n.label??"Breadcrumb"))}function uu(e,{onOpen:t}={}){let n=v(e);b(n);let a=g(),r=typeof t=="function",o=d(n,"nav",{className:Tt,attrs:{hidden:!0}}),i=d(n,"ol",{className:`${Tt}-list`});o.append(i),e.append(o);let s={items:[],current:"",complete:!0,message:"",moreLabel:""};return r&&a.on(i,"click",c=>{let l=c.target.closest?.(`.${Tt}-open`);if(!l||!i.contains(l))return;let u=l.getAttribute("data-ui-id");t(u,s.items.find(f=>f.id===u))}),{update(c={}){if(a.dead)return;du(o,s,c);let l=cu(s);o.hidden=l.length===0,U(i,l,{key:u=>u.key,create:u=>lu(n,u,r),update:(u,f)=>h(u._uiText,f.label)})},destroy(){a.destroy()&&o.remove()}}}function ee(e,t){let n=String(t??"").trim().toLowerCase();return n===""||String(e).toLowerCase().includes(n)}function tt(e,t){t!==e.target&&(e.target?.classList.remove("is-drop-target"),t?.classList.add("is-drop-target"),e.target=t)}var ke="cloudcanvas-ui-tree",Re='[role="treeitem"]',fu=Object.freeze({noMatches:"Nothing matches “{query}”"});function pu(e){let t=new Set(e.map(a=>a.id)),n=new Map([[null,[]]]);for(let a of e){let r=a.parentId===null||a.parentId===void 0?null:String(a.parentId),o=r!==null&&r!==a.id&&t.has(r)?r:null;n.has(o)||n.set(o,[]),n.get(o).push(a)}return n}function mu(e){let t=pu(e),n=new Set,a=r=>{for(let o of t.get(r)??[])n.add(o.id),a(o.id)};a(null);for(let r of e){if(n.has(r.id))continue;let o=t.get(String(r.parentId));o.splice(o.indexOf(r),1),t.get(null).push(r),n.add(r.id),a(r.id)}return t}function hu(e,t){let n=[],a=(r,o)=>{let i=e.get(r)??[];i.forEach((s,c)=>{let l=(e.get(s.id)??[]).length>0,u=l&&t.has(s.id);n.push({id:s.id,item:s,parentId:r,level:o,position:c+1,size:i.length,hasChildren:l,expanded:u}),u&&a(s.id,o+1)})};return a(null,1),n}function gu(e,t){let n=new Map;for(let[r,o]of t)for(let i of o)n.set(i.id,r);let a=new Set(e.rows.map(r=>r.id));for(let r=e.focusId;r!=null;r=n.get(r)??null)if(a.has(r))return r;return a.has(e.selectedId)?e.selectedId:e.rows[0]?.id??null}var bu=e=>e.trim()!=="";function vu(e){let t=d(e,"button",{className:`${ke}-row`,attrs:{type:"button",role:"treeitem",tabindex:"-1"}}),n=d(e,"span",{className:`${ke}-label`}),a=d(e,"span",{className:`${ke}-count`});return t.append(d(e,"span",{className:`${ke}-indent`,attrs:{"aria-hidden":"true"}}),d(e,"span",{className:`${ke}-twisty`,attrs:{"aria-hidden":"true"}}),n,a),t._uiText={label:x(e,n),count:x(e,a)},t._uiLabel=n,t._uiBadge=null,t}function xu(e,t){let n=e._uiBadge;e._uiBadge=Wt(n,e,t),e._uiBadge&&!n&&e.insertBefore(e.lastChild,e._uiText.count.parentNode)}function yu(e,t,n){let{item:a}=t,r=a.count!==void 0&&a.count!==null;e.setAttribute("data-ui-id",t.id),e.setAttribute("aria-level",String(t.level)),e.setAttribute("aria-posinset",String(t.position)),e.setAttribute("aria-setsize",String(t.size)),n.selectedId===null?e.removeAttribute("aria-selected"):e.setAttribute("aria-selected",String(t.id===n.selectedId)),t.hasChildren?e.setAttribute("aria-expanded",String(t.expanded)):e.removeAttribute("aria-expanded"),a.tone?e.setAttribute("data-tone",String(a.tone)):e.removeAttribute("data-tone"),e.style.setProperty("--tree-level",String(t.level-1)),e.classList.toggle("is-unmatched",!n.nothingMatches&&!ee(a.label??t.id,n.query)),h(e._uiText.label,a.label??t.id),h(e._uiText.count,r?a.count:""),e._uiText.count.parentNode.hidden=!r,xu(e,a.badge)}function Vo(e,t=null){for(let n of e)t!==null&&n.parentNode===t||(n._uiBadge?.destroy(),n._uiBadge=null)}var wu=e=>e._uiLabel.scrollWidth>e._uiLabel.clientWidth;function Xo(e){let t=Array.from(e.querySelectorAll(Re)),n=t.map(wu);t.forEach((a,r)=>{n[r]?a.setAttribute("title",a._uiLabel.textContent):a.removeAttribute("title")})}function ku(e){let t=e.doc.defaultView?.ResizeObserver;if(typeof t!="function")return;let n=new t(()=>{e.life.dead||Xo(e.root)});n.observe(e.root),e.life.add(()=>n.disconnect())}function wa(e,t,{focus:n}){let a=Array.from(e.root.querySelectorAll(Re)),r=a.find(o=>o.getAttribute("data-ui-id")===t)??null;e.state.focusId=t,C(a,r),n&&r?.focus()}function Au(e){let{doc:t,root:n,state:a}=e,r=n.contains(t.activeElement),o=Array.from(n.querySelectorAll(Re));U(n,a.rows,{key:i=>i.id,create:()=>vu(t),update:(i,s)=>yu(i,s,a)}),Vo(o,n),wa(e,a.focusId,{focus:r&&!n.contains(t.activeElement)}),Xo(n)}function Su(e,t,n){let a=n[t];if(e==="Enter")return{activate:a.id};if(e==="ArrowRight")return a.hasChildren?a.expanded?{focus:n[t+1].id}:{toggle:a.id,expanded:!0}:null;if(e==="ArrowLeft")return a.expanded?{toggle:a.id,expanded:!1}:a.parentId===null?null:{focus:a.parentId};let r=Q(e,t,n.length,{orientation:"vertical"});return r===null?null:{focus:n[r].id}}function $u(e){let{root:t,state:n,callbacks:a}=e,r=o=>{let i=o.target.closest?.(Re);return i&&t.contains(i)?n.rows.findIndex(c=>c.id===i.getAttribute("data-ui-id")):-1};e.life.on(t,"keydown",o=>{let i=r(o),s=i<0?null:Su(o.key,i,n.rows);s&&(o.preventDefault(),s.focus!==void 0?wa(e,s.focus,{focus:!0}):s.toggle!==void 0?a.onToggle?.(s.toggle,s.expanded):a.onActivate?.(s.activate))}),e.life.on(t,"click",o=>{let i=n.rows[r(o)];i&&(wa(e,i.id,{focus:!1}),i.hasChildren&&o.target.closest?.(`.${ke}-twisty`)?a.onToggle?.(i.id,!i.expanded):a.onActivate?.(i.id))})}function Tu(e){let{root:t,doc:n,callbacks:a}=e,r=null;t.setAttribute("data-movable",""),D(e.life,t,{selector:Re,onStart(o){r={id:o.getAttribute("data-ui-id"),row:o,target:null},o.classList.add("is-dragging")},onMove(o){if(!r)return;let i=n.elementFromPoint?.(o.x,o.y)?.closest?.(Re)??null;tt(r,i&&t.contains(i)&&i!==r.row?i:null)},onEnd(o){if(!r)return;let{id:i,row:s,target:c}=r;tt(r,null),r=null,s.classList.remove("is-dragging"),o&&c&&a.onMove(i,c.getAttribute("data-ui-id"))}})}function Iu(e,t={}){let n=v(e);b(n);let a=g(),r=d(n,"div",{className:ke,attrs:{role:"tree",[j]:!0}});e.append(r);let o=d(n,"p",{className:`${ke}-status`,attrs:{"aria-live":"polite"}});e.append(o);let i={...fu,...t.labels},s={doc:n,root:r,life:a,callbacks:t,state:{rows:[],focusId:null,selectedId:null,query:"",nothingMatches:!1}},c=x(n,o);return $u(s),ku(s),typeof t.onMove=="function"&&Tu(s),{update(l={}){if(a.dead)return;let u=mu(L(l.items??[],"tree")),f=l.selectedId??null;f!==null&&f!==s.state.selectedId&&(s.state.focusId=f),s.state.selectedId=f,s.state.query=String(l.query??""),s.state.nothingMatches=bu(s.state.query)&&!(l.items??[]).some(k=>ee(k.label??k.id,s.state.query)),h(c,s.state.nothingMatches?i.noMatches.replace("{query}",s.state.query.trim()):""),s.state.rows=hu(u,new Set((l.expanded??[]).map(String))),s.state.focusId=gu(s.state,u),r.setAttribute("aria-label",String(l.label??"Tree")),Au(s)},destroy(){a.destroy()&&(Vo(Array.from(r.querySelectorAll(Re))),r.remove(),o.remove())}}}var nn="cloudcanvas-ui-progress";function Yo(e){if(e==null||e==="")return null;let t=Number(e);return Number.isFinite(t)?t:null}function Mu(e){let t=Yo(e.max),n=t!==null&&t>0?t:1,a=Yo(e.value);return{max:n,value:a===null?null:N(a,0,n)}}function Nu(e){let t=v(e);b(t);let n=g(),a=d(t,"div",{className:nn}),r=d(t,"span",{className:`${nn}-label`,attrs:{id:M(nn)}}),o=x(t,r),i=d(t,"progress",{className:`${nn}-bar`,attrs:{"aria-labelledby":r.id}});return a.append(r,i),e.append(a),{update(s={}){if(n.dead)return;let c=String(s.label??"").trim();if(c==="")throw new TypeError("A progress bar needs a label");let{max:l,value:u}=Mu(s);h(o,c),i.setAttribute("max",String(l)),u===null?i.removeAttribute("value"):i.setAttribute("value",String(u))},destroy(){n.destroy()&&a.remove()}}}var Eu=new Set(["success","warning","danger","muted"]);function an(e,t){let n=d(e,"span",{className:t,attrs:{id:M(t),role:"status","aria-live":"polite","aria-atomic":"true"}});return{node:n,text:x(e,n)}}function rn(e,t){let n=String(t?.text??"").trim(),a=Eu.has(t?.tone)?t.tone:"muted";return n===""?e.node.removeAttribute("data-tone"):e.node.setAttribute("data-tone",a),e.node.setAttribute("aria-live",a==="danger"&&n!==""?"assertive":"polite"),h(e.text,n),n!==""}var Ae="cloudcanvas-ui-switch";function Lu(e){let t=d(e,"label",{className:Ae}),n=d(e,"span",{className:`${Ae}-text`}),a=d(e,"span",{className:`${Ae}-label`,attrs:{id:M(Ae)}}),r=an(e,`${Ae}-status`),o=d(e,"span",{className:`${Ae}-detail`,attrs:{id:M(`${Ae}-detail`)}}),i=d(e,"input",{className:`${Ae}-box`,attrs:{type:"checkbox",role:"switch"}});return n.append(a,r.node,o),t.append(n,i),{root:t,box:i,words:a,status:r,detail:o,texts:{words:x(e,a),detail:x(e,o)}}}function Du(e,t,n){let a=[t.detail?e.detail.id:null,n?e.status.node.id:null].filter(Boolean);a.length>0?e.box.setAttribute("aria-describedby",a.join(" ")):e.box.removeAttribute("aria-describedby")}function Cu(e,{onChange:t}={}){let n=v(e);b(n);let a=g(),r=Lu(n),{root:o,box:i}=r;e.append(o);let s=!1;return a.on(i,"change",()=>{let c=!!i.checked;i.checked=s,!a.dead&&!i.disabled&&t?.(c)}),{update(c={}){if(a.dead)return;let l=String(c.label??"").trim();if(l==="")throw new TypeError("A switch needs a label");s=!!c.checked,h(r.texts.words,l),h(r.texts.detail,String(c.detail??"")),r.detail.hidden=!c.detail,i.checked=s,i.disabled=!!c.disabled,i.setAttribute("aria-labelledby",r.words.id),i.setAttribute("aria-checked",String(s)),Du(r,c,rn(r.status,c.status))},destroy(){a.destroy()&&o.remove()}}}var _e="cloudcanvas-ui-select";function Ou(e){let t=d(e,"div",{className:_e}),n=d(e,"select",{className:`${xt} ${_e}-control`,attrs:{id:M(_e)}}),a=d(e,"label",{className:`${_e}-label`,attrs:{for:n.id}}),r=d(e,"p",{className:`${_e}-hint`,attrs:{id:M(`${_e}-hint`),hidden:!0}}),o=an(e,`${_e}-status`);return t.append(a,n,r,o.node),{root:t,control:n,label:a,hint:r,status:o,texts:{label:x(e,a),hint:x(e,r)}}}function Ru(e){if(!Array.isArray(e))throw new TypeError("A select needs options");let t=new Set;for(let n of e){let a=String(n?.value);if(n?.value===void 0||n?.value===null||t.has(a))throw new TypeError(`Missing or duplicate select value: ${a}`);t.add(a)}return e}function _u(e,t){return t.map(n=>{let a=d(e,"option",{text:n.label??n.value});return a.value=String(n.value),a.disabled=n.disabled===!0,a})}function zu(e,t,n){let a=JSON.stringify(n.map(r=>[String(r.value),String(r.label??r.value),r.disabled===!0]));a!==t.signature&&(t.control.replaceChildren(..._u(e,n)),t.signature=a),t.values=new Map(n.map(r=>[String(r.value),r.value]))}function Bu(e,t,n){let a=[t?e.hint.id:null,n?e.status.node.id:null].filter(Boolean);a.length>0?e.control.setAttribute("aria-describedby",a.join(" ")):e.control.removeAttribute("aria-describedby")}function Pu(e,t){let n=String(t.hint??"").trim();h(e.texts.hint,n),e.hint.hidden=n==="",Bu(e,n!=="",rn(e.status,t.status)),t.invalid===!0?(e.control.setAttribute("aria-invalid","true"),e.root.setAttribute("data-invalid","true")):(e.control.removeAttribute("aria-invalid"),e.root.removeAttribute("data-invalid"))}function Hu(e,{onChange:t}={}){let n=v(e);b(n);let a=g(),r=Ou(n),{root:o,control:i}=r,s={control:i,signature:null,values:new Map,shown:""};return e.append(o),a.on(i,"change",()=>{let c=i.value;i.value=s.shown,!a.dead&&!i.disabled&&t?.(s.values.has(c)?s.values.get(c):c)}),{update(c={}){if(a.dead)return;let l=String(c.label??"").trim();if(l==="")throw new TypeError("A select needs a label");zu(n,s,Ru(c.options)),h(r.texts.label,l),s.shown=String(c.value??""),i.value=s.shown,i.disabled=!!c.disabled,Pu(r,c)},destroy(){a.destroy()&&o.remove()}}}var ze="cloudcanvas-ui-chips",Uu=`.${ze}-chip`,on=`.${ze}-toggle`;function ju(e,{toggles:t,removes:n}){let a=d(e,"span",{className:`${ze}-chip`}),r=t?d(e,"button",{className:`${ze}-toggle`,attrs:{type:"button"}}):d(e,"span",{className:`${ze}-label`}),o=n?d(e,"button",{className:`${ze}-remove`,text:"×",attrs:{type:"button"}}):null;return a.append(r),o&&a.append(o),a._uiChip={face:r,text:x(e,r),remove:o},a}function Fu(e,t,n){let{face:a,text:r,remove:o}=e._uiChip,i=String(t.label??t.id);h(r,i),t.tone?e.setAttribute("data-tone",String(t.tone)):e.removeAttribute("data-tone"),n.toggles&&(a.setAttribute("data-ui-id",t.id),a.setAttribute("aria-pressed",String(n.single?t.id===n.state.value:t.pressed===!0))),o&&(o.setAttribute("data-ui-remove",t.id),o.setAttribute("aria-label",`${n.state.removeLabel} ${i}`),o.hidden=t.removable!==!0)}function Ku(e){let{doc:t,root:n,state:a}=e,r=t.activeElement,o=r?.closest?.(Uu)??null,i=o&&n.contains(o)?Array.from(n.children).indexOf(o):-1,s=U(n,a.items,{key:c=>c.id,create:()=>ju(t,e),update:(c,l)=>Fu(c,l,e)});if(i>=0&&!n.contains(t.activeElement)){let c=s.includes(o)?o:s[Math.min(i,s.length-1)],l=c?ae(c):[];(l.includes(r)?r:l[0])?.focus()}Gu(e)}function ka(e){return[...e.root.querySelectorAll(on)]}function Gu(e){if(!e.single||!e.toggles)return;let t=ka(e),n=t.find(r=>r===e.doc.activeElement),a=t.find(r=>r.getAttribute("aria-pressed")==="true");t.length>0&&C(t,n??a??t[0])}function qu(e){let{root:t,life:n}=e;n.on(t,"keydown",a=>{let r=a.target.closest?.(on);if(!r||!t.contains(r)||a.altKey||a.ctrlKey||a.metaKey)return;let o=ka(e),i=Q(a.key,o.indexOf(r),o.length,{orientation:"both",wrap:!0});i!==null&&(a.preventDefault(),C(o,o[i]),o[i].focus())}),n.on(t,"focusin",a=>{let r=a.target.closest?.(on);r&&t.contains(r)&&C(ka(e),r)})}function Wu(e,{onToggle:t,onRemove:n,onChange:a}){let{root:r,state:o}=e;e.life.on(r,"click",i=>{let s=i.target.closest?.("[data-ui-remove]");if(s&&r.contains(s)){s.hidden||n(s.getAttribute("data-ui-remove"));return}let c=i.target.closest?.(on);if(!c||!r.contains(c))return;let l=c.getAttribute("data-ui-id");e.single?l!==o.value&&a(l):t(l,o.items.find(u=>u.id===l)?.pressed!==!0)}),e.single&&qu(e)}function Vu(e,t={}){let n=v(e);b(n);let a=g(),r=d(n,"div",{className:ze,attrs:{role:"group"}});e.append(r);let o=t.single===!0,i={doc:n,root:r,life:a,single:o,toggles:typeof(o?t.onChange:t.onToggle)=="function",removes:!o&&typeof t.onRemove=="function",state:{items:[],removeLabel:"Remove",value:null}};return Wu(i,t),{update(s={}){a.dead||(i.state.items=L(s.items??[],"chip"),i.state.removeLabel=String(s.removeLabel??"Remove"),i.state.value=s.value??null,r.setAttribute("aria-label",String(s.label??"Chips")),Ku(i))},destroy(){a.destroy()&&r.remove()}}}var Be="cloudcanvas-ui-navbar";function Xu(e,t){let n=d(e,"li",{className:`${Be}-item`}),a=d(e,"button",{className:`${Be}-link`,attrs:{type:"button","data-ui-id":t}}),r=xe(e,`${Be}-icon`),o=d(e,"span",{className:`${Be}-label`});return a.append(r,o),n.append(a),{node:n,link:a,slot:r,text:x(e,o),badge:Vt(a)}}function Yu(e,t,n){let{doc:a,list:r,entries:o}=e,i=new Set(t.map(c=>c.id));for(let[c,l]of o)i.has(c)||(l.badge.destroy(),o.delete(c));let s=a.activeElement;le(r,t.map(c=>{o.has(c.id)||o.set(c.id,Xu(a,c.id));let l=o.get(c.id);return h(l.text,c.label??c.id),ye(l.slot,c.icon),c.title?l.link.setAttribute("title",String(c.title)):l.link.removeAttribute("title"),c.id===n?l.link.setAttribute("aria-current","page"):l.link.removeAttribute("aria-current"),l.badge.update(ta(c.badge)),l.node})),ce(r,s)}function Zu(e,{onSelect:t}={}){let n=v(e);b(n);let a=g(),r=d(n,"nav",{className:Be}),o=d(n,"ul",{className:`${Be}-list`,attrs:{role:"list"}});r.append(o),e.append(r);let i={doc:n,list:o,entries:new Map};return a.on(o,"click",s=>{let c=s.target.closest?.(`.${Be}-link`);c&&o.contains(c)&&t?.(c.getAttribute("data-ui-id"))}),a.add(()=>{for(let s of i.entries.values())s.badge.destroy()}),{update(s={}){if(a.dead)return;let c=L(s.items??[],"navbar");r.setAttribute("aria-label",String(s.label??"Navigation")),r.setAttribute("data-placement",s.placement==="bottom"?"bottom":"top"),Yu(i,c,s.activeId??null)},destroy(){a.destroy()&&r.remove()}}}var It="cloudcanvas-ui-empty",Qu=new Set(["empty","error","locked","loading"]);function Ju(e){if(e.kind===void 0||e.kind===null)return null;if(!Qu.has(e.kind))throw new TypeError(`Unknown empty-state kind: ${String(e.kind)}`);return e.kind}function Aa(e,t,n){let a=String(n??"").trim();return h(t,a),e.hidden=a==="",a!==""}function ef(e,{onAction:t}={}){let n=v(e);b(n);let a=g(),r=typeof t=="function",o=d(n,"div",{className:It}),i=xe(n,`${It}-icon`),s=d(n,"p",{className:`${It}-title`,attrs:{hidden:!0}}),c=d(n,"p",{className:`${It}-body`,attrs:{hidden:!0}}),l=S(n,{className:`${It}-action`,label:"",signal:a.signal,onClick:()=>t?.(),attrs:{hidden:!0}}),u={title:x(n,s),body:x(n,c)};return o.append(i,s,c,l),e.append(o),{update(f={}){if(a.dead)return;let k=Ju(f);ye(i,k??void 0),k?o.setAttribute("data-kind",k):o.removeAttribute("data-kind"),k==="loading"?o.setAttribute("aria-busy","true"):o.removeAttribute("aria-busy"),Aa(s,u.title,f.title),Aa(c,u.body,f.body);let $=Aa(l,l.firstChild,f.actionLabel);l.hidden=!(r&&$)},destroy(){a.destroy()&&o.remove()}}}var tf="cloudcanvas-ui-combobox";function nf(e,{onPick:t}={}){let n=v(e);b(n);let a=g(),r=d(n,"div",{className:tf,attrs:{hidden:!0}});e.after(r);let o={options:[]},i=xa(r,{onActivate:c=>t?.(c,o.options.find(l=>l.id===c))}),s=i.attachInput(e);return a.on(r,"mousedown",c=>c.preventDefault()),a.add(()=>{s(),i.destroy(),r.remove()}),{update(c={}){if(a.dead)return;let l=c.open===!0?c.options??[]:[];i.update({label:c.label??"Suggestions",items:l}),o.options=l,r.hidden=l.length===0},destroy(){a.destroy()}}}var Mt="cloudcanvas-ui-toast",af=new Set(["info","success","warning","danger"]),rf=1500,of=2,Sa=new WeakMap;function sf(e,t,n){let a=Sa.get(e)??new Map;Sa.set(e,a);let r=a.get(n)??{node:d(e,"section",{className:`${Mt}s`,attrs:{"aria-label":n}}),holders:0,count:0};return a.set(n,r),r.holders+=1,r.node.isConnected||t.append(r.node),r}function cf(e,t,n){n.holders-=1,!(n.holders>0)&&(n.node.remove(),Sa.get(e).delete(t))}function lf(e,t,n,a,r){let o=d(e,"div",{className:Mt,attrs:{role:n.tone==="danger"?"alert":"status","data-tone":n.tone,"data-ui-id":n.id}});o.append(d(e,"span",{className:`${Mt}-message`,text:n.message}));for(let i of n.actions)o.append(S(e,{className:`${Mt}-action`,label:i.label,signal:t.signal,attrs:{"data-ui-action":i.id},onClick:()=>r.take(n.id,i)}));return o.append(S(e,{className:`${Mt}-dismiss`,label:"×",ariaLabel:a.dismiss,signal:t.signal,onClick:()=>r.close(n.id,"dismiss")})),o}function df(e){if(typeof e.run!="function"||!String(e.label??"").trim())throw new TypeError("A toast action needs a label and a run function");return[{id:null,label:String(e.label),run:e.run}]}function uf(e,t,n){if(e.action&&e.actions)throw new TypeError("A toast takes action or actions, not both");if(e.action)return df(e.action);let a=L(e.actions??[],"toast action");if(a.length>of)throw new TypeError("A toast takes at most two actions");return a.map(r=>{if(!String(r.label??"").trim())throw new TypeError(`The toast action ${r.id} needs a label`);return{id:r.id,label:String(r.label),run:()=>n?.(t,r.id)}})}function ff(e,t,n,a){let r=String(e?.message??"").trim();if(r==="")throw new TypeError("A toast needs a message");let o=af.has(e.tone)?e.tone:"info",i=Number.isFinite(e.timeout)&&e.timeout>=0?e.timeout:n;return{id:t,message:r,tone:o,actions:uf(e,t,a),timeout:i}}function Zo(e,t,n){if(t.cancel?.(),t.cancel=null,t.timeout===0||t.paused)return;let a=Math.max(t.remaining??t.timeout,t.remaining===void 0?0:rf);t.deadline=Date.now()+a,t.cancel=e.later(()=>n(t.id,"timeout"),a)}function pf(e,t,n,a){let r=()=>{n.paused||(n.paused=!0,n.deadline&&(n.remaining=Math.max(0,n.deadline-Date.now())),n.cancel?.(),n.cancel=null)},o=()=>{!n.paused||t.matches(":hover")||t.contains(t.ownerDocument.activeElement)||(n.paused=!1,Zo(e,n,a))};e.on(t,"pointerenter",r),e.on(t,"focusin",r),e.on(t,"pointerleave",o),e.on(t,"focusout",()=>queueMicrotask(o)),e.on(t,"keydown",i=>{i.key==="Escape"&&(i.preventDefault(),a(n.id,"escape"))})}function mf(e,{max:t=3,timeout:n=6e3,labels:a={},onAction:r,onClose:o}={}){let i=v(e);b(i);let s=g(),c={region:a.region??"Notifications",dismiss:a.dismiss??"Dismiss"},l=sf(i,e,c.region),u=new Map,f=($,E="api")=>{let Ne=u.get($);return Ne?(Ne.cancel?.(),u.delete($),Ne.node.remove(),o?.($,E),!0):!1},k=($,E)=>{if(u.has($))try{E.run()}finally{f($,"action")}};return{show($){if(s.dead)return null;let E=ff($,`toast-${l.count+1}`,n,r);for(l.count+=1,E.node=lf(i,s,E,c,{close:f,take:k}),u.set(E.id,E),l.node.isConnected||e.append(l.node),l.node.append(E.node),pf(s,E.node,E,f),Zo(s,E,f);u.size>Math.max(1,t);)f(u.keys().next().value,"max");return E.id},dismiss:$=>f($,"api"),clear(){for(let $ of[...u.keys()])f($,"clear")},destroy(){if(s.destroy()){for(let $ of u.values())$.node.remove();u.clear(),cf(i,c.region,l)}}}}var $a=16e3,Qo=Object.freeze({listening:"Listening. Stop when you are done.",denied:"Voice input is unavailable or was denied. You can still type.",failed:"Voice input could not start. You can still type."});function Nt(e){let t=e.device;if(e.device=null,e.sequence+=1,!!t){t.onresult=null,t.onerror=null,t.onend=null;try{t.abort()}catch{}}}function hf(e,t,n){let a=()=>!e.dead&&n===e.sequence&&!e.disabled;t.continuous=!1,t.interimResults=!0,t.maxAlternatives=1,t.onresult=r=>{a()&&(e.text=Array.from(r.results).map(o=>o[0]?.transcript??"").join(" ").slice(0,16e3),e.emit())},t.onend=()=>{a()&&(e.listening=!1,e.emit(),e.onEnd?.())},t.onerror=()=>{a()&&(Nt(e),e.listening=!1,e.message=e.messages.denied,e.emit())}}function gf(e,t){if(!t||e.dead||e.disabled||e.listening||!e.createRecognition)return;Nt(e);let n=e.sequence;e.text="",e.message=e.messages.listening,e.listening=!0;try{let a=e.createRecognition();e.device=a,hf(e,a,n),a.start()}catch{Nt(e),e.listening=!1,e.message=e.messages.failed}e.emit()}function bf(e,{contextKey:t,disabled:n=!1}={},a){if(e.dead)return;let r=t!==e.contextKey||n&&!e.disabled;e.contextKey=t,e.disabled=n,r?a():e.emit()}function Ta({createRecognition:e,onApply:t,onEnd:n,messages:a={}}={}){let r=new Set,o={createRecognition:e,onEnd:n,device:null,sequence:0,dead:!1,disabled:!1,listening:!1,text:"",message:"",messages:{...Qo,...a}},i=()=>({supported:!!e,listening:o.listening,text:o.text,message:o.message,disabled:o.disabled});o.emit=()=>{if(!o.dead)for(let c of r)c(i())};let s=()=>{Nt(o),o.listening=!1,o.text="",o.message="",o.emit()};return{get state(){return i()},start:c=>gf(o,c),stop(){try{o.device?.stop()}catch{s()}},edit(c){o.dead||o.disabled||o.listening||(o.text=String(c).slice(0,16e3),o.emit())},apply(){if(o.dead||o.disabled||o.listening||!o.text.trim())return;let c=o.text.trim();s(),t?.(c)},update:c=>bf(o,c,s),cancel:s,subscribe(c){return r.add(c),c(i()),()=>r.delete(c)},destroy(){o.dead||(o.dead=!0,Nt(o),o.text="",r.clear())}}}var te="cloudcanvas-ui-voice",ei=Object.freeze({voice:"Voice",stop:"Stop",allow:"Allow and start",decline:"Not now",add:"Add",discard:"Discard",preview:"Voice draft",consent:"Voice uses your browser’s speech service, which may process audio online. Nothing is sent or saved until you choose to."});function vf(e,t){let n=d(e,"div",{className:te}),a=S(e,{className:`${te}-mic`,label:t.voice,attrs:{"aria-pressed":"false"}}),r=d(e,"div",{className:`${te}-consent`,attrs:{hidden:!0}}),o=d(e,"p",{className:`${te}-consent-text`,text:t.consent}),i=S(e,{className:`${te}-allow is-primary`,label:t.allow}),s=S(e,{className:`${te}-decline`,label:t.decline});r.append(o,i,s);let c=d(e,"p",{className:`${te}-status`,attrs:{role:"status"}}),l=x(e,c),u=d(e,"div",{className:`${te}-review`,attrs:{hidden:!0}}),f=Le(e,{type:"textarea",label:t.preview,className:`${te}-preview`});f.maxLength=16e3;let k=S(e,{className:`${te}-add is-primary`,label:t.add}),$=S(e,{className:`${te}-discard`,label:t.discard});return u.append(f,k,$),n.append(a,r,c,u),{root:n,mic:a,consent:r,allow:i,decline:s,statusText:l,review:u,preview:f,add:k,discard:$}}function Jo(e,t,n,a){e.root.hidden=!t.supported,e.mic.disabled=t.disabled,e.mic.setAttribute("aria-pressed",String(t.listening)),h(e.mic.firstChild,t.listening?n.stop:n.voice),e.root.classList.toggle("is-listening",t.listening),e.consent.hidden=!a.asking||t.listening||t.disabled;let r=a.review&&!t.listening&&t.text.trim()!=="";e.review.hidden=!r,e.preview.value!==t.text&&(e.preview.value=t.text),e.add.disabled=t.disabled||!r,h(e.statusText,t.message)}function xf(e,t,n,a){e.on(t.mic,"click",()=>{if(n.state.listening){n.stop();return}if(a.consented){n.start(!0);return}a.asking=!0,a.rerender(),t.allow.focus()}),e.on(t.allow,"click",()=>{a.consented=!0,a.asking=!1,n.start(!0),t.mic.focus()}),e.on(t.decline,"click",()=>{a.asking=!1,a.rerender(),t.mic.focus()}),e.on(t.preview,"input",()=>n.edit(t.preview.value)),e.on(t.add,"click",()=>n.apply()),e.on(t.discard,"click",()=>n.cancel())}function yf(e,t){if(t)return t;let n=e.defaultView??globalThis,a=n.SpeechRecognition??n.webkitSpeechRecognition;return a?()=>new a:void 0}function Ia(e,{onApply:t,createRecognition:n,review:a=!1,labels:r={},messages:o}={}){let i=v(e);b(i);let s=g(),c={...ei,...r},l=vf(i,c);e.append(l.root);let u={review:a,consented:!1,asking:!1,contextKey:void 0,disabled:!1,rerender:null},f=Ta({onApply:t,messages:o,createRecognition:yf(i,n),onEnd:()=>{u.review||f.apply()}});u.rerender=()=>Jo(l,f.state,c,u),s.add(f.subscribe($=>Jo(l,$,c,u))),s.add(()=>f.destroy()),xf(s,l,f,u);let k=i.defaultView;return k?.addEventListener&&s.on(k,"offline",()=>f.cancel()),s.on(i,"visibilitychange",()=>{i.hidden&&f.cancel()}),{update($={}){if(s.dead)return;let E=$.disabled===!0;($.contextKey!==u.contextKey||E&&!u.disabled)&&(u.consented=!1,u.asking=!1),u.contextKey=$.contextKey,u.disabled=E,f.update({contextKey:$.contextKey,disabled:E})},cancel(){s.dead||f.cancel()},destroy(){s.destroy()&&l.root.remove()}}}var nt="cloudcanvas-ui-composer";function wf(e,t){let n=d(e,"div",{className:nt}),a=Le(e,{type:"textarea",label:"Compose",className:`${nt}-input`});a.maxLength=t;let r=d(e,"div",{className:`${nt}-actions`}),o=d(e,"div",{className:`${nt}-voice`}),i=S(e,{className:`${nt}-cancel`,label:"Cancel"}),s=S(e,{className:`${nt}-submit is-primary`,label:"Send"});return r.append(o,i,s),n.append(a,r),{root:n,field:a,voiceSlot:o,cancel:i,submit:s}}function Pe(e,t){let n=t.disabled||t.pending||t.inFlight;e.field.disabled=t.disabled,e.field.readOnly=t.pending||t.inFlight,e.submit.disabled=n||e.field.value.trim()==="",e.cancel.disabled=n,e.root.classList.toggle("is-pending",t.pending||t.inFlight),t.voice?.update({contextKey:t.contextKey,disabled:n})}function sn(e,t,n,a){t.inFlight=!1,a.ok&&a.value!==!1?n.clear():Pe(e,t),a.ok||(t.onError??globalThis.reportError??console.error)(a.error)}function ti(e,t,n){let a=e.field.value.trim();if(a===""||t.disabled||t.pending||t.inFlight||t.composing)return;let r;try{r=t.onSubmit?.(a)}catch(o){sn(e,t,n,{ok:!1,error:o});return}if(typeof r?.then!="function"){sn(e,t,n,{ok:!0,value:r});return}t.inFlight=!0,Pe(e,t),r.then(o=>{t.life.dead||sn(e,t,n,{ok:!0,value:o})},o=>{t.life.dead||sn(e,t,n,{ok:!1,error:o})})}function kf(e,t,n,a){e.on(t.field,"input",()=>{Pe(t,n),n.onChange?.(t.field.value)}),e.on(t.field,"compositionstart",()=>{n.composing=!0}),e.on(t.field,"compositionend",()=>{n.composing=!1}),e.on(t.field,"keydown",r=>{r.key!=="Enter"||!(r.ctrlKey||r.metaKey)||r.isComposing||(r.preventDefault(),ti(t,n,a))}),e.on(t.submit,"click",()=>ti(t,n,a)),e.on(t.cancel,"click",()=>{n.disabled||n.pending||n.inFlight||(a.clear(),n.onCancel?.())})}function Af(e,t,n){if(!n)return null;let a=n===!0?{}:n;return Ia(e.voiceSlot,{...a,onApply:r=>{if(t.life.dead||t.disabled||t.pending||t.inFlight)return;let o=e.field.value.trimEnd();e.field.value=o?`${o}
${r}`:r,Pe(e,t),t.onChange?.(e.field.value)}})}function Sf(e,t,n){n.contextKey!==t.contextKey?(t.contextKey=n.contextKey,e.field.value=String(n.text??""),t.lastText=n.text):Object.hasOwn(n,"text")&&n.text!==t.lastText&&(e.field.value=String(n.text??""),t.lastText=n.text),t.pending=n.pending===!0,t.disabled=n.disabled===!0,e.field.setAttribute("aria-label",String(n.label??"Compose")),e.field.placeholder=String(n.placeholder??""),h(e.submit.firstChild,n.submitLabel??"Send"),h(e.cancel.firstChild,n.cancelLabel??"Cancel"),e.cancel.hidden=n.showCancel===!1}function $f(e,t={}){let n=v(e);b(n);let a=g(),r=wf(n,t.maxLength??16e3);e.append(r.root);let o={life:a,onChange:t.onChange,onSubmit:t.onSubmit,onCancel:t.onCancel,onError:t.onError,pending:!1,disabled:!1,inFlight:!1,composing:!1,contextKey:void 0,lastText:void 0,voice:null},i={update(s={}){a.dead||(Sf(r,o,s),Pe(r,o))},clear(){a.dead||(r.field.value="",o.voice?.cancel(),Pe(r,o),o.onChange?.(""))},focus(){a.dead||r.field.focus()},destroy(){a.destroy()&&r.root.remove()}};return o.voice=Af(r,o,t.voice),o.voice&&a.add(()=>o.voice.destroy()),kf(a,r,o,i),Pe(r,o),i}var Na="http://www.w3.org/1998/Math/MathML",ni="cloudcanvas-ui-math",ri="cloudcanvas-ui-math-styles",Et=null,Ma=null;function oi(){return Ma??=import("./math-engine-WRZ7PO3C.js").then(e=>(Et=e,!0),e=>(Ma=null,(globalThis.reportError??console.error)(e),!1)),Ma}function ii(e,t,n){let a=e.createElementNS(Na,t);return a.append(e.createTextNode(n)),a}function ai(e,t,n){let a=e.ownerDocument,r=b(a);Xn(a,ri,Et.TEMML_SHEET,{nonce:r?.nonce||r?.getAttribute("nonce")});try{Et.temml.render(t,e,{displayMode:n,throwOnError:!0})}catch(o){o instanceof Et.temml.ParseError||(globalThis.reportError??console.error)(o);let i=a.createElementNS(Na,"merror");i.append(ii(a,"mtext",t)),e.replaceChildren(i)}}function Lt(e,{display:t=!1,doc:n=globalThis.document}={}){let a=String(e??""),r=t===!0,o=n.createElementNS(Na,"math");return o.setAttribute("class",r?`${ni} tml-display`:ni),r&&o.setAttribute("display","block"),o.setAttribute("alttext",a),b(n),Et?(ai(o,a,r),o):(o.append(ii(n,"mtext",a)),oi().then(i=>{i&&ai(o,a,r)}),o)}var Tf=new Set(["http","https","mailto","tel"]),If=/^([a-z][a-z0-9+.-]*):/i,Mf=/[\u0000- \u007F-\u009F]/g,cn=/[\p{L}\p{N}_]/u,Nf=/[.,;:!?)\]'"]+$/,Ef=/^@([\p{L}\p{N}_][\p{L}\p{N}_.-]{0,63})/u,Lf=1e3,Df=4;function dn(e,{allowRelative:t=!0}={}){let n=String(e??"").trim();if(n===""||n.length>2048)return null;let a=n.replace(Mf,""),r=If.exec(a);if(r){let o=r[1].toLowerCase();return!Tf.has(o)||a!==n.replace(/\s/g,"")?null:{href:n,external:o==="http"||o==="https"}}return!t||a.startsWith("//")||a.startsWith("\\")||a!==n?null:{href:n,external:!1}}function Cf(e){let t=new Map;return(n,a)=>{let r=t.get(n);if(r!==void 0&&(r===-1||r>=a))return r;let o=e.indexOf(n,a);return t.set(n,o),o}}function ln(e,t,n,a,r){let o=dn(a,e);if(!o){t.append(e.doc.createTextNode(n));return}let i=e.doc.createElement("a");i.setAttribute("href",o.href),i.setAttribute("rel","noopener noreferrer nofollow"),o.external&&e.externalTarget!==!1&&i.setAttribute("target","_blank"),r&&i.setAttribute("title",r),i.append(e.doc.createTextNode(n)),t.append(i)}function Of(e,t){let n=0,a=Math.min(e.length,t+2048);for(let r=t;r<a;r+=1){let o=e[r];if(o===`
`)return-1;if(o==="(")n+=1;else{if(o===")"&&n===0)return r;o===")"&&(n-=1)}}return-1}function Rf(e,t,n){let a=n("](",t+1);if(a===-1||a-t>Lf||e.slice(t+1,a).includes(`
`))return null;let r=Of(e,a+2);if(r===-1)return null;let o=e.slice(a+2,r).trim(),i=/^(\S+)\s+"([^"]*)"$/.exec(o);return{label:e.slice(t+1,a),target:i?i[1]:o,title:i?.[2]??"",next:r+1}}function _f(e,t){if(t>0&&cn.test(e[t-1]))return null;let n=e.slice(t,t+8).toLowerCase();if(!n.startsWith("http://")&&!n.startsWith("https://"))return null;let a=t;for(;a<e.length&&!/\s|</.test(e[a]);)a+=1;let r=e.slice(t,a).replace(Nf,"");return r.length>8?{url:r,next:t+r.length}:null}function zf(e,t,n){if(!e.mentions||n>0&&cn.test(t[n-1]))return null;let a=Ef.exec(t.slice(n,n+66));if(!a)return null;let r=a[1].replace(/[.-]+$/,""),o=e.mentions(r);return o?{handle:r,resolved:o,next:n+1+r.length}:null}function Bf(e,t,{handle:n,resolved:a}){let r=String(a.label??`@${n}`);if(a.href&&dn(a.href,e)){ln(e,t,r,a.href,"");return}let o=e.doc.createElement("span");o.className="cloudcanvas-ui-markdown-mention",o.setAttribute("data-mention",n),o.append(e.doc.createTextNode(r)),t.append(o)}var Pf=Object.freeze([["**","strong"],["__","strong"],["~~","del"],["*","em"],["_","em"]]);function Hf(e,t,n){for(let[a,r]of Pf){if(!e.startsWith(a,t))continue;if(a[0]==="_"&&t>0&&cn.test(e[t-1]))return null;let o=t+a.length,i=n(a,o+1);if(!(i===-1||/\s/.test(e[o]??" ")||/\s/.test(e[i-1]))&&!(a[0]==="_"&&cn.test(e[i+a.length]??"")))return{tag:r,inner:e.slice(o,i),next:i+a.length}}return null}function si(e,t){let n=0;for(;t-n>0&&e[t-n-1]==="\\";)n+=1;return n%2===1}function Uf(e,t,n){if(/\s/.test(e[t+1]??" "))return null;let a=n("$",t+1);for(;a!==-1&&si(e,a);)a=n("$",a+1);return a===-1||e[a+1]==="$"||/\s/.test(e[a-1])||/\d/.test(e[a+1]??"")?null:{tex:e.slice(t+1,a),display:!1,next:a+1}}function jf(e,t,n){if(e[t]==="\\"){let r={"(":"\\)","[":"\\]"}[e[t+1]],o=r?n(r,t+2):-1;return o>t+2?{tex:e.slice(t+2,o),display:r==="\\]",next:o+2}:null}if(e[t+1]!=="$")return Uf(e,t,n);let a=n("$$",t+2);return a>t+2&&!si(e,a)?{tex:e.slice(t+2,a),display:!0,next:a+2}:null}function Ff(e,t,n,a,r){if(!e.math||t[n]!=="$"&&t[n]!=="\\")return-1;if(t[n]==="\\"&&t[n+1]==="$")return a.append(e.doc.createTextNode("$")),n+2;let o=jf(t,n,r);return o?(a.append(Lt(o.tex,{display:o.display,doc:e.doc})),o.next):-1}function Kf(e,t,n,a,r,o){let i=Ff(e,t,n,a,o);if(i!==-1)return i;let s=t[n];if(s==="\\"&&n+1<t.length&&/[\\`*_~[\]()@<>#!-]/.test(t[n+1]))return a.append(e.doc.createTextNode(t[n+1])),n+2;if(s==="`"){let c=o("`",n+1);if(c===-1)return-1;let l=e.doc.createElement("code");return l.append(e.doc.createTextNode(t.slice(n+1,c))),a.append(l),c+1}if(s==="["){let c=Rf(t,n,o);return c?(ln(e,a,c.label,c.target,c.title),c.next):-1}if(s==="<"&&/^<https?:\/\/[^\s>]+>/i.test(t.slice(n,n+2050))){let c=t.indexOf(">",n);return ln(e,a,t.slice(n+1,c),t.slice(n+1,c),""),c+1}return Gf(e,t,n,a,r,o)}function Gf(e,t,n,a,r,o){let i=t[n];if(i==="h"||i==="H"){let l=_f(t,n);return l?(ln(e,a,l.url,l.url,""),l.next):-1}if(i==="@"){let l=zf(e,t,n);return l?(Bf(e,a,l),l.next):-1}if(r>=Df||!"*_~".includes(i))return-1;let s=Hf(t,n,o);if(!s)return-1;let c=e.doc.createElement(s.tag);return at(e,s.inner,c,r+1),a.append(c),s.next}var ci="\\`[<hH@*_~",qf=`${ci}$`;function at(e,t,n,a=0){let r=Cf(t),o=e.math?qf:ci,i="",s=0;for(;s<t.length;){let c=o.includes(t[s])?e.doc.createDocumentFragment():null,l=c?Kf(e,t,s,c,a,r):-1;if(l===-1){i+=t[s],s+=1;continue}i&&n.append(e.doc.createTextNode(i)),i="",n.append(c),s=l}i&&n.append(e.doc.createTextNode(i))}var Dt="cloudcanvas-ui-markdown",Wf=6,Ea=/^ {0,3}(`{3,}|~{3,})\s*([\w+-]*)\s*$/,li=/^ {0,3}(#{1,6})\s+(.*?)\s*#*\s*$/,di=/^ {0,3}([-*_])(\s*\1){2,}\s*$/,un=/^ {0,3}>\s?/,He=/^(\s*)([-*+]|\d{1,9}[.)])\s+(.*)$/,Vf=/^\[([ xX])\]\s+(.*)$/,ui=/^ {0,3}(\$\$|\\\[)\s*$/,fi=/^ {0,3}(?:\$\$((?:(?!\$\$).)+)\$\$|\\\[((?:(?!\\\]).)+)\\\])\s*$/,Xf={$$:/^ {0,3}\$\$\s*$/,"\\[":/^ {0,3}\\\]\s*$/};function pi(e,t){return e.math&&(ui.test(t)||fi.test(t))}function mi(e,t){return Ea.test(t)||li.test(t)||di.test(t)||un.test(t)||He.test(t)||pi(e,t)}function rt(e){return e.length-e.trimStart().length}function Yf(e,t,n,a){let r=Ea.exec(t[n]),o=n+1;for(;o<t.length&&!t[o].trim().startsWith(r[1]);)o+=1;let i=e.doc.createElement("pre"),s=e.doc.createElement("code");return r[2]&&s.setAttribute("data-language",r[2]),s.append(e.doc.createTextNode(t.slice(n+1,o).join(`
`))),i.append(s),a.append(i),Math.min(o+1,t.length)}function Zf(e,t,n,a){let r=fi.exec(t[n]),o=r?r[1]??r[2]:"",i=n+1;if(!r){let c=Xf[ui.exec(t[n])[1]];for(;i<t.length&&!c.test(t[i]);)i+=1;o=t.slice(n+1,i).join(`
`),i=Math.min(i+1,t.length)}let s=d(e.doc,"div",{className:`${Dt}-math`});return s.append(Lt(o.trim(),{display:!0,doc:e.doc})),a.append(s),i}function Qf(e,t,n,a,r,o){let i=n;for(;i<t.length&&un.test(t[i]);)i+=1;let s=e.doc.createElement("blockquote");return La(e,t.slice(n,i).map(c=>c.replace(un,"")),s,r+1,o+n),a.append(s),i}function Jf(e,t,n,a){let r=n;for(;r<t.length&&t[r].trim()!==""&&(r===n||!mi(e,t[r]));)r+=1;let o=e.doc.createElement("p");return t.slice(n,r).forEach((i,s)=>{s>0&&o.append(e.doc.createElement("br")),at(e,i.trim(),o)}),a.append(o),r}function ep(e,t){let n=rt(e[t]),a=/\d/.test(He.exec(e[t])[2]),r=t+1;for(;r<e.length;){let o=e[r],i=He.exec(o);if(i&&rt(o)===n&&/\d/.test(i[2])===a){r+=1;continue}if(o.trim()===""&&r+1<e.length&&rt(e[r+1])>n){r+=1;continue}if(o.trim()!==""&&rt(o)>n){r+=1;continue}break}return{base:n,ordered:a,end:r}}function tp(e,t,n){let a=e.doc.createElement("input");return a.type="checkbox",a.checked=t,a.className=`${Dt}-task`,a.setAttribute("data-line",String(n)),a.disabled=!e.tasks,a}function np(e,t,n,a,r,o,i){let s=e.doc.createElement("li"),c=He.exec(t[n])[3],l=Vf.exec(c),u=[l?l[2]:c,...t.slice(n+1,a).map(f=>f.slice(Math.min(rt(f),i+2)))];if(l){s.className=`${Dt}-task-item`;let f=e.doc.createElement("label");f.append(tp(e,l[1]!==" ",o+n),e.doc.createTextNode(" ")),at(e,u[0],f),s.append(f),u.shift()}return u.length===1&&!mi(e,u[0])?at(e,u[0].trim(),s):u.length>0&&La(e,u,s,r+1,o+n+(l?1:0)),s}function ap(e,t,n,a,r,o){let{base:i,ordered:s,end:c}=ep(t,n),l=e.doc.createElement(s?"ol":"ul"),u=Number.parseInt(He.exec(t[n])[2],10);s&&u!==1&&l.setAttribute("start",String(u));let f=n;for(let k=n+1;k<=c;k+=1){let $=k<c?He.exec(t[k]):null;(k===c||$&&rt(t[k])===i)&&(l.append(np(e,t,f,k,r,o,i)),f=k)}return a.append(l),c}function rp(e,t,n,a,r,o){let i=t[n];if(Ea.test(i))return Yf(e,t,n,a);if(pi(e,i))return Zf(e,t,n,a);let s=li.exec(i);if(s){let c=Math.min(6,s[1].length+e.headingOffset),l=d(e.doc,`h${c}`);return at(e,s[2],l),a.append(l),n+1}return di.test(i)?(a.append(e.doc.createElement("hr")),n+1):un.test(i)?Qf(e,t,n,a,r,o):He.test(i)?ap(e,t,n,a,r,o):Jf(e,t,n,a)}function La(e,t,n,a,r){if(a>Wf){n.append(e.doc.createTextNode(t.join(`
`)));return}let o=0;for(;o<t.length;){if(t[o].trim()===""){o+=1;continue}o=rp(e,t,o,n,a,r)}}function hi(e,t={}){let n=t.doc??globalThis.document,a=String(e??"").slice(0,t.maxLength??1e5).replace(/\r\n?/g,`
`),r={doc:n,mentions:t.mentions,allowRelative:t.allowRelativeLinks!==!1,externalTarget:t.externalTarget,headingOffset:Math.max(0,t.headingOffset??0),tasks:t.tasks===!0,math:t.math===!0},o=n.createDocumentFragment();return La(r,a.split(`
`),o,0,0),o}function op(e,t,n){let a=String(e??"").split(`
`),r=/^(\s*(?:[-*+]|\d{1,9}[.)])\s+\[)([ xX])(\].*)$/.exec(a[t]??"");return r?(a[t]=`${r[1]}${n?"x":" "}${r[3]}`,a.join(`
`)):String(e??"")}function ip(e,t={}){let n=v(e);b(n);let a=g(),r=d(n,"div",{className:Dt});e.append(r);let o=null;return a.on(r,"change",i=>{let s=i.target.closest?.(`.${Dt}-task`);s&&t.onTaskToggle?.(Number(s.getAttribute("data-line")),s.checked)}),{update(i={}){a.dead||i.source===o||(o=i.source??"",r.replaceChildren(hi(o,{...t,doc:n,tasks:typeof t.onTaskToggle=="function"})))},destroy(){a.destroy()&&r.remove()}}}var fn="cloudcanvas-ui-sticky-scroll",sp=48,bi=Object.freeze({jump:"Jump to bottom"});function gi(e,t){return e.scrollHeight-e.scrollTop-e.clientHeight<=t}function cp(e,t,n,a){let{viewport:r,jump:o}=t,i=a.thresholdPx??sp,s=()=>{o.hidden=!n.showJump||n.stuck},c=f=>{n.stuck!==f&&(n.stuck=f,a.onStickChange?.(f)),s()},l=()=>{r.scrollTop=r.scrollHeight,n.top=r.scrollTop,c(!0)},u=()=>{n.autoStick&&n.stuck?l():c(gi(r,i))};if(e.on(r,"scroll",()=>{let f=r.scrollTop;gi(r,i)?c(!0):f<n.top&&c(!1),n.top=f},{passive:!0}),typeof ResizeObserver=="function"){let f=new ResizeObserver(()=>u());f.observe(t.content),e.add(()=>f.disconnect())}return{sync:s,stickToBottom:l,notifyGrowth:u}}function lp(e,t={}){let n=v(e);b(n);let a=g(),r=d(n,"div",{className:fn}),o=d(n,"div",{className:`${fn}-viewport`,attrs:{tabindex:"0"}}),i=d(n,"div",{className:`${fn}-content`}),s=S(n,{label:bi.jump,className:`${fn}-jump`});s.hidden=!0,o.append(i),r.append(o,s),e.append(r);let c={stuck:!0,autoStick:!0,showJump:!0,top:0},l=cp(a,{viewport:o,content:i,jump:s},c,t);return a.on(s,"click",()=>l.stickToBottom()),{root:r,content:i,isAtBottom:()=>c.stuck,stickToBottom(){a.dead||l.stickToBottom()},notifyGrowth(){a.dead||l.notifyGrowth()},update(u={}){a.dead||(u.autoStick!==void 0&&(c.autoStick=!!u.autoStick),u.showJumpButton!==void 0&&(c.showJump=!!u.showJumpButton),u.jumpLabel&&h(s.firstChild,u.jumpLabel),l.sync())},destroy(){a.destroy()&&r.remove()}}}var xi="cloudcanvas-ui-spinner",Da=16,vi="Loading";function dp(e){let t=y(e,"svg",{class:`${xi}-ring`,width:Da,height:Da,viewBox:"0 0 24 24",fill:"none","aria-hidden":"true"});return t.append(y(e,"circle",{cx:12,cy:12,r:9,stroke:"currentColor","stroke-opacity":.22,"stroke-width":2.5}),y(e,"path",{d:"M21 12a9 9 0 0 0-9-9",stroke:"currentColor","stroke-width":2.5,"stroke-linecap":"round"})),t}function up(e){let t=v(e);b(t);let n=g(),a=d(t,"span",{className:xi,attrs:{role:"status"}}),r=dp(t),o=d(t,"span",{className:ie}),i=x(t,o,vi);return a.append(r,o),e.append(a),{update(s={}){if(n.dead)return;let c=String(Number(s.size)>0?Number(s.size):Da);r.setAttribute("width",c),r.setAttribute("height",c),h(i,String(s.label??"").trim()||vi),a.hidden=s.hidden===!0},destroy(){n.destroy()&&a.remove()}}}var pn=".cloudcanvas-ui-kanban-card";function hn(e){return Array.from(e.lane.querySelectorAll(pn))}function gn(e,t){for(let n of e.model.columns){let a=n.cards.findIndex(r=>r.id===t);if(a!==-1)return{columnId:n.id,index:a}}return null}function bn(e,t,{move:n}){let a=hn(e),r=a.find(o=>o.getAttribute("data-ui-id")===t)??null;e.state.focusId=r?t:null,C(a,r??a[0]??null),n&&r?.focus()}function wi(e,t){for(let n of e.model.columns){let a=n.cards.find(r=>r.id===t);if(a)return String(a.title??a.id)}return t}function mn(e,t){let n=e.model.columns.findIndex(a=>a.id===t);return{index:n,column:e.model.columns[n]}}function fp(e,t,n){let a=gn(e,n);if(!a)return null;let{index:r,column:o}=mn(e,a.columnId);if(t==="ArrowUp"||t==="ArrowDown"||t==="Home"||t==="End"){let s=o.cards.length-1,c={ArrowUp:a.index-1,ArrowDown:a.index+1,Home:0,End:s}[t];return o.cards[Math.max(0,Math.min(s,c))].id}let i=t==="ArrowRight"?1:-1;for(let s=r+i;s>=0&&s<e.model.columns.length;s+=i){let c=e.model.columns[s].cards;if(c.length)return c[Math.min(a.index,c.length-1)].id}return null}function pp(e){let t=e.state.grab,n=Array.from(e.lane.children).find(l=>l.getAttribute("data-column-id")===t.columnId),a=hn(e).find(l=>l.getAttribute("data-ui-id")===t.id);if(!n||!a)return;let r=n.lastChild,o=Array.from(r.children).filter(l=>l!==a.parentNode);r.insertBefore(a.parentNode,o[t.index]??null),a.focus();let{column:i}=mn(e,t.columnId),s=`${String(i.label??i.id)}, position ${t.index+1} of ${o.length+1}`,c=e.verdict(t.id,t.from,t.columnId);n.classList.toggle("is-refused",c!==!0),e.say(c===!0?s:`${s}. ${c}`)}function mp(e,t){let n=e.state.grab,{index:a}=mn(e,n.columnId);if(t==="ArrowLeft"||t==="ArrowRight"){let r=e.model.columns[a+(t==="ArrowRight"?1:-1)];if(!r)return;n.columnId=r.id;let o=r.cards.filter(i=>i.id!==n.id).length;n.index=Math.min(n.index,o)}else{let r=mn(e,n.columnId).column.cards.filter(o=>o.id!==n.id).length;n.index=Math.max(0,Math.min(r,n.index+(t==="ArrowDown"?1:-1)))}pp(e)}function yi(e,t){let n=e.state.grab;e.state.grab=null;for(let a of e.lane.querySelectorAll(".is-grabbed, .is-refused"))a.classList.remove("is-grabbed","is-refused");t&&e.commit(n.id,n.from,n.columnId,n.index)?e.say(`Dropped ${wi(e,n.id)}.`):t||(e.render(),e.say("Move cancelled.")),bn(e,n.id,{move:!0})}function hp(e,t,n){let a=gn(e,t);a&&(e.state.grab={id:t,from:a.columnId,columnId:a.columnId,index:a.index},n.parentNode.classList.add("is-grabbed"),e.say(`Picked up ${wi(e,t)}. Arrow keys move it, Space drops it, Escape cancels.`))}function gp(e,t){let n=t.target.closest?.(pn);if(!n)return;let a=n.getAttribute("data-ui-id"),r=["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"];if(t.repeat&&(t.key===" "||t.key==="Enter")){t.preventDefault();return}if(e.state.grab){if(r.includes(t.key))mp(e,t.key);else if(t.key===" "||t.key==="Enter")yi(e,!0);else if(t.key==="Escape"||t.key==="Tab")yi(e,!1);else return;t.key!=="Tab"&&t.preventDefault();return}if(t.key===" "){t.preventDefault(),hp(e,a,n);return}let o=[...r,"Home","End"].includes(t.key)?fp(e,t.key,a):null;o!==null&&(t.preventDefault(),bn(e,o,{move:!0}))}function ki(e){e.verdict=(t,n,a)=>e.moveVerdict(e.callbacks.canMove,t,n,a),e.life.on(e.lane,"keydown",t=>gp(e,t)),e.life.on(e.lane,"keyup",t=>{t.key===" "&&t.target.closest?.(pn)&&t.preventDefault()}),e.life.on(e.lane,"focusin",t=>{let n=t.target.closest?.(pn);n&&!e.state.grab&&(e.state.focusId=n.getAttribute("data-ui-id"))})}var R="cloudcanvas-ui-kanban";function bp(e){let t=d(e,"li",{className:`${R}-item`}),n=d(e,"button",{className:`${R}-card`,attrs:{type:"button",tabindex:"-1"}});return n.append(d(e,"span",{className:`${R}-title`}),d(e,"span",{className:`${R}-detail`}),d(e,"span",{className:`${R}-meta`})),t.append(n),t}function vp(e,t){let n=t.time?.iso&&t.time?.text?t.time:null;if(e.textContent=n?"":String(t.detail??""),n){let a=e.ownerDocument.createElement("time");a.setAttribute("datetime",String(n.iso)),a.setAttribute("title",String(n.title??n.iso)),a.textContent=String(n.text),e.append(a)}e.hidden=!n&&!t.detail}function xp(e,t,n,a){let r=e.firstChild,[o,i,s]=r.children;r.setAttribute("data-ui-id",t.id),r.setAttribute("data-column-id",n.id),t.tone?r.setAttribute("data-tone",String(t.tone)):r.removeAttribute("data-tone"),o.textContent=String(t.title??""),vp(i,t),s.textContent=String(t.meta??""),s.hidden=!t.meta,Z(r,t.id===a)}function yp(e,t){let n=d(e,"section",{className:`${R}-column`}),a=d(e,"h3",{className:`${R}-heading`,attrs:{id:M(R)}});a.append(d(e,"span",{className:`${R}-label`}),d(e,"span",{className:`${R}-count`}));let r=d(e,"ul",{className:`${R}-cards`,attrs:{role:"list"}});return n.setAttribute("aria-labelledby",a.id),n.append(a,r),n.setAttribute("data-column-id",t.id),n}function wp(e,t,n){let a=n===null?"span":"button",r=t.firstChild;return r.localName!==a&&(r=d(e,a,{className:`${R}-label`,attrs:{type:n===null?null:"button"}}),t.firstChild.replaceWith(r)),n!==null&&r.setAttribute("data-ui-id",n),r}function kp(e,t,{doc:n,model:a}){let r=e.firstChild,o=wp(n,r,t.itemId);o.textContent=String(t.label??t.id),Z(o,t.itemId!==null&&t.itemId===a.selectedId),r.lastChild.textContent=String(t.cards.length),U(e.lastChild,t.cards,{key:i=>i.id,create:()=>bp(n),update:(i,s)=>xp(i,s,t,a.selectedId)})}function Ap(e){let t=e.itemId??null;if(t!==null&&(typeof t!="string"||t.trim()===""))throw new TypeError(`Invalid item id for column ${e.id}: ${String(t)}`);return t}function Sp(e){let t=L(e.columns??[],"column").map(n=>({...n,itemId:Ap(n),cards:Array.isArray(n.cards)?n.cards:[]}));return L(t.flatMap(n=>n.cards),"card"),{...e,selectedId:e.selectedId??null,columns:t}}function $p(e,t){let n=t?.matches(`button.${R}-label`)===!0&&e.root.contains(t);bn(e,e.state.focusId,{move:t!==null&&!n}),n&&ce(e.root,t)}function Tp(e,t){let n=t.columns;e.model=t,e.root.setAttribute("aria-label",String(t.label??"Board"));let a=e.root.contains(e.doc.activeElement)?e.doc.activeElement:null;U(e.lane,n,{key:o=>o.id,create:o=>yp(e.doc,o),update:(o,i)=>kp(o,i,e)});let r=hn(e).map(o=>o.getAttribute("data-ui-id"));r.includes(e.state.focusId)||(e.state.focusId=r.includes(t.selectedId)?t.selectedId:r[0]??null),$p(e,a)}function Ai(e,t,n){let r=e.doc.elementFromPoint?.(t.x,t.y)?.closest?.(`.${R}-column`);if(!r||!e.lane.contains(r))return null;let o=Array.from(r.querySelectorAll(`.${R}-card`)).filter(s=>s.getAttribute("data-ui-id")!==n),i=o.findIndex(s=>{let c=s.getBoundingClientRect();return t.y<c.top+c.height/2});return{columnId:r.getAttribute("data-column-id"),index:i===-1?o.length:i,section:r}}function vn(e,t,n,a){if(n===a||typeof e!="function")return!0;let r=e(t,n,a);return r===!0||r===void 0?!0:typeof r=="string"&&r.trim()?r:"This move is not allowed."}function Si(e){for(let t of e.lane.querySelectorAll(".is-drop-target, .is-refused"))t.classList.remove("is-drop-target","is-refused")}function Ip(e){D(e.life,e.lane,{selector:`.${R}-card`,onStart(t,n){e.drag={id:t.getAttribute("data-ui-id"),from:t.getAttribute("data-column-id"),origin:n,card:t},t.closest("li").classList.add("is-dragging")},onMove(t){let n=e.drag;n.card.closest("li")?.style.setProperty("transform",`translate(${t.x-n.origin.x}px, ${t.y-n.origin.y}px)`);let a=e.lane.getBoundingClientRect();t.x>a.right-32?e.lane.scrollLeft+=12:t.x<a.left+32&&(e.lane.scrollLeft-=12),Si(e);let r=Ai(e,t,n.id);r&&r.section.classList.add(vn(e.callbacks.canMove,n.id,n.from,r.columnId)===!0?"is-drop-target":"is-refused")},onEnd(t){let n=e.drag;e.drag=null,n.card.closest("li")?.classList.remove("is-dragging"),n.card.closest("li")?.style.removeProperty("transform"),Si(e);let a=t?Ai(e,t,n.id):null;a?e.commit(n.id,n.from,a.columnId,a.index):e.render()}})}function Mp(e,t={}){let n=v(e);b(n);let a=g(),r=d(n,"div",{className:R,attrs:{role:"group",[j]:!0}}),o=d(n,"div",{className:`${R}-lane`});r.append(o),e.append(r);let i={doc:n,life:a,root:r,lane:o,callbacks:t,model:{selectedId:null,columns:[]},state:{focusId:null,grab:null},drag:null,region:ge(r),moveVerdict:vn};return i.say=s=>be(i.region,s),i.render=()=>Tp(i,i.model),i.commit=(s,c,l,u)=>{let f=vn(t.canMove,s,c,l);if(f!==!0)return i.say(f),i.render(),!1;let k=gn(i,s);return k&&k.columnId===l&&k.index===u?(i.render(),!1):(t.onMove?.(s,l,u),i.render(),!0)},a.on(o,"click",s=>{let c=Xe(s.target,o);c&&!i.state.grab&&t.onActivate?.(se(c))}),ki(i),Ip(i),{update(s={}){a.dead||(i.model=Sp(s),!i.state.grab&&!i.drag&&i.render())},destroy(){a.destroy()&&r.remove()}}}var oe="cloudcanvas-ui-item-more",ot="More actions for {title}",xn="Touch and hold, Shift+F10 or right-click for more",Np=3;function yn(e,t){return!(e>0&&t*Np>e)}function it(e,t){let n=d(e,"button",{className:`${oe} ${t}`,attrs:{type:"button"}});return n.append(Xt(e,"more")),n}function st(e,t,n){let a=t.replace("{title}",n);e.setAttribute("aria-label",a),e.setAttribute("title",a)}function ne(e){return!!e?.closest?.(`.${oe}`)}function ct(e){let t=e.getBoundingClientRect();return{x:t.left,y:t.bottom}}var Ct=Object.freeze(["month","week","day"]);function H(e){if(e instanceof Date)return Number.isNaN(e.getTime())?null:new Date(e.getTime());if(typeof e=="string"&&/^\d{4}-\d{2}-\d{2}$/.test(e))return z(e);if(typeof e=="string"||typeof e=="number"){let t=new Date(e);return Number.isNaN(t.getTime())?null:t}return null}function I(e){return new Date(e.getFullYear(),e.getMonth(),e.getDate())}function A(e,t){let n=new Date(e.getTime());return n.setDate(n.getDate()+t),n}function lt(e,t){let n=new Date(e.getTime());return n.setMinutes(n.getMinutes()+t),n}function wn(e,t){return new Date(e.getFullYear(),e.getMonth()+t,1)}function kn(e){return new Date(e.getFullYear(),e.getMonth(),1)}function Se(e,t=0){let n=I(e);return A(n,-((n.getDay()-t+7)%7))}function T(e){let t=n=>String(n).padStart(2,"0");return`${e.getFullYear()}-${t(e.getMonth()+1)}-${t(e.getDate())}`}function z(e){let t=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(e??""));if(!t)return null;let n=new Date(Number(t[1]),Number(t[2])-1,Number(t[3]));return T(n)===e?n:null}function V(e,t){return T(e)===T(t)}function dt(e,t){return Math.round((I(t).getTime()-I(e).getTime())/864e5)}function Ue(e){return e.getHours()*60+e.getMinutes()}function B(e,t){let n=I(e);return n.setMinutes(t),n}function $i(e,t=0){let n=Se(kn(e),t);return Array.from({length:42},(a,r)=>A(n,r))}function ut(e,t,n=0){if(e==="month")return $i(t,n);if(e==="week"){let a=Se(t,n);return Array.from({length:7},(r,o)=>A(a,o))}return[I(t)]}function Ot(e,t,n){return e==="month"?wn(t,n):A(I(t),n*(e==="week"?7:1))}function Ca(e,t,n){let a=I(n),r=A(a,1),o=t&&t>e?t:new Date(e.getTime()+1);return e<r&&o>a}var Ep=60;function Lp(e){let t=e?.id;if(typeof t!="string"||t.trim()==="")throw new TypeError("Calendar event needs a string id");let n=H(e.start);if(!n)throw new TypeError(`Calendar event ${t} has no valid start`);let a=e.end===void 0||e.end===null?null:H(e.end);if(a===null&&e.end!==void 0&&e.end!==null)throw new TypeError(`Calendar event ${t} has an invalid end`);return{id:t,start:n,end:a&&a>n?a:null,allDay:e.allDay===!0,title:String(e.title??t),tone:e.tone?String(e.tone):"",movable:e.movable!==!1}}function Ti(e){if(!Array.isArray(e))throw new TypeError("Calendar events must be an array");let t=new Set,n=[];for(let a of e.map(Lp)){if(t.has(a.id))throw new TypeError(`Duplicate calendar event id: ${a.id}`);t.add(a.id),n.push(a)}return n.sort((a,r)=>a.start-r.start||a.id.localeCompare(r.id))}function G(e,t){return e.state.events.find(n=>n.id===t)??null}function $e(e){return e.end?e.end:e.allDay?A(I(e.start),1):lt(e.start,Ep)}function X(e){return e.allDay||T(e.start)!==T(lt($e(e),-1))}function An(e,t){let n=new Map(t.map(a=>[T(a),[]]));for(let a of e)for(let r of t)Ca(a.start,$e(a),r)&&n.get(T(r)).push(a);return n}function Ii(e){let t=[];return{placed:e.map(a=>{let r=Ue(a.start),o=Math.max(r+15,r+($e(a)-a.start)/6e4),i=t.findIndex(s=>s<=r);return i===-1&&(i=t.length),t[i]=o,{event:a,lane:i,start:r,stop:o}}),lanes:Math.max(1,t.length)}}function Mi(e){let t=n=>new Intl.DateTimeFormat(e,n);return{title:{month:t({month:"long",year:"numeric"}),day:t({weekday:"long",month:"long",day:"numeric",year:"numeric"})},weekday:t({weekday:"short"}),weekdayLong:t({weekday:"long"}),dayNumber:t({day:"numeric"}),dayHead:t({weekday:"short",day:"numeric"}),full:t({weekday:"long",month:"long",day:"numeric",year:"numeric"}),time:t({hour:"numeric",minute:"2-digit"}),hour:t({hour:"numeric"})}}function Ni(e,t,n){if(e==="day")return n.title.day.format(t[0]);if(e==="month")return n.title.month.format(t[15]);let a=t[0],r=t[t.length-1];return n.title.month.formatRange?.(a,r)??n.title.month.format(a)}function Te(e,t){return X(e)?`${e.title}, ${t.full.format(e.start)}, all day`:`${e.title}, ${t.full.format(e.start)}, ${t.time.format(e.start)} to ${t.time.format($e(e))}`}var p="cloudcanvas-ui-calendar",Oa=3;function Sn(e,t,{showTime:n}){let{doc:a,format:r}=e,o=Te(t,r),i=d(a,"button",{className:`${p}-event`,attrs:{type:"button","data-ui-id":t.id,"aria-label":o,title:o,tabindex:"-1","data-tone":t.tone||null,"data-movable":t.movable?"true":null}});return n&&!X(t)&&i.append(d(a,"span",{className:`${p}-event-time`,text:r.time.format(t.start)})),i.append(d(a,"span",{className:`${p}-event-title`,text:t.title})),e.state.pending?.id===t.id&&i.classList.add("is-grabbed"),Z(i,t.id===e.state.selectedId),i}function Dp(e,t){let n=d(e.doc,"div",{className:`${p}-weekdays`,attrs:{role:"row"}});for(let a of t.slice(0,7))n.append(d(e.doc,"div",{className:`${p}-weekday`,text:e.format.weekday.format(a),attrs:{role:"columnheader","aria-label":e.format.weekdayLong.format(a)}}));return n}function Cp(e,t,n){let{doc:a,state:r,format:o}=e,i=T(t),s=d(a,"div",{className:`${p}-cell`,attrs:{role:"gridcell","data-date":i}});s.classList.toggle("is-outside",t.getMonth()!==r.anchor.getMonth()),s.classList.toggle("is-today",V(t,r.now));let c=n.length?`, ${n.length} event${n.length===1?"":"s"}`:"";s.append(d(a,"button",{className:`${p}-day`,text:o.dayNumber.format(t),attrs:{type:"button","data-date":i,tabindex:"-1","aria-label":`${o.full.format(t)}${c}`,"aria-current":V(t,r.now)?"date":null}}));let l=d(a,"div",{className:`${p}-events`});for(let u of n.slice(0,Oa))l.append(Sn(e,u,{showTime:!0}));return n.length>Oa&&l.append(d(a,"button",{className:`${p}-more`,text:`+${n.length-Oa}`,attrs:{type:"button","data-open-day":i,tabindex:"-1","aria-label":`Show all ${n.length} events on ${o.full.format(t)}`}})),s.append(l),s}function Ei(e,t,n){let a=d(e.doc,"div",{className:`${p}-month`,attrs:{role:"grid","aria-label":e.title}});a.append(Dp(e,t));let r=An(n,t);for(let o=0;o<6;o+=1){let i=d(e.doc,"div",{className:`${p}-week`,attrs:{role:"row"}});for(let s of t.slice(o*7,o*7+7))i.append(Cp(e,s,r.get(T(s))));a.append(i)}e.body.replaceChildren(a)}function Op(e,t){let n=d(e.doc,"div",{className:`${p}-time-head`});n.append(d(e.doc,"div",{className:`${p}-gutter`}));for(let a of t){let r=V(a,e.state.now),o=d(e.doc,"button",{className:`${p}-day-head`,text:e.format.dayHead.format(a),attrs:{type:"button","data-date":T(a),tabindex:"-1","aria-label":e.format.full.format(a),"aria-current":r?"date":null}});o.classList.toggle("is-today",r),n.append(o)}return n}function Rp(e,t,n){let a=d(e.doc,"div",{className:`${p}-allday`});a.append(d(e.doc,"div",{className:`${p}-gutter`,text:e.labels.allDay}));for(let r of t){let o=d(e.doc,"div",{className:`${p}-allday-cell`,attrs:{"data-date":T(r)}});for(let i of n.get(T(r)).filter(X))o.append(Sn(e,i,{showTime:!1}));a.append(o)}return a}function _p(e){let t=d(e.doc,"div",{className:`${p}-hours`,attrs:{"aria-hidden":"true"}}),n=new Date(2e3,0,1);for(let a=e.state.hours.start;a<e.state.hours.end;a+=1)n.setHours(a,0,0,0),t.append(d(e.doc,"div",{className:`${p}-hour`,text:e.format.hour.format(n)}));return t}function zp(e,t,n,a){let r=e.state.hours.start*60,o=e.state.hours.end*60,i=Math.max(0,Math.min(o-r-15,n.start-r)),s=Math.max(15,Math.min(o,n.stop)-Math.max(r,n.start));t.style.setProperty("--calendar-top",String(i)),t.style.setProperty("--calendar-length",String(s)),t.style.setProperty("--calendar-lane",String(n.lane)),t.style.setProperty("--calendar-lanes",String(a))}function Bp(e,t,n){let a=d(e.doc,"div",{className:`${p}-column`,attrs:{"data-date":T(t)}});a.classList.toggle("is-today",V(t,e.state.now));let r=n.filter(s=>!X(s)),{placed:o,lanes:i}=Ii(r);for(let s of o){let c=Sn(e,s.event,{showTime:!0});c.classList.add(`${p}-timed`),s.event.movable&&typeof e.callbacks.onMove=="function"&&c.append(d(e.doc,"span",{className:`${p}-event-handle`,attrs:{"aria-hidden":"true"}})),zp(e,c,s,i),a.append(c)}return a}function Pp(e,t,n,a,r){let o=`${e.state.view}:${T(e.state.anchor)}`;if(e.scrolledFor===o){r!==null&&(t.scrollTop=r);return}e.scrolledFor=o;let i=e.state.hours.end-e.state.hours.start,s=n.getBoundingClientRect().height/i;if(!(s>0))return;let c=a.find(u=>!X(u)),l=Math.max(e.state.hours.start,c?c.start.getHours():8);t.scrollTop=(l-e.state.hours.start)*s}function Li(e,t,n){let a=d(e.doc,"div",{className:`${p}-time`,attrs:{role:"group","aria-label":e.title}});a.style.setProperty("--calendar-days",String(t.length));let r=An(n,t),o=d(e.doc,"div",{className:`${p}-scroller`,attrs:{tabindex:"0",role:"group","aria-label":e.labels.hours}}),i=d(e.doc,"div",{className:`${p}-time-grid`});i.style.setProperty("--calendar-hours",String(e.state.hours.end-e.state.hours.start)),i.append(_p(e),...t.map(c=>Bp(e,c,r.get(T(c))))),o.append(i),a.append(Op(e,t),Rp(e,t,r),o);let s=e.body.querySelector(`.${p}-scroller`)?.scrollTop??null;e.body.replaceChildren(a),Pp(e,o,i,n,s)}function pe(e,t,n,{slot:a=!1,edge:r=!1}={}){let o=t.getBoundingClientRect(),i=e.state.hours.end-e.state.hours.start;if(!(o.height>0))return null;let s=e.state.hours.start*60+(n-o.top)/o.height*i*60,c=e.state.snap,l=(a?Math.floor(s/c):Math.round(s/c))*c,u=e.state.hours.end*60-(r?0:c);return Math.max(e.state.hours.start*60,Math.min(u,l))}function $n(e){return(e.key==="n"||e.key==="N")&&!e.ctrlKey&&!e.metaKey&&!e.altKey}function ft(e){return`${e.split(" · ").join(", ")}.`}function Tn(e,t,{active:n,cancel:a}){e.on(t,"pointerdown",()=>{n()&&a()},{capture:!0}),e.on(t,"focusout",()=>{n()&&e.later(()=>{n()&&!t.contains(t.ownerDocument.activeElement)&&a()},0)})}var Ci=Object.freeze(["--calendar-top","--calendar-lane","--calendar-lanes","--calendar-length"]);function Hp(e,t){return Array.from(e.body.querySelectorAll(`.${p}-event`)).find(n=>n.getAttribute("data-ui-id")===t)??null}function Up(e,t){let n=Array.from(t.parentElement.children).filter(a=>a!==e).indexOf(t)+1;e.style.setProperty("grid-row",`${n} / ${n+1}`);for(let a of Ci)e.style.removeProperty(a)}function jp(e,t){e.style.removeProperty("grid-row");for(let n of Ci)e.style.setProperty(n,t.style.getPropertyValue(n))}var Fp=400;function Di(e,t){let n=e.more!==void 0&&e.doc.activeElement===e.more;e.more?.remove(),t?.classList.remove("is-holding-more"),n&&t?.focus({preventScroll:!0})}function Ra(e){let{state:t}=e,a=typeof e.callbacks.onMenu=="function"&&!t.pending&&!t.creating&&t.selectedId!==null?Hp(e,t.selectedId):null;if(e.pressing&&a)return;for(let o of e.body.querySelectorAll(".is-holding-more"))o!==a&&o.classList.remove("is-holding-more");if(e.crowded=!1,!a){Di(e,null);return}e.more??=it(e.doc,`${p}-more-actions`),st(e.more,e.labels.more,t.events.find(o=>o.id===t.selectedId)?.title??""),e.more.setAttribute("data-more-for",t.selectedId);let r=a.classList.contains(`${p}-timed`);e.more.classList.toggle("is-timed",r),e.more.previousElementSibling!==a&&a.after(e.more),(r?jp:Up)(e.more,a),e.crowded=!yn(a.getBoundingClientRect().width,e.more.getBoundingClientRect().width),e.crowded?Di(e,a):a.classList.add("is-holding-more")}function Oi(e,t){if(!ne(t))return!1;let n=t.closest(`.${oe}`);return e.callbacks.onMenu?.(n.getAttribute("data-more-for"),ct(n)),!0}function Ri(e){let t=()=>{e.pressing&&(e.pressing=!1,Ra(e))};e.life.on(e.body,"pointerdown",()=>{e.pressing=!0},{capture:!0}),e.life.on(e.body,"click",t),e.life.on(e.body,"pointerup",()=>e.life.later(t,Fp)),e.life.on(e.body,"pointercancel",t)}var Kp=`.${p}-event-handle`,Gp=`.${p}-event`;function Rt(e,t){return!!t&&t.movable&&e.state.view!=="month"&&!X(t)&&typeof e.callbacks.onMove=="function"}function _i(e,t,n){let a=Ue(t.start)+e.state.snap,r=B(t.start,Math.min(e.state.hours.end*60,Math.max(n,a)));return r.getTime()===$e(t).getTime()?t.end:r}function qp(e,t){let n=G(e,t.closest(Gp).getAttribute("data-ui-id"));if(!Rt(e,n))return!1;let a={start:n.start,end:n.end,allDay:n.allDay};return e.state.pending={id:n.id,keyboard:!1,mode:"resize",original:a,times:a,offset:0},!0}function Wp(e,t){let{pending:n}=e.state,a=G(e,n.id),r=e.body.querySelector(`.${p}-column[data-date="${T(a.start)}"]`),o=r?pe(e,r,t.y,{edge:!0}):null;if(o===null)return;let i=_i(e,a,o);(i?.getTime()??null)!==(n.times.end?.getTime()??null)&&(n.times={...n.times,end:i},e.render())}function Vp(e,t){let{pending:n}=e.state;e.state.pending=null;let a=(n.times.end?.getTime()??null)!==(n.original.end?.getTime()??null);t&&a&&(e.callbacks.onMove(n.id,{...n.times}),e.say(`${e.labels.resized} ${Te({...G(e,n.id),...n.times},e.format)}.`)),e.render()}function zi(e,t,n){let a={ArrowDown:1,ArrowUp:-1}[n.key],r=G(e,t.getAttribute("data-ui-id"));if(!n.altKey||!n.shiftKey||a===void 0||!Rt(e,r))return!1;n.preventDefault();let o=Math.round(($e(r)-I(r.start))/6e4),i=_i(e,r,o+a*e.state.snap);if(!i||i.getTime()===$e(r).getTime())return!0;let s={start:r.start,end:i,allDay:r.allDay};return e.callbacks.onMove(r.id,s),e.say(`${e.labels.resized} ${Te({...r,...s},e.format)}.`),!0}function Bi(e){D(e.life,e.body,{selector:Kp,canStart:()=>!e.state.pending,onStart(t){qp(e,t)},onMove(t){e.state.pending?.mode==="resize"&&Wp(e,t)},onEnd(t){e.state.pending?.mode==="resize"&&Vp(e,t!==null)}})}function Xp(e,t){let{labels:n,callbacks:a}=e,r=t.movable&&typeof a.onMove=="function";return[a.onActivate&&n.hintOpen,r&&n.hintMove,Rt(e,t)&&n.hintResize,Rt(e,t)&&n.hintKeys,a.onMenu&&(e.crowded?n.hintMoreHeld:n.hintMore)]}function Yp(e){let t=e.state.view==="month"?e.labels.hintCreateDays:e.labels.hintCreate;return[e.labels.hintNone,e.callbacks.onPick&&t,e.callbacks.onMenu&&e.labels.hintMore,e.callbacks.onPick&&e.labels.hintDraw]}function Zp(e,{kind:t,anchor:n}){let{labels:a}=e;return t==="days"?n===null?a.hintDrawDays:a.hintDrawDaysEnd:n===null?a.hintDrawTime:a.hintDrawTimeEnd}function In(e){if(e.state.drawing)return Zp(e,e.state.drawing);let t=G(e,e.state.selectedId);return(t?Xp(e,t):Yp(e)).filter(Boolean).join(" · ")}function Ie(e){for(let n of e.body.querySelectorAll(`.${p}-event`))Z(n,n.getAttribute("data-ui-id")===e.state.selectedId);Ra(e);let t=In(e);h(e.hintText,t),e.hint.hidden=t===""}function _a(e,t){e.state.selectedId!==t&&(e.state.selectedId=t,Ie(e))}var Qp=8,Pi=e=>e.state.view==="month"?"days":"time";function za(e){let{at:t,anchor:n}=e.state.drawing;return{from:Math.min(t,n??t),to:Math.min(e.state.hours.end*60,Math.max(t,n??t)+e.state.snap)}}function Ba(e){let t=T(e.state.focusDate);return[e.state.drawing.anchor??t,t].sort()}function pt(e,{day:t=!1}={}){let{format:n}=e;if(e.state.drawing.kind==="days"){let[l,u]=Ba(e).map(z);return l.getTime()===u.getTime()?n.full.format(l):`${n.full.format(l)} to ${n.full.format(u)}`}let{from:a,to:r}=za(e),{at:o,anchor:i}=e.state.drawing,s=l=>n.time.format(B(e.state.focusDate,l)),c=i===null?s(o):`${s(a)} to ${s(r)}`;return t?`${n.full.format(e.state.focusDate)}, ${c}`:c}function Jp(e){let{hours:t,snap:n}=e.state,a=e.body.querySelector(`.${p}-scroller`),r=a?.querySelector(`.${p}-time-grid`)?.getBoundingClientRect().height??0,o=r>0?t.start*60+a.scrollTop/r*(t.end-t.start)*60:Qp*60;return N(Math.ceil(o/n)*n,t.start*60,t.end*60-n)}function Hi(e){let t=e.body.querySelector(`.${p}-scroller`),n=t?.querySelector(`.${p}-time-grid`)?.getBoundingClientRect().height??0,a=t?.clientHeight||0;if(!(n>0)||!(a>0))return;let r=n/((e.state.hours.end-e.state.hours.start)*60),o=(e.state.drawing.at-e.state.hours.start*60)*r,i=o+e.state.snap*r;o<t.scrollTop?t.scrollTop=o:i>t.scrollTop+a&&(t.scrollTop=i-a)}function Ui(e){e.drawBand?.remove();let t=T(e.state.focusDate),n=Array.from(e.body.querySelectorAll(`.${p}-column`)).find(s=>s.getAttribute("data-date")===t);if(!n)return;let{from:a,to:r}=za(e),o=d(e.doc,"div",{className:`${p}-draft is-keyboard`,attrs:{"aria-hidden":"true"}});o.style.setProperty("--calendar-top",String(a-e.state.hours.start*60)),o.style.setProperty("--calendar-length",String(r-a));let i=s=>e.format.time.format(B(e.state.focusDate,s));o.textContent=`${i(a)} – ${i(r)}`,n.append(o),e.drawBand=o}function ji(e,t){let[n,a]=t??["",""];for(let r of e.body.querySelectorAll(`.${p}-cell`)){let o=r.getAttribute("data-date");r.classList.toggle("is-range",t!==null&&o>=n&&o<=a)}}function Pa(e){let t=e.state.drawing;if(t){if(t.kind!==Pi(e)){Ha(e);return}t.kind==="days"?ji(e,Ba(e)):Ui(e)}}function Fi(e){e.drawBand?.remove(),e.drawBand=null,ji(e,null),e.state.drawing=null,Ie(e)}function Ha(e){e.state.drawing&&(Fi(e),e.say(e.labels.drawCancelled))}function Ki(e,t){if(typeof e.callbacks.onPick!="function"||e.state.pending||e.state.creating)return!1;e.state.focusDate=z(t.getAttribute("data-date"))??e.state.focusDate;let n=Pi(e);e.state.drawing={kind:n,at:n==="time"?Jp(e):null,anchor:null},Pa(e),n==="time"&&Hi(e),Ie(e);let a=n==="time"?pt(e,{day:!0}):pt(e);return e.say(`${e.labels.drawStart.replace("{when}",a)} ${ft(In(e))}`),!0}function Gi(e){e.state.drawing&&e.say(pt(e,{day:e.state.drawing.kind==="time"}))}function em(e){let t=e.state.drawing;if(t.anchor===null){t.anchor=t.kind==="time"?t.at:T(e.state.focusDate),Ie(e);let r=t.kind==="time"?e.format.time.format(B(e.state.focusDate,t.at)):pt(e);e.say(`${e.labels.drawAnchor.replace("{when}",r)} ${ft(In(e))}`);return}let n=e.labels.drawn.replace("{range}",pt(e,{day:!0})),a=t.kind==="days"?tm(Ba(e)):nm(e);Fi(e),e.callbacks.onPick(a),e.say(n)}var tm=([e,t])=>({date:e,start:z(e),end:A(z(t),1),allDay:!0});function nm(e){let{from:t,to:n}=za(e);return{date:T(e.state.focusDate),start:B(e.state.focusDate,t),end:B(e.state.focusDate,n)}}function am(e,t){let{hours:n,snap:a}=e.state;e.state.drawing.at=N(e.state.drawing.at+t*a,n.start*60,n.end*60-a),Ui(e),Hi(e),e.say(pt(e))}var rm=new Set(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End","PageUp","PageDown"]);function qi(e,t){let n=e.state.drawing,a=n.kind==="time"?{ArrowUp:-1,ArrowDown:1}[t.key]:void 0;if((t.key===" "||t.key==="Enter")&&t.repeat)return t.preventDefault(),!0;if(a!==void 0)am(e,a);else if(rm.has(t.key)){if(n.kind==="days"||n.anchor===null)return!1}else if(t.key===" "||t.key==="Enter")e.spaceTaken=t.key===" ",em(e);else if(t.key==="Escape"||t.key==="Tab")Ha(e);else return!0;return t.key!=="Tab"&&t.preventDefault(),!0}function Wi(e){Tn(e.life,e.body,{active:()=>e.state.drawing!==null,cancel:()=>Ha(e)})}var Vi=`.${p}-column`,Ua=`.${p}-cell, .${p}-allday-cell`;function om(e,t){return t===e||e.matches(Ua)&&t.classList.contains(`${p}-events`)}function im(e,t,n){let a=pe(e,t,n.y,{slot:!0});if(a===null)return null;let r=d(e.doc,"div",{className:`${p}-draft`,attrs:{"aria-hidden":"true"}});return t.append(r),{kind:"time",column:t,band:r,from:a,date:t.getAttribute("data-date"),range:null}}function sm(e,t,n){let a=pe(e,t.column,n.y,{slot:!0});if(a===null)return;let r=Math.min(t.from,a),o=Math.min(e.state.hours.end*60,Math.max(t.from,a)+e.state.snap),{band:i}=t;i.style.setProperty("--calendar-top",String(r-e.state.hours.start*60)),i.style.setProperty("--calendar-length",String(o-r));let s=z(t.date);i.textContent=`${e.format.time.format(B(s,r))} – ${e.format.time.format(B(s,o))}`,t.range={date:t.date,start:B(s,r),end:B(s,o)}}function cm(e,t){return{kind:"days",from:t.getAttribute("data-date"),range:null,lit:[]}}function lm(e,t,n){let a=e.doc.elementFromPoint?.(n.x,n.y)?.closest?.("[data-date]")?.getAttribute("data-date")??t.from,[r,o]=[t.from,a].sort();for(let i of e.body.querySelectorAll(`${Ua}`)){let s=i.getAttribute("data-date");i.classList.toggle("is-range",s>=r&&s<=o)}t.range={date:r,start:z(r),end:A(z(o),1),allDay:!0}}function dm(e,t){let n=e.state.creating;e.state.creating=null,n.band?.remove();for(let a of e.body.querySelectorAll(".is-range"))a.classList.remove("is-range");t!==null&&n.range&&e.callbacks.onPick({...n.range}),e.render()}function Xi(e){D(e.life,e.body,{selector:`${Vi}, ${Ua}`,canStart:(t,n)=>typeof e.callbacks.onPick=="function"&&!e.state.pending&&om(t,n.target),onStart(t,n){e.state.creating=t.matches(Vi)?im(e,t,n):cm(e,t)},onMove(t){let n=e.state.creating;n&&(n.kind==="time"?sm(e,n,t):lm(e,n,t))},onEnd(t){e.state.creating&&dm(e,t)}})}var je=`.${p}-event`,Yi=`.${p}-day, .${p}-day-head`;function ja(e,t,n){let a=z(t);a&&(e.state.focusDate=a,e.callbacks.onPick?.(n?{date:t,start:n}:{date:t}))}function um(e,t){if(e.state.pending)return;let n=t.target;if(Oi(e,n))return;let a=n.closest?.(je);if(a){_a(e,a.getAttribute("data-ui-id")),e.callbacks.onActivate?.(a.getAttribute("data-ui-id"));return}let r=n.closest?.(`.${p}-more`);if(r&&e.state.views.includes("day")){e.navigate("day",z(r.getAttribute("data-open-day")),{focus:!0});return}let o=n.closest?.(Yi);if(o){ja(e,o.getAttribute("data-date"));return}let i=n.closest?.(`.${p}-column`);if(i&&n===i){let c=pe(e,i,t.clientY),l=i.getAttribute("data-date");ja(e,l,c===null?void 0:B(z(l),c));return}let s=n.closest?.(`.${p}-cell, .${p}-allday-cell`);s&&(n===s||n.classList.contains(`${p}-events`))&&ja(e,s.getAttribute("data-date"))}function fm(e,t){let{view:n,focusDate:a,weekStartsOn:r}=e.state,o=n==="month"?{ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}:{ArrowLeft:-1,ArrowRight:1};if(Object.hasOwn(o,t))return A(a,o[t]);if(t==="Home")return Se(a,r);if(t==="End")return A(Se(a,r),6);if(t!=="PageUp"&&t!=="PageDown")return null;let i=Ot(n,a,t==="PageUp"?-1:1);if(n!=="month")return i;let s=new Date(i.getFullYear(),i.getMonth()+1,0).getDate();return new Date(i.getFullYear(),i.getMonth(),Math.min(a.getDate(),s))}function Ka(e,t){if(!ut(e.state.view,e.state.anchor,e.state.weekStartsOn).some(a=>V(a,t))){e.navigate(e.state.view,t,{focus:!0});return}e.state.focusDate=t,e.focusAfter={day:!0},e.render()}function pm(e,t){let n=ut(e.state.view,e.state.anchor,e.state.weekStartsOn).some(a=>V(a,t));if(e.focusAfter={eventId:e.state.pending.id},n){e.render();return}e.navigate(e.state.view,t,{focus:!1}),e.focusAfter=null}function mm(e,{days:t=0,minutes:n=0}){let a=r=>r?lt(A(r,t),n):null;return{...e,start:a(e.start),end:a(e.end)}}function Zi(e,t,n){let a=G(e,t.getAttribute("data-ui-id"));if(!a?.movable)return!1;let r={start:a.start,end:a.end,allDay:a.allDay};return e.state.pending={id:a.id,keyboard:n,original:r,times:r,offset:0},n&&e.say(`Picked up ${a.title}. Arrow keys move it, Space drops it, Escape cancels.`),!0}function Fa(e,t){let n=e.state.pending;e.state.pending=null,e.focusAfter=n.keyboard?{eventId:n.id}:null;let a=n.times.start.getTime()!==n.original.start.getTime();t&&a?(e.callbacks.onMove?.(n.id,{...n.times}),e.say(`Moved to ${Te({...G(e,n.id),...n.times},e.format)}.`)):n.keyboard&&e.say(t?"Not moved.":"Move cancelled."),e.render()}function hm(e,t){let n=e.state.pending,a=e.state.view!=="month"&&!X({...G(e,n.id),...n.times}),r=e.state.view==="month"?{days:7}:a?{minutes:e.state.snap}:null,o={ArrowLeft:{days:-1},ArrowRight:{days:1}};if(r&&(o.ArrowDown=r,o.ArrowUp={days:-(r.days??0),minutes:-(r.minutes??0)}),t.key===" "||t.key==="Enter")Fa(e,!0);else if(t.key==="Escape"||t.key==="Tab")Fa(e,!1);else if(Object.hasOwn(o,t.key))n.times=mm(n.times,o[t.key]),pm(e,n.times.start),e.say(Te({...G(e,n.id),...n.times},e.format));else return;t.key!=="Tab"&&t.preventDefault()}function gm(e,t){if(t.repeat&&(t.key===" "||t.key==="Enter")&&t.target.closest?.(je)){t.preventDefault();return}if(e.state.pending?.keyboard){hm(e,t);return}if(e.state.drawing&&qi(e,t))return;let n=t.target.closest?.(je);if(n&&(zi(e,n,t)||xm(e,n,t)))return;if(n&&t.key===" "){t.preventDefault(),Zi(e,n,!0)?(e.focusAfter={eventId:e.state.pending.id},e.render()):e.say("This event cannot be moved.");return}let a=t.target.closest?.(Yi);if(!a)return;if(!e.state.drawing&&$n(t)&&Ki(e,a)){t.preventDefault();return}e.state.focusDate=z(a.getAttribute("data-date"))??e.state.focusDate;let r=fm(e,t.key);r&&(t.preventDefault(),Ka(e,r),Gi(e))}function bm(e,t){let n=e.doc.elementFromPoint?.(t.x,t.y),a=e.state.pending,r=n?.closest?.("[data-date]");if(!r||!e.body.contains(r))return null;let o=z(r.getAttribute("data-date")),i=a.original,s=A(i.start,dt(i.start,o)),c=n.closest(`.${p}-column`);if(c&&!X({...G(e,a.id),...i})){let u=pe(e,c,t.y);u!==null&&(s=B(o,Math.max(0,u-a.offset)))}let l=i.end?new Date(s.getTime()+(i.end-i.start)):null;return{...i,start:s,end:l}}function vm(e){D(e.life,e.body,{selector:`${je}[data-movable]`,canStart:(t,n)=>!e.state.pending&&!n.target.closest?.(`.${p}-event-handle`),onStart(t,n){if(!Zi(e,t,!1))return;let a=t.closest(`.${p}-column`),r=a?pe(e,a,n.y):null;e.state.pending.offset=r===null?0:r-Ue(e.state.pending.original.start),t.classList.add("is-grabbed")},onMove(t){let n=e.state.pending&&bm(e,t);!n||n.start.getTime()===e.state.pending.times.start.getTime()||(e.state.pending.times=n,e.render())},onEnd(t){e.state.pending&&Fa(e,t!==null)}})}function xm(e,t,n){if(typeof e.callbacks.onMenu!="function"||!(n.key==="ContextMenu"||n.key==="F10"&&n.shiftKey))return!1;n.preventDefault();let a=t.getBoundingClientRect();return e.callbacks.onMenu(t.getAttribute("data-ui-id"),{x:a.left,y:a.bottom}),!0}function ym(e,t){let n=t.target.closest?.(je);!n||typeof e.callbacks.onMenu!="function"||(t.preventDefault(),e.callbacks.onMenu(n.getAttribute("data-ui-id"),{x:t.clientX,y:t.clientY}))}function wm(e,t){let n=t.target.closest?.(je);n&&!e.drawing&&!e.state.pending&&_a(e,n.getAttribute("data-ui-id"))}function Qi(e){e.life.on(e.body,"click",t=>um(e,t)),e.life.on(e.body,"keydown",t=>gm(e,t)),e.life.on(e.body,"contextmenu",t=>ym(e,t)),e.life.on(e.body,"focusin",t=>wm(e,t)),e.life.on(e.body,"keyup",t=>{t.key===" "&&(t.target.closest?.(je)||e.spaceTaken)&&t.preventDefault(),t.key===" "&&(e.spaceTaken=!1)}),Wi(e),vm(e),Bi(e),Xi(e),Ri(e)}var Ji=Object.freeze({previous:"Previous",next:"Next",today:"Today",allDay:"All day",views:"View",month:"Month",week:"Week",day:"Day",hours:"Hours",resized:"Now",hintNone:"Select an event to see what it can do",hintCreate:"drag across empty slots to add one",hintCreateDays:"drag across days to add one",hintOpen:"Enter opens",hintMove:"drag to move",hintResize:"drag the bottom edge to resize",hintKeys:"Alt+Shift+Up or Down resizes",hintDraw:"N on a day draws one",hintMore:"Shift+F10 or right-click for more",hintMoreHeld:xn,more:ot,hintDrawTime:"Up and Down move the time · Left and Right the day · Enter or Space starts the range · Escape cancels",hintDrawTimeEnd:"Up and Down set the end · Enter or Space adds the range · Escape cancels",hintDrawDays:"The arrows move the day · Enter or Space starts the range · Escape cancels",hintDrawDaysEnd:"The arrows set the end · Enter or Space adds the range · Escape cancels",drawStart:"Drawing a range: {when}.",drawAnchor:"Starts {when}.",drawn:"Range drawn: {range}.",drawCancelled:"No range drawn."});function km(e){let{doc:t,labels:n,life:a}=e,r=d(t,"div",{className:`${p}-toolbar`}),o=d(t,"div",{className:`${p}-nav`});o.append(S(t,{className:`${p}-prev`,label:"‹",ariaLabel:n.previous,signal:a.signal,onClick:()=>e.shift(-1)}),S(t,{className:`${p}-today`,label:n.today,signal:a.signal,onClick:()=>e.navigate(e.state.view,I(new Date),{focus:!1})}),S(t,{className:`${p}-next`,label:"›",ariaLabel:n.next,signal:a.signal,onClick:()=>e.shift(1)}));let i=d(t,"h2",{className:`${p}-title`,attrs:{"aria-live":"polite"}});return e.titleText=x(t,i),e.viewGroup=d(t,"div",{className:`${p}-views`,attrs:{role:"group","aria-label":n.views}}),r.append(o,i,e.viewGroup),r}function Am(e){let{views:t}=e.state,n=e.viewGroup,a=Array.from(n.children,o=>o.getAttribute("data-view")).join()===t.join(),r=!a&&n.contains(e.doc.activeElement)?e.doc.activeElement.getAttribute("data-view"):null;a||n.replaceChildren(...t.map(o=>S(e.doc,{className:`${p}-view`,label:"",signal:e.life.signal,attrs:{"data-view":o},onClick:()=>e.navigate(o,e.state.focusDate,{focus:!1})})));for(let o of n.children){let i=o.getAttribute("data-view");h(o.firstChild,e.labels[i]??i),o.setAttribute("aria-pressed",String(i===e.state.view)),i===r&&o.focus({preventScroll:!0})}}function Sm(e){let t=T(e.state.focusDate),n=Array.from(e.body.querySelectorAll(`.${p}-day, .${p}-day-head`)),a=n.find(o=>o.getAttribute("data-date")===t)??n.find(o=>!o.closest(".is-outside"))??n[0];for(let o of n)o.setAttribute("tabindex",o===a?"0":"-1");let r=a?.getAttribute("data-date");for(let o of e.body.querySelectorAll(`.${p}-event, .${p}-more`))o.setAttribute("tabindex",o.closest("[data-date]")?.getAttribute("data-date")===r?"0":"-1")}function $m(e){let t=e.doc.activeElement;return!t||!e.body.contains(t)?null:t.matches(`.${p}-event`)?{eventId:t.getAttribute("data-ui-id"),keep:!0}:t.matches(`.${p}-day, .${p}-day-head`)?{day:!0,keep:!0}:t.matches(`.${p}-scroller`)?{scroller:!0,keep:!0}:null}function Tm(e){let t=e.focusAfter;if(e.focusAfter=null,!t)return;let n=t.keep?{preventScroll:!0}:void 0;if(t.scroller){e.body.querySelector(`.${p}-scroller`)?.focus(n);return}let a=t.eventId?`.${p}-event`:`.${p}-day, .${p}-day-head`,r=Array.from(e.body.querySelectorAll(a)).find(o=>t.eventId?o.getAttribute("data-ui-id")===t.eventId:o.getAttribute("data-date")===T(e.state.focusDate));r&&(r.setAttribute("tabindex","0"),r.focus(n))}function Im(e){let{state:t}=e;e.focusAfter===null&&(e.focusAfter=$m(e));let n=e.more!==void 0&&e.doc.activeElement===e.more,a=ut(t.view,t.anchor,t.weekStartsOn);a.some(i=>V(i,t.focusDate))||(t.focusDate=I(t.view==="month"?t.anchor:a[0])),e.title=Ni(t.view,a,e.format),h(e.titleText,e.title),Am(e);let r=t.pending,o=r?t.events.map(i=>i.id===r.id?{...i,...r.times}:i):t.events;return e.root.setAttribute("data-view",t.view),t.view==="month"?Ei(e,a,o):Li(e,a,o),Pa(e),Sm(e),e.drawing=!0,Tm(e),e.drawing=!1,Ie(e),n&&e.more.focus({preventScroll:!0}),a}function Mm(e,t){let{state:n}=e;if(n.views=(Array.isArray(t.views)?t.views:Ct).filter(s=>Ct.includes(s)),n.views.length===0)throw new TypeError("Calendar needs at least one of month, week, day");t.view!==e.last.view&&n.views.includes(t.view)&&(n.view=t.view),n.views.includes(n.view)||(n.view=n.views[0]);let a=t.date===void 0?null:H(t.date);if(t.date!==void 0&&!a)throw new TypeError(`Calendar date is not a date: ${String(t.date)}`);a&&T(a)!==e.last.date&&(n.anchor=I(a),n.focusDate=n.anchor),e.last={view:t.view,date:a?T(a):e.last.date,selectedId:e.last.selectedId},n.events=Ti(t.events??[]);let r=t.selectedId??null;r!==e.last.selectedId&&(e.last.selectedId=r,n.selectedId=r),n.weekStartsOn=Number.isInteger(t.weekStartsOn)?(t.weekStartsOn%7+7)%7:0,n.now=H(t.now)??new Date,n.snap=Number.isInteger(t.snapMinutes)&&t.snapMinutes>0&&t.snapMinutes<=240?t.snapMinutes:15;let o=Number.isInteger(t.hours?.start)?N(t.hours.start,0,23):0,i=Number.isInteger(t.hours?.end)?N(t.hours.end,1,24):24;n.hours=i>o?{start:o,end:i}:{start:0,end:24},(t.locale!==n.locale||!e.format)&&(n.locale=t.locale,e.format=Mi(t.locale)),e.root.setAttribute("aria-label",String(t.label??"Calendar"))}function Nm(e,t,n){let a=v(e),r=g(),o=d(a,"div",{className:p,attrs:{role:"region",[j]:!0}}),i=I(new Date),s={doc:a,life:r,root:o,callbacks:t,labels:{...Ji,...n},format:null,last:{},focusAfter:null,state:{view:"month",anchor:i,focusDate:i,events:[],views:[...Ct],pending:null,creating:null,drawing:null,selectedId:null}};return o.append(km(s)),s.hint=d(a,"p",{className:`${p}-hint`}),s.hintText=x(a,s.hint),o.append(s.hint),s.body=d(a,"div",{className:`${p}-body`}),o.append(s.body),s.region=ge(o),s.say=c=>be(s.region,c),s.render=()=>Im(s),s}function Em(e){let t=e.doc.defaultView?.ResizeObserver;if(typeof t!="function")return;let n=new t(()=>{!e.life.dead&&!e.pressing&&!e.state.pending&&!e.state.creating&&Ie(e)});n.observe(e.body),e.life.add(()=>n.disconnect())}function Lm(e,t={}){let n=Nm(e,t,t.labels);return b(n.doc),n.navigate=(a,r,{focus:o})=>{n.state.view=a,n.state.anchor=I(r),n.state.focusDate=I(r),o&&(n.focusAfter={day:!0});let i=n.render();t.onNavigate?.({view:a,date:T(n.state.anchor),start:i[0],end:A(i[i.length-1],1)})},n.shift=a=>n.navigate(n.state.view,Ot(n.state.view,n.state.anchor,a),{focus:!1}),Qi(n),Em(n),e.append(n.root),{update(a={}){n.life.dead||(Mm(n,a),!n.state.pending&&!n.state.creating&&n.render())},focusDay(a){let r=H(a);return n.life.dead||!r||n.state.pending||n.state.creating?!1:(Ka(n,I(r)),!0)},destroy(){n.life.destroy()&&n.root.remove()}}}var m="cloudcanvas-ui-timeline",_=Object.freeze({day:{perDay:64,pad:2},week:{perDay:20,pad:7},month:{perDay:5,pad:31}}),qa=864e5,Dm=Object.freeze(["success","warning","danger","muted"]),Ga=Object.freeze(["day","week","month"]);function Cm(e){let{group:t}=e;if(t===null||typeof t!="object"){let a=typeof e.groupId=="string"&&e.groupId.trim()!==""?e.groupId:null;return{group:t?String(t):"",groupId:a,collapsed:!1}}let n=t.id??null;if(n!==null&&(typeof n!="string"||n.trim()===""))throw new TypeError(`Timeline item ${e.id} has a group with an invalid id: ${String(n)}`);return{group:String(t.label??n??""),groupId:n,collapsed:t.collapsed===!0}}function Om(e){let t=e!==null&&typeof e=="object";return{status:String((t?e.label:e)??""),statusTone:t&&Dm.includes(e.tone)?e.tone:""}}function Rm(e){let t=Array.isArray(e.depends)?e.depends.filter(n=>typeof n=="string"&&n!==e.id):[];return[...new Set(t)]}function _m(e,t){let n=H(e.start);if(!n)throw new TypeError(`Timeline item ${t} has no valid start`);let a=e.end===void 0||e.end===null?null:H(e.end);if(e.end!==void 0&&e.end!==null&&!a)throw new TypeError(`Timeline item ${t} has an invalid end`);let r=Number.isFinite(e.progress)?Math.min(1,Math.max(0,e.progress)):null;return{id:t,title:String(e.title??t),start:n,end:a&&a>n&&e.milestone!==!0?a:null,...Cm(e),...Om(e.status),depends:Rm(e),tone:e.tone?String(e.tone):"",progress:r,movable:e.movable!==!1}}function es(e){if(!Array.isArray(e))throw new TypeError("Timeline items must be an array");let t=new Set;return e.map(n=>{let a=n?.id;if(typeof a!="string"||a.trim()===""||t.has(a))throw new TypeError(`Invalid or duplicate timeline id: ${String(a)}`);return t.add(a),_m(n,a)})}function Wa(e,t,n){let{pad:a}=_[t],r=I(n),o=I(n);for(let i of e){i.start<r&&(r=I(i.start));let s=i.end??i.start;s>o&&(o=I(s))}return{start:A(r,-a),end:A(o,a+1)}}function Nn(e){return Math.round((e.end.getTime()-e.start.getTime())/qa)}function P(e,t,n){return(e.getTime()-t.start.getTime())/qa*_[n].perDay}function mt(e,t){return P(e.end,e,t)}var Mn=20;function _t(e,t,n){let a=P(e.start,t,n);if(!e.end)return{left:a,width:0,point:!0};let r=P(e.end,t,n)-a;return r<Mn?{left:a,width:Mn,point:!1,clamped:!0}:{left:a,width:r,point:!1}}function ts(e,t,n=1){let a=[],r=t==="month"?kn(e.start):t==="week"?Se(e.start,n):e.start;for(;r<e.end;)r>=e.start&&a.push(r),r=t==="month"?wn(r,1):A(r,t==="week"?7:1);return a}function zt(e,t,n="move"){let a=n===!0?"end":n===!1?"move":n;if(a==="end"){let r=A(e.end??e.start,t);return{start:e.start,end:r>e.start?r:e.end??null}}if(a==="start"){let r=A(e.start,t);return e.end&&r<e.end?{start:r,end:e.end}:{start:e.start,end:e.end??null}}return{start:A(e.start,t),end:e.end?A(e.end,t):null}}function ns(e,t){return Math.floor(e/_[t].perDay)}function as(e,t){let n=Ga.indexOf(e)+t;return Ga[Math.max(0,Math.min(Ga.length-1,n))]}function me(e,t,n){return new Date(t.start.getTime()+e/_[n].perDay*qa)}var ht=64,rs=480,zm=16,Bm=64,Pm=160,Hm=96,os=`.${m}-gutter-handle`;function Va(e){let t=e.sheet.clientWidth>0?e.sheet.clientWidth-Hm:rs;return Math.max(ht,Math.min(rs,t))}function O(e){if(e.state.gutter!==null)return e.state.gutter;let t=e.gutterNode?.parentElement?.getBoundingClientRect().width??0;return t>0?t:Pm}function is(e){let t=e.gutterNode;t&&(t.setAttribute("aria-valuenow",String(Math.round(O(e)))),t.setAttribute("aria-valuemax",String(Math.round(Va(e)))))}function Bt(e,t){let n=Math.round(N(t,ht,Va(e)));return e.state.gutter=n,e.root.style.setProperty("--timeline-gutter",`${n}px`),is(e),e.windowMoved?.(),n}function ss(e){let t=d(e.doc,"div",{className:`${m}-gutter-handle`,attrs:{role:"separator","aria-orientation":"vertical",tabindex:"0","aria-label":e.labels.gutter,"aria-valuemin":ht,title:e.labels.gutter}});return e.gutterNode=t,e.root.setAttribute("data-can-gutter",""),is(e),t}function Um(e,t){if(!t.target.closest?.(os))return;let a=t.shiftKey?Bm:zm,r={ArrowLeft:O(e)-a,ArrowRight:O(e)+a,Home:ht,End:Va(e)}[t.key];if(r===void 0)return;t.preventDefault();let o=O(e),i=Bt(e,r);i!==Math.round(o)&&e.callbacks.onGutter?.(i)}function cs(e){let t=null;D(e.life,e.sheet,{selector:os,onStart(n,a){t={x:a.x,width:O(e)},n.classList.add("is-grabbed")},onMove(n){t&&Bt(e,t.width+n.x-t.x)},onEnd(n){e.gutterNode?.classList.remove("is-grabbed"),n===null&&t?Bt(e,t.width):t&&e.callbacks.onGutter?.(O(e)),t=null}}),e.life.on(e.sheet,"keydown",n=>Um(e,n))}var jm=`.${m}-track`;function Xa(e,t,n){let a=Math.min(t,n),r=Math.abs(n-t)+1,o=A(e.domain.start,a);return{start:o,end:A(o,r),first:a,days:r}}function Ya(e,t=`${m}-draft`){let n=d(e.doc,"div",{className:t,attrs:{"aria-hidden":"true"}});return n.append(d(e.doc,"span",{className:`${m}-draft-words`})),n}function Za(e,t,n){let a=_[e.state.scale].perDay;t.style.setProperty("--timeline-x",`${n.first*a}px`),t.style.setProperty("--timeline-w",`${n.days*a}px`);let r=A(n.end,-1);t.firstChild.textContent=n.days===1?e.format.format(n.start):`${e.format.format(n.start)} – ${e.format.format(r)}`}function ls(e,t,n){let a=ns(n.x-t.track.getBoundingClientRect().left,e.state.scale);return Math.min(Nn(e.domain)-1,Math.max(0,a))}function Fm(e,t,n){let a=Xa(e,t.from,ls(e,t,n));Za(e,t.band,a),t.span=a}function Km(e,t){let n=e.state.creating;e.state.creating=null,n.band.remove(),t!==null&&n.span&&e.callbacks.onCreate({groupId:n.groupId,start:n.span.start,end:n.span.end}),e.render()}function ds(e){let t=n=>{e.state.creating&&Fm(e,e.state.creating,n)};D(e.life,e.sheet,{selector:jm,canStart:(n,a)=>typeof e.callbacks.onCreate=="function"&&!e.state.pending&&a.target===n,onStart(n,a){let r=Ya(e);n.append(r),e.state.creating={track:n,band:r,groupId:n.getAttribute("data-group-id"),span:null,from:0},e.state.creating.from=ls(e,e.state.creating,a),e.paint()},onMove(n){t(n),e.edge.follow(n,t)},onEnd(n){e.edge.stop(),e.state.creating&&Km(e,n)}})}var Gm=56;function En({start:e,end:t},n){let a=I(t),r=t.getTime()===a.getTime()?A(t,-1):a;return r>I(e)?`${n(e)} to ${n(r)}`:n(e)}function Qa(e,t){let n=c=>e.format.format(c),a=t.end?En(t,n):`${n(t.start)}, ${e.labels.milestone}`,r=t.end&&_t(t,e.domain,e.state.scale).clamped?`, ${e.labels.clamped}`:"",o=t.status?`, ${t.status}`:"",i=t.progress===null?"":`, ${Math.round(t.progress*100)}% ${e.labels.done}`,s=t.depends.filter(c=>e.byId.has(c)).map(c=>e.byId.get(c).title);return`${t.title}, ${a}${r}${o}${i}${s.length?`, ${e.labels.dependsOn} ${s.join(", ")}`:""}`}function Ln(e,t){e.style.setProperty("--timeline-x",`${t.left}px`),e.style.setProperty("--timeline-w",`${t.width}px`)}function qm(e,t,n,a){let{doc:r}=e,o=Qa(e,t),i=d(r,"button",{className:`${m}-bar`,attrs:{type:"button",tabindex:"-1","data-ui-id":t.id,title:o,"aria-label":o,"data-tone":t.tone||null,"data-status-tone":t.statusTone||null,"data-movable":t.movable?"true":null}});if(i.classList.toggle("is-point",n.point),i.classList.toggle("is-short",!n.point&&!a),i.classList.toggle("is-grabbed",e.state.pending?.id===t.id),Ln(i,n),t.progress!==null&&i.style.setProperty("--timeline-progress",String(t.progress)),a&&i.append(d(r,"span",{className:`${m}-bar-title`,text:t.title})),t.movable&&!n.point)for(let s of["handle-start","handle"])i.append(d(r,"span",{className:`${m}-${s}`,attrs:{"aria-hidden":"true"}}));return i}function Wm(e,t,n){let a=d(e.doc,"span",{className:`${m}-outside`,text:t.title,attrs:{"aria-hidden":"true","data-ui-for":t.id}});return a.classList.toggle("is-point",n.point),Ln(a,n),a}var Vm=88;function Xm(e,t,n){let a=d(e.doc,"span",{className:`${m}-link`,attrs:{"aria-hidden":"true","data-link-from":t.id,title:e.labels.link}});return a.classList.toggle("is-point",n.point),a.classList.toggle("is-narrow",n.width<Vm),Ln(a,n),a}function Ym(e,t){let n=d(e.doc,"div",{className:`${m}-track`,attrs:{role:"gridcell","data-group-id":t.groupId}}),a=_t(t,e.domain,e.state.scale),r=!a.point&&a.width>=Gm;return n.append(qm(e,t,a,r)),typeof e.callbacks.onLink=="function"&&n.append(Xm(e,t,a)),r||n.append(Wm(e,t,a)),n}function Zm(e,t){let n=t.group?2:1,a=d(e.doc,"div",{className:`${m}-row`,attrs:{role:"row","aria-level":n,"data-row-id":t.id}});return a.append(d(e.doc,"div",{className:`${m}-label`,text:t.title,attrs:{"aria-hidden":"true","data-ui-for":t.id,title:t.title}}),Ym(e,t)),a}function Qm(e,t){let n=t.collapsed?e.labels.expand:e.labels.collapse;return d(e.doc,"button",{className:`${m}-group-toggle`,attrs:{type:"button",tabindex:"-1","data-group-id":t.groupId,"aria-expanded":String(!t.collapsed),"aria-label":n.replace("{group}",t.group),title:n.replace("{group}",t.group)}})}function Jm(e,t){let n=e.state.items.filter(a=>a.groupId===t.groupId).length;return d(e.doc,"span",{className:`${m}-group-count`,text:n,attrs:{title:e.labels.hidden.replace("{count}",String(n))}})}function eh(e,t){return e.state.items.filter(n=>n.groupId===t.groupId&&(t.groupId!==null||n.group===t.group))}function Ja(e,t){let n=eh(e,t),a=new Date(Math.max(e.domain.start,Math.min(...n.map(i=>i.start)))),r=new Date(Math.min(e.domain.end,Math.max(...n.map(i=>i.end??i.start)))),o=P(a,e.domain,e.state.scale);return{left:o,width:Math.max(Mn,P(r,e.domain,e.state.scale)-o),count:n.length}}function th(e,t){let n=Ja(e,t),a=(n.count===1?e.labels.summaryOne:e.labels.summary).replace("{group}",t.group).replace("{count}",String(n.count)),r=d(e.doc,"span",{className:`${m}-summary`,attrs:{"aria-hidden":"true",title:a,"data-ui-for":t.groupId}});return r.append(d(e.doc,"span",{className:`${m}-summary-title`,text:a})),Ln(r,n),r}function nh(e,t){let n=d(e.doc,"div",{className:`${m}-track`,attrs:{role:"gridcell","aria-hidden":"true","data-group-id":t.groupId}});return t.collapsed&&n.append(th(e,t)),n}function ah(e,t){let n=d(e.doc,"div",{className:`${m}-group`,attrs:{role:"row","aria-level":1}}),a=d(e.doc,"div",{className:`${m}-group-cell`,attrs:{role:"gridcell"}});return n.append(a),(typeof e.callbacks.onCreate=="function"||t.collapsed)&&n.append(nh(e,t)),t.groupId===null?(a.textContent=t.group,n):(a.append(d(e.doc,"button",{className:`${m}-group-label`,text:t.group,attrs:{type:"button","data-ui-id":t.groupId}})),typeof e.callbacks.onToggleGroup!="function"||(n.setAttribute("aria-expanded",String(!t.collapsed)),a.append(Qm(e,t)),t.collapsed&&a.append(Jm(e,t))),n)}var rh=(e,t)=>!t||e.group!==t.group||e.groupId!==t.groupId;function us(e,t){let n=d(e.doc,"div",{className:`${m}-rows`,attrs:{role:"treegrid","aria-label":e.root.getAttribute("aria-label")}}),a=null;for(let r of t)rh(r,a)&&r.group&&n.append(ah(e,r)),a=r,r.collapsed||n.append(Zm(e,r));return n}function fs(e){let t=d(e.doc,"div",{className:`${m}-axis`}),n=d(e.doc,"div",{className:`${m}-corner`});n.append(ss(e));let a=d(e.doc,"div",{className:`${m}-ticks`,attrs:{"aria-hidden":"true"}}),r=e.tickFormats[e.state.scale];for(let o of ts(e.domain,e.state.scale)){let i=d(e.doc,"div",{className:`${m}-tick`,text:r.format(o)});i.style.setProperty("--timeline-x",`${P(o,e.domain,e.state.scale)}px`),a.append(i)}return t.append(n,a),t}var ps=7,oh=44;function er(e){return Math.max(0,O(e)+mt(e.domain,e.state.scale)-(e.sheet.clientWidth||0))}function hs(e,t,[n,a],r){return r&&a-n<=t?(n+a)/2-t/2:n<e||r&&a-n>t?n:a-t}var ih=(e,t,n)=>n?Math.min(Math.max(e,oh),t/4):0;function Dn(e,t,n,{centre:a=!1}={}){let{sheet:r}=e,o=(r.clientWidth||0)-O(e),i=r.scrollLeft,s=ih(n-t,o,a);return!(o>0)||!e.domain||t-s>=i&&n+s<=i+o?!1:(r.scrollLeft=N(hs(i,o,[t,n],a),0,er(e)),e.windowMoved(),r.scrollLeft!==i)}function Cn(e,t,{centre:n=!1}={}){let{sheet:a}=e,r=a.clientHeight||0,o=t?.getBoundingClientRect();if(!(r>0)||!o||!(o.height>0))return;let i=a.querySelector(`.${m}-axis`)?.getBoundingClientRect().height||0,s=a.scrollTop,c=o.top-a.getBoundingClientRect().top+s,l=r-i;c>=s+i&&c+o.height<=s+r||(a.scrollTop=Math.max(0,hs(s,l,[c-i,c+o.height-i],n)))}function ms(e,t,n){return Array.from(e.sheet.querySelectorAll(`.${m}-${t}`)).find(a=>a.getAttribute("data-ui-id")===n)??null}function gs(e,t){let n=e.byId.get(t)??null,a=n&&ms(e,"bar",t);if(a){let{left:l,width:u,point:f}=_t(n,e.domain,e.state.scale);return Dn(e,f?l-ps:l,f?l+ps:l+u,{centre:!0}),Cn(e,a.closest(`.${m}-row`),{centre:!0}),!0}let r=n?n.groupId:t,o=e.state.items.find(l=>l.groupId===r),i=r!==null&&o?ms(e,"group-label",r)?.closest(`.${m}-group`):null;if(!i)return!1;let{left:s,width:c}=Ja(e,o);return Dn(e,s,s+c,{centre:!0}),Cn(e,i,{centre:!0}),!0}var On=`.${m}-track`,sh=864e5;function Rn(e,t){let n=t.parentElement,a=n?.getAttribute("data-row-id");if(a)return e.byId.get(a)?.group||e.labels.noGroup;let r=n?.querySelector(`.${m}-group-cell`);return(r?.querySelector(`.${m}-group-label`)??r)?.textContent||e.labels.noGroup}function nr(e){let t=new Map;return Array.from(e.sheet.querySelectorAll(On),n=>{let a=n.parentElement?.getAttribute("data-row-id");if(a)return{track:n,key:`item ${a}`};let r=`heading ${n.getAttribute("data-group-id")??""} ${Rn(e,n)}`;return t.set(r,(t.get(r)??0)+1),{track:n,key:`${r} ${t.get(r)}`}})}function ch(e){let t=e.end??A(I(e.start),1);return I(t).getTime()===t.getTime()?t:A(I(t),1)}function tr(e,t){return N(Math.round((I(t).getTime()-e.domain.start.getTime())/sh),0,Nn(e.domain)-1)}function lh(e,t){let n=t.days===1?e.labels.oneDay:e.labels.days.replace("{count}",String(t.days));return`${En(t,a=>e.format.format(a))}, ${n}`}function gt(e){let t=e.state.cursor,n=t&&nr(e).find(o=>o.key===t.key);if(!n)return t&&ar(e),null;let a=tr(e,t.at);t.at=A(e.domain.start,a);let r=Xa(e,t.anchor?tr(e,t.anchor):a,a);return t.band?.parentElement!==n.track&&(t.band?.remove(),t.band=Ya(e,`${m}-draft is-keyboard`),n.track.append(t.band)),Za(e,t.band,r),{span:r,track:n.track}}function bs(e,t){let n=_[e.state.scale].perDay,a=tr(e,e.state.cursor.at)*n;Dn(e,a,a+n),Cn(e,t.parentElement)}function vs(e){e.state.cursor.band?.remove(),e.state.cursor=null,e.paint()}function ar(e){e.state.cursor&&(vs(e),e.say(e.labels.drawCancelled))}function xs(e,t){if(typeof e.callbacks.onCreate!="function"||e.busy())return!1;let n=t.closest(On)??t.closest(`.${m}-group`)?.querySelector(On),a=n&&nr(e).find(s=>s.track===n);if(!a)return!1;let r=t.closest(On)?e.byId.get(t.getAttribute("data-ui-id")):null,o=r?ch(r):I(e.state.now);e.state.cursor={key:a.key,at:o,anchor:null,band:null},gt(e),bs(e,n),e.paint();let i=e.labels.drawStart.replace("{group}",Rn(e,n)).replace("{date}",e.format.format(e.state.cursor.at));return e.say(`${i} ${ft(e.labels.hintDrawing)}`),!0}function ys(e,{row:t=!1}={}){let n=gt(e);if(!n)return;let a=e.state.cursor;bs(e,n.track);let r=a.anchor?lh(e,n.span):e.format.format(a.at);e.say(t?`${Rn(e,n.track)}: ${r}`:r)}function dh(e,t){let n=e.state.cursor,a=nr(e),r=a.findIndex(o=>o.key===n.key);n.key=a[N(r+t,0,a.length-1)].key,ys(e,{row:!0})}function uh(e){let t=e.state.cursor;if(!t.anchor){t.anchor=t.at,gt(e),e.paint(),e.say(`${e.labels.drawAnchor.replace("{date}",e.format.format(t.at))} ${ft(e.labels.hintSpanning)}`);return}let n=gt(e);if(!n)return;let{span:a,track:r}=n,o=Rn(e,r);vs(e),e.callbacks.onCreate({groupId:r.getAttribute("data-group-id"),start:a.start,end:a.end}),e.say(e.labels.drawn.replace("{range}",En(a,i=>e.format.format(i))).replace("{group}",o))}function ws(e,t){let n={ArrowLeft:-1,ArrowRight:1}[t.key],a={ArrowUp:-1,ArrowDown:1}[t.key];if((t.key===" "||t.key==="Enter")&&t.repeat){t.preventDefault();return}if(n!==void 0)e.state.cursor.at=A(e.state.cursor.at,n),ys(e);else if(a!==void 0)dh(e,a);else if(t.key===" "||t.key==="Enter")e.spaceTaken=t.key===" ",uh(e);else if(t.key==="Escape"||t.key==="Tab")ar(e);else return;t.key!=="Tab"&&t.preventDefault()}function ks(e){let t=e.state.cursor;return t?t.anchor?e.labels.hintSpanning:e.labels.hintDrawing:null}function As(e){Tn(e.life,e.sheet,{active:()=>e.state.cursor!==null,cancel:()=>ar(e)})}var Fe=48,fh=16,ph=24,mh=250,hh=64;function Ss(e,t){let{sheet:n}=e,a=n.getBoundingClientRect().left+O(e),r=n.getBoundingClientRect().left+(n.clientWidth||0);return r-a>2*Fe?t<a+Fe?-Math.min(1,(a+Fe-t)/Fe):t>r-Fe?Math.min(1,(t-r+Fe)/Fe):0:0}function gh(e,t,n){if(!n)return Math.sign(t)*Math.max(1,Math.round(ph*Math.abs(t)));let{perDay:a}=_[e.state.scale];return Math.sign(t)*a*Math.max(1,Math.round(hh/a))}function $s(e){let t={point:null,onScroll:null,cancel:null},n=()=>Ee()?mh:fh,a=()=>{t.cancel=null;let r=t.point?Ss(e,t.point.x):0;if(r===0)return;let o=e.sheet.scrollLeft;e.sheet.scrollLeft=N(o+gh(e,r,Ee()),0,er(e)),e.sheet.scrollLeft!==o&&(t.onScroll(t.point),e.windowMoved(),t.cancel=e.life.later(a,n()))};e.edge={follow(r,o){Object.assign(t,{point:r,onScroll:o}),t.cancel===null&&Ss(e,r.x)!==0&&(t.cancel=e.life.later(a,n()))},stop(){t.cancel?.(),Object.assign(t,{point:null,onScroll:null,cancel:null})}}}var F=`.${m}-bar`,bh=`.${m}-handle`,vh=`.${m}-handle-start`;function Y(e){return Array.from(e.sheet.querySelectorAll(F))}function _n(e,t){return e.state.items.find(n=>n.id===t)??null}function xh(e){return e?.closest?.(vh)?"start":e?.closest?.(bh)?"end":"move"}function Is(e,t,{keyboard:n,mode:a}){let r=_n(e,t);if(!r?.movable)return!1;let o={start:r.start,end:r.end};return e.state.pending={id:t,keyboard:n,mode:a,original:o,times:o,days:0,domain:e.domain},n&&e.say(e.labels.pickedUp.replace("{title}",r.title)),!0}var Ts=(e,t)=>(e?.getTime()??null)===(t?.getTime()??null);function rr(e,t){let n=e.state.pending;e.state.pending=null,e.focusAfter=n.keyboard;let a=!Ts(n.times.start,n.original.start)||!Ts(n.times.end,n.original.end);t&&a?(e.callbacks.onChange?.(n.id,{...n.times}),e.say(`${e.labels.moved}: ${e.describe({..._n(e,n.id),...n.times})}.`)):n.keyboard&&e.say(t?e.labels.notMoved:e.labels.cancelled),e.render()}function yh(e,t,n){let a=e.state.pending;a.times=zt(a.times,t,n),e.focusAfter=!0,e.render(),e.say(e.describe({..._n(e,a.id),...a.times}))}function Ms(e,t){if(t.repeat&&(t.key===" "||t.key==="Enter"))return!0;if(t.key==="ArrowLeft"||t.key==="ArrowRight")yh(e,t.key==="ArrowRight"?1:-1,t.shiftKey?"end":"move");else if(t.key===" "||t.key==="Enter")rr(e,!0);else if(t.key==="Escape"||t.key==="Tab")rr(e,!1);else return!1;return t.key!=="Tab"&&t.preventDefault(),!0}function Ns(e,t){return Is(e,t.getAttribute("data-ui-id"),{keyboard:!0,mode:"move"})?(e.focusAfter=!0,e.render(),!0):!1}function Es(e,t,n){e.callbacks.onChange?.(t,n),e.say(`${e.labels.moved}: ${e.describe({..._n(e,t),...n})}.`)}function wh(e,t){let n=e.state.pending;if(!n)return;let a=t.x-n.originX+e.sheet.scrollLeft-n.originScroll,r=Math.round(a/_[e.state.scale].perDay);r!==n.days&&(n.days=r,n.times=zt(n.original,r,n.mode),e.render())}function Ls(e){let t=n=>wh(e,n);D(e.life,e.sheet,{selector:`${F}[data-movable]`,canStart:()=>!e.state.pending,onStart(n,a,r){Is(e,n.getAttribute("data-ui-id"),{keyboard:!1,mode:xh(r)})&&Object.assign(e.state.pending,{originX:a.x,originScroll:e.sheet.scrollLeft})},onMove(n){t(n),e.state.pending&&e.edge.follow(n,t)},onEnd(n){e.edge.stop(),e.state.pending&&rr(e,n!==null)}})}function kh(e,t){let{labels:n,callbacks:a}=e,r=!!a.onChange&&t.movable;return[a.onActivate&&n.hintOpen,r&&n.hintMove,r&&t.end&&n.hintResize,r&&n.hintKeys,a.onLink&&n.hintLink,a.onDelete&&n.hintDelete,a.onMenu&&(e.crowded===t.id?n.hintMoreHeld:n.hintMore),a.onCreate&&n.hintDraw]}function Ah(e,t){let{labels:n,callbacks:a}=e,r=!!a.onToggleGroup&&e.groups.has(t);return[a.onActivate&&n.hintOpen,a.onAdd&&n.hintAdd,r&&n.hintFold,a.onMenu&&n.hintMore,a.onCreate&&n.hintDraw]}function Sh(e){let{labels:t,callbacks:n}=e;return[t.hintNone,n.onCreate&&t.hintCreate,n.onMenu&&t.hintMore,n.onCreate&&t.hintDraw]}function Ds(e){let{selectedId:t}=e.state,n=ks(e);if(n!==null)return n;let a=Sh(e);return e.byId.has(t)?a=kh(e,e.byId.get(t)):e.groups.has(t)&&(a=Ah(e,t)),a.filter(Boolean).join(" · ")}var $h=Object.freeze(["--timeline-x","--timeline-w"]),Cs=`${m}-row`;function Os(e,t){let n=e.more!==void 0&&e.doc.activeElement===e.more;e.more?.remove(),n&&t?.focus({preventScroll:!0})}function Th(e,t){return!t.classList.contains("is-point")&&!yn(t.getBoundingClientRect().width,e.more.getBoundingClientRect().width)}function Rs(e){let t=e.state.selectedId,n=t!==null&&typeof e.callbacks.onMenu=="function"&&!e.busy()?Y(e).find(r=>r.getAttribute("data-ui-id")===t):null;e.crowded=null;for(let r of e.sheet.querySelectorAll(`.${Cs}.is-crowded`))r.classList.remove("is-crowded");if(!n){Os(e,null);return}e.more??=it(e.doc,`${m}-more`),st(e.more,e.labels.more,e.byId.get(t).title),e.more.setAttribute("data-more-for",t),e.more.classList.toggle("is-point",n.classList.contains("is-point"));for(let r of $h)e.more.style.setProperty(r,n.style.getPropertyValue(r));let a=n.parentElement;e.more.parentElement!==a&&a.append(e.more),Th(e,n)&&(e.crowded=t,n.closest(`.${Cs}`)?.classList.add("is-crowded"),Os(e,n))}function _s(e,t){if(!ne(t))return!1;let n=t.closest(`.${oe}`);return e.callbacks.onMenu?.(n.getAttribute("data-more-for"),ct(n)),!0}function zn(e){let{selectedId:t}=e.state;for(let a of e.sheet.querySelectorAll(`.${m}-bar, .${m}-group-label`))Z(a,a.getAttribute("data-ui-id")===t);for(let a of e.sheet.querySelectorAll(`.${m}-row`))a.classList.toggle("is-current",a.getAttribute("data-row-id")===t);Rs(e);let n=Ds(e);h(e.hintText,n),e.hint.hidden=n===""}function Pt(e,t){let{state:n}=e;n.selectedId!==t&&(n.selectedId=t,zn(e))}var or=`.${m}-group-label`;function Ih(e){return Array.from(e.sheet.querySelectorAll(`${F}, ${or}`))}function zs(e,t){let n=t.getAttribute("data-ui-id");t.matches(F)&&(e.state.focusId=n,C(Y(e),t)),t.focus(),Pt(e,n)}function Mh(e,t,n){let a=Ih(e),r=a.indexOf(t),o={ArrowUp:r-1,ArrowDown:r+1,Home:0,End:a.length-1}[n.key];return o===void 0?!1:(n.preventDefault(),zs(e,a[Math.max(0,Math.min(a.length-1,o))]),!0)}function Nh(e,t,n){let a={ArrowLeft:-1,ArrowRight:1}[n.key];if(a===void 0)return!1;n.preventDefault();let r=Y(e),o=c=>e.byId.get(c.getAttribute("data-ui-id")).start.getTime(),i=[...r].sort((c,l)=>o(c)-o(l)||r.indexOf(c)-r.indexOf(l)),s=i[Math.max(0,Math.min(i.length-1,i.indexOf(t)+a))];return zs(e,s),!0}function Eh(e,t,n){let a={ArrowLeft:-1,ArrowRight:1}[n.key];if(!n.altKey||a===void 0||typeof e.callbacks.onChange!="function")return!1;n.preventDefault();let r=e.byId.get(t.getAttribute("data-ui-id"));if(!r.movable)return!0;let o=n.shiftKey;return o&&!r.end||Es(e,r.id,zt({start:r.start,end:r.end},a,o?"end":"move")),!0}function Lh(e){let t=e.getBoundingClientRect();return{x:t.left,y:t.bottom}}function Dh(e,t,n){let a=e.callbacks,r=t.getAttribute("data-ui-id"),o=t.matches(F),i=o?e.byId.get(r).groupId:r;return n.key==="ContextMenu"||n.key==="F10"&&n.shiftKey?a.onMenu?()=>a.onMenu(r,Lh(t)):null:n.key==="Enter"?o&&a.onActivate?()=>a.onActivate(r):null:n.key==="+"||n.key==="Insert"?a.onAdd&&i!==null?()=>a.onAdd(i):null:(n.key==="Delete"||n.key==="Backspace")&&o&&a.onDelete?()=>a.onDelete(r):null}function Ch(e,t,n){let a=t.getAttribute("data-ui-id"),r=e.groups.get(a)===!0,o={" ":!r,ArrowLeft:r?null:!0,ArrowRight:r?!1:null}[n.key];return o===void 0||typeof e.callbacks.onToggleGroup!="function"?!1:(n.preventDefault(),o!==null&&e.fold(a,o),!0)}function Oh(e,t,n){let a=t.matches(F);if(!a&&Ch(e,t,n)||Mh(e,t,n)||a&&Eh(e,t,n)||a&&!n.altKey&&Nh(e,t,n))return;let r=Dh(e,t,n);r&&(n.preventDefault(),r())}function Rh(e,t){if(e.state.cursor){ws(e,t);return}let n=t.target.closest?.(`${F}, ${or}`);if(n){if(e.state.pending?.keyboard){Ms(e,t);return}if($n(t)&&xs(e,n)){t.preventDefault();return}if(t.key===" "&&n.matches(F)){t.preventDefault(),t.repeat||Ns(e,n);return}Oh(e,n,t)}}function Bs(e){e.life.on(e.sheet,"keydown",t=>Rh(e,t)),e.life.on(e.sheet,"keyup",t=>{let n=t.target.closest?.(`${F}, ${or}`);t.key===" "&&n&&(n.matches(F)||e.callbacks.onToggleGroup||e.spaceTaken)&&t.preventDefault(),t.key===" "&&(e.spaceTaken=!1)})}var _h=`${m}-links`,ir=12;function zh(e,t){if(t.x-e.x>=2*ir)return`M${e.x} ${e.y} H${Math.round((e.x+t.x)/2)} V${t.y} H${t.x}`;let n=Math.round((e.y+t.y)/2);return`M${e.x} ${e.y} H${e.x+ir} V${n} H${t.x-ir} V${t.y} H${t.x}`}function Ps(e,t){let n=t.getBoundingClientRect(),a=Math.round(n.top-e.top+n.height/2);return{end:{x:Math.round(n.right-e.left),y:a},start:{x:Math.round(n.left-e.left),y:a}}}function Bh(e,t){return e.state.items.flatMap(n=>n.depends.filter(a=>t.has(a)&&t.has(n.id)).map(a=>[a,n.id]))}function Ph(e,[t,n],a){let r=y(e.doc,"g",{class:`${m}-connector`,"data-from":t,"data-to":n});return r.append(y(e.doc,"path",{class:`${m}-connector-line`,d:zh(a.get(t).end,a.get(n).start),"marker-end":`url(#${e.id}-arrow)`})),r}function Hh(e){let t=y(e.doc,"marker",{id:`${e.id}-arrow`,viewBox:"0 0 10 10",refX:10,refY:5,markerWidth:7,markerHeight:7,orient:"auto"});t.append(y(e.doc,"path",{d:"M0,0 L10,5 L0,10 z",class:`${m}-arrow`}));let n=y(e.doc,"defs",{});return n.append(t),n}function Hs(e){return e.links=y(e.doc,"svg",{class:_h,width:1,height:1,"aria-hidden":"true"}),e.links}function Us(e){let t=e.links.getBoundingClientRect(),n=new Map(Y(e).map(a=>[a.getAttribute("data-ui-id"),Ps(t,a)]));e.links.replaceChildren(Hh(e),...Bh(e,n).map(a=>Ph(e,a,n)))}function Uh(e,t,n){let a=se(e.doc.elementFromPoint?.(t.x,t.y));return a!==null&&a!==n&&Y(e).some(r=>r.getAttribute("data-ui-id")===a)?a:null}function js(e,t){for(let n of Y(e))n.classList.toggle("is-drop-target",n.getAttribute("data-ui-id")===t)}function jh(e,t,n){let a=e.links.getBoundingClientRect();t.draft.setAttribute("d",`M${t.from.x} ${t.from.y} L${Math.round(n.x-a.left)} ${Math.round(n.y-a.top)}`)}function Fh(e,t){let n=t.getAttribute("data-link-from"),a=Y(e).find(i=>i.getAttribute("data-ui-id")===n),r=Ps(e.links.getBoundingClientRect(),a).end,o=y(e.doc,"path",{class:`${m}-draft-link`,d:`M${r.x} ${r.y}`});e.links.append(o),e.state.linking={fromId:n,from:r,draft:o,target:null},e.paint()}function Kh(e,t){let{fromId:n,draft:a,target:r}=e.state.linking;e.state.linking=null,a.remove(),js(e,null),e.state.focusId=n,e.focusAfter="keep",t!==null&&r&&e.callbacks.onLink(n,r),e.render()}function Fs(e){D(e.life,e.sheet,{selector:`.${m}-link`,canStart:()=>typeof e.callbacks.onLink=="function"&&!e.state.pending&&!e.state.creating,onStart(t){Fh(e,t)},onMove(t){let n=e.state.linking;n&&(jh(e,n,t),n.target=Uh(e,t,n.fromId),js(e,n.target))},onEnd(t){e.state.linking&&Kh(e,t)}})}var bt=3660,Gh=14,qh=e=>Math.max(0,e.sheet.clientWidth-ht);function sr(e){e.reach.room=Math.max(e.reach.room,qh(e));let{room:t}=e.reach;return t===0?0:Math.max(Gh,Math.ceil(t/_[e.state.scale].perDay))}function cr(e){let{reach:t,state:n}=e,a=Wa(n.items,n.scale,n.now),r=sr(e);return{start:A(a.start,-Math.max(t.before,r)),end:A(a.end,Math.max(t.after,r)),home:a.start}}function Ks(e,t){let{reach:n,state:a}=e,r=Wa(a.items,a.scale,a.now),o=sr(e);n.before=Math.min(bt,Math.max(n.before,dt(t,r.start)+o)),n.after=Math.min(bt,Math.max(n.after,dt(r.end,t)+2*o))}function Gs(e){return e.domain?{date:me(e.sheet.scrollLeft,e.domain,e.domainScale),scale:e.domainScale,start:e.domain.start}:null}function qs(e,t){let{domain:n,state:a}=e;e.domainScale=a.scale,t===null?e.sheet.scrollLeft=P(n.home??n.start,n,a.scale):t.scale===a.scale&&t.start.getTime()!==n.start.getTime()&&(e.sheet.scrollLeft=P(t.date,n,a.scale))}function Wh(e){let{reach:t,state:n}=e,a=Math.max(0,e.sheet.clientWidth-O(e)),r=e.sheet.scrollLeft,o=mt(e.domain,n.scale)-r-a;return{before:r<a/2&&t.before<bt,after:o<a/2&&t.after<bt}}function Vh(e){if(!e.domain||e.busy()||e.drawing)return;let{before:t,after:n}=Wh(e);if(!t&&!n)return;let a=sr(e);t&&(e.reach.before=Math.min(bt,Math.max(e.reach.before,a)+a)),n&&(e.reach.after=Math.min(bt,Math.max(e.reach.after,a)+a)),e.render()}function Ws(e){if(!e.domain||e.busy()||e.drawing)return;let t=cr(e);(t.start.getTime()!==e.domain.start.getTime()||t.end.getTime()!==e.domain.end.getTime())&&e.render()}function Vs(e){e.life.on(e.sheet,"scroll",()=>Vh(e))}var Ht=e=>typeof e.sheet.getClientRects!="function"||e.sheet.getClientRects().length>0;function Xs(e){return e.domain?{date:me(e.sheet.scrollLeft,e.domain,e.domainScale),top:e.sheet.scrollTop}:null}function lr(e){e.domain&&Ht(e)&&(e.held=Xs(e))}function Ys(e){let t=e.asked??(Ht(e)?Xs(e):e.held);return t&&{date:new Date(t.date.getTime()),top:t.top??e.sheet.scrollTop}}function Zs(e,t,n){let a=H(t);return a?(e.asked={date:a,top:Number.isFinite(n)?n:null},e.domain&&!e.busy()&&e.render(),!0):!1}function Qs(e){let{asked:t}=e,n=e.away?e.held:null;return Object.assign(e,{asked:null,away:!1}),t?(Ks(e,t.date),t):n}function Js(e,t){e.sheet.scrollLeft=Math.max(0,P(t.date,e.domain,e.state.scale)),t.top!==null&&(e.sheet.scrollTop=t.top)}function ec(e){!e.life.dead&&e.away&&Ht(e)&&!e.busy()&&e.render()}function tc(e){e.away=!0;let t=e.doc.defaultView?.requestAnimationFrame;e.looking||typeof t!="function"||(e.looking=!0,t(()=>{e.looking=!1,ec(e)}))}function Xh(e){ec(e),Ws(e),e.windowMoved()}function nc(e){e.life.on(e.sheet,"scroll",()=>lr(e));let t=e.doc.defaultView?.ResizeObserver;if(typeof t!="function")return;let n=new t(()=>Xh(e));n.observe(e.sheet),e.life.add(()=>n.disconnect())}var Yh=150;function ac(e){let{sheet:t,domain:n,state:a}=e,r=(t.clientWidth||0)-O(e);if(!n||r<=0)return null;let o=Math.max(0,t.scrollLeft);return{from:me(o,n,a.scale),to:me(o+r-1,n,a.scale)}}function Zh(e){let t=ac(e);return t&&{from:T(t.from),to:T(t.to)}}function Qh(e){let t=ac(e);h(e.rangeText,t?`${e.format.format(t.from)} – ${e.format.format(t.to)}`:"")}function Jh(e,t){let n=Zh(e);n===null||t.last&&t.last.from===n.from&&t.last.to===n.to||(t.last=n,e.callbacks.onWindow(n))}function rc(e){let t={last:null,cancel:()=>{}},n=typeof e.callbacks.onWindow=="function";e.windowMoved=()=>{Qh(e),n&&(t.cancel(),t.cancel=e.life.later(()=>Jh(e,t),t.last===null?0:Yh))},e.life.on(e.sheet,"scroll",()=>e.windowMoved())}var eg=50,tg=300,dr=1.5;function oc(e,t){let{sheet:n}=e,a=O(e),r=Math.max(a,t);return{date:me(r+n.scrollLeft-a,e.domain,e.state.scale),gutter:a,offset:r}}var ng=(e,t)=>oc(e,t-e.sheet.getBoundingClientRect().left),ag=e=>oc(e,O(e)+Math.max(0,(e.sheet.clientWidth||0)-O(e))/2);function rg(e,t){let n=P(t.date,e.domain,e.state.scale);e.sheet.scrollLeft=Math.max(0,t.gutter+n-t.offset)}function ic(e,t,n){e.state.scale=t,e.render(),rg(e,n),e.windowMoved(),e.callbacks.onScale?.(t)}function sc(e,t,n){let a=as(e.state.scale,t);a===e.state.scale||e.busy()||ic(e,a,ng(e,n))}function og(e){let t=0,n=()=>{};e.life.on(e.sheet,"wheel",a=>{if(!(!a.ctrlKey&&!a.metaKey)){if(a.preventDefault(),t+=qt(a,e.sheet.getBoundingClientRect().height).dy,n(),Math.abs(t)>=eg){let r=t<0?-1:1;t=0,sc(e,r,a.clientX);return}n=e.life.later(()=>{t=0},tg)}},{passive:!1})}var ur=e=>Math.abs(e[0].x-e[1].x),ig=e=>(e[0].x+e[1].x)/2;function sg(e){let t=new Map,n=0;e.life.on(e.sheet,"pointerdown",r=>{r.pointerType==="touch"&&(t.set(r.pointerId,{x:r.clientX}),t.size===2&&(n=Math.max(1,ur([...t.values()]))))}),e.life.on(e.sheet,"pointermove",r=>{if(!t.has(r.pointerId)||(t.set(r.pointerId,{x:r.clientX}),t.size!==2))return;let o=[...t.values()],i=Math.max(1,ur(o))/n;i<dr&&i>1/dr||(n=Math.max(1,ur(o)),sc(e,i>=dr?-1:1,ig(o)))});let a=r=>t.delete(r.pointerId);e.life.on(e.sheet,"pointerup",a),e.life.on(e.sheet,"pointercancel",a)}function cc(e){e.setScale=t=>ic(e,t,ag(e)),og(e),sg(e)}function cg(e){let t=Y(e),n=r=>t.find(o=>o.getAttribute("data-ui-id")===r),a=n(e.state.focusId)??n(e.state.selectedId)??t[0]??null;e.state.focusId=a?.getAttribute("data-ui-id")??null,C(t,a),e.focusAfter&&a&&a.focus(e.focusAfter==="keep"?{preventScroll:!0}:void 0),e.focusAfter=!1}var lc=Object.freeze({summary:!0}),dc=e=>e.classList.contains(`${m}-summary`);function lg(e,t){if(_s(e,t.target))return;let n=t.target.closest?.(`.${m}-group-toggle`);if(n){e.fold(n.getAttribute("data-group-id"),n.getAttribute("aria-expanded")==="true");return}let a=Xe(t.target,e.sheet);if(!a||e.state.pending)return;let r=se(a);Pt(e,r),dc(a)?e.callbacks.onActivate?.(r,lc):e.callbacks.onActivate?.(r)}function dg(e,t){let n=t.target.closest?.(`${F}, .${m}-group-label`);if(!n||e.state.pending||e.drawing)return;let a=n.getAttribute("data-ui-id");n.matches(F)&&(e.state.focusId=a),Pt(e,a)}function ug(e,t){let n=Xe(t.target,e.sheet);if(!n||typeof e.callbacks.onMenu!="function")return;t.preventDefault();let a={x:t.clientX,y:t.clientY};dc(n)?e.callbacks.onMenu(se(n),a,lc):e.callbacks.onMenu(se(n),a)}function uc(e){e.writeTabStops=()=>cg(e),e.fold=(t,n)=>e.callbacks.onToggleGroup?.(t,n),e.life.on(e.sheet,"click",t=>lg(e,t)),e.life.on(e.sheet,"contextmenu",t=>ug(e,t)),e.life.on(e.sheet,"focusin",t=>dg(e,t)),As(e),$s(e),Bs(e),Ls(e),ds(e),Fs(e),cs(e),cc(e),Vs(e),nc(e),rc(e)}var fc=Object.freeze({scale:"Zoom",day:"Days",week:"Weeks",month:"Months",today:"Today",done:"done",milestone:"milestone",gutter:"Resize the title column",moved:"Moved",notMoved:"Not moved.",cancelled:"Move cancelled.",pickedUp:"Picked up {title}. Left and Right move it a day, Shift resizes, Space drops it, Escape cancels.",hintNone:"Select a bar to see what it can do",hintCreate:"drag on a row to add one",hintOpen:"Enter opens",hintMove:"drag to move",hintResize:"drag an edge to resize",hintKeys:"Alt+arrows move a day, Alt+Shift+arrows resize",hintLink:"drag the dot to link",hintDelete:"Delete removes",hintAdd:"+ or Insert to add one here",hintFold:"Space folds",hintMore:"Shift+F10 or right-click for more",hintMoreHeld:xn,more:ot,clamped:"shown wider than it lasts",link:"Drag to another bar to link them",dependsOn:"depends on",collapse:"Collapse {group}",expand:"Expand {group}",hidden:"{count} hidden",summary:"{group}, {count} items",summaryOne:"{group}, 1 item",hintDraw:"N draws a span",hintDrawing:"Left and Right move the day · Up and Down the row · Enter or Space starts the span · Escape cancels",hintSpanning:"Left and Right set the end · Enter or Space adds the span · Escape cancels",drawStart:"Drawing a span in {group}: {date}.",drawAnchor:"Starts {date}.",drawn:"Span drawn: {range}, {group}.",drawCancelled:"No span drawn.",days:"{count} days",oneDay:"1 day",noGroup:"no group"});function fg(e){let t=d(e.doc,"div",{className:`${m}-toolbar`});e.scaleGroup=d(e.doc,"div",{className:`${m}-scales`,attrs:{role:"group","aria-label":e.labels.scale}});let n=S(e.doc,{className:`${m}-today`,label:e.labels.today,signal:e.life.signal,onClick:()=>e.scrollToNow()}),a=d(e.doc,"span",{className:`${m}-range`});return e.rangeText=x(e.doc,a),t.append(e.scaleGroup,n,a),t}function pg(e){e.scaleGroup.firstChild||e.scaleGroup.append(...Object.keys(_).map(t=>S(e.doc,{className:`${m}-scale`,label:"",signal:e.life.signal,attrs:{"data-scale":t},onClick:()=>e.setScale(t)})));for(let t of e.scaleGroup.children){let n=t.getAttribute("data-scale");h(t.firstChild,e.labels[n]),t.setAttribute("aria-pressed",String(n===e.state.scale))}}function mg(e){let t=e.sheet.contains(e.doc.activeElement)?e.doc.activeElement:null;return{bar:!!t?.closest(`.${m}-bar`),gutter:!!t?.closest(`.${m}-gutter-handle`),more:!!t?.closest(`.${oe}`),groupId:t?.closest(`.${m}-group-label`)?.getAttribute("data-ui-id")??null}}function hg(e,t){return t===null?null:Array.from(e.sheet.querySelectorAll(`.${m}-group-label`)).find(n=>n.getAttribute("data-ui-id")===t)??null}function gg(e){let{pending:t}=e;return t?e.items.map(n=>n.id===t.id?{...n,...t.times}:n):e.items}function bg(e,t){let{state:n}=e,a=d(e.doc,"div",{className:`${m}-grid`});a.style.setProperty("--timeline-width",`${mt(e.domain,n.scale)}px`);let r=d(e.doc,"div",{className:`${m}-now`,attrs:{"aria-hidden":"true"}});return r.style.setProperty("--timeline-x",`${P(n.now,e.domain,n.scale)}px`),a.append(fs(e),Hs(e),us(e,t),r),a}function vg(e){if(!Ht(e)){tc(e);return}let{state:t}=e,n=Gs(e),a=Qs(e);e.domain=t.pending?.domain??cr(e);let r=mg(e);e.drawing=!0,e.sheet.replaceChildren(bg(e,gg(t))),qs(e,n),a&&Js(e,a),Us(e),gt(e);let o=hg(e,r.groupId);!e.focusAfter&&!o&&(r.bar||r.groupId!==null)&&(e.focusAfter="keep"),pg(e),e.writeTabStops(),zn(e),o?.focus({preventScroll:!0}),r.more&&e.more?.focus({preventScroll:!0}),r.gutter&&e.gutterNode?.focus({preventScroll:!0}),e.drawing=!1,e.reveal!==null&&!e.busy()&&gs(e,e.reveal)&&(e.reveal=null),e.windowMoved(),lr(e)}function xg(e,t){e.locale=t,e.format=new Intl.DateTimeFormat(t,{month:"short",day:"numeric"}),e.tickFormats={day:new Intl.DateTimeFormat(t,{weekday:"short",day:"numeric"}),week:e.format,month:new Intl.DateTimeFormat(t,{month:"short",year:"numeric"})}}function yg(e,t){let{seen:n,state:a}=e,r=t.selectedId??null;r!==n.selectedId&&(n.selectedId=r,a.selectedId=r);let o=Number.isFinite(t.gutter)?t.gutter:null;o!==n.gutter&&(n.gutter=o,o!==null&&Bt(e,o));let i=t.focusId??null;i!==n.focusId&&(n.focusId=i,i!==null&&(e.reveal=i,a.focusId=i))}function wg(e,t){let{state:n}=e;t.scale!==e.lastScale&&Object.hasOwn(_,t.scale)&&(n.scale=t.scale),e.lastScale=t.scale,n.items=es(t.items??[]),e.byId=new Map(n.items.map(a=>[a.id,a])),e.groups=new Map(n.items.filter(a=>a.groupId!==null).map(a=>[a.groupId,a.collapsed])),n.now=H(t.now)??new Date,(t.locale!==e.locale||!e.format)&&xg(e,t.locale),e.root.setAttribute("aria-label",String(t.label??"Timeline")),yg(e,t)}function kg(e,t){for(let[n,a]of[["data-can-move","onChange"],["data-can-create","onCreate"],["data-can-link","onLink"],["data-can-fold","onToggleGroup"],["data-can-menu","onMenu"]])typeof t[a]=="function"&&e.setAttribute(n,"")}function Ag(e,t,n,a){return{doc:e,life:t,root:n,callbacks:a,id:M(m),labels:{...fc,...a.labels},format:null,lastScale:void 0,byId:new Map,groups:new Map,seen:{selectedId:void 0,gutter:void 0,focusId:void 0},reach:{before:0,after:0,room:0},reveal:null,asked:null,held:null,away:!1,looking:!1,state:{scale:"week",items:[],now:new Date,pending:null,creating:null,linking:null,cursor:null,focusId:null,selectedId:null,gutter:null}}}function Sg(e,t={}){let n=v(e);b(n);let a=g(),r=d(n,"div",{className:m,attrs:{role:"region",[j]:!0}});kg(r,t);let o=Ag(n,a,r,t);return r.append(fg(o)),o.hint=d(n,"p",{className:`${m}-hint`}),o.hintText=x(n,o.hint),o.sheet=d(n,"div",{className:`${m}-sheet`}),r.append(o.hint,o.sheet),o.region=ge(r),o.say=i=>be(o.region,i),o.render=()=>vg(o),o.paint=()=>zn(o),o.busy=()=>!!(o.state.pending||o.state.creating||o.state.linking),o.describe=i=>Qa(o,i),o.scrollToNow=()=>{let i=P(o.state.now,o.domain,o.state.scale);o.sheet.scrollLeft=Math.max(0,i-o.sheet.clientWidth/2)},uc(o),e.append(r),{update(i={}){a.dead||(wg(o,i),o.busy()||o.render())},visibleStart:()=>Ys(o),scrollToDate:(i,{top:s}={})=>!a.dead&&Zs(o,i,s),destroy(){a.destroy()&&r.remove()}}}var $g=Object.freeze(["parent","related","depends-on"]),Ke=e=>e==null?"":String(e);function Tg(e){return typeof e=="string"?e.trim()===""?null:{iso:"",text:e,title:""}:!e||typeof e!="object"||!e.text?null:{iso:Ke(e.iso),text:String(e.text),title:Ke(e.title??e.iso)}}function Ig(e,t){let n=e?.id;if(typeof n!="string"||n.trim()===""||t.has(n))throw new TypeError(`Invalid or duplicate graph node id: ${String(n)}`);t.add(n);let a=Number(e.childCount);return{id:n,label:Ke(e.label??n),detail:Ke(e.detail),status:Ke(e.status),tone:Ke(e.tone),time:Tg(e.time),childCount:Number.isInteger(a)&&a>0?a:null,collapsed:!!e.collapsed}}function pc(e,t){if(!Array.isArray(e)||!Array.isArray(t))throw new TypeError("Graph nodes and edges must be arrays");let n=new Set,a=e.map(o=>Ig(o,n)),r=[];return t.forEach((o,i)=>{if(!n.has(o?.from)||!n.has(o?.to)||o.from===o.to)return;let s=$g.includes(o.kind)?o.kind:"related";r.push({id:String(o.id??`${o.from}->${o.to}#${i}`),from:o.from,to:o.to,kind:s,label:Ke(o.label)})}),{nodes:a,edges:r}}function Mg(e,t){let n=new Map(e.map((a,r)=>[a.id,r]));for(let a of e){let r=[],o=new Set,i=a.id;for(;t.has(i)&&!o.has(i);)o.add(i),r.push(i),i=t.get(i);if(!o.has(i))continue;let s=r.slice(r.indexOf(i));t.delete(s.reduce((c,l)=>n.get(l)<n.get(c)?l:c))}}function Bn(e,t){let n=new Map;for(let o of t)o.kind==="parent"&&!n.has(o.to)&&n.set(o.to,o.from);Mg(e,n);let a=new Map(e.map(o=>[o.id,[]])),r=[];for(let o of e)(n.has(o.id)?a.get(n.get(o.id)):r).push(o.id);return{parent:n,children:a,roots:r}}function mc(e){let t=[],n=(a,r,o)=>a.forEach((i,s)=>{t.push({id:i,level:r,position:s+1,size:a.length,parentId:o}),n(e.children.get(i),r+1,i)});return n(e.roots,1,null),t}function pr(e){let t=new Map,n=0,a=(r,o)=>{let i=e.children.get(r);for(let c of i)a(c,o+1);let s=i.length===0?n:(t.get(i[0]).y+t.get(i.at(-1)).y)/2;i.length===0&&(n+=84),t.set(r,{x:o*288,y:s})};return e.roots.forEach((r,o)=>{o>0&&(n+=28),a(r,0)}),t}function Ng(e,t){return pr(Bn(e,t))}var fr=e=>Math.round(e*10)/10;function hc(e,t){let n=e.y+34,a=t.y+68/2;if(t.x>=e.x+208){let o=Math.max(24,(t.x-e.x-208)/2);return[{x:e.x+208,y:n},{x:e.x+208+o,y:n},{x:t.x-o,y:a},{x:t.x,y:a}]}if(t.x+208<=e.x){let o=Math.max(24,(e.x-t.x-208)/2);return[{x:e.x,y:n},{x:e.x-o,y:n},{x:t.x+208+o,y:a},{x:t.x+208,y:a}]}let r=Math.max(e.x,t.x)+208+40+Math.abs(a-n)/4;return[{x:e.x+208,y:n},{x:r,y:n},{x:r,y:a},{x:t.x+208,y:a}]}function mr(e,t,n){let[a,r,o,i]=hc(e,t),s=1-n,c=l=>fr(s*s*s*a[l]+3*s*s*n*r[l]+3*s*n*n*o[l]+n*n*n*i[l]);return{x:c("x"),y:c("y")}}function gc(e,t){let[n,a,r,o]=hc(e,t).map(i=>({x:fr(i.x),y:fr(i.y)}));return{d:`M${n.x} ${n.y} C${a.x} ${a.y} ${r.x} ${r.y} ${o.x} ${o.y}`,mid:mr(e,t,.5)}}function Ut(e){let t=[...e.values()];if(t.length===0)return null;let n=t.map(r=>r.x),a=t.map(r=>r.y);return{left:Math.min(...n),top:Math.min(...a),right:Math.max(...n)+208,bottom:Math.max(...a)+68}}function bc(e,t,n){if(e===null||!t.children.has(e))return null;let a=new Set([e]);for(let o=t.parent.get(e);o!==void 0;o=t.parent.get(o))a.add(o);let r=new Set(a);for(let o of n)o.from===e&&r.add(o.to),o.to===e&&r.add(o.from);return{path:a,lit:r}}function vc(e,t,n){return e.from===t||e.to===t?!0:e.kind==="parent"&&n.path.has(e.from)&&n.path.has(e.to)}function xc(e,t,n,a){if(a==="Home")return t[0]?.id??null;if(a==="End")return t.at(-1)?.id??null;let r=e.parent.get(n);if(a==="ArrowLeft")return r??null;if(a==="ArrowRight")return e.children.get(n)?.[0]??null;let o=r===void 0?e.roots:e.children.get(r),i={ArrowUp:-1,ArrowDown:1}[a];return i===void 0?null:o[o.indexOf(n)+i]??null}var Eg=e=>({width:Math.ceil(e.length*6.6)+8,height:16}),Lg=(e,t)=>Math.max(0,Math.min(e.x+e.width/2,t.x+t.width/2)-Math.max(e.x-e.width/2,t.x-t.width/2)+2)*Math.max(0,Math.min(e.y+e.height/2,t.y+t.height/2)-Math.max(e.y-e.height/2,t.y-t.height/2)+2),Dg=Array.from({length:Math.round(11.999999999999998)*2+1},(e,t)=>t===0?0:(t%2===1?1:-1)*Math.ceil(t/2)*.025);function yc(e){let t=[];for(let{text:n,at:a}of e){let r=Eg(n),o=Dg.map(s=>({...a(.5+s),...r})),i=s=>t.reduce((c,l)=>c+Lg(s,l),0);t.push(o.find(s=>i(s)===0)??o.reduce((s,c)=>i(c)<i(s)?c:s))}return t}var vt="cloudcanvas-ui-graph";function Cg(e){let t=y(e.doc,"marker",{id:e.markerId,viewBox:"0 0 10 10",refX:10,refY:5,markerWidth:7,markerHeight:7,orient:"auto-start-reverse"});t.append(y(e.doc,"path",{d:"M0,0 L10,5 L0,10 z",class:`${vt}-arrow`}));let n=y(e.doc,"defs",{});return n.append(t),n}function Og(e,t,n){if(n&&!vc(t,e.state.selectedId,n))return!0;let a=r=>e.byId.get(r)?.label??"";return!ee(a(t.from),e.state.query)&&!ee(a(t.to),e.state.query)}function Rg(e,t,n){let a=e.positions.get(t.from),r=e.positions.get(t.to);if(!a||!r)return null;let{d:o}=gc(a,r),i=Og(e,t,n)?" is-dim":"",s=y(e.doc,"path",{d:o,class:`${vt}-edge is-${t.kind}${i}`,"data-kind":t.kind});return t.kind==="depends-on"&&s.setAttribute("marker-end",`url(#${e.markerId})`),{path:s,label:t.label?{text:t.label,dim:i,at:c=>mr(a,r,c)}:null}}function _g(e,{text:t,dim:n},a){let r=y(e.doc,"g",{class:`${vt}-edge-label${n}`});r.append(y(e.doc,"rect",{class:`${vt}-edge-label-back`,x:a.x-a.width/2,y:a.y-a.height/2,width:a.width,height:a.height,rx:4}));let o=y(e.doc,"text",{class:`${vt}-edge-label-text`,x:a.x,y:a.y,"text-anchor":"middle","dominant-baseline":"central"});return o.textContent=t,r.append(o),r}function Pn(e,t){let n=e.state.edges.map(o=>Rg(e,o,t)).filter(Boolean),a=n.map(o=>o.label).filter(Boolean),r=yc(a);e.chips=r,e.svg.replaceChildren(Cg(e),...n.map(o=>o.path),...a.map((o,i)=>_g(e,o,r[i])))}function hr(e,t,n){if(n===null){e.draft?.remove(),e.draft=null;return}let a=e.positions.get(t),r=a.x+208,o=a.y+68/2,i=Math.round(Math.max(24,Math.abs(n.x-r)/2));e.draft||(e.draft=y(e.doc,"path",{class:`${vt}-draft`}),e.overlay.append(e.draft)),e.draft.setAttribute("d",`M${r} ${o} C${r+i} ${o} ${Math.round(n.x-i)} ${Math.round(n.y)} ${Math.round(n.x)} ${Math.round(n.y)}`)}var Ge="cloudcanvas-ui-graph",jt=`${Ge}-node`,Ft=`${Ge}-toggle`,Hn=`${Ge}-handle`;function wc(e){let t=d(e,"div",{className:jt,attrs:{role:"treeitem",tabindex:"-1"}}),n=d(e,"span",{className:`${Ge}-node-meta`,attrs:{"aria-hidden":"true"}});return n.append(d(e,"span",{className:`${Ge}-status`}),d(e,"time",{className:`${Ge}-time`}),d(e,"span",{className:Ft})),t.append(d(e,"span",{className:`${Ge}-node-label`,attrs:{"aria-hidden":"true"}}),n,d(e,"span",{className:Hn,attrs:{"aria-hidden":"true"}})),t}function zg(e,t){return(t===1?e.child:e.children).replace("{count}",String(t))}function Bg(e,t){let n=r=>e.byId.get(r)?.label??r,a={dependsOn:[],neededBy:[],relatedTo:[]};for(let r of e.state.edges){if(r.kind==="parent"||r.from!==t&&r.to!==t)continue;let o=r.from===t?r.to:r.from;r.kind==="related"?a.relatedTo.push(n(o)):a[r.from===t?"dependsOn":"neededBy"].push(n(o))}return Object.entries(a).filter(([,r])=>r.length>0).map(([r,o])=>`${e.labels[r]} ${o.join(", ")}`)}function Pg(e,t,n){return[...[t.label,t.detail,t.status,t.time?.text,n>0?zg(e.labels,n):""].filter(Boolean),...Bg(e,t.id)].join("; ")}function kc(e,t){e.textContent=t,e.hidden=t===""}function Hg(e,t){e.textContent=t?.text??"",e.hidden=!t;for(let[n,a]of[["datetime",t?.iso],["title",t?.title]])a?e.setAttribute(n,a):e.removeAttribute(n)}function Ug(e,t,n,a){kc(t,a>0?String(a):""),t.setAttribute("title",n.collapsed?e.labels.expand:e.labels.collapse)}function jg(e,t,n,a){e.setAttribute("aria-level",String(t.level)),e.setAttribute("aria-posinset",String(t.position)),e.setAttribute("aria-setsize",String(t.size)),a>0?e.setAttribute("aria-expanded",String(!n.collapsed)):e.removeAttribute("aria-expanded")}function gr(e,t){e.style.setProperty("--graph-x",`${t.x}px`),e.style.setProperty("--graph-y",`${t.y}px`),e.style.setProperty("width",`${208}px`),e.style.setProperty("height",`${68}px`)}function Ac(e,t,n){let a=e.byId.get(n.id),r=e.countOf(n.id),[o,i,s]=t.children,[c,l,u]=i.children;t.setAttribute("data-ui-id",a.id),t.setAttribute("title",a.label),t.setAttribute("aria-label",Pg(e,a,r)),jg(t,n,a,r),a.tone?t.setAttribute("data-tone",a.tone):t.removeAttribute("data-tone"),o.textContent=a.label,kc(c,a.status),Hg(l,a.time),Ug(e,u,a,r),s.setAttribute("title",e.labels.link),gr(t,e.positions.get(n.id))}var Fg=new Set(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Home","End"]);function br(e,t,n){return!e.callbacks.onToggle||e.countOf(t)===0?!1:(e.callbacks.onToggle(t,n),!0)}function Kg(e,t,n){let a=e.countOf(t)>0&&!e.byId.get(t).collapsed;if(n==="ArrowRight"&&!a&&br(e,t,!1)||n==="ArrowLeft"&&a&&br(e,t,!0))return;let r=xc(e.forest,e.rows,t,n);r!==null&&e.select(r,{focus:!0})}function Gg(e){let t=e.getBoundingClientRect();return{x:t.left,y:t.bottom}}function qg(e,t,n,a){let r=e.callbacks;return n.key==="ContextMenu"||n.key==="F10"&&n.shiftKey?r.onMenu?()=>r.onMenu(t,Gg(a)):null:n.key==="Enter"?r.onActivate?()=>r.onActivate(t):null:n.key==="+"||n.key==="Insert"?r.onAdd?()=>r.onAdd(t):null:n.key==="Delete"||n.key==="Backspace"?r.onDelete?()=>r.onDelete(t):null:n.key===" "?r.onToggle?()=>br(e,t,!e.byId.get(t).collapsed):null:n.key==="/"?()=>{e.search.focus(),e.search.select?.()}:n.key==="0"?()=>e.fit({report:!0}):null}function Sc(e,t){let n=t.target.closest?.(`.${jt}`);if(!n||!e.nodeLayer.contains(n)||ne(t.target)||t.altKey||t.ctrlKey||t.metaKey)return;let a=n.getAttribute("data-ui-id");if(!e.byId.has(a))return;if(Fg.has(t.key)){t.preventDefault(),Kg(e,a,t.key);return}let r=qg(e,a,t,n);r&&(t.preventDefault(),r())}var $c="cloudcanvas-ui-graph";function Wg(e,t){return Array.from(e.nodeLayer.children).find(n=>n.getAttribute("data-ui-id")===t)??null}function Un(e){let t=e.state.selectedId,n=t!==null&&typeof e.callbacks.onMenu=="function"&&e.drag===null?Wg(e,t):null;if(!n){e.more?.remove();return}e.more??=it(e.doc,`${$c}-more`),st(e.more,e.labels.more,e.byId.get(t).label),e.more.parentElement!==n&&n.append(e.more)}function Tc(e,t){if(!ne(t))return!1;let n=t.closest(`.${$c}-node`);return e.callbacks.onMenu?.(n.getAttribute("data-ui-id"),ct(t.closest(`.${oe}`))),!0}var qe=`.${jt}`,Vg=".cloudcanvas-ui-graph-minimap";function vr(e,t){return!t.closest?.(qe)||t.closest(`.${Ft}`)||ne(t)?null:t.closest(`.${Hn}`)?e.callbacks.onConnect?"link":null:e.callbacks.onDropOn?"move":null}function Xg(e,t){let n=e.viewport.getBoundingClientRect();return{x:(t.x-n.left-e.view.x)/e.view.k,y:(t.y-n.top-e.view.y)/e.view.k}}function Yg(e,t,n){let a=e.doc.elementFromPoint?.(n.x,n.y)?.closest?.(qe)??null;return a&&e.nodeLayer.contains(a)&&a!==t.element?a:null}function Zg(e,t,n,a){let r=t.getAttribute("data-ui-id");e.drag={mode:a,id:r,element:t,press:n,origin:{...e.positions.get(r)},target:null},a==="move"&&t.classList.add("is-dragging"),Un(e)}function Qg(e,t){let n=e.drag;if(n.mode==="move"){let a={x:n.origin.x+(t.x-n.press.x)/e.view.k,y:n.origin.y+(t.y-n.press.y)/e.view.k};e.positions.set(n.id,a),gr(n.element,a),Pn(e,e.emphasis)}else hr(e,n.id,Xg(e,t));tt(n,Yg(e,n,t))}function Jg(e,t){let{mode:n,id:a,element:r,target:o}=e.drag;if(tt(e.drag,null),e.drag=null,r.classList.remove("is-dragging"),hr(e,a,null),e.render(),!t||!o)return;let i=o.getAttribute("data-ui-id");n==="move"?e.callbacks.onDropOn(a,i):e.callbacks.onConnect(a,i)}function eb(e){D(e.life,e.viewport,{selector:qe,canStart:(t,n)=>!e.drag&&vr(e,n.target)!==null,onStart:(t,n,a)=>Zg(e,t,n,vr(e,a)),onMove:t=>{e.drag&&Qg(e,t)},onEnd:t=>{e.drag&&Jg(e,t)}})}var Mc=(e,t)=>({x:(e.x+t.x)/2,y:(e.y+t.y)/2}),xr=(e,t)=>Math.hypot(e.x-t.x,e.y-t.y);function tb(e,t,n){let a=[...n.values()],r=e.viewport.getBoundingClientRect();if(a.length===1)e.view={...t.view,x:t.view.x+a[0].x-t.at.x,y:t.view.y+a[0].y-t.at.y};else{let o=Mc(a[0],a[1]),i={x:(t.at.x-r.left-t.view.x)/t.view.k,y:(t.at.y-r.top-t.view.y)/t.view.k},s=e.clampScale(t.view.k*xr(a[0],a[1])/t.span);e.view={k:s,x:o.x-r.left-i.x*s,y:o.y-r.top-i.y*s}}e.fitted=!0,e.applyView({report:!0})}function Ic(e,t){let n=[...t.values()].slice(0,2);return{at:n.length===2?Mc(n[0],n[1]):n[0],view:{...e.view},span:n.length===2?Math.max(1,xr(n[0],n[1])):1}}var nb=4;function ab(e){e.panned=!0,e.life.later(()=>{e.panned=!1},0)}function rb(e,t){try{e.viewport.setPointerCapture?.(t)}catch{}}function ob(e){let t=new Map,n=null;e.life.on(e.viewport,"pointerdown",r=>{let o=r.target;r.button!==0||e.drag||o.closest?.(Vg)||t.size>=2||o.closest?.(qe)&&(vr(e,o)!==null||o.closest(`.${Ft}`)||ne(o))||(t.set(r.pointerId,{x:r.clientX,y:r.clientY}),n={...Ic(e,t),moved:t.size>1})}),e.life.on(e.viewport,"pointermove",r=>{if(!(!t.has(r.pointerId)||e.drag)&&(t.set(r.pointerId,{x:r.clientX,y:r.clientY}),!n.moved&&xr(n.at,{x:r.clientX,y:r.clientY})>nb&&(n.moved=!0),!!n.moved)){for(let o of t.keys())rb(e,o);e.viewport.classList.add("is-panning"),tb(e,n,t)}});let a=r=>{t.delete(r.pointerId)&&(n?.moved&&ab(e),n=t.size>0?{...Ic(e,t),moved:!0}:null,n||e.viewport.classList.remove("is-panning"))};e.life.on(e.viewport,"pointerup",a),e.life.on(e.viewport,"pointercancel",a)}function ib(e){e.life.on(e.viewport,"wheel",t=>{t.preventDefault();let n=e.viewport.getBoundingClientRect(),{dx:a,dy:r}=qt(t,n.height),o=t.ctrlKey||t.metaKey;if(o||Tr(t)){e.zoomAt(Ir(r,o?Sr:$r),{x:t.clientX,y:t.clientY});return}e.view={...e.view,x:e.view.x-a,y:e.view.y-r},e.fitted=!0,e.applyView({report:!0})},{passive:!1})}function sb(e,t){if(Tc(e,t.target))return;let n=t.target.closest?.(qe);if(!n||!e.nodeLayer.contains(n)||!e.byId.has(n.getAttribute("data-ui-id")))return;let a=n.getAttribute("data-ui-id");if(!e.panned){if(t.target.closest(`.${Ft}`)){e.callbacks.onToggle&&e.countOf(a)>0&&e.callbacks.onToggle(a,!e.byId.get(a).collapsed);return}t.target.closest(`.${Hn}`)||(e.select(a,{focus:!1}),e.callbacks.onActivate?.(a))}}function cb(e,t){let n=t.target.closest?.(qe);!e.callbacks.onMenu||!n||!e.nodeLayer.contains(n)||(t.preventDefault(),e.callbacks.onMenu(n.getAttribute("data-ui-id"),{x:t.clientX,y:t.clientY}))}function Nc(e){e.life.on(e.viewport,"click",t=>sb(e,t)),e.life.on(e.viewport,"contextmenu",t=>cb(e,t)),e.life.on(e.viewport,"keydown",t=>Sc(e,t)),e.life.on(e.viewport,"focusin",t=>{let n=t.target.closest?.(qe);n&&e.nodeLayer.contains(n)&&(e.state.focusId=n.getAttribute("data-ui-id"))}),ob(e),ib(e),eb(e)}var jn="cloudcanvas-ui-graph-minimap",Fn=40;function lb(e,t,n){let{x:a,y:r,k:o}=e.view;return t.left*o+a>=0&&t.top*o+r>=0&&t.right*o+a<=n.width&&t.bottom*o+r<=n.height}function db(e,t){let n=e.element.getBoundingClientRect(),{box:a}=e,r=a.right-a.left,o=a.bottom-a.top,i=Math.min(n.width/r,n.height/o);if(!(i>0))return null;let s=n.left+(n.width-r*i)/2,c=n.top+(n.height-o*i)/2;return{x:a.left+(t.clientX-s)/i,y:a.top+(t.clientY-c)/i}}function Ec(e,t,n){let a=t.box?db(t,n):null,r=e.viewport.getBoundingClientRect();if(!a)return;let{k:o}=e.view;e.view={k:o,x:r.width/2-a.x*o,y:r.height/2-a.y*o},e.fitted=!0,e.applyView({report:!0})}function ub(e,t){let n=null;e.life.on(t.element,"pointerdown",r=>{if(r.button===0){r.preventDefault(),n=r.pointerId;try{t.element.setPointerCapture?.(r.pointerId)}catch{}Ec(e,t,r)}}),e.life.on(t.element,"pointermove",r=>{r.pointerId===n&&Ec(e,t,r)});let a=r=>{r.pointerId===n&&(n=null)};e.life.on(t.element,"pointerup",a),e.life.on(t.element,"pointercancel",a)}function Lc(e){let t=d(e.doc,"div",{className:jn,attrs:{"aria-hidden":"true"}}),n=y(e.doc,"svg",{class:`${jn}-picture`,preserveAspectRatio:"xMidYMid meet"}),a=y(e.doc,"g",{}),r=y(e.doc,"rect",{class:`${jn}-view`});n.append(a,r),t.append(n),t.hidden=!0;let o={element:t,box:null};return o.drawNodes=()=>{let i=Ut(e.positions??new Map);o.box=i&&{left:i.left-Fn,top:i.top-Fn,right:i.right+Fn,bottom:i.bottom+Fn},o.box&&n.setAttribute("viewBox",`${o.box.left} ${o.box.top} ${o.box.right-o.box.left} ${o.box.bottom-o.box.top}`),a.replaceChildren(...[...e.positions??new Map].map(([s,c])=>y(e.doc,"rect",{x:c.x,y:c.y,width:208,height:68,rx:8,class:`${jn}-node${s===e.state.selectedId?" is-selected":""}`})))},o.drawView=()=>{let i=e.viewport.getBoundingClientRect(),s=Ut(e.positions??new Map);if(t.hidden=!s||!(i.width>0)||!(i.height>0)||lb(e,s,i),t.hidden)return;let{x:c,y:l,k:u}=e.view,f=o.box,k=Math.max(f.left,-c/u),$=Math.max(f.top,-l/u),E={x:k,y:$,width:Math.min(f.right,(i.width-c)/u)-k,height:Math.min(f.bottom,(i.height-l)/u)-$};r.setAttribute("visibility",E.width>0&&E.height>0?"visible":"hidden");for(let[Ne,Gn]of Object.entries(E))r.setAttribute(Ne,String(Math.round(Math.max(0,Gn))))},ub(e,o),o}var Kn=.2,yr=3,fb=1,Dc=.8,Kt=24,We=16,pb=300;function mb(e){e.cancelReport?.(),e.cancelReport=e.life.later(()=>{e.cancelReport=null;let t={x:Math.round(e.view.x),y:Math.round(e.view.y),scale:Math.round(e.view.k*1e3)/1e3};e.seen.viewport=`${t.x},${t.y},${t.scale}`,e.callbacks.onViewport?.(t)},pb)}function Gt(e,t){let{x:n,y:a,k:r}=e.view;e.world.style.setProperty("transform",`translate(${n}px, ${a}px) scale(${r})`),e.world.style.setProperty("--graph-k",String(r)),e.minimap.drawView(),t&&(e.wait.focusId=null,mb(e))}function Oc(e){let t=Ut(e.positions),n=e.viewport.getBoundingClientRect();if(!t||!(n.width>0)||!(n.height>0))return null;for(let a of e.chips??[])t.left=Math.min(t.left,a.x-a.width/2),t.right=Math.max(t.right,a.x+a.width/2),t.top=Math.min(t.top,a.y-a.height/2),t.bottom=Math.max(t.bottom,a.y+a.height/2);return{box:t,rect:n}}function Rc({box:e,rect:t}){return Math.min((t.width-Kt*2)/(e.right-e.left),(t.height-Kt*2)/(e.bottom-e.top))}function _c(e,t){e.auto={x:e.view.x,y:e.view.y,k:e.view.k,width:t}}function hb(e,t){let n=e.auto;return n!==null&&n.width!==t&&n.x===e.view.x&&n.y===e.view.y&&n.k===e.view.k}function zc(e,t){let n=Oc(e);if(!n)return!1;let{box:a,rect:r}=n,o=N(Rc(n),Kn,fb);return e.view={k:o,x:(r.width-(a.right-a.left)*o)/2-a.left*o,y:(r.height-(a.bottom-a.top)*o)/2-a.top*o},e.fitted=!0,_c(e,r.width),Gt(e,t),!0}function Bc(e){let t=Oc(e);if(!t)return;if(Rc(t)>=Dc){zc(e,!1);return}let{box:n,rect:a}=t,r=Dc,o=e.positions.get(e.forest.roots[0]),i=Kt-n.left*r,c=(n.bottom-n.top)*r<=a.height-Kt*2?Kt-n.top*r:a.height/2-(o.y+68/2)*r;e.view={k:r,x:i,y:c},e.fitted=!0,e.state.selectedId!==null&&Pc(e,e.state.selectedId,{report:!1,nearest:!0}),_c(e,a.width)}function gb(e,t,n){let a=e.viewport.getBoundingClientRect(),r=Number.isFinite(n?.x)&&Number.isFinite(n?.y),o=r?n.x-a.left:a.width/2,i=r?n.y-a.top:a.height/2,s=N(e.view.k*t,Kn,yr);e.view={k:s,x:o-(o-e.view.x)*(s/e.view.k),y:i-(i-e.view.y)*(s/e.view.k)},e.fitted=!0,Gt(e,!0)}var Cc=(e,t,n)=>e<We?We-e:n-We-(e+t);function Pc(e,t,{report:n,nearest:a=!1}){let r=e.positions.get(t),o=e.viewport.getBoundingClientRect();if(!r||!(o.width>0)||!(o.height>0))return;let{k:i}=e.view,{x:s,y:c}=e.view,l=r.x*i+s,u=r.y*i+c;(l<We||l+208*i>o.width-We)&&(s=a?s+Cc(l,208*i,o.width):o.width/2-(r.x+208/2)*i),(u<We||u+68*i>o.height-We)&&(c=a?c+Cc(u,68*i,o.height):o.height/2-(r.y+68/2)*i),!(s===e.view.x&&c===e.view.y)&&(e.view={k:i,x:s,y:c},e.fitted=!0,Gt(e,n))}function bb(e,t,n){if(!t||![t.x,t.y,t.scale].every(Number.isFinite)){n&&(e.fitted=!1);return}let a=`${t.x},${t.y},${t.scale}`;a!==e.seen.viewport&&(e.seen.viewport=a,e.view={x:t.x,y:t.y,k:N(t.scale,Kn,yr)},e.fitted=!0)}function vb(e){let t=e.doc.defaultView?.ResizeObserver;if(typeof t!="function")return;let n=new t(()=>{e.life.dead||e.drag||((!e.fitted||hb(e,e.viewport.getBoundingClientRect().width))&&Bc(e),Gt(e,!1))});n.observe(e.viewport),e.life.add(()=>n.disconnect())}function Hc(e){return e.clampScale=t=>N(t,Kn,yr),e.applyView=({report:t=!1}={})=>Gt(e,t),e.fit=({report:t=!1}={})=>zc(e,t),e.zoomAt=(t,n)=>gb(e,t,n),vb(e),{start:()=>Bc(e),reveal:(t,n)=>Pc(e,t,n),adopt:(t,n)=>bb(e,t,n)}}var K="cloudcanvas-ui-graph",Uc=Object.freeze({zoomIn:"Zoom in",zoomOut:"Zoom out",fit:"Fit",search:"Search the map",searchPlaceholder:"Search",child:"1 child",children:"{count} children",dependsOn:"depends on",neededBy:"needed by",relatedTo:"related to",expand:"Show children",collapse:"Hide children",link:"Drag to another node to link them",matches:"{count} matching",noMatches:"Nothing matches “{query}”",more:ot,hintNone:"Select a node to see what it can do · drag the background to pan",hintSearch:"/ searches",hintOpen:"Enter opens",hintAdd:"+ or Insert to add a child",hintCollapse:"Space collapses",hintExpand:"Space expands",hintMove:"drag onto a node to move it",hintLink:"drag the dot to link",hintDelete:"Delete removes",hintMore:"Shift+F10 or right-click for more"});function jc(e){let{query:t,nodes:n}=e.state;return t.trim()!==""&&!n.some(a=>ee(a.label,t))}var Fc=e=>e.labels.noMatches.replace("{query}",e.state.query.trim());function xb(e){let{labels:t,callbacks:n}=e,a=e.state.selectedId;if(jc(e))return Fc(e);if(a===null)return[t.hintNone,n.onMenu&&t.hintMore,t.hintSearch].filter(Boolean).join(" · ");let r=n.onToggle&&e.countOf(a)>0;return[n.onActivate&&t.hintOpen,n.onAdd&&t.hintAdd,r&&(e.byId.get(a).collapsed?t.hintExpand:t.hintCollapse),n.onDropOn&&t.hintMove,n.onConnect&&t.hintLink,n.onDelete&&t.hintDelete,n.onMenu&&t.hintMore].filter(Boolean).join(" · ")}function wr(e){let{selectedId:t,query:n}=e.state,a=!jc(e);e.emphasis=bc(t,e.forest,e.state.edges);for(let o of e.nodeLayer.children){let i=o.getAttribute("data-ui-id"),s=i===t;Z(o,s),t===null?o.removeAttribute("aria-selected"):o.setAttribute("aria-selected",String(s)),o.classList.toggle("is-path",!!e.emphasis&&!s&&e.emphasis.path.has(i)),o.classList.toggle("is-dim",!!e.emphasis&&!e.emphasis.lit.has(i)),o.classList.toggle("is-unmatched",a&&!ee(e.byId.get(i).label,n))}Un(e),Pn(e,e.emphasis);let r=xb(e);h(e.hintText,r),e.hint.hidden=r===""}function yb(e){let{focusId:t,selectedId:n}=e.state;return e.byId.has(t)?t:e.byId.has(n)?n:e.rows[0]?.id??null}function kr(e,{focus:t}){let n=yb(e);e.state.focusId=n;let a=null;for(let r of e.nodeLayer.children){let o=r.getAttribute("data-ui-id")===n;r.setAttribute("tabindex",o?"0":"-1"),o&&(a=r)}t&&a?.focus({preventScroll:!0})}function Kc(e){let{nodes:t,edges:n}=e.state;e.byId=new Map(t.map(r=>[r.id,r])),e.forest=Bn(t,n),e.rows=mc(e.forest),e.positions=pr(e.forest),e.byId.has(e.state.selectedId)||wb(e);let a=e.nodeLayer.contains(e.doc.activeElement);U(e.nodeLayer,e.rows,{key:r=>r.id,create:()=>wc(e.doc),update:(r,o)=>Ac(e,r,o)}),wr(e),kr(e,{focus:a&&!e.nodeLayer.contains(e.doc.activeElement)}),e.minimap.drawNodes(),e.fitted||e.views.start(),e.applyView()}function wb(e){let t=e.state.selectedId;t!==null&&t===e.seen.selectedId&&(e.wait.selectedId=t),e.state.selectedId=null}function Gc(e,t,{focus:n}){Object.assign(e.wait,{selectedId:null,focusId:null}),e.state.selectedId=t,e.state.focusId=t,wr(e),e.minimap.drawNodes(),kr(e,{focus:n}),n&&e.views.reveal(t,{report:!0})}function qc(e,t){e.state.query=t,wr(e);let n=e.state.nodes.filter(a=>ee(a.label,t)).length;t.trim()!==""&&e.say(n===0?Fc(e):e.labels.matches.replace("{count}",String(n))),e.callbacks.onQuery?.(t)}function kb(e,t){if(t.key==="Escape"){t.preventDefault(),e.search.value!==""&&(e.search.value="",qc(e,"")),kr(e,{focus:!0});return}if(t.key!=="Enter"&&t.key!=="ArrowDown")return;let n=e.state.query.trim()===""?null:e.rows.find(a=>ee(e.byId.get(a.id).label,e.state.query));n&&(t.preventDefault(),Gc(e,n.id,{focus:!0}))}function Ab(e){let{doc:t,labels:n,life:a}=e,r=d(t,"div",{className:`${K}-toolbar`});return e.search=Le(t,{type:"search",label:n.search,placeholder:n.searchPlaceholder,className:`${K}-search`,signal:a.signal,onInput:o=>qc(e,String(o??""))}),a.on(e.search,"keydown",o=>kb(e,o)),r.append(e.search,S(t,{className:`${K}-zoom-out`,label:"−",ariaLabel:n.zoomOut,signal:a.signal,onClick:()=>e.zoomAt(.8)}),S(t,{className:`${K}-zoom-in`,label:"+",ariaLabel:n.zoomIn,signal:a.signal,onClick:()=>e.zoomAt(1.25)}),S(t,{className:`${K}-fit`,label:n.fit,signal:a.signal,onClick:()=>e.fit({report:!0})})),r}function Sb(e,t,n){let{seen:a,wait:r,state:o}=e,i=t.selectedId??null;i!==a.selectedId&&(a.selectedId=i,r.selectedId=i,i===null&&(o.selectedId=null));let s=String(t.query??"");s!==a.query&&(a.query=s,o.query=s,e.search.value=s),e.views.adopt(t.viewport,n);let c=t.focusId??null;c!==a.focusId&&(a.focusId=c,r.focusId=c)}function $b(e){let{wait:t,state:n}=e,a=o=>o!==null&&n.nodes.some(i=>i.id===o);if(a(t.selectedId)&&(n.selectedId=t.selectedId,n.focusId=t.selectedId,t.selectedId=null),!a(t.focusId))return null;let r=t.focusId;return t.focusId=null,n.focusId=r,r}function Tb(e){let{doc:t}=e;e.viewport=d(t,"div",{className:`${K}-viewport`}),e.world=d(t,"div",{className:`${K}-world`}),e.svg=y(t,"svg",{class:`${K}-edges`,"aria-hidden":"true",width:1,height:1}),e.nodeLayer=d(t,"div",{className:`${K}-nodes`,attrs:{role:"tree"}}),e.overlay=y(t,"svg",{class:`${K}-edges ${K}-overlay`,"aria-hidden":"true",width:1,height:1}),e.world.append(e.svg,e.nodeLayer,e.overlay),e.minimap=Lc(e),e.viewport.append(e.world,e.minimap.element),e.hint=d(t,"p",{className:`${K}-hint`}),e.hintText=x(t,e.hint)}function Ib(e,t){for(let[n,a]of[["data-can-move","onDropOn"],["data-can-link","onConnect"],["data-can-fold","onToggle"],["data-can-menu","onMenu"]])typeof t[a]=="function"&&e.setAttribute(n,"")}function Mb(e,t,n,a){let r={doc:e,life:t,root:n,callbacks:a,labels:{...Uc,...a.labels},markerId:M(`${K}-arrow`),view:{x:0,y:0,k:1},fitted:!1,auto:null,positions:new Map,byId:new Map,forest:Bn([],[]),rows:[],emphasis:null,drag:null,draft:null,panned:!1,state:{nodes:[],edges:[],selectedId:null,focusId:null,query:""},seen:{selectedId:void 0,query:void 0,focusId:void 0,viewport:void 0},wait:{selectedId:null,focusId:null}};return r.countOf=o=>r.byId.get(o)?.childCount??r.forest.children.get(o)?.length??0,r.render=()=>Kc(r),r.select=(o,i)=>Gc(r,o,i),r}function Nb(e,t={}){let n=v(e);b(n);let a=g(),r=d(n,"div",{className:K,attrs:{role:"region",[j]:!0}});Ib(r,t);let o=Mb(n,a,r,t);return Tb(o),o.views=Hc(o),r.append(Ab(o),o.hint,o.viewport),o.region=ge(r),o.say=i=>be(o.region,i),Nc(o),e.append(r),{update(i={}){if(a.dead)return;let{nodes:s,edges:c}=pc(i.nodes??[],i.edges??[]),l=o.state.nodes.length>0&&!s.some(k=>o.byId.has(k.id));Object.assign(o.state,{nodes:s,edges:c});let u=String(i.label??"Relationships");if(r.setAttribute("aria-label",u),o.nodeLayer.setAttribute("aria-label",u),Sb(o,i,l),o.drag)return;let f=$b(o);Kc(o),f!==null&&o.views.reveal(f,{report:!1})},fit:()=>a.dead?!1:o.fit({report:!0}),destroy(){a.destroy()&&r.remove()}}}export{qn as BUTTON_CLASS,Ji as CALENDAR_LABELS,Ct as CALENDAR_VIEWS,rl as DRAG_START_PX,xt as FIELD_CLASS,Uc as GRAPH_LABELS,mo as ICON_CLASS,aa as ICON_NAMES,ri as MATH_STYLE_ID,ie as SR_ONLY_CLASS,ya as STATUS_LABELS,bi as STICKY_SCROLL_LABELS,fc as TIMELINE_LABELS,_ as TIMELINE_SCALES,ol as TOUCH_DRAG_DELAY_MS,il as TOUCH_DRAG_START_PX,qr as UI_CSS,Gr as UI_STYLE_ID,al as UI_TOKENS,ei as VOICE_LABELS,$a as VOICE_MAX_LENGTH,Qo as VOICE_MESSAGES,A as addDays,lt as addMinutes,wn as addMonths,B as atMinutes,S as button,N as clamp,wl as confirmDialog,fo as countLabel,Vt as createBadge,uu as createBreadcrumbs,Lm as createCalendar,Vu as createChips,nf as createCombobox,$f as createComposer,Jn as createContextActions,Il as createContextWindow,Zn as createDialog,_l as createDrawer,ef as createEmptyState,Nb as createGraph,Xt as createIcon,Mp as createKanban,g as createLife,ip as createMarkdownView,ua as createMenu,Zu as createNavBar,Zd as createPopover,Nu as createProgress,xa as createResults,Hu as createSelect,up as createSpinner,tu as createSplitter,iu as createStatus,lp as createStickyScroll,Cu as createSwitch,zd as createTabs,Sg as createTimeline,mf as createToaster,Iu as createTree,Ta as createVoiceDraft,Ia as createVoiceInput,T as dayKey,dt as daysBetween,v as documentOf,d as el,ae as focusablesIn,uo as formatCount,z as fromDayKey,b as injectUiStyles,Le as input,Wc as isControlTarget,Nr as isOff,tl as isTypingTarget,se as itemIdOf,ce as keepFocus,Ng as layoutGraph,oi as loadMath,Ue as minutesOfDay,$i as monthGrid,vn as moveVerdict,Q as nextIndex,le as placeChildren,U as reconcileKeyedList,hi as renderMarkdown,Lt as renderMath,yt as rowCache,dn as safeHref,V as sameDay,Zc as setLabel,Er as setOff,C as setTabStop,Yc as setValue,Ot as shiftAnchor,Qc as show,qo as splitterKeyValue,$t as splitterLimits,I as startOfDay,kn as startOfMonth,Se as startOfWeek,x as textNode,H as toDate,op as toggleTaskLine,Ca as touchesDay,D as trackDrag,M as uniqueId,L as uniqueItems,ut as viewDays,h as writeText};
