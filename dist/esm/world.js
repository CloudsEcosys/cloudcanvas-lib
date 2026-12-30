/*!
 * CloudCanvas lib v0.9.0 - CloudCanvas plugins: every add-on, the UI kit and the widgets, one entry each
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 * MIT License. https://github.com/CloudsEcosys/cloudcanvas-lib#readme
 */
import{c as ut}from"./chunk-6Z4KZUYZ.js";import"./chunk-DU3WLXQY.js";import{a as Pt,b as kt,c as Rt,d as jt,e as zt,f as Lt,g as Dt,h as Wt,i as Yt,j as Ft,k as G,l as k}from"./chunk-6EYMLJHE.js";import{c as it}from"./chunk-PQVF22O3.js";import{b as pt}from"./chunk-YQSZMLTK.js";import{a as dt,b as lt}from"./chunk-H4CVKLSO.js";import"./chunk-E3WKQDGY.js";import"./chunk-CVMXFXCO.js";import{a as x,b as A,d as st,e as b,f as S,k as C,l as at,m as P}from"./chunk-DGFLAAYS.js";import"./chunk-XYN4YC7A.js";import"./chunk-OLDSGKGY.js";function g(t){if(Array.isArray(t))return t;if(typeof t!="string"||!t.trim().startsWith("["))return[];try{let e=JSON.parse(t);return Array.isArray(e)?e:[]}catch{return[]}}function N(t){if(t&&typeof t=="object"&&!Array.isArray(t))return t;if(typeof t!="string"||!t.trim().startsWith("{"))return{};try{let e=JSON.parse(t);return e&&typeof e=="object"&&!Array.isArray(e)?e:{}}catch{return{}}}var B="cloudcanvas-world-styles",ft=`
.cloudcanvas-card-slots {
  display: flex;
  flex-direction: column;
  gap: var(--cc-space-2, 8px);
}
.cloudcanvas-card-slot {
  display: flex;
  flex-direction: column;
  gap: var(--cc-space-1, 4px);
}
.cloudcanvas-card-slot-field {
  color: var(--cc-text, #e2e8f0);
  font-size: var(--cc-type-sm, 12px);
}
.cloudcanvas-diagram-widget {
  margin: 0;
  padding: var(--cc-space-2, 8px);
  border-radius: var(--cc-radius-md, 10px);
  background: var(--cc-card-bg, rgba(20, 24, 33, 0.92));
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
}
.cloudcanvas-diagram-widget-svg {
  display: block;
}
.cloudcanvas-world-recipe {
  display: flex;
  flex-direction: column;
  gap: var(--cc-space-2, 8px);
  padding: var(--cc-space-3, 12px);
  border-radius: var(--cc-radius-md, 10px);
  background: var(--cc-card-bg, rgba(20, 24, 33, 0.92));
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  color: var(--cc-text, #e2e8f0);
}
.cloudcanvas-world-recipe-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--cc-space-2, 8px);
}
.cloudcanvas-world-recipe-title {
  margin: 0;
  font-size: var(--cc-type-lg, 15px);
  font-weight: var(--cc-weight-semibold, 600);
  color: var(--cc-text, #e2e8f0);
}
.cloudcanvas-world-recipe-legend {
  font-size: var(--cc-type-xs, 11px);
  color: var(--cc-text-muted, #94a3b8);
}
.cloudcanvas-world-recipe-stage {
  position: relative;
}
.cloudcanvas-world-recipe-mark {
  position: absolute;
  font-size: var(--cc-type-xs, 11px);
  font-weight: var(--cc-weight-semibold, 600);
  color: var(--cc-text-muted, #94a3b8);
}
.cloudcanvas-world-recipe-card {
  position: absolute;
  display: flex;
  flex-direction: column;
  gap: var(--cc-space-1, 4px);
  padding: var(--cc-space-2, 8px) var(--cc-space-3, 12px);
  border-radius: var(--cc-radius-sm, 6px);
  background: var(--cc-card-bg, rgba(20, 24, 33, 0.92));
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  box-shadow: var(--cc-shadow-1, 0 2px 8px rgba(0, 0, 0, 0.4));
  cursor: grab;
  box-sizing: border-box;
}
.cloudcanvas-world-recipe-card.is-dragging {
  cursor: grabbing;
  box-shadow: var(--cc-shadow-2, 0 12px 32px rgba(0, 0, 0, 0.55));
}
.cloudcanvas-world-recipe-card-title {
  font-size: var(--cc-type-sm, 12px);
  font-weight: var(--cc-weight-semibold, 600);
  color: var(--cc-text, #e2e8f0);
}
.cloudcanvas-world-recipe-card-body {
  font-size: var(--cc-type-xs, 11px);
  color: var(--cc-text-muted, #94a3b8);
}
.cloudcanvas-world-recipe-card-meta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--cc-space-1, 4px);
}
.cloudcanvas-world-recipe-chip {
  padding: var(--cc-space-1, 2px) var(--cc-space-2, 6px);
  border-radius: var(--cc-radius-pill, 999px);
  background: var(--cc-badge-bg, rgba(56, 189, 248, 0.15));
  color: var(--cc-badge-text, #38bdf8);
  font-size: var(--cc-type-xs, 11px);
}
.cloudcanvas-scene3d {
  display: flex;
  flex-direction: column;
  gap: var(--cc-space-2, 8px);
  min-width: 300px;
  padding: var(--cc-space-3, 12px);
  border-radius: var(--cc-radius-md, 10px);
  background: var(--cc-card-bg, rgba(20, 24, 33, 0.92));
  color: var(--cc-text, #e2e8f0);
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
}
.cloudcanvas-scene3d-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--cc-space-2, 8px);
}
.cloudcanvas-scene3d-title {
  margin: 0;
  font-size: var(--cc-type-md, 13px);
  font-weight: var(--cc-weight-semibold, 600);
}
.cloudcanvas-scene3d-badge {
  font-size: var(--cc-type-xs, 11px);
  text-transform: uppercase;
  padding: var(--cc-space-1, 2px) var(--cc-space-2, 7px);
  border-radius: var(--cc-radius-pill, 999px);
  background: var(--cc-badge-bg, rgba(56, 189, 248, 0.15));
  color: var(--cc-badge-text, #38bdf8);
}
.cloudcanvas-scene3d-stage {
  position: relative;
  width: 100%;
  height: 200px;
  border-radius: var(--cc-radius-sm, 6px);
  overflow: hidden;
  cursor: grab;
  background: var(--cc-bg, #0b0f19);
  touch-action: none;
  user-select: none;
}
.cloudcanvas-scene3d-stage:active {
  cursor: grabbing;
}
.cloudcanvas-scene3d-svg,
.cloudcanvas-scene3d-gl {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}
.cloudcanvas-scene3d-controls {
  display: flex;
  align-items: center;
  gap: var(--cc-space-2, 8px);
  flex-wrap: wrap;
  font-size: var(--cc-type-sm, 12px);
}
.cloudcanvas-scene3d-slider {
  flex: 1;
  min-width: 110px;
  accent-color: var(--cc-accent, #38bdf8);
}
.cloudcanvas-scene3d-btn {
  padding: var(--cc-space-1, 3px) var(--cc-space-2, 8px);
  border-radius: var(--cc-radius-sm, 6px);
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.16));
  background: var(--cc-card-bg, rgba(30, 41, 59, 0.7));
  color: var(--cc-text, #e2e8f0);
  font-size: var(--cc-type-xs, 11px);
  cursor: pointer;
}
.cloudcanvas-scene3d-parts {
  display: flex;
  gap: var(--cc-space-1, 5px);
  flex-wrap: wrap;
}
.cloudcanvas-scene3d-part {
  font-size: var(--cc-type-xs, 11px);
  padding: var(--cc-space-1, 2px) var(--cc-space-2, 6px);
  border-radius: var(--cc-radius-sm, 5px);
  background: var(--cc-badge-bg, rgba(148, 163, 184, 0.14));
  color: var(--cc-text, #e2e8f0);
}
.cloudcanvas-integration-card {
  display: flex;
  flex-direction: column;
  gap: var(--cc-space-2, 8px);
  min-width: 240px;
  padding: var(--cc-space-3, 12px);
  border-radius: var(--cc-radius-md, 10px);
  background: var(--cc-card-bg, rgba(20, 24, 33, 0.92));
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  color: var(--cc-text, #e2e8f0);
}
.cloudcanvas-integration-card-head,
.cloudcanvas-integration-card-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--cc-space-2, 8px);
}
.cloudcanvas-integration-card-badge {
  font-size: var(--cc-type-xs, 11px);
  padding: var(--cc-space-1, 2px) var(--cc-space-2, 6px);
  border-radius: var(--cc-radius-pill, 999px);
  background: var(--cc-badge-bg, rgba(56, 189, 248, 0.15));
  color: var(--cc-badge-text, #38bdf8);
}
.cloudcanvas-integration-card-title {
  margin: 0;
  font-size: var(--cc-type-md, 13px);
  font-weight: var(--cc-weight-semibold, 600);
}
.cloudcanvas-integration-card-meta,
.cloudcanvas-integration-card-status {
  margin: 0;
  font-size: var(--cc-type-xs, 11px);
  color: var(--cc-text-muted, #94a3b8);
}
.cloudcanvas-integration-card-run {
  padding: var(--cc-space-1, 4px) var(--cc-space-2, 8px);
  border-radius: var(--cc-radius-sm, 6px);
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.16));
  background: var(--cc-badge-bg, rgba(56, 189, 248, 0.15));
  color: var(--cc-badge-text, #38bdf8);
  font-size: var(--cc-type-xs, 11px);
  cursor: pointer;
}
`;function O(){if(typeof document>"u")return null;let t=document.getElementById(B);if(t)return t;let e=document.createElement("style");return e.id=B,e.textContent=ft,document.head.appendChild(e),e}import{type as gt}from"cloudcanvas";var I="cc-slotted",Gt=Object.freeze(["slots",pt]),H="cloudcanvas-card-slots",Bt="cloudcanvas-card-slot",qt="cloudcanvas-card-slot-field",Ht=dt.SCOPE;function q(t,e){let o=document.createElement(t);return o.className=e,o}function Kt(t){if(!t||typeof t!="object")return"";let{value:e}=t;return e==null?"":typeof e=="boolean"?e?"✓":"":String(e)}function Vt(t){let e=o=>typeof o=="string"?o:"";return t.map(o=>({name:e(o?.name),keys:g(o?.fields).map(r=>e(r?.key))}))}function Ut(t){let e=`${I}:${JSON.stringify(t)}`,o=gt(e);if(o)return o.el;let r=document.createElement("template");for(let n of t){let c=q("section",Bt);c.dataset.slotName=n.name;for(let s of n.keys){let a=q("div",qt);a.dataset.slotFieldKey=s,c.appendChild(a)}r.content.appendChild(c)}return gt(e,{template:r}).el}function Jt(t){return{stack:Array.from(t.querySelectorAll(`.${H}`)).find(o=>o.closest("[data-blit]")===t)}}function Xt(t,e){lt(Ut(e),t);let o=Array.from(t.children);return e.map((r,n)=>Array.from(o[n].children,c=>({element:c,node:b(c)})))}function Qt(t,e){t.forEach((o,r)=>{let n=Kt(e[r]);x(o.node,n),A(o.element,n!=="")})}function mt(t,e,o){let r=g(e.get("slots")),n=Vt(r),c=JSON.stringify(n);(o.shape!==c||!o.lines)&&(o.lines=Xt(t.stack,n),o.shape=c),o.lines.forEach((s,a)=>{Qt(s,g(r[a]?.fields))})}function Zt(t){let e=q("div",H);return mt({stack:e},new Map(Object.entries(t||{})),{}),e.outerHTML}var te=Object.freeze({name:I,defaults:Object.freeze({layout:"free"}),html:`<div class="${H}"></div><div class="${Ht}" data-scope></div>`,keys:Gt,bind:Jt,render:mt});function K(){return O(),S(te)}var U="section",J="table",$="cloudcanvas-section",R="cloudcanvas-table",ee=`<section class="${$}"><header class="${$}-head"><h2 class="${$}-title"></h2><p class="${$}-subtitle"></p></header><div class="${$}-body" data-scope></div></section>`,re=`<table class="${R}"><caption class="${R}-caption"></caption><thead></thead><tbody></tbody><tfoot></tfoot></table>`;function oe(t){let e=t.querySelector(`.${$}-title`),o=t.querySelector(`.${$}-subtitle`);return{title:e,titleNode:b(e),subtitle:o,subNode:b(o)}}function ne(t,e){let o=String(e.get("title")??""),r=String(e.get("subtitle")??"");x(t.titleNode,o),A(t.title,o!==""),x(t.subNode,r),A(t.subtitle,r!=="")}function ce(t,e){return g(t).map(o=>Array.isArray(o)?o:o&&typeof o=="object"?e.map(r=>o[r]??""):[o])}function se(t,e,o){if(e===0)return o==="avg"?"Average":"Total";let r=t.map(s=>Number(String(s[e]??"").replace(/[$,%\s]/g,""))).filter(Number.isFinite);if(!r.length)return"";let n=r.reduce((s,a)=>s+a,0),c=o==="avg"?n/r.length:n;return String(Math.round(c*100)/100)}function ae(t,e,o){return Array.isArray(t)?t:typeof t=="string"&&t.trim().startsWith("[")?g(t):t!=="sum"&&t!=="avg"&&t!=="count"?[]:t==="count"?e.map((r,n)=>n===0?`Count (${o.length})`:""):e.map((r,n)=>se(o,n,t))}function V(t,e,o){let r=document.createElement("tr"),n=Math.max(o,e.length);for(let c=0;c<n;c+=1){let s=document.createElement(t);t==="th"&&s.setAttribute("scope","col");let a=e[c];s.textContent=a==null?"":String(a),s.dataset.colIndex=String(c),r.appendChild(s)}return r}function ie(t){let e=t.querySelector(`.${R}`),o=e.querySelector(`.${R}-caption`);return{host:t,table:e,caption:o,captionNode:b(o)}}function de(t,e,o){let r=String(e.get("caption")??"");x(t.captionNode,r),A(t.caption,r!=="");let n=String(e.get("set")??"");n?t.host.dataset.tableSet=n:delete t.host.dataset.tableSet;let c=g(e.get("columns")).map(d=>String(d??"")),s=ce(e.get("rows"),c),a=ae(e.get("totals"),c,s),i=JSON.stringify([c,s,a]);o.sig!==i&&(o.sig=i,t.table.tHead.replaceChildren(...c.length?[V("th",c,0)]:[]),t.table.tBodies[0].replaceChildren(...s.map((d,u)=>{let l=V("td",d,c.length);return l.dataset.rowIndex=String(u),l})),t.table.tFoot.replaceChildren(...a.length?[V("td",a,c.length)]:[]))}var le=Object.freeze({name:U,html:ee,keys:Object.freeze(["title","subtitle"]),defaults:Object.freeze({layout:"free"}),bind:oe,render:ne}),pe=Object.freeze({name:J,html:re,keys:Object.freeze(["caption","columns","rows","totals","set"]),bind:ie,render:de});function X(){return it(),S(le),S(pe),[U,J]}import{blit as xt}from"cloudcanvas";var j="diagram",bt="diagram:pick",ue=Object.freeze(["org","workflow","decision","swimlane","block","circuit","pid","uml-class","uml-sequence","erd","network","mindmap","tree","gantt","pert","bar","line","scatter","pie","plot3d"]),Q="cloudcanvas-diagram-widget",fe=`<figure class="${Q}" data-cc-control><div class="${Q}-svg"></div></figure>`;function ge(t){let e=C(t);if(typeof e.title=="string"&&e.title)return e.title;if(typeof e.label=="string"&&e.label)return e.label;if(Array.isArray(e.slots)&&e.slots[0]?.fields?.[0]?.value)return String(e.slots[0].fields[0].value);let o=t.spec?.fill;if(o&&typeof o=="object"){let r=Object.values(o).find(n=>typeof n=="string"&&n);if(r)return r}return t.el.id||"Item"}function me(t){let e=C(t);return typeof e.body=="string"?e.body:typeof e.subtitle=="string"?e.subtitle:""}function xe(t){let e=t.spec?.connect;if(!e||typeof e!="object")return[];let o=e.connections??e.targets??e.connectTo??[];return g(o).map(r=>({from:t.el.id,to:String(r),label:String(e.label??"")}))}function be(t,e){let o=t.closest("[data-blit-root]");if(!o||!e.length)return{items:[],links:[]};let r=xt(o),n=[],c=[];for(let s of e){let a=r.find(String(s));if(!a)continue;let i={...a.el.dataset,...C(a)};n.push({id:a.el.id,title:ge(a),body:me(a),fields:i}),c.push(...xe(a))}return{items:n,links:c}}function he(t,e){let o=t.get(e.id),r=o?{...o,...e,fields:{...o.fields,...e.fields??{}}}:{id:String(e.id),title:String(e.title??e.id),body:String(e.body??""),fields:{...e.fields??{}}};t.set(e.id,r)}function ye(t,e){let o=be(t,g(e.get("of"))),r=new Map(o.items.map(n=>[n.id,n]));for(let n of g(e.get("items")))n&&typeof n=="object"&&n.id&&he(r,n);return{title:String(e.get("title")??""),items:Array.from(r.values()),links:[...o.links,...g(e.get("links"))],options:N(e.get("options"))}}function ve(t,e){let o=t.querySelector(`.${Q}-svg`);return e(o,"click",r=>{let n=r.target?.closest?.("[data-ref]");n&&xt(t).emit(bt,{ref:n.getAttribute("data-ref")})}),{host:t,slot:o}}function Se(t,e,o){let r=String(e.get("kind")||"workflow"),n=String(e.get("set")??"");n?t.host.dataset.diagramSet=n:delete t.host.dataset.diagramSet;let c=ye(t.host,e),s=JSON.stringify([r,c]);if(o.sig===s)return;let a=ut(r,c,c.title);st(t.slot,a,o,"svg",s),o.sig=s}var Ee=Object.freeze({name:j,html:fe,keys:Object.freeze(["kind","title","items","links","options","of","set"]),bind:ve,render:Se});function Z(){return O(),S(Ee)}import{blit as Te}from"cloudcanvas";var z="world-recipe",ht="recipe:drop",h="cloudcanvas-world-recipe",yt=new Set(["id","title","name","label","body","subtitle","description","tone"]),tt=248,Ne=`<section class="${h}" data-cc-control><header class="${h}-head"><h3 class="${h}-title"></h3><span class="${h}-legend"></span></header><div class="${h}-stage"></div></section>`;function vt(t){return g(t).filter(e=>e&&typeof e=="object").map((e,o)=>({...e,id:String(e.id??`item-${o+1}`)}))}function St(t,e){let o=g(t.get("parts")).filter(n=>n&&typeof n=="object");if(o.length>0)return o;let r=String(t.get("format")||"board");return[{set:e,format:r,options:N(t.get("options")),at:{x:0,y:0}}]}function Ae(t){let e=String(t.body??t.subtitle??t.description??""),o=Object.keys(t).filter(r=>!yt.has(r)&&t[r]!==""&&t[r]!=null).length;return 54+(e?Math.min(54,Math.ceil(e.length/34)*18):0)+(o?26:0)}function Oe(t,e,o){let r=document.createElement("div");return r.className=`${h}-mark`,r.dataset.axis=t.axis??"",r.dataset.markKey=t.key??"",r.style.cssText=`left:${Math.round(e+t.x)}px;top:${Math.round(o+t.y)}px;`+(t.w?`width:${Math.round(t.w)}px;`:""),r.textContent=String(t.text??""),r}function we(t,e){let o=Object.entries(e).filter(([n,c])=>!yt.has(n)&&c!==""&&c!=null).slice(0,4);if(!o.length)return;let r=document.createElement("div");r.className=`${h}-card-meta`;for(let[n,c]of o){let s=document.createElement("span");s.className=`${h}-chip`,s.textContent=`${n}: ${String(c)}`,r.appendChild(s)}t.appendChild(r)}function Me(t,e,o,r,n){let c=document.createElement("article");c.className=`${h}-card`,c.dataset.recipeItem=t.id,c.dataset.recipeSet=e,t.tone&&(c.dataset.ccTone=String(t.tone)),c.style.cssText=`left:${Math.round(o)}px;top:${Math.round(r)}px;width:${tt}px;min-height:${n}px;`;let s=document.createElement("div");s.className=`${h}-card-title`,s.textContent=String(t.title??t.name??t.label??t.id),c.appendChild(s);let a=String(t.body??t.subtitle??t.description??"");if(a){let i=document.createElement("div");i.className=`${h}-card-body`,i.textContent=a,c.appendChild(i)}return we(c,t),c}function Et(t,e,o){let r=k[o.format]??k.board,n=N(o.options),c=t.map(d=>({id:d.id,w:tt,h:Ae(d),fields:d,record:d})),s=r.place(c,n),a=Number(o.at?.x)||0,i=Number(o.at?.y)||0;return{entry:r,options:n,items:c,result:s,ox:a,oy:i,setName:String(o.set||e||"items")}}function Tt(t,e,o,r=0){let n=C(t),c=String(n.set||"items"),s=vt(n.records),i=St(new Map(Object.entries(n)),c)[r];if(!i)return null;let d=Et(s,c,i),u=G(d.result.marks,d.entry.fields(d.options),{x:o.x-d.ox,y:o.y-d.oy});if(!u)return null;let l=s.map(f=>f.id===e?{...f,...u}:f);at(t,{records:l});let p={set:d.setName,itemId:e,patch:u,records:l};return t.emit(ht,p),p}function Ce(t,e,o){let r=null;o(t,"pointerdown",c=>{let s=c.target?.closest?.(`.${h}-card`);if(!(!s||c.button!==0)){c.stopPropagation(),r={card:s,id:s.dataset.recipeItem,partIndex:Number(s.dataset.partIndex||0),sx:c.clientX,sy:c.clientY,ox:parseFloat(s.style.left)||0,oy:parseFloat(s.style.top)||0},s.classList.add("is-dragging");try{s.setPointerCapture(c.pointerId)}catch{}}}),o(t,"pointermove",c=>{r&&(r.card.style.left=`${Math.round(r.ox+(c.clientX-r.sx))}px`,r.card.style.top=`${Math.round(r.oy+(c.clientY-r.sy))}px`)});let n=()=>{if(!r)return;let{card:c,id:s,partIndex:a}=r;r=null,c.classList.remove("is-dragging");let i=(parseFloat(c.style.left)||0)+tt/2,d=(parseFloat(c.style.top)||0)+(c.offsetHeight||72)/2;Tt(Te(e),s,{x:i,y:d},a)};o(t,"pointerup",n),o(t,"pointercancel",n)}function _e(t,e){let o=t.querySelector(`.${h}-title`),r=t.querySelector(`.${h}-legend`),n=t.querySelector(`.${h}-stage`);return Ce(n,t,e),{host:t,title:o,titleNode:b(o),legend:r,legendNode:b(r),stage:n}}function $e(t,e,o){for(let n of t.result.marks)o.push(Oe(n,t.ox,t.oy));let r=new Map(t.items.map(n=>[n.id,n]));for(let n of t.result.moves){let c=r.get(n.id);if(!c)continue;let s=Me(c.record,t.setName,t.ox+n.x,t.oy+n.y,c.h);s.dataset.partIndex=String(e),o.push(s)}}function Ie(t,e,o){let r=String(e.get("set")||"items"),n=String(e.get("title")||r),c=String(e.get("look")||"");t.host.dataset.recipeSet=r,c?t.host.dataset.ccTone=c:delete t.host.dataset.ccTone;let s=vt(e.get("records")),a=St(e,r),i=g(e.get("rules")),d=i.length===0||i.includes("legend"),u=JSON.stringify([n,r,c,s,a,d]);if(o.sig===u)return;o.sig=u,x(t.titleNode,n),A(t.title,n!=="");let l=[],p=[],[f,m]=[320,80];a.forEach((v,w)=>{let M=Et(s,r,v);d&&M.entry.about&&p.push(`${M.setName}: ${M.entry.about}`),$e(M,w,l),f=Math.max(f,M.ox+M.result.size.w+16),m=Math.max(m,M.oy+M.result.size.h+16)}),x(t.legendNode,p.join(" · ")),A(t.legend,p.length>0),t.stage.style.width=`${Math.round(f)}px`,t.stage.style.height=`${Math.round(m)}px`,t.stage.replaceChildren(...l)}var Pe=Object.freeze({name:z,html:Ne,keys:Object.freeze(["title","set","records","parts","format","options","look","rules"]),bind:_e,render:Ie});function et(){return O(),S(Pe)}import{blit as Ye}from"cloudcanvas";var ot=Object.freeze(["torus","sphere","wave","helix","ouroboros","assembly","shader"]),E=(t,e)=>Number.isFinite(Number(t))?Number(t):e;function Nt(t,e,o,r=58){let[n,c,s]=t,[a,i]=[Math.cos(e),Math.sin(e)],[d,u]=[Math.cos(o),Math.sin(o)],l=n*a+s*i,p=-n*i+s*a,f=c*d-p*u,m=c*u+p*d,v=4.2/Math.max(1.2,4.2+m*.55);return{sx:160+l*r*v,sy:100-f*r*v,z:m}}function L(t,e,o,r){let n=Math.cos(t),c=Math.cos(e);return[(o+r*c)*n,r*Math.sin(e),(o+r*c)*Math.sin(t)]}function ke(t){let e=E(t.R,1.05),o=E(t.r,.42),[r,n]=[18,10],c=[];for(let s=0;s<r*n;s+=1){let[a,i]=[Math.floor(s/n),s%n],[d,u]=[a/r*Math.PI*2,(a+1)/r*Math.PI*2],[l,p]=[i/n*Math.PI*2,(i+1)/n*Math.PI*2],f=Math.round(210+45*Math.sin(d));c.push({pts:[L(d,l,e,o),L(u,l,e,o),L(u,p,e,o),L(d,p,e,o)],fill:`hsla(${f}, 78%, ${48+Math.round(14*Math.cos(l))}%, 0.82)`,stroke:"rgba(199,210,254,0.35)"})}return{faces:c,dots:[]}}function D(t,e,o){return[o*Math.sin(t)*Math.cos(e),o*Math.cos(t),o*Math.sin(t)*Math.sin(e)]}function Re(t){let e=E(t.radius,1.25),[o,r]=[10,16],n=[];for(let c=0;c<o*r;c+=1){let[s,a]=[Math.floor(c/r),c%r],[i,d]=[s/o*Math.PI,(s+1)/o*Math.PI],[u,l]=[a/r*Math.PI*2,(a+1)/r*Math.PI*2];n.push({pts:[D(i,u,e),D(d,u,e),D(d,l,e),D(i,l,e)],fill:`hsla(${195+Math.round(40*(s/o))}, 75%, ${42+Math.round(20*Math.cos(i))}%, 0.8)`,stroke:"rgba(148,163,184,0.3)"})}return{faces:n,dots:[]}}function W(t,e,o,r){let n=Math.hypot(t,e);return[t,Math.sin(n*o)*r*Math.cos(t*.8),e]}function At(t,e=0){let o=E(t.freq,2.6)+e%5*.25,r=E(t.amp,.45),n=12,c=[];for(let s=0;s<n*n;s+=1){let[a,i]=[Math.floor(s/n),s%n],[d,u]=[-1.4+a/n*2.8,-1.4+(a+1)/n*2.8],[l,p]=[-1.4+i/n*2.8,-1.4+(i+1)/n*2.8],f=W(d,l,o,r),m=(175+e*19+Math.round((f[1]+.5)*90))%360;c.push({pts:[f,W(u,l,o,r),W(u,p,o,r),W(d,p,o,r)],fill:`hsla(${m}, 80%, 54%, 0.78)`,stroke:"rgba(226,232,240,0.24)"})}return{faces:c,dots:[]}}function je(t){let e=E(t.turns,3),o=44,r=[];for(let n=0;n<o;n+=1){let c=n/(o-1)*Math.PI*2*e,s=-1.2+n/(o-1)*2.4;r.push({pt:[Math.cos(c)*.85,s,Math.sin(c)*.85],r:3.6,fill:"#38bdf8"}),r.push({pt:[Math.cos(c+Math.PI)*.85,s,Math.sin(c+Math.PI)*.85],r:3.6,fill:"#a78bfa"})}return{faces:[],dots:r}}function ze(){let e=[];for(let o=0;o<90;o+=1){let r=o/90*Math.PI*2,n=.95+.32*Math.cos(3*r),c=[n*Math.cos(2*r),.42*Math.sin(3*r),n*Math.sin(2*r)];e.push({pt:c,r:2.6+1.8*(.5+.5*Math.sin(5*r)),fill:`hsl(${o*4%360}, 85%, 64%)`})}return{faces:[],dots:e}}var rt=Object.freeze([Object.freeze({name:"Base Plate",size:[1.5,.22,1.1],center:[0,-.55,0],dir:[0,-.9,0],color:"#475569"}),Object.freeze({name:"Core Housing",size:[1.05,.55,.85],center:[0,-.1,0],dir:[-.4,0,-.3],color:"#3b82f6"}),Object.freeze({name:"Rotor Ring",size:[.72,.2,.72],center:[0,.32,0],dir:[.5,.5,.3],color:"#10b981"}),Object.freeze({name:"Sensor Cap",size:[.48,.24,.48],center:[0,.62,0],dir:[0,1.05,0],color:"#f59e0b"})]);function Le(t,e){let[o,r,n]=Array.isArray(t.size)?t.size.map(_=>E(_,.6)):[.8,.4,.8],[c,s,a]=Array.isArray(t.center)?t.center.map(_=>E(_,0)):[0,0,0],[i,d,u]=Array.isArray(t.dir)?t.dir.map(_=>E(_,0)):[0,.6,0],[l,p,f]=[c+i*e,s+d*e,a+u*e],[m,v,w]=[o/2,r/2,n/2],M=[[l-m,p-v,f-w],[l+m,p-v,f-w],[l+m,p+v,f-w],[l-m,p+v,f-w],[l-m,p-v,f+w],[l+m,p-v,f+w],[l+m,p+v,f+w],[l-m,p+v,f+w]],_t=[[0,1,2,3],[5,4,7,6],[4,0,3,7],[1,5,6,2],[3,2,6,7],[4,5,1,0]],$t=String(t.color??"#6366f1");return _t.map(_=>({pts:_.map(It=>M[It]),fill:$t,stroke:"rgba(255,255,255,0.45)",alpha:.88}))}function De(t){let e=g(t);return e.length?e.map((o,r)=>{let n=rt[r%rt.length];return typeof o=="string"?{...n,name:o}:{...n,...N(o)}}):rt}function We(t){let e=0,o=String(t??"");for(let r=0;r<o.length;r+=1)e=e*31+o.charCodeAt(r)>>>0;return e%97}function Ot(t,e,o,r,n){if(t==="sphere")return{...Re(e),parts:[]};if(t==="wave")return{...At(e),parts:[]};if(t==="helix")return{...je(e),parts:[]};if(t==="ouroboros")return{...ze(),parts:[]};if(t==="assembly"){let c=De(o);return{faces:c.flatMap(s=>Le(s,r)),dots:[],parts:c}}return t==="shader"?{...At(e,We(n)+3),parts:[]}:{...ke(e),parts:[]}}function wt(t,e,o){let r=[];for(let n of e.faces){let c=n.pts.map(i=>Nt(i,o.yaw,o.pitch)),s=c.reduce((i,d)=>i+d.z,0)/c.length,a=c.map(i=>`${i.sx.toFixed(1)},${i.sy.toFixed(1)}`).join(" ");r.push({z:s,svg:`<polygon points="${a}" fill="${n.fill}" stroke="${n.stroke}" stroke-width="0.7" />`})}for(let n of e.dots){let c=Nt(n.pt,o.yaw,o.pitch);r.push({z:c.z,svg:`<circle cx="${c.sx.toFixed(1)}" cy="${c.sy.toFixed(1)}" r="${n.r.toFixed(1)}" fill="${n.fill}" />`})}r.sort((n,c)=>c.z-n.z),t.innerHTML=r.map(n=>n.svg).join("")}function Mt(t,e,o){if(!e||typeof t.getContext!="function")return!1;let r=null;try{r=t.getContext("webgl2")}catch{return!1}if(!r)return!1;let n=r.createShader(r.VERTEX_SHADER);r.shaderSource(n,`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.0,1.0);}`),r.compileShader(n);let c=r.createShader(r.FRAGMENT_SHADER),s=e.includes("#version")?e:`#version 300 es
precision highp float;
uniform vec2 u_resolution;
uniform vec2 u_orbit;
out vec4 fragColor;
${e}
`;if(r.shaderSource(c,s),r.compileShader(c),!r.getShaderParameter(c,r.COMPILE_STATUS))return!1;let a=r.createProgram();if(r.attachShader(a,n),r.attachShader(a,c),r.linkProgram(a),!r.getProgramParameter(a,r.LINK_STATUS))return!1;r.viewport(0,0,t.width,t.height),r.useProgram(a);let i=r.createBuffer();return r.bindBuffer(r.ARRAY_BUFFER,i),r.bufferData(r.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),r.STATIC_DRAW),r.enableVertexAttribArray(0),r.vertexAttribPointer(0,2,r.FLOAT,!1,0,0),r.uniform2f(r.getUniformLocation(a,"u_resolution"),t.width,t.height),r.uniform2f(r.getUniformLocation(a,"u_orbit"),o.yaw,o.pitch),r.drawArrays(r.TRIANGLES,0,3),!0}var Y="scene3d";var y=Object.freeze({HOST:"cloudcanvas-scene3d-host",ROOT:"cloudcanvas-scene3d",HEAD:"cloudcanvas-scene3d-head",TITLE:"cloudcanvas-scene3d-title",BADGE:"cloudcanvas-scene3d-badge",STAGE:"cloudcanvas-scene3d-stage",SVG:"cloudcanvas-scene3d-svg",GL:"cloudcanvas-scene3d-gl",CONTROLS:"cloudcanvas-scene3d-controls",SLIDER:"cloudcanvas-scene3d-slider",BTN:"cloudcanvas-scene3d-btn",PARTS:"cloudcanvas-scene3d-parts",PART:"cloudcanvas-scene3d-part"});function Fe(t,e,o,r){let n=null;t.addEventListener("pointerdown",s=>{s.stopPropagation(),n={id:s.pointerId,x:s.clientX,y:s.clientY},t.setPointerCapture?.(s.pointerId)}),t.addEventListener("pointermove",s=>{!n||s.pointerId!==n.id||(e.yaw+=(s.clientX-n.x)*.014,e.pitch=Math.max(-1.35,Math.min(1.35,e.pitch+(s.clientY-n.y)*.014)),n={id:s.pointerId,x:s.clientX,y:s.clientY},o())});let c=s=>{!n||s.pointerId!==n.id||(n=null,r&&(P(r,"yaw",Number(e.yaw.toFixed(3))),P(r,"pitch",Number(e.pitch.toFixed(3)))))};t.addEventListener("pointerup",c),t.addEventListener("pointercancel",c)}function Ge(t,e,o,r,n){let c=document.createElement("div");if(c.className=y.CONTROLS,c.setAttribute("data-cc-control",""),e==="assembly"){let a=document.createElement("span");a.textContent="Explode";let i=document.createElement("input");Object.assign(i,{type:"range",min:"0",max:"100",value:String(Math.round(o.explode*100))}),i.className=y.SLIDER,i.setAttribute("aria-label","Explode assembly"),i.addEventListener("input",()=>{o.explode=Number(i.value)/100,r(),n&&P(n,"explode",Number(o.explode.toFixed(2)))}),c.append(a,i)}let s=document.createElement("button");s.type="button",s.className=y.BTN,s.textContent="Reset 3D",s.addEventListener("click",()=>{Object.assign(o,{yaw:.62,pitch:.42,explode:0});let a=c.querySelector('input[type="range"]');a&&(a.value="0"),r()}),c.append(s),t.append(c)}function Be(t,e){let o=document.createElement("div");o.className=y.HEAD;let r=document.createElement("p");r.className=y.TITLE,r.textContent=t;let n=document.createElement("span");return n.className=y.BADGE,n.textContent=`3D · ${e}`,o.append(r,n),o}function qe(t,e){let o=document.createElement("div");o.className=y.STAGE;let r=document.createElementNS("http://www.w3.org/2000/svg","svg");r.setAttribute("viewBox","0 0 320 200"),r.setAttribute("class",y.SVG),o.append(r);let n=null;return t==="shader"&&e&&(n=document.createElement("canvas"),n.className=y.GL,n.width=320,n.height=200,n.hidden=!0,o.append(n)),{stage:o,svgEl:r,glCanvas:n}}function He(t,e){if(!e.length)return;let o=document.createElement("div");o.className=y.PARTS;for(let r of e){let n=document.createElement("span");n.className=y.PART,n.textContent=String(r.name??"Part"),o.append(n)}t.append(o)}function Ke(t,e){let o=String(t.kind||t.scene||"torus").toLowerCase(),r=ot.includes(o)?o:"torus",n=N(t.params),c={yaw:E(t.yaw,.62),pitch:E(t.pitch,.42),explode:Math.max(0,Math.min(1.5,E(t.explode,0)))},s=document.createElement("div");s.className=y.ROOT,s.dataset.sceneKind=r;let{stage:a,svgEl:i,glCanvas:d}=qe(r,t.shader),u=()=>{let p=Ot(r,n,t.parts,c.explode,t.shader);return wt(i,p,c),d&&(d.hidden=!Mt(d,String(t.shader),c)),p},l=u();return Fe(a,c,u,e),s.append(Be(String(t.title||`3D ${r}`),r),a),He(s,l.parts),Ge(s,r,c,u,e),s}var Ve=Object.freeze({name:Y,html:`<div class="${y.HOST}"></div>`,keys:Object.freeze(["title","kind","scene","params","parts","shader","explode","yaw","pitch","set"]),bind:t=>({host:t.querySelector(`.${y.HOST}`)??t,b:Ye(t)}),render({host:t,b:e},o){let r=String(o.get("set")??"");r?e.el.dataset.sceneSet=r:delete e.el.dataset.sceneSet,t.replaceChildren(Ke(Object.fromEntries(o),e))}});function nt(){return O(),S(Ve)}import{blit as Ue}from"cloudcanvas";var F="integration",Ct="integration:invoke",T="cloudcanvas-integration-card",Je=`<section class="${T}" data-cc-control><header class="${T}-head"><span class="${T}-badge"></span><h3 class="${T}-title"></h3></header><p class="${T}-meta"></p><footer class="${T}-foot"><span class="${T}-status"></span><button type="button" class="${T}-run">Run…</button></footer></section>`;function Xe(t,e){let o=t.querySelector(`.${T}-badge`),r=t.querySelector(`.${T}-title`),n=t.querySelector(`.${T}-meta`),c=t.querySelector(`.${T}-status`),s=t.querySelector(`.${T}-run`);return e(s,"click",a=>{a.stopPropagation();let i=Ue(t),d=C(i);i.emit(Ct,{id:t.id,kind:String(d.kind||"provider"),target:String(d.target||""),action:String(d.action||""),set:String(d.set||""),params:N(d.params)})}),{badge:o,badgeNode:b(o),title:r,titleNode:b(r),meta:n,metaNode:b(n),status:c,statusNode:b(c),runBtn:s,runNode:b(s)}}function Qe(t,e){let o=String(e.get("kind")||"provider"),r=String(e.get("target")||"connector"),n=String(e.get("action")||""),c=String(e.get("set")||""),s=String(e.get("title")||`${r}${n?` · ${n}`:""}`),a=String(e.get("status")||e.get("lastRun")||"Ready");x(t.badgeNode,o==="endpoint"?"Webhook":"Integration"),x(t.titleNode,s);let i=[r,n,c?`→ set "${c}"`:""].filter(Boolean);x(t.metaNode,i.join(" · ")),A(t.meta,i.length>0),x(t.statusNode,a),x(t.runNode,o==="endpoint"?"Send…":"Run…")}var Ze=Object.freeze({name:F,html:Je,keys:Object.freeze(["title","kind","target","action","set","params","status","lastRun"]),bind:Xe,render:Qe});function ct(){return O(),S(Ze)}function Br(){K();let t=X();return Z(),et(),nt(),ct(),[I,...t,j,z,Y,F]}export{ue as DIAGRAM_KINDS,bt as DIAGRAM_PICK_EVENT,j as DIAGRAM_TYPE,k as FORMATS,Ct as INTEGRATION_INVOKE_EVENT,F as INTEGRATION_TYPE,ht as RECIPE_DROP_EVENT,y as SCENE_3D_CLS,ot as SCENE_3D_KINDS,Y as SCENE_3D_TYPE,U as SECTION_TYPE,I as SLOTTED_TYPE,J as TABLE_TYPE,ft as WORLD_DEFAULT_CSS,z as WORLD_RECIPE_TYPE,B as WORLD_STYLE_ID,g as asArray,N as asObject,jt as board,Dt as chain,Rt as columns,G as dropOf,Tt as dropRecipeItem,Ft as free,Lt as grid,zt as groups,O as injectWorldStyles,X as registerArchetypeWidgets,Z as registerDiagramWidget,ct as registerIntegrationWidget,nt as registerScene3d,K as registerSlottedType,et as registerWorldRecipe,Br as registerWorldWidgets,Zt as slottedMarkup,Yt as spiral,Pt as stack,Wt as tree,kt as wall};
