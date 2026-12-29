/*!
 * CloudCanvas lib v0.9.0 - CloudCanvas plugins: every add-on, the UI kit and the widgets, one entry each
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 * MIT License. https://github.com/CloudsEcosys/cloudcanvas-lib#readme
 */
var CloudCanvas=(()=>{var lr=Object.defineProperty;var Ss=Object.getOwnPropertyDescriptor;var Es=Object.getOwnPropertyNames;var As=Object.prototype.hasOwnProperty;var J=(e,t,r)=>()=>{if(r)throw r[0];try{return e&&(t=e(e=0)),t}catch(n){throw r=[n],n}};var Os=(e,t)=>{for(var r in t)lr(e,r,{get:t[r],enumerable:!0})},ks=(e,t,r,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let o of Es(t))!As.call(e,o)&&o!==r&&lr(e,o,{get:()=>t[o],enumerable:!(n=Ss(t,o))||n.enumerable});return e};var _s=e=>ks(lr({},"__esModule",{value:!0}),e);function ht(e,t){t?dr.set(e,t):dr.delete(e)}function gt(e,t=[]){for(let r of e.childNodes){let n=r.nodeType===8?dr.get(r):null;n?t.push(n.el):r.nodeType===1&&(r.hasAttribute(A)?t.push(r):gt(r,t))}return t}function g(e){return nt.get(e)}function ur(e){let t={el:e,handle:null,x:0,y:0,z:0,w:null,h:null,mw:0,mh:0,sx:0,sy:0,changed:new Set,painted:!1,port:null,root:null,anchor:null,with:null,cleanups:null,traits:null,id:null};return nt.set(e,t),e.setAttribute(A,""),t}function R(e){let t=e.el.closest(`[${ne}]`);return t&&nt.get(t)?.root||null}function fr(e){return nt.get(e)?.anchor?.parentNode||e.parentNode}function $(e){let t=fr(e);return t&&typeof t.closest=="function"?t.closest(`[${A}]`):null}function fe(e,t){let r=$(t);for(let n=0;r&&r!==e&&n<Ue;n+=1)r=$(r);return!!r&&r===e}function _e(e){return{w:e.mw>0?e.mw:e.w??0,h:e.mh>0?e.mh:e.h??0}}function Ye(e){let t=e.fx??e.x,r=e.fy??e.y,n=$(e.el);for(let o=0;n&&o<Ue;o+=1){let a=nt.get(n);if(!a||a.root)break;t+=(a.fx??a.x)+a.sx,r+=(a.fy??a.y)+a.sy,n=$(n)}return{x:t,y:r,..._e(e)}}function Le(e){let t=e.querySelector(`[${Ls}]`);return t&&t.closest(`[${A}]`)===e?t:e}var A,ne,Ls,Fe,mt,ue,Ue,nt,dr,xe=J(()=>{A="data-blit",ne="data-blit-root",Ls="data-scope",Fe="data-slot",mt="data-slot-html",ue=Object.freeze(["x","y","z","w","h"]),Ue=4096,nt=new WeakMap,dr=new WeakMap});function Cs({level:e,message:t,args:r}){if(typeof console>"u")return;let n=typeof console[e]=="function"?console[e]:console.log;typeof n=="function"&&n.call(console,`[CloudCanvas] ${t}`,...r)}function $s(e,t,r,n){if(!(En===null||pr[e]<Rs))try{En({level:e,scope:t,message:r,args:n})}catch{}}function z(e){let t=typeof e=="string"&&e!==""?e:"cloudcanvas";return Object.freeze(Object.fromEntries(Object.keys(pr).map(r=>[r,(n,...o)=>$s(r,t,String(n),o)])))}var pr,En,Rs,ce=J(()=>{pr=Object.freeze({debug:10,info:20,warn:30,error:40});En=Cs,Rs=pr.error});function pe(e){return e.replace(/-([a-z])/g,(t,r)=>r.toUpperCase())}function bt(e){return e.replace(/[A-Z]/g,t=>`-${t.toLowerCase()}`)}function Ms(e,t,r,n){if(n.numeric.has(e)){let o=t.trim()===""?NaN:Number(t);if(Number.isFinite(o))return o;throw new TypeError(`${n.label}: ${r}="${t}" is not a number`)}return n.boolean.has(e)&&(t==="true"||t==="false")?t==="true":t}function zs(e,t,r,n){let o={};for(let a of e.attributes){if(!a.name.startsWith(t)||r.has(a.name))continue;let c=pe(a.name.slice(t.length));o[c]=Ms(c,a.value,a.name,n)}return o}function xt(e){return zs(e,On,Is,Ns)}function vt(e,t="data-*"){if(e===""||e==="true")return!0;if(e==="false")return!1;if(/^-?\d+(\.\d+)?$/.test(e))return Number(e);if(!/^[[{]/.test(e))return e;try{return JSON.parse(e,(r,n)=>{if(!Ps.has(r))return n;An.warn(`blit: ${t} drops the key "${r}"`)})}catch(r){An.warn(`blit: ${t} is not valid JSON and is ignored (${r.name})`);return}}function ve(e,t,r){let n=`${On}${bt(t)}`;r==null?e.removeAttribute(n):e.setAttribute(n,typeof r=="object"?JSON.stringify(r):String(r))}var An,Ns,On,Is,Ps,yt=J(()=>{ce();xe();An=z("blit"),Ns=Object.freeze({numeric:new Set(ue),boolean:new Set,label:"blit"}),On="data-",Is=new Set([A,ne]);Ps=new Set(["__proto__","constructor","prototype"])});function Tt(e,t,r=0,n=1){let o=`translate3d(${e.toFixed(2)}px, ${t.toFixed(2)}px, ${r.toFixed(2)}px)`;return n===1?o:`${o} scale(${n.toFixed(4)})`}function kn(e,t,r,n){let o=`${(e/r).toFixed(4)}px, ${(t/r).toFixed(4)}px`;return n?`translate3d(${o}, 0px)`:`translate(${o})`}function St(e){return wt.delete(e)}function Ge(e){let t=e.el;if(!t.style)return!1;let{x:r,y:n,z:o}=e;wt.has(t)||wt.set(t,new Float64Array(5).fill(NaN));let a=wt.get(t),c=!1;return(a[0]!==r||a[1]!==n||a[2]!==o)&&(t.style.transform=Tt(r,n,o),a.set([r,n,o]),c=!0),Ds(t,g(t),a)||c}function Ds(e,t,r){let{w:n,h:o}=t,a=!1;return n!==null&&r[3]!==n&&(e.style.width=`${n}px`,r[3]=n,a=!0),o!==null&&r[4]!==o&&(e.style.height=`${o}px`,r[4]=o,a=!0),a}var wt,Et=J(()=>{xe();wt=new WeakMap});function Ln(e={}){let t={host:e.host||null,plane:e.plane||null,overlay:e.overlay||null,camera:e.camera,hostRect:mr,running:e.running!==!1,rafId:null,_lastTs:null,loop:null,frameCount:0,applied:null,zoomed:0,dirty:new Set,measure:new Set,hooks:{structure:new Set,read:new Set,write:new Set,busy:new Set},view:null,chain:null,ids:new Map};return t.loop=r=>Ys(t,r),t}function Fs(e,t){let r=e._lastTs;return e._lastTs=Number.isFinite(t)?t:null,r===null||e._lastTs===null?1:Math.min(Math.max(t-r,0),js)/ot}function Us(e){if(e.dirty.size>0||e.measure.size>0||e.camera.isAnimating===!0)return!0;for(let t of e.hooks.busy)if(t())return!0;return!1}function v(e){return!e.running||e.rafId!==null||typeof requestAnimationFrame>"u"?!1:(e.rafId=requestAnimationFrame(e.loop),!0)}function Ys(e,t){e.running&&(e.rafId=null,Gs(e,Fs(e,t)),Us(e)&&v(e),e.rafId===null&&(e._lastTs=null))}function Gs(e,t=1){e.camera.update?.(t*ot);let r=Hs(e);r&&e.host&&(e.hostRect=e.host.getBoundingClientRect());let n={dt:t,camera:e.camera,hostRect:e.hostRect,cameraMoved:r};for(let o of e.hooks.structure)o(n);for(let o of e.hooks.read)o(n);for(let o of e.hooks.write)o(n);e.frameCount+=1}function Hs(e){let t=e.camera,r=[t.x,t.y,t.scale,t.perspective,t.rotateX,t.rotateY,t.rotateZ,t.pivot];return e.applied&&r.every((n,o)=>n===e.applied[o])?!1:(e.applied=r,!0)}function Cn(e,t){if(e.size===0)return;let r=Array.from(e);e.clear();for(let n of r)n.el.isConnected&&t(n)}function Rn(e){Cn(e.measure,Vs)}function $n(e){Cn(e.dirty,t=>hr(e,t))}function Vs(e){let t=e.el,r=t.offsetWidth,n=t.offsetHeight;r>0&&n>0&&(e.mw=r,e.mh=n);let o=Le(t);o!==t&&(e.sx=Number(o.offsetLeft)||0,e.sy=Number(o.offsetTop)||0)}function hr(e,t){let r=t.port||Ge,n=t.changed.has("w")||t.changed.has("h");try{r(t.handle,{changed:t.changed,first:!t.painted,camera:e?e.camera:null})}catch(o){Bs.error("a port threw; the blit falls back to the default port",o),t.port=null,Ge(t.handle)}t.painted=!0,t.changed.clear(),e&&n&&e.measure.add(t)}var Bs,ot,js,_n,mr,At=J(()=>{ce();Et();xe();Bs=z("frame"),ot=16.67,js=50,_n=Object.freeze(["read","write"]),mr=Object.freeze({width:800,height:600,left:0,top:0})});function Ot(...e){for(let t of e)if(t!==null&&Number.isFinite(Number(t)))return Number(t);return null}function kt(e,t){return e===null?NaN:Number(e)-t}function Ws(e){if(!e||typeof e!="object")throw new TypeError("zoomToFit: bounds must be a box object");let t=Ot(e.minX,e.x,e.left),r=Ot(e.minY,e.y,e.top),n=Ot(e.width,kt(e.maxX,t),kt(e.right,t)),o=Ot(e.height,kt(e.maxY,r),kt(e.bottom,r));if([t,r,n,o].includes(null))throw new TypeError("zoomToFit: bounds needs {minX,minY,maxX,maxY}, {x,y,width,height} or a DOMRect");return{x:t,y:r,w:n,h:o}}function Ce(e,t){let r=new Float64Array(16);for(let n=0;n<4;n+=1)for(let o=0;o<4;o+=1){let a=0;for(let c=0;c<4;c+=1)a+=e[c*4+o]*t[n*4+c];r[n*4+o]=a}return r}function Xs(e,t,r){let[n,o,a]=[e,t,r].map(l=>l*Math.PI/180),c=Float64Array.of(1,0,0,0,0,Math.cos(n),Math.sin(n),0,0,-Math.sin(n),Math.cos(n),0,0,0,0,1),i=Float64Array.of(Math.cos(o),0,-Math.sin(o),0,0,1,0,0,Math.sin(o),0,Math.cos(o),0,0,0,0,1),s=Float64Array.of(Math.cos(a),Math.sin(a),0,0,-Math.sin(a),Math.cos(a),0,0,0,0,1,0,0,0,0,1);return Ce(Ce(c,i),s)}var Nn,In,Re,gr=J(()=>{Nn=1e-6;In=(e,t,r=0)=>Float64Array.of(1,0,0,0,0,1,0,0,0,0,1,0,e,t,r,1);Re=class{constructor(t={}){this.x=Number(t.x)||0,this.y=Number(t.y)||0,this.scale=Number(t.scale)||1,this.minScale=Number(t.minScale)||.1,this.maxScale=Number(t.maxScale)||8,this.perspective=Number(t.perspective)>0?Number(t.perspective):null,this.rotateX=Number(t.rotateX)||0,this.rotateY=Number(t.rotateY)||0,this.rotateZ=Number(t.rotateZ)||0,this.pivot=t.pivot==="eye"?"eye":"centre"}get is3d(){return this.perspective!==null||!!(this.rotateX||this.rotateY||this.rotateZ)}clamp(t){return Math.min(this.maxScale,Math.max(this.minScale,Number(t)))}panBy(t,r){this.x+=Number(t),this.y+=Number(r)}panTo(t,r){this.x=Number(t),this.y=Number(r)}setZoom(t){this.scale=this.clamp(t)}zoomAt(t,r=0,n=0,o=null){let a=this.scale,c=this.clamp(a*t);if(c!==a){if(o&&this.is3d){let i=this.unproject(r,n,o);if(!i)return;this.scale=c;let s=this.unproject(r,n,o)??i;this.x+=c*(s.x-i.x),this.y+=c*(s.y-i.y);return}this.x=r-(r-this.x)/a*c,this.y=n-(n-this.y)/a*c,this.scale=c}}fitTarget(t,r={},n={}){let{x:o,y:a,w:c,h:i}=Ws(t),s=n.padding!==void 0?Number(n.padding):60,l=r.width||800,u=r.height||600,d=this.clamp(Math.min(Math.max(l-s*2,100)/Math.max(c||100,40),Math.max(u-s*2,100)/Math.max(i||80,40),n.maxZoom||2.5));return{x:l/2-(o+c/2)*d,y:u/2-(a+i/2)*d,scale:d}}fit(t,r,n){let o=this.fitTarget(t,r,n);return Object.assign(this,o),o}get matrix(){let t=this.scale;return Float64Array.of(t,0,0,0,0,t,0,0,0,0,1,0,this.x,this.y,0,1)}view(t={}){if(!(this.rotateX||this.rotateY||this.rotateZ))return this.matrix;let r=(t.width||800)/2,n=(t.height||600)/2,o=this.pivot==="eye"&&this.perspective?this.perspective:0,a=Xs(this.rotateX,this.rotateY,this.rotateZ);return Ce(Ce(In(r,n,o),Ce(a,In(-r,-n,-o))),this.matrix)}projected(t={}){let r=this.view(t),n=this.perspective;if(n===null)return r;let o=(t.width||800)/2,a=(t.height||600)/2;return Ce(Float64Array.of(1,0,0,0,0,1,0,0,-o/n,-a/n,1,-1/n,0,0,0,1),r)}project(t,r,n={},o=0){let a=this.projected(n),c=a[3]*t+a[7]*r+a[11]*o+a[15];return c<=Nn?null:{x:(a[0]*t+a[4]*r+a[8]*o+a[12])/c,y:(a[1]*t+a[5]*r+a[9]*o+a[13])/c}}unproject(t,r,n={}){let o=this.projected(n),a=o[0]-t*o[3],c=o[4]-t*o[7],i=o[1]-r*o[3],s=o[5]-r*o[7],l=a*s-c*i;if(Math.abs(l)<1e-12)return null;let u=t*o[15]-o[12],d=r*o[15]-o[13],f=(u*s-c*d)/l,x=(a*d-u*i)/l;return o[3]*f+o[7]*x+o[15]>Nn?{x:f,y:x}:null}}});function Ks(e,t){return`
[data-blit-root] { position: relative; overflow: hidden; }
[${e}] { position: absolute; inset: 0; transform-origin: 0 0; }
[${t}] { position: absolute; inset: 0; pointer-events: none; }
[data-blit-root] [data-blit] { position: absolute; left: 0; top: 0; transform-origin: 0 0; }
[data-blit] [data-scope] { position: relative; }
[data-blit-root] [data-blit][hidden] { display: none; }
`}function at(e,t){if(typeof document>"u")return null;let r=document.getElementById(e);return r||(r=document.createElement("style"),r.id=e,r.textContent=t,document.head.appendChild(r)),r}var Mn,br,xr,zn,vr=J(()=>{Mn="blit-css",br="data-blit-plane",xr="data-blit-overlay";zn=Ks(br,xr)});function Dn(e,t=null){if(typeof e!="string"||!e)throw new TypeError("type: name must be a non-empty string");let r=Ne(e);if(!t)return r;let n=t.with;if(n!==void 0&&!(Array.isArray(n)&&n.every(a=>typeof a=="function")))throw new TypeError("type: with must be an array of functions");let o=qs(t);if(r&&r!==o&&r.innerHTML!==o.innerHTML)throw new TypeError(`type: "${e}" is already defined with different markup`);return n&&Pn.set(e,n),r||(o.setAttribute($e,e),yr.set(e,o),o)}function qs({html:e,template:t}){if(t!==void 0){if(!t||!Ie(t))throw new TypeError("type: template must be a <template>");return t}let r=document.createElement("template");return r.innerHTML=typeof e=="string"?e:"",r}function Ne(e){let t=yr.get(e);if(t)return t;if(typeof document>"u")return null;let r=Array.from(document.querySelectorAll(`template[${$e}]`)).find(n=>n.getAttribute($e)===e);return r&&yr.set(e,r),r||null}function Bn(e){return e&&Pn.get(e)||[]}function Ie(e){return e.tagName==="TEMPLATE"&&!!e.content}function jn(e){let t=document.createElement("div");return e&&t.appendChild(e.content.cloneNode(!0)),t}var $e,yr,Pn,_t=J(()=>{$e="data-type",yr=new Map,Pn=new Map});function ct(e){if(e===void 0)return Object.freeze(Array.from(Q.keys()));if(!e||typeof e!="object")throw new TypeError("blit.use: expected {name: fn}");for(let[t,r]of Object.entries(e)){if(!Zs.test(t)||Js.has(t))throw new TypeError(`blit.use: "${t}" cannot be a name`);if(typeof r!="function")throw new TypeError(`blit.use: "${t}" is not a function`);if(Q.get(t)!==r){if(Q.has(t))throw new TypeError(`blit.use: "${t}" is already in use by another function`);Q.set(t,r),rl(t)}}}function Yn(e,t,r){if(t==="port")e.port=Qs(r);else if(t==="with")el(e,r);else if(Q.has(t))it(e,t),ve(e.el,t,r===!0?"":r===!1?null:r);else return!1;return!0}function Qs(e){if(e==null||typeof e=="function")return e??null;if(!Q.has(e))throw new TypeError(`blit.set: no port named "${String(e)}"`);return Q.get(e)}function el(e,t){let r=t??[];if(!(Array.isArray(r)&&r.every(o=>typeof o=="function")))throw new TypeError("blit.set: with must be an array of functions");for(let o of(e.with??[]).filter(a=>!r.includes(a)))it(e,o);e.with=r}function Gn(e,t){for(let n of Object.keys(t))Q.has(n)&&(t[n]=vt(t[n],`data-${bt(n)}`)),t[n]===void 0&&delete t[n];let r=e.heldPort??e.port;for(let n of[...e.with??[],...r?[r]:[]]){let o=n===r?"port":"trait",a=Array.from(Q.keys()).find(c=>Q.get(c)===n);a?o==="port"?t.port=a:t[a]??=!0:Un.warn(`blit.spec: an anonymous ${o} is not serialised; name it with blit.use()`)}}function Me(e){let t=R(e);if(!t||!e.handle)return;e.traits=tl,e.retryTraits=!1;let r=[...Bn(e.el.getAttribute($e)),...e.with??[]];for(let n of r)Fn(e,t,n,n,!0);for(let{name:n,value:o}of Array.from(e.el.attributes)){let a=n.startsWith("data-")?pe(n.slice(5)):"",c=Q.has(a)?vt(o,n):void 0;c!==void 0&&c!==!1&&Fn(e,t,a,Q.get(a),c)}}function Fn(e,t,r,n,o){if(!e.cleanups?.has(r)){(e.cleanups??=new Map).set(r,null);try{let a=n(e.handle,o,t);typeof a=="function"&&e.cleanups.set(r,a)}catch(a){throw e.cleanups.delete(r),typeof r=="string"?ve(e.el,r,null):e.retryTraits=!0,a}}}function it(e,t){for(let r of t===void 0?Array.from(e.cleanups?.keys()??[]):[t]){let n=e.cleanups?.get(r);if(!(!e.cleanups?.delete(r)||!n))try{n()}catch(o){Un.error(`blit: the cleanup of ${typeof r=="string"?`"${r}"`:"a trait"} threw`,o)}}}function tl(e,t){for(let r of[e.el,...e.el.querySelectorAll(`[${A}]`)]){let n=g(r);n&&t?Me(n):n&&it(n)}}function rl(e){if(typeof document>"u")return;let t=`data-${bt(e)}`;for(let r of document.querySelectorAll(`[${ne}][${t}], [${ne}] [${t}]`)){let n=g(r);n&&Me(n)}}var Un,Zs,Js,Q,Lt=J(()=>{ce();yt();xe();_t();Un=z("blit"),Zs=/^[a-z][a-zA-Z0-9]*$/,Js=new Set(["blit","blitRoot","id","port","with","fill","type","slot",...ue]),Q=new Map});function Hn(e,t){let r=e.querySelector(`:scope > [${t}]`);if(r)return r;let n=document.createElement("div");return n.setAttribute(t,""),e.appendChild(n),n}function Vn(e){let t=e.el;at(Mn,zn),t.setAttribute(ne,"");let r=Hn(t,br),n=Ln({host:t,plane:r,overlay:Hn(t,xr),camera:new Re}),o=t.getBoundingClientRect();return n.hostRect=o.width>0&&o.height>0?o:mr,n.demoted=new Set,n.hooks.read.add(()=>{n.measure.size&&n.zoomed&&n.zoomed<Tr&&(n.recheck=!0),Rn(n)}),n.hooks.write.add(a=>{$n(n),ol(n,a)}),typeof ResizeObserver=="function"&&new ResizeObserver(()=>{n.applied=null,v(n)}).observe(t),e.root=n,n}function ol(e,{camera:t,cameraMoved:r,hostRect:n}){let{x:o,y:a,scale:c,is3d:i}=t,s=e.plane.style,l=e.zoomed;if(r)(i||e.wrote3d)&&(e.host.style.perspective=t.perspective?`${t.perspective}px`:"",s.transformStyle=i?"preserve-3d":"",e.wrote3d=i),(i||l!==c)&&(l=0),s.willChange="transform",il(e);else if(e.refocusDue)e.refocusDue=!1,s.willChange="",!i&&c!==1&&(l=c);else if(!e.recheck)return;(e.recheck||l!==e.zoomed)&&(e.recheck=!1,l&&l<Tr&&al(e,l)&&(l=0),s.zoom=l||"",l!==e.zoomed&&(e.zoomed=l,cl(e))),s.transform=i?`matrix3d(${Array.from(t.view(n),u=>+u.toFixed(6)).join(",")})`:l?kn(o,a,c,r):Tt(o,a,0,c)}function al(e,t){let r=e.plane,n=new Map;r.style.zoom="";let o=c=>parseFloat(getComputedStyle(c).fontSize),a=document.createTreeWalker(e.view??r,4);for(let c;c=a.nextNode();){let i=c.parentElement;i instanceof HTMLElement&&c.data.trim()&&(i.checkVisibility?.()??getComputedStyle(i).display!=="none")&&!i.closest("[hidden]")&&n.set(o(i),i)}r.style.zoom=t;for(let[c,i]of n)if(o(i)>c+.01)return!0;return!1}function cl(e){for(let t of e.plane.querySelectorAll(`[${A}]`)){let r=g(t);r&&e.measure.add(r)}v(e)}function il(e){typeof setTimeout=="function"&&(clearTimeout(e.refocusTimer),e.refocusTimer=setTimeout(()=>{e.refocusTimer=null,e.refocusDue=!0,v(e)},nl))}function Rt(e){let t=R(e);$(e.el)===t.host&&e.el.parentElement!==t.plane&&t.plane.appendChild(e.el),t.dirty.add(e),t.measure.add(e),He(t,e.el),t.view&&Wn(t,e.el),v(t),Me(e)}function $t(e){let t=e;for(let r=0;t&&!g(t)?.root&&r<Ue;r+=1)t=$(t);return g(t)?.root??null}function Sr(e,t){for(let r of[t,...t.querySelectorAll(`[${A}]`)]){let n=g(r);e.demoted?.delete(r),wr(e,r),e.dirty.delete(n),e.measure.delete(n),n&&it(n)}if(t.ownerDocument.createTreeWalker(t,128).nextNode())for(let r of e.ids.values())!r.isConnected&&fe(t,r)&&wr(e,r)}function He(e,t,r=t.id){wr(e,t);let n=g(t);!r||!n||(e.ids.set(String(r),t),n.id=String(r))}function wr(e,t){let r=g(t)?.id;r&&e.ids.get(r)===t&&e.ids.delete(r)}function Er(e,t){let r=String(t);return e.ids.get(r)??e.host?.querySelector(`[${A}][id="${r.replace(/["\\]/g,"\\$&")}"]`)??null}function Ar(e,t){let r=t&&t!==e.host?t:null;if(r===e.view)return!1;e.view=r,e.zoomed&&e.zoomed<Tr&&(e.recheck=!0),e.chain=r?new Set:null;for(let n=r,o=0;n&&o<Ue;o+=1,n=$(n))e.chain.add(n);return!0}function Ct(e,t){return!e.view||e.chain.has(t)||fe(e.view,t)}function Or(e){for(let t of e.demoted)t.hidden=!1;if(e.demoted.clear(),!!e.view)for(let t of e.host.querySelectorAll(`[${A}]`))Wn(e,t)}function Wn(e,t){t.hidden||Ct(e,t)||!Ct(e,$(t))||(t.hidden=!0,e.demoted.add(t))}var nl,Tr,kr=J(()=>{gr();vr();At();Et();xe();Lt();nl=150,Tr=1});function h(e){let t=typeof e=="string"?document.querySelector(e):e instanceof Nt?e.el:e;if(!t||t.nodeType!==1)throw new TypeError(`blit: no element for ${String(e)}`);let r=g(t);if(r)return r.handle;let n=ur(t),o=new Nt(n),a=Ie(t)||!t.isConnected,c=t.parentElement?.closest(`[${ne}]`);if(a||c&&g(c))return pl(n),ml(n),a||Rt(n),o;let i=Vn(n);Me(n);for(let s of i.host.querySelectorAll(`[${A}]`))try{h(s)}catch(l){sl.error(`blit: #${s.id||"?"} could not be adopted`,l)}return o}function oe(e,t){let r=Dn(e,t);if(!r)return null;let n=h(r);return t?.defaults&&n.set(t.defaults),n}function ll(e,t,r){let n=(t==="w"||t==="h")&&r==null;if(!n&&!Number.isFinite(Number(r)))throw new TypeError(`blit.set: ${t}=${String(r)} is not a number`);e[t]=n?null:Number(r)}function dl(e,t){t==null||t===""?e.el.removeAttribute("id"):e.el.id=String(t);let r=$t(e.el);r&&r.host!==e.el&&He(r,e.el)}function ul(e,t){if(!t||typeof t!="object")throw new TypeError("blit.set: fill must be an object");let r=Kn(e);for(let[n,o]of Object.entries(t)){let a=r.find(c=>c.getAttribute(Fe)===n);if(!a)throw new TypeError(`blit.set: no slot "${n}"`);a.hasAttribute(mt)?a.innerHTML=String(o??""):a.textContent=String(o??"")}}function fl(e){return e.hasAttribute(mt)?e.innerHTML:e.textContent}function Kn(e){let t=Ie(e)?e.content:e;return Array.from(t.querySelectorAll(`[${Fe}]`)).filter(r=>{let n=r.parentElement?.closest(`[${Fe}]`);return!(!!n&&n!==e&&t.contains(n))&&(t!==e||r.closest(`[${A}]`)===e)})}function _r(e,t){let r=R(e);if(!r)throw new TypeError(`blit.${t}: a potential blit has no root`);return r}function pl(e){let t=Ie(e.el)?null:Ne(e.el.getAttribute($e)??"");if(!t)return;e.el.children.length===0&&e.el.appendChild(t.content.cloneNode(!0));let r=xt(e.el);for(let[n,o]of Object.entries(h(t).spec))!(n in r)&&!Xn.has(n)&&n!=="fill"&&ve(e.el,n,o===!0?"":o)}function ml(e){let t=xt(e.el);for(let r of ue)t[r]!==void 0&&(e[r]=t[r],ve(e.el,r,null),e.changed.add(r))}var Xn,sl,Nt,Lr=J(()=>{xe();ce();yt();At();kr();_t();Lt();Xn=new Set(ue),sl=z("blit"),Nt=class e{#e;constructor(t){this.#e=t,t.handle=this}get el(){return this.#e.el}get x(){return this.#e.x}get y(){return this.#e.y}get z(){return this.#e.z}get size(){return _e(this.#e)}get bounds(){return Ye(this.#e)}get parent(){let t=$(this.#e.el);return t?h(t):null}get blits(){return gt(this.#e.el).map(h)}get spec(){let t=this.#e,r=xt(t.el);for(let o of ue)delete r[o];Gn(t,r),t.el.id&&(r.id=t.el.id),r.x=t.x,r.y=t.y,t.z!==0&&(r.z=t.z),t.w!==null&&(r.w=t.w),t.h!==null&&(r.h=t.h);let n=Kn(t.el).map(o=>[o.getAttribute(Fe),fl(o)]);return n.length>0&&(r.fill=Object.fromEntries(n)),r}set(t){if(!t||typeof t!="object")throw new TypeError("blit.set: expected an object");let r=this.#e;if(r.root&&ue.some(c=>c in t))throw new TypeError("blit.set: a root has no placement; move its camera with view()");let n=!1,o=!1;for(let[c,i]of Object.entries(t))Xn.has(c)?ll(r,c,i):c==="id"?dl(r,i):c==="fill"?(ul(r.el,i),n=!0):Yn(r,c,i)?o=!0:(ve(r.el,c,i),n=!0,o||=c==="type"),r.changed.add(c);if((o||r.retryTraits)&&Me(r),r.root||Ie(r.el))return r.changed.clear(),this;let a=R(r);return a?(a.dirty.add(r),n&&a.measure.add(r),v(a),this):(hr(null,r),this)}blit(t={}){let r=this.#e,n=t.type===void 0?null:Ne(t.type);if(t.type!==void 0&&!n)throw new TypeError(`blit: unknown type "${t.type}"`);let o=jn(n),a=new e(ur(o)),c=n?h(n).spec:{},i={...c,...t};return c.fill&&t.fill&&(i.fill={...c.fill,...t.fill}),a.set(i),(r.root?r.root.plane:Le(r.el)).appendChild(o),Rt(a.#e),a}on(t,r,n){return this.#e.el.addEventListener(t,r,n),()=>this.#e.el.removeEventListener(t,r,n)}emit(t,r=null){let n=new CustomEvent(t,{bubbles:!0,cancelable:!0,detail:{payload:r,source:this}});return this.#e.el.dispatchEvent(n),n}remove(){let t=this.#e;this.emit("remove");let r=$t(t.el);r&&Sr(r,t.el),r?.view&&(r.view===t.el||t.el.contains(r.view))&&Ar(r,null)&&Or(r),t.anchor?.remove(),t.anchor=null,t.el.remove()}get root(){return this.#e.root?h(this.#e.root.view||this.#e.el):null}set root(t){let r=this.#e.root;if(!r)throw new TypeError("blit.root: only a root collection has a root to set");let n=h(t??r.host).el;if(n!==r.host&&!fe(r.host,n))throw new TypeError("blit.root: not a blit of this root");Ar(r,n)&&(Or(r),v(r))}find(t){let r=Er(_r(this.#e,"find"),t);return r?h(r):null}view(t,r){let n=_r(this.#e,"view"),o=h(t===void 0?n.view||n.host:t);if(!Ct(n,o.el))throw new TypeError("blit.view: the target is hidden by the current root");let a=o.el===n.host,{x:c,y:i,w:s,h:l}=a?{x:0,y:0,w:n.hostRect.width,h:n.hostRect.height}:o.bounds,u=n.camera.fit({x:c,y:i,width:s,height:l},n.hostRect,a?{...r,padding:0,maxZoom:1}:r);return v(n),u}tick(t,r="write"){let n=_r(this.#e,"tick");if(typeof t!="function")throw new TypeError("blit.tick: expected a function");if(!_n.includes(r))throw new TypeError(`blit.tick: unknown phase "${r}"`);return n.hooks[r].add(t),v(n),()=>{n.hooks[r].delete(t)}}};h.use=ct});var y=J(()=>{Lr();Lt();At();vr();gr();Et();kr();yt();_t();xe()});var _b={};Os(_b,{allBlits:()=>vs,applyTheme:()=>mc,blit:()=>h,createBoard:()=>xs,go:()=>Be,loaderApi:()=>ys,reactionsOf:()=>cn,registerKit:()=>kb,type:()=>oe});y();y();y();ce();var qn="edit",Zn="data-editing",gl='input, textarea, select, [contenteditable=""], [contenteditable="true"]',Ve=new WeakMap;function Jn(e){return Ve.has(e.el)}function ze(e,t=null){return Ve.has(e.el)?!1:(Ve.set(e.el,{node:t||null,replay:null}),e.el.setAttribute(Zn,""),e.emit(qn,!0),!0)}function ye(e){let t=Ve.get(e.el);return t?(Ve.delete(e.el),e.el.removeAttribute(Zn),t.replay?.(),e.emit(qn,!1),!0):!1}function Qn(e,t){let r=Ve.get(e.el);return r?(typeof t=="function"&&(r.replay=t),!0):!1}function eo(e){let t=n=>{let o=n.target;typeof o?.matches=="function"&&o.matches(gl)&&ze(e,o)},r=n=>{(!n.relatedTarget||!e.el.contains(n.relatedTarget))&&ye(e)};return e.el.addEventListener("focusin",t),e.el.addEventListener("focusout",r),()=>{e.el.removeEventListener("focusin",t),e.el.removeEventListener("focusout",r),ye(e)}}var to=z("widget"),bl=new Set(["__proto__","constructor","prototype"]),We=new Map,Cr=new WeakMap;function m(e,t){let r=t==null?"":String(t);e.data!==r&&(e.data=r)}function E(e,t){e.hidden!==!t&&(e.hidden=!t)}function b(e,t,r,n,o){n[o]!==r&&(n[o]=r,e.setAttribute(t,r))}function Xe(e,t,r,n,o){r[n]!==o&&(r[n]=o,e.innerHTML=t)}function p(e){let t=e.firstChild;return t&&t.nodeType===3?t:e.insertBefore(document.createTextNode(""),t)}function ro(e,t){return e?e.has(t):!bl.has(t)}function xl(e,t,r){if(r===!0||r===void 0||r===null||r==="")return new Map;if(typeof r!="object"||Array.isArray(r))return to.warn(`${e}: expected {key: value} contents; rendering none`),new Map;let n=new Map;for(let[o,a]of Object.entries(r))ro(t,o)?n.set(o,a):to.warn(`${e}: key "${o}" not permitted`);return n}function vl(e){return e.emit("dismiss").defaultPrevented?!1:(e.remove(),!0)}function yl(e){let t=e?.content.firstElementChild;return t?Array.from(t.classList,n=>`.${CSS.escape(n)}`).join("")||t.localName:null}function wl(e,t){let r=Ne(t),n=yl(r);n&&!e.querySelector(`:scope > ${n}`)&&e.prepend(r.content.cloneNode(!0))}function Tl({name:e,bind:t,render:r},n){return(o,a)=>{let c=xl(e,n,a);wl(o.el,e);let i=[],s=(d,f,x)=>{d.addEventListener(f,x),i.push(()=>d.removeEventListener(f,x))},l=t(o.el,s,()=>vl(o));Cr.has(o.el)||Cr.set(o.el,{});let u=()=>r(l,c,Cr.get(o.el));return Qn(o,u)||u(),()=>{for(let d of i)d()}}}function w(e){let{name:t,html:r,keys:n}=e,o=We.get(t);if(o&&o!==e)throw new TypeError(`widget: "${t}" is already defined`);if(!o){let a=pe(t);h.use({[a]:Tl(e,n?new Set(n):null)}),oe(t,{html:r,defaults:{...e.defaults,[a]:!0}}),We.set(t,e)}return oe(t)}function no(){return Array.from(We.keys(),e=>pe(e))}function ie(e){let t=e.el.getAttribute("data-type");return t&&We.has(t)?pe(t):null}function _(e){let t=ie(e),r=t?e.spec[t]:null;return r&&typeof r=="object"?{...r}:{}}function we(e,t){let r=ie(e),n=e.el.getAttribute("data-type");if(!r)throw new TypeError(`setContents: "${n}" is not a widget`);let{keys:o}=We.get(n),a=o?new Set(o):null;for(let i of Object.keys(t))if(!ro(a,i))throw new TypeError(`${n}: key "${i}" not permitted`);let c={..._(e),...t};for(let i of Object.keys(c))c[i]===void 0&&delete c[i];return e.set({[r]:Object.keys(c).length>0?c:!0})}function W(e,t,r){return we(e,{[t]:r})}function N(e,t={}){let r=We.get(e);if(!r)throw new TypeError(`widgetSpec: "${e}" is not a widget`);let n=new Set(r.keys??[]),o={...t.contents??{}},a={};for(let[c,i]of Object.entries(t))c==="contents"||i===void 0||(n.has(c)?o[c]=i:a[c]=i);return a.type=e,Object.keys(o).length>0&&(a[pe(e)]=o),a}var oo=`
/* ------------------ FOUNDATION ------------------ */

/* Matched on the attribute, not on a class list: the kit's own geometry must
   hold for every widget in it, including the ones added after this line. */
[class*="cloudcanvas-lib-"] {
  box-sizing: border-box;
}

/*
 * The whole accessibility argument for using native controls, in one rule. It
 * matches any focused element that is - or sits inside - a kit widget, so a new
 * widget inherits the ring instead of having to remember it, and it fires only
 * for keyboard focus, which is what \`:focus-visible\` is for.
 */
[class*="cloudcanvas-lib-"]:focus-visible,
[class*="cloudcanvas-lib-"] button:focus-visible,
[class*="cloudcanvas-lib-"] input:focus-visible,
[class*="cloudcanvas-lib-"] select:focus-visible,
[class*="cloudcanvas-lib-"] textarea:focus-visible,
[class*="cloudcanvas-lib-"] [role="switch"]:focus-visible,
[class*="cloudcanvas-lib-"] [tabindex]:focus-visible {
  outline: var(--cc-focus-ring-width, 2px) solid var(--cc-focus-ring, var(--cc-accent, #38bdf8));
  outline-offset: var(--cc-focus-ring-offset, 2px);
}

/* ------------------ BUTTON ------------------ */

.cloudcanvas-lib-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--cc-space-1, 4px);
  min-height: var(--cc-control-min, 28px);
  padding: var(--cc-space-1, 4px) var(--cc-space-3, 12px);
  border: 1px solid var(--cc-btn-border, rgba(56, 189, 248, 0.35));
  border-radius: var(--cc-radius-sm, 6px);
  background: var(--cc-btn-bg, rgba(56, 189, 248, 0.12));
  color: var(--cc-btn-text, #7dd3fc);
  font-family: var(--cc-font, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif);
  font-size: var(--cc-type-sm, 12px);
  font-weight: var(--cc-weight-medium, 500);
  line-height: 1.2;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.cloudcanvas-lib-button:hover:not(:disabled) {
  background: var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22));
  border-color: var(--cc-accent, #38bdf8);
}

.cloudcanvas-lib-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/*
 * A filled variant needs a foreground that clears its own fill in both themes,
 * and the token that already flips with the surface is the canvas background:
 * dark ink on the light-blue dark-theme accent, light ink on the deeper light-
 * theme accent. That is why no new "on-accent" token is invented here.
 */
.cloudcanvas-lib-button-primary {
  background: var(--cc-accent, #38bdf8);
  border-color: var(--cc-accent, #38bdf8);
  color: var(--cc-bg, #0f1117);
}

.cloudcanvas-lib-button-primary:hover:not(:disabled) {
  background: var(--cc-accent, #38bdf8);
  border-color: var(--cc-accent, #38bdf8);
  opacity: 0.88;
}

.cloudcanvas-lib-button-secondary {
  background: var(--cc-scope-bg, rgba(0, 0, 0, 0.2));
  border-color: var(--cc-card-border, rgba(255, 255, 255, 0.1));
  color: var(--cc-text, #e2e8f0);
}

.cloudcanvas-lib-button-secondary:hover:not(:disabled) {
  background: var(--cc-scope-bg, rgba(0, 0, 0, 0.2));
  border-color: var(--cc-scope-border, rgba(255, 255, 255, 0.15));
}

.cloudcanvas-lib-button-ghost {
  background: transparent;
  border-color: transparent;
  color: var(--cc-text-muted, #94a3b8);
}

.cloudcanvas-lib-button-ghost:hover:not(:disabled) {
  background: var(--cc-scope-bg, rgba(0, 0, 0, 0.2));
  border-color: transparent;
  color: var(--cc-text, #e2e8f0);
}

.cloudcanvas-lib-button-danger {
  background: var(--cc-tone-danger, #f87171);
  border-color: var(--cc-tone-danger, #f87171);
  color: var(--cc-bg, #0f1117);
}

.cloudcanvas-lib-button-danger:hover:not(:disabled) {
  background: var(--cc-tone-danger, #f87171);
  border-color: var(--cc-tone-danger, #f87171);
  opacity: 0.88;
}

/* ------------------ FIELD SHELLS ------------------ */

.cloudcanvas-lib-input,
.cloudcanvas-lib-select,
.cloudcanvas-lib-slider {
  display: flex;
  flex-direction: column;
  gap: var(--cc-space-1, 4px);
  width: 100%;
}

.cloudcanvas-lib-input-label,
.cloudcanvas-lib-select-label,
.cloudcanvas-lib-slider-label,
.cloudcanvas-lib-progress-label {
  font-size: var(--cc-type-xs, 11px);
  color: var(--cc-text-muted, #94a3b8);
  line-height: 1.35;
}

.cloudcanvas-lib-input-control,
.cloudcanvas-lib-select-control {
  width: 100%;
  min-height: var(--cc-control-min, 28px);
  padding: var(--cc-space-1, 4px) var(--cc-space-2, 8px);
  border: 1px solid var(--cc-input-border, rgba(255, 255, 255, 0.16));
  border-radius: var(--cc-radius-sm, 6px);
  background: var(--cc-input-bg, rgba(255, 255, 255, 0.06));
  color: var(--cc-text, #e2e8f0);
  font-family: var(--cc-font, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif);
  font-size: var(--cc-type-md, 13px);
  line-height: 1.35;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}

.cloudcanvas-lib-input-control::placeholder {
  color: var(--cc-text-muted, #94a3b8);
  opacity: 1;
}

/* Stated for the pointer path too: \`:focus-visible\` carries the ring, this
   carries the field's own border, and a mouse user gets the second. */
.cloudcanvas-lib-input-control:focus,
.cloudcanvas-lib-select-control:focus {
  border-color: var(--cc-input-border-focus, var(--cc-accent, #38bdf8));
}

.cloudcanvas-lib-input-control:disabled,
.cloudcanvas-lib-select-control:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.cloudcanvas-lib-select-control {
  cursor: pointer;
}

/* ------------------ CHECKBOX / RADIO ------------------ */

.cloudcanvas-lib-checkbox,
.cloudcanvas-lib-radio,
.cloudcanvas-lib-toggle {
  display: inline-flex;
  align-items: center;
  gap: var(--cc-space-2, 8px);
  min-height: var(--cc-control-min, 28px);
  color: var(--cc-text, #e2e8f0);
  font-family: var(--cc-font, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif);
  font-size: var(--cc-type-md, 13px);
  line-height: 1.35;
  cursor: pointer;
}

.cloudcanvas-lib-checkbox-control,
.cloudcanvas-lib-radio-control {
  flex: none;
  width: 16px;
  height: 16px;
  margin: 0;
  accent-color: var(--cc-accent, #38bdf8);
  cursor: pointer;
}

.cloudcanvas-lib-checkbox-label,
.cloudcanvas-lib-radio-label,
.cloudcanvas-lib-toggle-label {
  min-width: 0;
}

.cloudcanvas-lib-radio-group {
  display: flex;
  flex-direction: column;
  gap: var(--cc-space-1, 4px);
}

.cloudcanvas-lib-radio-group-label {
  color: var(--cc-text-muted, #94a3b8);
  font-family: var(--cc-font, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif);
  font-size: var(--cc-type-sm, 12px);
  font-weight: var(--cc-weight-medium, 500);
  line-height: 1.35;
}

/* ------------------ TOGGLE ------------------ */

/*
 * One element, no JavaScript: \`appearance: none\` turns the checkbox itself into
 * the track and its \`::after\` into the thumb, so the switch keeps the native
 * checkbox's keyboard operation, focus behaviour and checked state entirely.
 * The alternative - a visually hidden input beside two spans - needs the same
 * CSS plus a label association to stay operable, and buys nothing.
 */
.cloudcanvas-lib-toggle-control {
  appearance: none;
  -webkit-appearance: none;
  position: relative;
  flex: none;
  width: 34px;
  height: 18px;
  margin: 0;
  padding: 0;
  border: 1px solid var(--cc-input-border, rgba(255, 255, 255, 0.16));
  border-radius: var(--cc-radius-pill, 9999px);
  background: var(--cc-track-bg, rgba(255, 255, 255, 0.16));
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.cloudcanvas-lib-toggle-control::after {
  content: "";
  position: absolute;
  top: 2px;
  left: 2px;
  width: 12px;
  height: 12px;
  border-radius: var(--cc-radius-pill, 9999px);
  background: var(--cc-thumb-bg, #e2e8f0);
  transition: transform 0.15s ease;
}

.cloudcanvas-lib-toggle-control:checked {
  background: var(--cc-accent, #38bdf8);
  border-color: var(--cc-accent, #38bdf8);
}

.cloudcanvas-lib-toggle-control:checked::after {
  transform: translateX(16px);
}

.cloudcanvas-lib-toggle-control:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* ------------------ SLIDER ------------------ */

/*
 * \`accent-color\` rather than a rebuilt track: styling a range input from
 * scratch means \`appearance: none\` plus a per-engine thumb rule, and every one
 * of those rules is a place the keyboard affordance can be lost. The native
 * control tinted to the theme is the better trade.
 */
.cloudcanvas-lib-slider-control {
  width: 100%;
  margin: 0;
  accent-color: var(--cc-accent, #38bdf8);
  cursor: pointer;
}

.cloudcanvas-lib-slider-row {
  display: flex;
  align-items: center;
  gap: var(--cc-space-2, 8px);
}

.cloudcanvas-lib-slider-value,
.cloudcanvas-lib-progress-value {
  flex: none;
  color: var(--cc-text, #e2e8f0);
  font-size: var(--cc-type-xs, 11px);
  font-variant-numeric: tabular-nums;
  line-height: 1.35;
}
`;var ao=`

/* ------------------ SLOTTED CUSTOM TYPES ------------------ */

/*
 * A slotted custom type (cloudcanvas-site \`slotted-type.js\`) stacks its named regions -
 * a header over a body - and the separation is the whole point of the shape, so
 * it is drawn here rather than left to the content flow: a border between
 * adjacent regions, and the first (header) region carried in the body text
 * colour and a heavier weight so it reads as the title of the ones below it.
 */
.cloudcanvas-card-slots {
  display: flex;
  flex-direction: column;
}

.cloudcanvas-card-slot {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: var(--cc-space-2, 8px) 0;
}

.cloudcanvas-card-slot + .cloudcanvas-card-slot {
  border-top: 1px solid var(--cc-border, #334155);
}

.cloudcanvas-card-slot-field {
  color: var(--cc-text-muted, #94a3b8);
  font-size: var(--cc-type-sm, 12px);
  line-height: 1.4;
}

.cloudcanvas-card-slot:first-child .cloudcanvas-card-slot-field {
  color: var(--cc-text, #e2e8f0);
  font-weight: var(--cc-weight-semibold, 600);
}

/* ------------------ TEXT ------------------ */

.cloudcanvas-lib-text {
  margin: 0;
  color: var(--cc-text, #e2e8f0);
  font-family: var(--cc-font, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif);
  font-size: var(--cc-type-md, 13px);
  line-height: 1.45;
}

.cloudcanvas-lib-text-xs {
  font-size: var(--cc-type-xs, 11px);
}

.cloudcanvas-lib-text-sm {
  font-size: var(--cc-type-sm, 12px);
}

.cloudcanvas-lib-text-md {
  font-size: var(--cc-type-md, 13px);
}

.cloudcanvas-lib-text-lg {
  font-size: var(--cc-type-lg, 15px);
}

.cloudcanvas-lib-text-medium {
  font-weight: var(--cc-weight-medium, 500);
}

.cloudcanvas-lib-text-semibold {
  font-weight: var(--cc-weight-semibold, 600);
}

.cloudcanvas-lib-text-muted {
  color: var(--cc-text-muted, #94a3b8);
}

/* ------------------ BADGE ------------------ */

.cloudcanvas-lib-badge {
  display: inline-flex;
  align-items: center;
  gap: var(--cc-space-1, 4px);
  padding: var(--cc-space-1, 4px) var(--cc-space-2, 8px);
  border: 1px solid var(--cc-badge-border, rgba(56, 189, 248, 0.3));
  border-radius: var(--cc-radius-pill, 9999px);
  background: var(--cc-badge-bg, rgba(56, 189, 248, 0.15));
  color: var(--cc-badge-text, #38bdf8);
  font-family: var(--cc-font, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif);
  font-size: var(--cc-type-sm, 12px);
  font-weight: var(--cc-weight-semibold, 600);
  line-height: 1;
  white-space: nowrap;
}

/*
 * No per-tone badge modifier class: a tone's contrast depends on what it sits
 * on, so badge.js computes --cc-badge-bg/-border/-text per instance (see
 * toneSurface(), composited over the assumed card surface) and writes them as
 * inline custom properties instead. A class here would print the raw tone hue
 * as text - unreadable at low alpha - which is the exact defect an earlier
 * pass shipped and a ship-readiness review caught.
 */

.cloudcanvas-lib-badge-dismiss,
.cloudcanvas-lib-alert-dismiss {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 16px;
  height: 16px;
  padding: 0;
  border: 0;
  border-radius: var(--cc-radius-pill, 9999px);
  background: transparent;
  color: inherit;
  font-family: inherit;
  font-size: var(--cc-type-xs, 11px);
  line-height: 1;
  cursor: pointer;
}

.cloudcanvas-lib-badge-dismiss:hover,
.cloudcanvas-lib-alert-dismiss:hover {
  background: var(--cc-scope-bg, rgba(0, 0, 0, 0.2));
}

/* ------------------ AVATAR ------------------ */

.cloudcanvas-lib-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  overflow: hidden;
  width: 32px;
  height: 32px;
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  border-radius: var(--cc-radius-pill, 9999px);
  background: var(--cc-scope-bg, rgba(0, 0, 0, 0.2));
  color: var(--cc-text, #e2e8f0);
  font-family: var(--cc-font, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif);
  font-size: var(--cc-type-sm, 12px);
  font-weight: var(--cc-weight-semibold, 600);
  line-height: 1;
  text-transform: uppercase;
  user-select: none;
}

.cloudcanvas-lib-avatar-sm {
  width: 24px;
  height: 24px;
  font-size: var(--cc-type-xs, 11px);
}

.cloudcanvas-lib-avatar-lg {
  width: 48px;
  height: 48px;
  font-size: var(--cc-type-lg, 15px);
}

.cloudcanvas-lib-avatar-image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.cloudcanvas-lib-avatar-initials {
  letter-spacing: 0.02em;
}

/* ------------------ DIVIDER ------------------ */

.cloudcanvas-lib-divider {
  width: 100%;
  height: 0;
  margin: var(--cc-space-2, 8px) 0;
  border: 0;
  border-top: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
}

.cloudcanvas-lib-divider-vertical {
  align-self: stretch;
  width: 0;
  height: auto;
  margin: 0 var(--cc-space-2, 8px);
  border-top: 0;
  border-left: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
}

/* ------------------ PROGRESS ------------------ */

/*
 * A native \`<progress>\` paints through engine pseudo-elements, so the same two
 * colours have to be stated three times: the WebKit bar and value, and Gecko's
 * single value element. \`background\` on the element itself is the Gecko track.
 */
.cloudcanvas-lib-progress {
  appearance: none;
  -webkit-appearance: none;
  display: block;
  overflow: hidden;
  width: 100%;
  height: 6px;
  border: 0;
  border-radius: var(--cc-radius-pill, 9999px);
  background: var(--cc-track-bg, rgba(255, 255, 255, 0.16));
  color: var(--cc-accent, #38bdf8);
}

.cloudcanvas-lib-progress::-webkit-progress-bar {
  border-radius: var(--cc-radius-pill, 9999px);
  background: var(--cc-track-bg, rgba(255, 255, 255, 0.16));
}

.cloudcanvas-lib-progress::-webkit-progress-value {
  border-radius: var(--cc-radius-pill, 9999px);
  background: var(--cc-accent, #38bdf8);
  transition: width 0.2s ease;
}

.cloudcanvas-lib-progress::-moz-progress-bar {
  border-radius: var(--cc-radius-pill, 9999px);
  background: var(--cc-accent, #38bdf8);
}

.cloudcanvas-lib-progress-success::-webkit-progress-value {
  background: var(--cc-tone-success, #22c55e);
}
.cloudcanvas-lib-progress-success::-moz-progress-bar {
  background: var(--cc-tone-success, #22c55e);
}

.cloudcanvas-lib-progress-warning::-webkit-progress-value {
  background: var(--cc-tone-warning, #eab308);
}
.cloudcanvas-lib-progress-warning::-moz-progress-bar {
  background: var(--cc-tone-warning, #eab308);
}

.cloudcanvas-lib-progress-danger::-webkit-progress-value {
  background: var(--cc-tone-danger, #f87171);
}
.cloudcanvas-lib-progress-danger::-moz-progress-bar {
  background: var(--cc-tone-danger, #f87171);
}

/* Column, not row: the caption sits above the bar, full width, per contract. */
.cloudcanvas-lib-progress-row {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: var(--cc-space-1, 4px);
}

.cloudcanvas-lib-progress-label {
  color: var(--cc-text-muted, #94a3b8);
  font-family: var(--cc-font, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif);
  font-size: var(--cc-type-sm, 12px);
  line-height: 1.35;
}

/* ------------------ SPINNER ------------------ */

.cloudcanvas-lib-spinner {
  display: inline-block;
  flex: none;
  width: 16px;
  height: 16px;
  border: 2px solid var(--cc-track-bg, rgba(255, 255, 255, 0.16));
  border-top-color: var(--cc-accent, #38bdf8);
  border-radius: var(--cc-radius-pill, 9999px);
  animation: cloudcanvas-lib-spin 0.8s linear infinite;
}

.cloudcanvas-lib-spinner-sm {
  width: 12px;
  height: 12px;
}

.cloudcanvas-lib-spinner-lg {
  width: 24px;
  height: 24px;
  border-width: 3px;
}

@keyframes cloudcanvas-lib-spin {
  to {
    transform: rotate(360deg);
  }
}

/* ------------------ ALERT ------------------ */

.cloudcanvas-lib-alert {
  display: flex;
  align-items: flex-start;
  gap: var(--cc-space-2, 8px);
  width: 100%;
  padding: var(--cc-space-2, 8px) var(--cc-space-3, 12px);
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  border-left: 3px solid var(--cc-tone-info, #38bdf8);
  border-radius: var(--cc-radius-sm, 6px);
  background: var(--cc-scope-bg, rgba(0, 0, 0, 0.2));
  color: var(--cc-text, #e2e8f0);
  font-family: var(--cc-font, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif);
  font-size: var(--cc-type-md, 13px);
  line-height: 1.45;
}

.cloudcanvas-lib-alert-info {
  border-left-color: var(--cc-tone-info, #38bdf8);
}

.cloudcanvas-lib-alert-success {
  border-left-color: var(--cc-tone-success, #22c55e);
}

.cloudcanvas-lib-alert-warning {
  border-left-color: var(--cc-tone-warning, #eab308);
}

.cloudcanvas-lib-alert-danger {
  border-left-color: var(--cc-tone-danger, #f87171);
}

.cloudcanvas-lib-alert-content {
  flex: 1;
  min-width: 0;
}

.cloudcanvas-lib-alert-title {
  font-weight: var(--cc-weight-semibold, 600);
  line-height: 1.35;
}

.cloudcanvas-lib-alert-body {
  color: var(--cc-text-muted, #94a3b8);
}

/* ------------------ LIST ------------------ */

.cloudcanvas-lib-list {
  display: flex;
  flex-direction: column;
  gap: var(--cc-space-1, 4px);
  width: 100%;
  margin: 0;
  padding: 0;
  list-style: none;
}

.cloudcanvas-lib-list-item {
  display: flex;
  align-items: center;
  gap: var(--cc-space-2, 8px);
  min-height: var(--cc-control-min, 28px);
  padding: var(--cc-space-1, 4px) var(--cc-space-2, 8px);
  border: 1px solid transparent;
  border-radius: var(--cc-radius-sm, 6px);
  color: var(--cc-text, #e2e8f0);
  font-family: var(--cc-font, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif);
  font-size: var(--cc-type-md, 13px);
  line-height: 1.35;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.cloudcanvas-lib-list-item:hover {
  background: var(--cc-scope-bg, rgba(0, 0, 0, 0.2));
}

.cloudcanvas-lib-list-item-selected {
  border-color: var(--cc-accent, #38bdf8);
  background: var(--cc-badge-bg, rgba(56, 189, 248, 0.15));
}

.cloudcanvas-lib-list-item-label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* ------------------ ENVIRONMENT ------------------ */

/* A coarse pointer gets the full 44px target without moving the desktop look,
   which is the rule the core sheet already states for its own action button. */
@media (pointer: coarse) {
  .cloudcanvas-lib-button,
  .cloudcanvas-lib-input-control,
  .cloudcanvas-lib-select-control,
  .cloudcanvas-lib-checkbox,
  .cloudcanvas-lib-radio,
  .cloudcanvas-lib-toggle,
  .cloudcanvas-lib-list-item {
    min-height: var(--cc-control-min-coarse, 44px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .cloudcanvas-lib-button,
  .cloudcanvas-lib-input-control,
  .cloudcanvas-lib-select-control,
  .cloudcanvas-lib-toggle-control,
  .cloudcanvas-lib-toggle-control::after,
  .cloudcanvas-lib-list-item {
    transition: none;
  }

  .cloudcanvas-lib-progress::-webkit-progress-value {
    transition: none !important;
  }

  /* Slowed rather than stopped: the spinner's whole job is to say "still
     working", and a frozen ring says the opposite. One turn every six seconds
     carries no motion signal worth triggering on. */
  .cloudcanvas-lib-spinner {
    animation-duration: 6s;
  }
}
`;var co=`${oo}${ao}`,io="cloudcanvas-lib-styles";function P(e=""){if(typeof document>"u")return null;let t=document.getElementById(io);return t||(t=document.createElement("style"),t.id=io,t.textContent=typeof e=="string"&&e.trim()!==""?`${co}
${e}`:co,document.head.appendChild(t),t)}var Sl="button",It="cloudcanvas-lib-button",El=new Set(["primary","secondary","ghost","danger"]),Al="secondary";function Ol(e){let t=e.querySelector(`.${It}`);return{root:t,label:p(t)}}function kl(e,t,r){m(e.label,t.get("label")),_l(e.root,t.get("variant"),r);let n=t.get("disabled")===!0;e.root.disabled!==n&&(e.root.disabled=n)}function _l(e,t,r){let n=El.has(t)?t:Al;r.variant!==n&&(r.variant&&e.classList.remove(`${It}-${r.variant}`),r.variant=n,e.classList.add(`${It}-${n}`))}var Ll=Object.freeze({name:Sl,html:`<button class="${It}" type="button"></button>`,keys:["label","variant","disabled"],bind:Ol,render:kl});function so(){return P(),w(Ll)}Lr();function k(e){return e==null?"":String(e)}function ee(e,t){let r=Number(e);return Number.isFinite(r)?r:t}var Rr=new WeakMap,lo=0;function uo(e){return e.id?e.id:(Rr.has(e)||(lo+=1,Rr.set(e,`cc-control-${lo}`)),Rr.get(e))}function Mt(e,t,r="control"){let n=`${uo(e)}-${r}`;return t.id!==n&&(t.id=n),n}function se(e,t,r,n="control"){let o=Mt(e,t,n);r.getAttribute("for")!==o&&r.setAttribute("for",o)}function q(e,t,r){m(t,r),E(e,!!r)}function Y(e,t,r){let n=r===!0;e[t]!==n&&(e[t]=n)}function Te(e){e.stopPropagation()}function Se(e,t,r,n,o,a){e(r,n,c=>{Te(c);let i=a(r);W(t,o,i),t.emit(n,i)})}var Cl="input",ho="cloudcanvas-lib-input",go="cloudcanvas-lib-input-label",fo="cloudcanvas-lib-input-control",Rl=new Set(["text","email","password","number"]),$l="text";function Nl(e,t){W(e,"value",t.value),ye(e),e.emit("change",t.value)}function po(e,t,r){t(r,"focus",()=>ze(e,r)),t(r,"input",n=>{Te(n),e.emit("input",r.value)}),t(r,"change",Te),t(r,"blur",()=>Nl(e,r))}function Il(e,t){let r=h(e),n=e.querySelector(`.${ho}`),o=n.querySelector(`.${go}`),a=n.querySelector("input"),c=n.querySelector("textarea");return Mt(e,a,"control"),Mt(e,c,"control-multiline"),po(r,t,a),po(r,t,c),{root:n,label:o,labelText:p(o),single:a,multi:c}}function mo(e,t,r,n){b(e,"placeholder",k(t.get("placeholder")),r,`${n}:placeholder`),Y(e,"disabled",t.get("disabled")),Y(e,"required",t.get("required"))}function Ml(e,t,r){let n=t.get("multiline")===!0,o=n?e.multi:e.single;E(e.single,!n),E(e.multi,n),b(e.label,"for",o.id,r,"for"),q(e.label,e.labelText,t.get("label"));let a=t.get("type");b(e.single,"type",Rl.has(a)?a:$l,r,"type"),mo(e.single,t,r,"single"),mo(e.multi,t,r,"multi");let c=k(t.get("value"));o.value!==c&&(o.value=c)}var zl=Object.freeze({name:Cl,html:`<div class="${ho}"><label class="${go}"></label><input class="${fo}"><textarea class="${fo}" hidden></textarea></div>`,keys:["label","value","placeholder","type","multiline","disabled","required"],bind:Il,render:Ml});function bo(){return P(),w(zl)}var Pl="checkbox",xo="cloudcanvas-lib-checkbox",vo="cloudcanvas-lib-checkbox-control",yo="cloudcanvas-lib-checkbox-label";function Dl(e,t){let r=e.querySelector(`.${xo}`),n=r.querySelector(`.${vo}`),o=r.querySelector(`.${yo}`);return se(e,n,o),Se(t,h(e),n,"change","checked",a=>a.checked),{root:r,control:n,label:o,labelText:p(o)}}function Bl(e,t){q(e.label,e.labelText,t.get("label")),Y(e.control,"checked",t.get("checked")),Y(e.control,"disabled",t.get("disabled"))}var jl=Object.freeze({name:Pl,html:`<div class="${xo}"><input class="${vo}" type="checkbox"><label class="${yo}"></label></div>`,keys:["label","checked","disabled"],bind:Dl,render:Bl});function wo(){return P(),w(jl)}var Fl="radio",Ul="radio-group",To="cloudcanvas-lib-radio",So="cloudcanvas-lib-radio-control",Eo="cloudcanvas-lib-radio-label",Yl="cloudcanvas-lib-radio-group",Ao="cloudcanvas-lib-radio-group-label";function Gl(e,t){if(!(!e.parent||!t))for(let r of e.parent.blits){if(r===e)continue;let n=_(r);n.group===t&&n.checked===!0&&W(r,"checked",!1)}}function Hl(e,t,r){if(Te(r),!t.checked)return;W(e,"checked",!0);let{group:n,value:o}=_(e);Gl(e,n),e.emit("change",{value:o})}function Vl(e,t){let r=h(e),n=e.querySelector(`.${To}`),o=n.querySelector(`.${So}`),a=n.querySelector(`.${Eo}`);return se(e,o,a),t(o,"change",c=>Hl(r,o,c)),{root:n,control:o,label:a,labelText:p(a)}}function Wl(e,t,r){let{control:n}=e;q(e.label,e.labelText,t.get("label")),b(n,"name",k(t.get("group")),r,"name"),b(n,"value",k(t.get("value")),r,"value");let o=t.get("checked")===!0;r.checked!==o&&(r.checked=o,n.checked=o),Y(n,"disabled",t.get("disabled"))}function Xl(e){let t=e.querySelector(`.${Ao}`);return{label:t,labelText:p(t)}}function Kl(e,t){q(e.label,e.labelText,t.get("label"))}var ql=Object.freeze({name:Fl,html:`<div class="${To}"><input class="${So}" type="radio"><label class="${Eo}"></label></div>`,keys:["label","group","value","checked","disabled"],bind:Vl,render:Wl}),Zl=Object.freeze({name:Ul,html:`<div class="${Yl}" data-scope><span class="${Ao}"></span></div>`,keys:["label"],bind:Xl,render:Kl});function Oo(){return P(),w(ql)}function ko(){return P(),w(Zl)}var Jl="toggle",_o="cloudcanvas-lib-toggle",Lo="cloudcanvas-lib-toggle-control",Co="cloudcanvas-lib-toggle-label";function Ql(e,t){let r=e.querySelector(`.${_o}`),n=r.querySelector(`.${Lo}`),o=r.querySelector(`.${Co}`);return se(e,n,o),Se(t,h(e),n,"change","checked",a=>a.checked),{root:r,control:n,label:o,labelText:p(o)}}function ed(e,t){let{control:r}=e;q(e.label,e.labelText,t.get("label"));let n=t.get("checked")===!0;Y(r,"checked",n),r.getAttribute("aria-checked")!==String(n)&&r.setAttribute("aria-checked",String(n)),Y(r,"disabled",t.get("disabled"))}var td=Object.freeze({name:Jl,html:`<div class="${_o}"><input class="${Lo}" type="checkbox" role="switch"><label class="${Co}"></label></div>`,keys:["label","checked","disabled"],bind:Ql,render:ed});function Ro(){return P(),w(td)}var rd="slider",Io="cloudcanvas-lib-slider",Mo="cloudcanvas-lib-slider-label",nd="cloudcanvas-lib-slider-row",zo="cloudcanvas-lib-slider-control",Po="cloudcanvas-lib-slider-value",od=0,$o=100,No=1;function ad(e,t){let r=h(e),n=e.querySelector(`.${Io}`),o=n.querySelector(`.${Mo}`),a=n.querySelector(`.${zo}`),c=n.querySelector(`.${Po}`),i=p(c);return se(e,a,o),t(a,"input",s=>{Te(s),m(i,a.value),r.emit("input",Number(a.value))}),Se(t,r,a,"change","value",s=>Number(s.value)),{root:n,label:o,labelText:p(o),control:a,readout:c,readoutText:i}}function cd(e,t,r){let{control:n}=e;q(e.label,e.labelText,t.get("label"));let o=ee(t.get("min"),od),a=ee(t.get("max"),$o),c=a>o?a:$o,i=ee(t.get("step"),No);b(n,"min",String(o),r,"min"),b(n,"max",String(c),r,"max"),b(n,"step",String(i>0?i:No),r,"step");let s=String(Math.min(Math.max(ee(t.get("value"),o),o),c));n.value!==s&&(n.value=s),m(e.readoutText,s),Y(n,"disabled",t.get("disabled"))}var id=Object.freeze({name:rd,html:`<div class="${Io}"><label class="${Mo}"></label><div class="${nd}"><input class="${zo}" type="range"><span class="${Po}"></span></div></div>`,keys:["label","value","min","max","step","disabled"],bind:ad,render:cd});function Do(){return P(),w(id)}var Ee="data-cc-key";function sd(e,t){if(e&&typeof e=="object"){if(e.id!==void 0&&e.id!==null)return e.id;if(e.key!==void 0&&e.key!==null)return e.key}return t}function Bo(e){let t=e.firstElementChild;for(;t&&!t.hasAttribute(Ee);)t=t.nextElementSibling;return t}function jo(e){let t=e?e.nextElementSibling:null;for(;t&&!t.hasAttribute(Ee);)t=t.nextElementSibling;return t}function ld(e){let t=new Map;for(let r=Bo(e);r;r=jo(r)){let n=r.getAttribute(Ee);t.has(n)||t.set(n,r)}return t}function le(e,t,r={}){if(!e||typeof e.insertBefore!="function")return[];if(typeof r.create!="function")throw new TypeError("reconcileKeyedList: options.create must be a function");let n=typeof r.key=="function"?r.key:sd,o=typeof r.update=="function"?r.update:null,a=ld(e),c=[],i=Bo(e),s=0;for(let l of t||[]){let u=String(n(l,s)),d=a.get(u)||dd(r.create,l,s,u);a.delete(u),o&&o(d,l,s),d===i?i=jo(i):e.insertBefore(d,i),c.push(d),s+=1}for(let l of a.values())l.remove();return c}function dd(e,t,r,n){let o=e(t,r);if(!o||typeof o.setAttribute!="function")throw new TypeError(`reconcileKeyedList: create() returned no element for key "${n}"`);return o.setAttribute(Ee,n),o}var ud="dropdown",Fo="cloudcanvas-lib-select",Uo="cloudcanvas-lib-select-label",Yo="cloudcanvas-lib-select-control";function Go(e){return k(e&&e.value)}function fd(e){let t=document.createElement("option");return t.value=Go(e),p(t),t}function pd(e,t){let r=e.querySelector(`.${Fo}`),n=r.querySelector(`.${Uo}`),o=r.querySelector(`.${Yo}`);return se(e,o,n),Se(t,h(e),o,"change","value",a=>a.value),{root:r,label:n,labelText:p(n),control:o}}function md(e,t){let{control:r}=e;q(e.label,e.labelText,t.get("label"));let n=t.get("options");if(le(r,Array.isArray(n)?n:[],{key:Go,create:fd,update:(o,a)=>m(p(o),a&&a.label)}),t.has("value")){let o=k(t.get("value"));r.value!==o&&(r.value=o)}Y(r,"disabled",t.get("disabled"))}var hd=Object.freeze({name:ud,html:`<div class="${Fo}"><label class="${Uo}"></label><select class="${Yo}"></select></div>`,keys:["label","value","options","disabled"],bind:pd,render:md});function Ho(){return P(),w(hd)}function Vo(){return[so(),bo(),wo(),Oo(),ko(),Ro(),Do(),Ho()].map(e=>e.el.getAttribute("data-type"))}var gd=/^#([0-9a-f]{3,8})$/i,bd="#f8fafc",xd="#0b1220";function Nr(e){if(typeof e!="string")return null;let t=gd.exec(e.trim());if(!t)return null;let r=t[1],n=r.length===3||r.length===4;if(!n&&r.length!==6&&r.length!==8)return null;let o=a=>parseInt(n?r[a].repeat(2):r.slice(a*2,a*2+2),16);return{r:o(0),g:o(1),b:o(2)}}function $r(e){let t=e/255;return t<=.03928?t/12.92:Math.pow((t+.055)/1.055,2.4)}function zt(e){let t=Nr(e);return t?.2126*$r(t.r)+.7152*$r(t.g)+.0722*$r(t.b):Number.NaN}function Wo(e,t){let r=Math.max(e,t),n=Math.min(e,t);return(r+.05)/(n+.05)}function Pe(e,t=bd,r=xd){let n=zt(e);if(!Number.isFinite(n))return t;let o=Wo(n,zt(t)),a=Wo(n,zt(r));return o>=a?t:r}function st(e,t,r){let n=Nr(e),o=Nr(r);if(!n||!o)return r;let a=(i,s)=>Math.round(i*t+s*(1-t)),c=i=>i.toString(16).padStart(2,"0");return`#${c(a(n.r,o.r))}${c(a(n.g,o.g))}${c(a(n.b,o.b))}`}var vd={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function Zo(e){return e==null?"":String(e).replace(/[&<>"']/g,t=>vd[t])}var yd=64,wd=/^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i,Td=/^(?:rgb|rgba|hsl|hsla)\([0-9.,%/\s+-]+\)$/i,Sd=/^[a-z0-9_,()\- ]+$/i,Ed=/^var\(\s*--[a-z0-9_-]+\s*(?:,\s*([^;"'<>]*?)\s*)?\)$/i,Xo="#38bdf8";function Ir(e){if(typeof e!="string")return!1;let t=e.trim();if(t===""||t.length>yd)return!1;if(wd.test(t)||Td.test(t)||Sd.test(t))return!0;let r=Ed.exec(t);return r?r[1]===void 0||Ir(r[1]):!1}function G(e,t=Xo){return Ir(e)?e.trim():Ir(t)?t.trim():Xo}function T(e,t=0){let r=Number(e);return Number.isFinite(r)?r:Number.isFinite(t)?t:0}var Ad=/[\u0000-\u0020\u007F]/g,Od=/^([a-z][a-z0-9+.-]*):/i,kd=/^data:image\//i;function de(e,t=""){if(typeof e!="string")return t;let r=e.trim();if(r==="")return t;let n=Od.exec(r.replace(Ad,""));if(!n)return r;let o=n[1].toLowerCase();return o==="http"||o==="https"||o==="data"&&kd.test(r)?r:t}function Jo(e,t={}){let r=t.angle!==void 0?t.angle:(T(e,0)||0)*(t.isRadians?180/Math.PI:1),n=T(r,0),o=G(t.color,"#38bdf8"),a=T(t.size||24,24);return`
<svg width="${a}" height="${a}" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="transform: rotate(${n.toFixed(1)}deg); transform-origin: center; transition: transform 0.2s ease;">
  <line x1="12" y1="20" x2="12" y2="4" stroke="${o}" stroke-width="2.5" stroke-linecap="round"/>
  <polyline points="7,9 12,4 17,9" fill="none" stroke="${o}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="12" cy="20" r="2.5" fill="${o}"/>
</svg>`.trim()}function Qo(e,t=0,r=100,n={}){let o=T(e,0),a=T(t,0),i=T(r,100)-a,s=i===0?0:Math.min(100,Math.max(0,(o-a)/i*100)),l=G(n.color,"#6366f1");return`
<div style="width: 100%; height: ${T(n.height||6,6)}px; background: var(--cc-meter-track, rgba(255,255,255,0.1)); border-radius: var(--cc-radius-pill, 9999px); overflow: hidden; position: relative;">
  <div style="width: ${s.toFixed(1)}%; height: 100%; background: linear-gradient(90deg, ${l}, var(--cc-meter-end, #ec4899)); border-radius: var(--cc-radius-pill, 9999px); transition: width 0.3s ease;"></div>
</div>`.trim()}function ea(e,t,r,n){let o=T(e,0),a=T(t,0),c=T(r,0),i=T(n,0),s=(c-o)*.5;return`M ${o} ${a} C ${o+s} ${a}, ${c-s} ${i}, ${c} ${i}`}function ta(e,t){let r=T(t.centerX,0)-T(e.centerX,0),n=T(t.centerY,0)-T(e.centerY,0),o=Math.abs(r)>=Math.abs(n),a=(o?r:n)>=0?1:-1,c=a*Math.max(40,Math.abs(o?r:n)*.4),i=(V,pt)=>o?[pt?V.maxX:V.minX,V.centerY]:[V.centerX,pt?V.maxY:V.minY],[s,l]=i(e,a>0).map(V=>T(V,0)),[u,d]=i(t,a<0).map(V=>T(V,0)),[f,x,O,M]=o?[s+c,l,u-c,d]:[s,l+c,u,d-c],re=V=>V.toFixed(1);return`M ${re(s)} ${re(l)} C ${re(f)} ${re(x)}, ${re(O)} ${re(M)}, ${re(u)} ${re(d)}`}var _d=/^#[0-9a-f]{6}$/i,Mr="#1e293b",lt="--cc-badge-text-override",Ld=64,Cd=102,Rd=38,$d=77;function Ko(e){return e.toString(16).padStart(2,"0")}function ra(e,t="#38bdf8",r={}){let n=G(t,"#38bdf8"),o=_d.test(n),a=G(r.surface,Mr),c=o?Ld:Rd,i=o?Cd:$d,s=o?Pe(st(n,c/255,a)):n;return`
<span class="cloudcanvas-primitive-badge" style="color: var(${lt}, ${s}); --cc-badge-border: ${n}${Ko(i)}; --cc-badge-bg: ${n}${Ko(c)};">
  <span style="width: var(--cc-badge-dot, 6px); height: var(--cc-badge-dot, 6px); border-radius: 50%; background: ${n};"></span>
  ${Zo(e)}
</span>`.trim()}var qo=.35;function Pt(e,t,r,n,o){let a=r-e,c=n-t,i=Math.hypot(a,c);if(!(i>0))return"";let s=e+a*qo,l=t+c*qo,u=-c/i*o,d=a/i*o;return`M ${(e+u).toFixed(1)} ${(t+d).toFixed(1)} L ${s.toFixed(1)} ${l.toFixed(1)} L ${(e-u).toFixed(1)} ${(t-d).toFixed(1)} Z`}function na(e,t,r={}){let n=G(r.stroke,"#833446"),o=T(r.strokeWidth||3,3)/2,a=T(r.opacity!==void 0?r.opacity:.85,.85),c=T(e.minX,0),i=T(e.minY,0),s=T(e.maxX,0),l=T(e.maxY,0),u=T(t.minX,0),d=T(t.minY,0),f=T(t.maxX,0),x=T(t.maxY,0),O=[Pt(c,i,u,d,o),Pt(s,i,f,d,o),Pt(s,l,f,x,o),Pt(c,l,u,x,o)].filter(Boolean).join(" ");return`
<g class="cloudcanvas-frustum-projection" opacity="${a}">
  <path d="${O}" fill="${n}" stroke="none" />
</g>`.trim()}var Nd="var(--cc-cursor-label, var(--cc-text, #e2e8f0))";function oa(e,t={}){let r=G(t.color,"#9f3a52"),n=G(t.labelColor,Nd),o=T(t.cornerSize||16,16),a=T(t.padding||8,8),c=T(e.minX,0),i=T(e.minY,0),s=c-a,l=i-a,u=T(e.maxX,0)-c+a*2,d=T(e.maxY,0)-i+a*2;return`
<g class="cloudcanvas-focus-cursor">
  <path d="${`
    M ${s} ${l+o} L ${s} ${l} L ${s+o} ${l}
    M ${s+u-o} ${l} L ${s+u} ${l} L ${s+u} ${l+o}
    M ${s+u} ${l+d-o} L ${s+u} ${l+d} L ${s+u-o} ${l+d}
    M ${s+o} ${l+d} L ${s} ${l+d} L ${s} ${l+d-o}
  `.trim()}" fill="none" stroke="${r}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
  ${t.label?`
    <text class="cloudcanvas-focus-cursor-label" x="${s+u/2}" y="${l-8}" text-anchor="middle" fill="${n}" font-size="11" font-weight="600" font-family="sans-serif">${Zo(t.label)}</text>
  `:""}
</g>`.trim()}var Id="<svg xmlns='http://www.w3.org/2000/svg' width='64' height='48' viewBox='0 0 64 48'><rect width='64' height='48' rx='4' fill='#1e293b'/><circle cx='20' cy='16' r='5' fill='#475569'/><path d='M8 40l14-16 10 11 8-7 16 12z' fill='#334155'/></svg>",Md=`data:image/svg+xml,${encodeURIComponent(Id)}`;function aa(){return Md}function j(e){let{name:t,html:r,allowedKeys:n,bind:o,render:a}=e,c=Object.freeze({name:t,html:r,keys:n,bind:o,render:a});function i(){return P(),w(c)}function s(l,u={}){return i(),l.blit(N(t,{chrome:!1,...u}))}return Object.freeze({name:t,define:i,create:s})}function Dt(e,t){if(e.localName===t)return e;let r=document.createElement(t);return r.className=e.className,e.replaceWith(r),r}var zd="badge",sa="cloudcanvas-lib-badge",la="cloudcanvas-lib-badge-dismiss",da=Object.freeze({info:"#38bdf8",success:"#4ade80",warning:"#fbbf24",danger:"#f87171"}),ca=64,Pd=115;function ia(e){return e.toString(16).padStart(2,"0")}var Dd="neutral";function zr(e){let t=da[e];if(!t)return null;let r=st(t,ca/255,Mr);return{background:`${t}${ia(ca)}`,border:`${t}${ia(Pd)}`,text:Pe(r)}}function Bd(e){let t=zr(e);return t?`--cc-badge-bg:${t.background};--cc-badge-border:${t.border};--cc-badge-text:var(${lt}, ${t.text});`:""}function jd(e,t,r){let n=e.querySelector(`.${sa}`),o=n.querySelector(`.${la}`);return t(o,"click",r),{root:n,label:p(n),dismiss:o}}function Fd(e,t,r){let n=da[t.get("tone")]?t.get("tone"):Dd;m(e.label,t.get("text")),b(e.root,"data-tone",n,r,"tone"),b(e.root,"style",Bd(n),r,"toneStyle"),E(e.dismiss,t.get("dismissible")===!0)}var ua=j({name:zd,html:`<span class="${sa}"><button class="${la}" type="button" aria-label="Dismiss">×</button></span>`,allowedKeys:["text","tone","dismissible"],bind:jd,render:Fd}),fa=ua.define,Gv=ua.create;var Ud="alert",Pr="cloudcanvas-lib-alert",Yd="cloudcanvas-lib-alert-content",pa="cloudcanvas-lib-alert-title",ma="cloudcanvas-lib-alert-body",ha="cloudcanvas-lib-alert-dismiss",ga=["info","success","warning","danger"],Gd=new Set(["warning","danger"]);function Hd(e){let t=e.get("tone");return ga.includes(t)?t:"info"}function Vd(e){let t=zr(e);if(!t)return"";let r=`var(${lt}, ${t.text})`;return`--cc-scope-bg:${t.background};--cc-card-border:${t.border};--cc-text:${r};--cc-text-muted:${r};`}function Wd(e,t,r){let n=e.querySelector(`.${Pr}`),o=n.querySelector(`.${pa}`),a=n.querySelector(`.${ma}`),c=n.querySelector(`.${ha}`);return t(c,"click",r),{root:n,title:o,titleText:p(o),body:a,bodyText:p(a),dismiss:c}}function Xd(e,t,r){let n=Hd(t),o=t.get("title"),a=o==null?"":String(o);b(e.root,"role",Gd.has(n)?"alert":"status",r,"role"),b(e.root,"data-tone",n,r,"tone"),b(e.root,"style",Vd(n),r,"toneStyle");for(let c of ga)e.root.classList.toggle(`${Pr}-${c}`,c===n);m(e.titleText,a),E(e.title,a!==""),m(e.bodyText,t.get("message")),E(e.dismiss,t.get("dismissible")!==!1)}var ba=j({name:Ud,html:`<div class="${Pr}"><div class="${Yd}"><strong class="${pa}"></strong><p class="${ma}"></p></div><button class="${ha}" type="button" aria-label="Dismiss">×</button></div>`,allowedKeys:["title","message","tone","dismissible"],bind:Wd,render:Xd}),xa=ba.define,qv=ba.create;var Kd="avatar",Dr="cloudcanvas-lib-avatar",va="cloudcanvas-lib-avatar-image",ya="cloudcanvas-lib-avatar-initials",qd=["sm","lg"];function Zd(e){return e.trim().split(/\s+/).filter(t=>t.length>0).slice(0,2).map(t=>t[0].toUpperCase()).join("")}function Jd(e){let t=e.querySelector(`.${Dr}`),r=t.querySelector(`.${ya}`);return{root:t,image:t.querySelector(`.${va}`),initials:r,initialsText:p(r)}}function Qd(e,t,r){let n=t.get("name"),o=n==null?"":String(n),a=de(t.get("src"),""),c=a!=="",i=t.get("size");for(let s of qd)e.root.classList.toggle(`${Dr}-${s}`,s===i);c&&(b(e.image,"src",a,r,"src"),b(e.image,"alt",o,r,"alt")),E(e.image,c),m(e.initialsText,Zd(o)),b(e.initials,"aria-label",o,r,"initialsLabel"),E(e.initials,!c)}var wa=j({name:Kd,html:`<div class="${Dr}"><img class="${va}"><span class="${ya}" role="img"></span></div>`,allowedKeys:["name","src","size"],bind:Jd,render:Qd}),Ta=wa.define,ty=wa.create;var jr="cloudcanvas-lib-divider",Br="vertical",eu="horizontal";function tu(e){return{root:e.querySelector(`.${jr}`)}}function ru(e,t){let r=t.get("orientation")===Br,n=Dt(e.root,r?"div":"hr");r&&n.getAttribute("role")!=="separator"&&n.setAttribute("role","separator"),n.classList.toggle(`${jr}-${Br}`,r);let o=r?Br:eu;n.getAttribute("aria-orientation")!==o&&n.setAttribute("aria-orientation",o)}var Sa=j({name:"divider",html:`<hr class="${jr}">`,allowedKeys:["orientation"],bind:tu,render:ru}),Ea=Sa.define,oy=Sa.create;var nu="lib-list",Ae=Object.freeze({ROOT:"cloudcanvas-lib-list",ITEM:"cloudcanvas-lib-list-item",ITEM_LABEL:"cloudcanvas-lib-list-item-label",ITEM_SELECTED:"cloudcanvas-lib-list-item-selected"}),ou="list:select",au=new Set(["Enter"," ","Spacebar"]);function Oa(e,t){return e&&e.id!==void 0&&e.id!==null?e.id:t}function cu(){let e=document.createElement("li");e.className=Ae.ITEM,e.setAttribute("tabindex","0"),e.setAttribute("data-cc-control","");let t=document.createElement("span");return t.className=Ae.ITEM_LABEL,p(t),e.appendChild(t),e}function iu(e,t){let r=e.querySelector(`.${Ae.ITEM_LABEL}`);r&&m(p(r),t&&t.label);let n=!!(t&&t.selected);e.classList.contains(Ae.ITEM_SELECTED)!==n&&(e.classList.toggle(Ae.ITEM_SELECTED,n),n?e.setAttribute("aria-current","true"):e.removeAttribute("aria-current"))}function Aa(e,t,r,n){let o=typeof r.target?.closest=="function"?r.target.closest(`.${Ae.ITEM}`):null;if(!o||!t.contains(o))return;let a=_(e).items,c=o.getAttribute(Ee),i=Array.isArray(a)?a.findIndex((s,l)=>String(Oa(s,l))===c):-1;i!==-1&&(n&&(r.preventDefault(),r.stopPropagation()),e.emit(ou,{id:a[i].id}))}function su(e,t){let r=h(e),n=e.querySelector(`.${Ae.ROOT}`);return t(n,"click",o=>Aa(r,n,o,!1)),t(n,"keydown",o=>{au.has(o.key)&&Aa(r,n,o,!0)}),{root:n}}function lu(e,t){let r=t.get("items");le(e.root,Array.isArray(r)?r:[],{key:Oa,create:cu,update:iu})}var ka=j({name:nu,html:`<ul class="${Ae.ROOT}"></ul>`,allowedKeys:["items"],bind:su,render:lu}),_a=ka.define,dy=ka.create;var du="progress",Ca="cloudcanvas-lib-progress-row",Ra="cloudcanvas-lib-progress-label",Fr="cloudcanvas-lib-progress",uu=["success","warning","danger"],La=100;function fu(e){let t=e.querySelector(`.${Ca}`),r=t.querySelector(`.${Ra}`);return{root:t,caption:r,captionText:p(r),bar:t.querySelector(`.${Fr}`)}}function pu(e,t,r){let n=ee(t.get("max"),La),o=n>0?n:La,a=Math.min(Math.max(ee(t.get("value"),0),0),o),c=t.get("label"),i=c==null?"":String(c),s=t.get("tone");m(e.captionText,i),E(e.caption,i!==""),b(e.bar,"value",String(a),r,"value"),b(e.bar,"max",String(o),r,"max"),b(e.bar,"aria-label",i,r,"ariaLabel");for(let l of uu)e.bar.classList.toggle(`${Fr}-${l}`,l===s)}var $a=j({name:du,html:`<div class="${Ca}"><span class="${Ra}"></span><progress class="${Fr}"></progress></div>`,allowedKeys:["value","max","label","tone"],bind:fu,render:pu}),Na=$a.define,hy=$a.create;var mu="spinner",Ia="cloudcanvas-lib-spinner",hu="Loading";function gu(e){return{root:e.querySelector(`.${Ia}`)}}function bu(e,t,r){let n=t.get("label"),o=n==null||String(n)===""?hu:String(n);b(e.root,"aria-label",o,r,"label")}var Ma=j({name:mu,html:`<div class="${Ia}" role="status"></div>`,allowedKeys:["label"],bind:gu,render:bu}),za=Ma.define,vy=Ma.create;var dt="cloudcanvas-lib-text",xu=new Set(["span","p","h1","h2","h3","h4","label"]),vu="span",Pa=["xs","sm","md","lg"],Da=["medium","semibold"];function Ba(e,t,r){return e.includes(t)?t:r}function yu(e){return{root:e.querySelector(`.${dt}`)}}function wu(e,t){let r=t.get("as"),n=Dt(e.root,xu.has(r)?r:vu);m(p(n),t.get("text"));let o=Ba(Pa,t.get("size"),"md"),a=Ba(Da,t.get("weight"),"regular");for(let c of Pa)n.classList.toggle(`${dt}-${c}`,c===o);for(let c of Da)n.classList.toggle(`${dt}-${c}`,c===a);n.classList.toggle(`${dt}-muted`,t.get("tone")==="muted")}var ja=j({name:"text",html:`<span class="${dt}"></span>`,allowedKeys:["text","as","tone","size","weight"],bind:yu,render:wu}),Fa=ja.define,Sy=ja.create;function Ua(){return[Fa(),fa(),Ta(),Ea(),Na(),za(),xa(),_a()].map(e=>e.el.getAttribute("data-type"))}function Ya(){return[...Vo(),...Ua()]}var Ga=`
/* ------------------ FOUNDATION ------------------ */

.cloudcanvas-component {
  box-sizing: border-box;
  font-family: var(--cc-font, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif);
}

.cloudcanvas-component *,
.cloudcanvas-component *::before,
.cloudcanvas-component *::after {
  box-sizing: inherit;
}

.cloudcanvas-component button:focus-visible,
.cloudcanvas-component input:focus-visible,
.cloudcanvas-component textarea:focus-visible {
  outline: var(--cc-focus-ring-width, 2px) solid var(--cc-focus-ring, var(--cc-accent, #38bdf8));
  outline-offset: var(--cc-focus-ring-offset, 2px);
}

/* The one card surface every boxed widget shares; a widget adds its own class
   beside it for layout, never a second background. */
.cloudcanvas-component-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: var(--cc-space-3, 12px);
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  border-radius: var(--cc-radius-md, 10px);
  background: var(--cc-card-bg, rgba(30, 41, 59, 0.85));
  box-shadow: var(--cc-shadow-1, 0 4px 16px rgba(0, 0, 0, 0.4));
  color: var(--cc-text, #e2e8f0);
}

/* A real <button>, on the core action button's tokens - the pair the framework
   already keeps readable in both themes. */
.cloudcanvas-component-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--cc-space-1, 4px);
  min-height: var(--cc-control-min, 28px);
  padding: var(--cc-space-1, 4px) var(--cc-space-2, 8px);
  border: 1px solid var(--cc-btn-border, rgba(56, 189, 248, 0.35));
  border-radius: var(--cc-radius-sm, 6px);
  background: var(--cc-btn-bg, rgba(56, 189, 248, 0.12));
  color: var(--cc-btn-text, #7dd3fc);
  font-family: inherit;
  font-size: var(--cc-type-xs, 11px);
  font-weight: var(--cc-weight-medium, 500);
  line-height: 1.2;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.cloudcanvas-component-btn:hover {
  background: var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22));
  border-color: var(--cc-accent, #38bdf8);
}

/* A filled chip: priority, telemetry status, event status. The fill is set by
   the widget's data attribute; the ink is the canvas background. The resting
   fill is the text colour - inverted, and readable by construction. */
.cloudcanvas-component-chip {
  display: inline-flex;
  align-items: center;
  flex: none;
  min-height: 18px;
  padding: 0 var(--cc-space-2, 8px);
  border-radius: var(--cc-radius-sm, 6px);
  background: var(--cc-text, #e2e8f0);
  color: var(--cc-bg, #0f1117);
  font-size: var(--cc-type-xs, 11px);
  font-weight: var(--cc-weight-semibold, 600);
  line-height: 1;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  white-space: nowrap;
}

/* A native <progress>: the engine pseudo-elements paint it, so the two colours
   are stated for WebKit's bar and value and for Gecko's single value element. */
.cloudcanvas-component-meter {
  appearance: none;
  -webkit-appearance: none;
  display: block;
  flex: none;
  overflow: hidden;
  width: 100%;
  height: 6px;
  margin: 0;
  border: 0;
  border-radius: var(--cc-radius-pill, 9999px);
  background: var(--cc-meter-track, rgba(255, 255, 255, 0.12));
  color: var(--cc-accent, #38bdf8);
}

.cloudcanvas-component-meter::-webkit-progress-bar {
  border-radius: var(--cc-radius-pill, 9999px);
  background: var(--cc-meter-track, rgba(255, 255, 255, 0.12));
}

.cloudcanvas-component-meter::-webkit-progress-value {
  border-radius: var(--cc-radius-pill, 9999px);
  background: var(--cc-accent, #38bdf8);
  transition: width 0.25s ease;
}

.cloudcanvas-component-meter::-moz-progress-bar {
  border-radius: var(--cc-radius-pill, 9999px);
  background: var(--cc-accent, #38bdf8);
}

/* The inline editor \`EditableTrait\` drops into a title. */
.cloudcanvas-editable-input {
  width: 100%;
  padding: 0 var(--cc-space-1, 4px);
  border: 1px solid var(--cc-accent, #38bdf8);
  border-radius: var(--cc-radius-sm, 6px);
  background: var(--cc-scope-bg, rgba(0, 0, 0, 0.2));
  color: inherit;
  font: inherit;
  line-height: inherit;
}

/* ------------------ STICKY NOTE ------------------ */

.cloudcanvas-sticky-note {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: var(--cc-space-3, 12px);
  border-radius: var(--cc-radius-sm, 6px);
  background: var(--cc-sticky-yellow, #fef08a);
  color: var(--cc-sticky-yellow-ink, #713f12);
  box-shadow: var(--cc-shadow-1, 0 4px 16px rgba(0, 0, 0, 0.4));
  transform: rotate(var(--cc-sticky-tilt, 0deg));
  transition: box-shadow 0.2s ease;
  user-select: none;
}

.cloudcanvas-sticky-note:hover {
  box-shadow: var(--cc-shadow-2, 0 12px 32px rgba(0, 0, 0, 0.55));
}

.cloudcanvas-sticky-note[data-theme="pink"] {
  background: var(--cc-sticky-pink, #fbcfe8);
  color: var(--cc-sticky-pink-ink, #831843);
}

.cloudcanvas-sticky-note[data-theme="cyan"] {
  background: var(--cc-sticky-cyan, #bae6fd);
  color: var(--cc-sticky-cyan-ink, #0c4a6e);
}

.cloudcanvas-sticky-note[data-theme="lime"] {
  background: var(--cc-sticky-lime, #d9f99d);
  color: var(--cc-sticky-lime-ink, #365314);
}

.cloudcanvas-sticky-note[data-theme="orange"] {
  background: var(--cc-sticky-orange, #fed7aa);
  color: var(--cc-sticky-orange-ink, #7c2d12);
}

.cloudcanvas-sticky-pinhead {
  position: absolute;
  top: -8px;
  left: 50%;
  width: 14px;
  height: 14px;
  transform: translateX(-50%);
  border-radius: var(--cc-radius-pill, 9999px);
  background: var(--cc-sticky-pinhead, #e11d48);
  box-shadow: var(--cc-sticky-pinhead-shadow, 0 2px 4px rgba(0, 0, 0, 0.4), inset 0 1px 2px rgba(255, 255, 255, 0.5));
  pointer-events: none;
}

.cloudcanvas-sticky-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--cc-space-2, 8px);
  margin-bottom: var(--cc-space-2, 8px);
  font-size: var(--cc-type-sm, 12px);
  font-weight: var(--cc-weight-semibold, 600);
  letter-spacing: 0.02em;
}

.cloudcanvas-sticky-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cloudcanvas-sticky-tag {
  flex: none;
  font-size: var(--cc-type-xs, 11px);
}

.cloudcanvas-sticky-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  font-size: var(--cc-type-md, 13px);
  line-height: 1.45;
  word-break: break-word;
  white-space: pre-wrap;
}

.cloudcanvas-sticky-editor {
  flex: 1;
  width: 100%;
  min-height: 0;
  padding: var(--cc-space-1, 4px);
  border: 1px solid var(--cc-sticky-rule, rgba(0, 0, 0, 0.2));
  border-radius: var(--cc-radius-sm, 6px);
  background: var(--cc-sticky-editor-bg, rgba(255, 255, 255, 0.7));
  color: inherit;
  font: inherit;
  line-height: 1.45;
  resize: none;
}

.cloudcanvas-sticky-footer {
  display: flex;
  align-items: center;
  margin-top: var(--cc-space-2, 8px);
  padding-top: var(--cc-space-1, 4px);
  border-top: 1px dashed var(--cc-sticky-rule, rgba(0, 0, 0, 0.2));
}

.cloudcanvas-sticky-swatches {
  display: flex;
}

/* A swatch is a full-size hit target drawing a small dot: the control keeps
   its minimum, the note keeps its look. */
.cloudcanvas-sticky-swatch {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--cc-control-min, 28px);
  height: var(--cc-control-min, 28px);
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
}

.cloudcanvas-sticky-swatch::before {
  content: "";
  width: 14px;
  height: 14px;
  border-radius: var(--cc-radius-pill, 9999px);
  background: var(--cc-sticky-yellow, #fef08a);
  box-shadow: var(--cc-sticky-swatch-ring, 0 0 0 1px rgba(0, 0, 0, 0.2));
  transition: transform 0.1s ease;
}

.cloudcanvas-sticky-swatch[data-theme="pink"]::before {
  background: var(--cc-sticky-pink, #fbcfe8);
}

.cloudcanvas-sticky-swatch[data-theme="cyan"]::before {
  background: var(--cc-sticky-cyan, #bae6fd);
}

.cloudcanvas-sticky-swatch[data-theme="lime"]::before {
  background: var(--cc-sticky-lime, #d9f99d);
}

.cloudcanvas-sticky-swatch[data-theme="orange"]::before {
  background: var(--cc-sticky-orange, #fed7aa);
}

.cloudcanvas-sticky-swatch:hover::before {
  transform: scale(1.25);
}

.cloudcanvas-sticky-swatch[aria-pressed="true"]::before {
  box-shadow: var(--cc-sticky-swatch-ring-active, 0 0 0 2px currentColor);
}

/* ------------------ TASK / KANBAN CARD ------------------ */

/* A checklist longer than the card scrolls inside it rather than spilling
   past the rounded corners. */
.cloudcanvas-task-card {
  overflow: hidden;
}

.cloudcanvas-task-header,
.cloudcanvas-telemetry-header,
.cloudcanvas-flow-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--cc-space-2, 8px);
  margin-bottom: var(--cc-space-2, 8px);
}

.cloudcanvas-task-title,
.cloudcanvas-telemetry-title,
.cloudcanvas-flow-title,
.cloudcanvas-media-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  font-size: var(--cc-type-md, 13px);
  font-weight: var(--cc-weight-semibold, 600);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cloudcanvas-task-priority[data-priority="urgent"] {
  background: var(--cc-priority-urgent, #fb7185);
}

.cloudcanvas-task-priority[data-priority="high"] {
  background: var(--cc-priority-high, #fb923c);
}

.cloudcanvas-task-priority[data-priority="normal"] {
  background: var(--cc-priority-normal, #38bdf8);
}

.cloudcanvas-task-priority[data-priority="low"] {
  background: var(--cc-priority-low, #94a3b8);
}

.cloudcanvas-task-checklist {
  display: flex;
  flex-direction: column;
  flex: 1;
  gap: var(--cc-space-1, 4px);
  min-height: 0;
  overflow-y: auto;
  margin: var(--cc-space-1, 4px) 0;
  padding: 0;
  list-style: none;
}

.cloudcanvas-check-item {
  display: flex;
  align-items: center;
  gap: var(--cc-space-2, 8px);
  min-height: var(--cc-control-min, 28px);
  padding: 0 var(--cc-space-1, 4px);
  border-radius: var(--cc-radius-sm, 6px);
  font-size: var(--cc-type-sm, 12px);
  cursor: pointer;
  transition: background-color 0.1s ease;
}

.cloudcanvas-check-item:hover {
  background: var(--cc-scope-bg, rgba(0, 0, 0, 0.2));
}

.cloudcanvas-check-box {
  flex: none;
  width: 16px;
  height: 16px;
  margin: 0;
  accent-color: var(--cc-accent, #38bdf8);
  cursor: pointer;
}

.cloudcanvas-check-label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
}

/* Done is the strike alone: muted ink over a hovered row measured 4.25:1 on
   the light card, and a finished item is still an item someone has to read. */
.cloudcanvas-check-item.is-done .cloudcanvas-check-label {
  text-decoration: line-through;
}

.cloudcanvas-task-progress,
.cloudcanvas-telemetry-bar {
  margin-top: var(--cc-space-2, 8px);
}
`;var Ha=`
/* ------------------ TELEMETRY GAUGE ------------------ */

/* Header at the top, readout in the middle, bar at the foot, whatever the height. */
.cloudcanvas-telemetry-card {
  justify-content: space-between;
}

.cloudcanvas-telemetry-status[data-status="nominal"] {
  background: var(--cc-status-nominal, #34d399);
}

.cloudcanvas-telemetry-status[data-status="warning"] {
  background: var(--cc-status-warning, #fbbf24);
}

.cloudcanvas-telemetry-status[data-status="critical"] {
  background: var(--cc-status-critical, #f87171);
  animation: cloudcanvas-component-pulse 1s infinite alternate;
}

@keyframes cloudcanvas-component-pulse {
  from {
    opacity: 1;
  }
  to {
    opacity: 0.6;
  }
}

.cloudcanvas-telemetry-readout {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: var(--cc-space-1, 4px);
  margin: var(--cc-space-2, 8px) 0;
}

.cloudcanvas-telemetry-value {
  font-size: var(--cc-type-display, 28px);
  font-weight: var(--cc-weight-bold, 700);
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
}

.cloudcanvas-telemetry-unit {
  color: var(--cc-text-muted, #94a3b8);
  font-size: var(--cc-type-sm, 12px);
}

.cloudcanvas-telemetry-bar[data-status="nominal"] {
  color: var(--cc-status-nominal, #34d399);
}
.cloudcanvas-telemetry-bar[data-status="nominal"]::-webkit-progress-value {
  background: var(--cc-status-nominal, #34d399);
}
.cloudcanvas-telemetry-bar[data-status="nominal"]::-moz-progress-bar {
  background: var(--cc-status-nominal, #34d399);
}

.cloudcanvas-telemetry-bar[data-status="warning"] {
  color: var(--cc-status-warning, #fbbf24);
}
.cloudcanvas-telemetry-bar[data-status="warning"]::-webkit-progress-value {
  background: var(--cc-status-warning, #fbbf24);
}
.cloudcanvas-telemetry-bar[data-status="warning"]::-moz-progress-bar {
  background: var(--cc-status-warning, #fbbf24);
}

.cloudcanvas-telemetry-bar[data-status="critical"] {
  color: var(--cc-status-critical, #f87171);
}
.cloudcanvas-telemetry-bar[data-status="critical"]::-webkit-progress-value {
  background: var(--cc-status-critical, #f87171);
}
.cloudcanvas-telemetry-bar[data-status="critical"]::-moz-progress-bar {
  background: var(--cc-status-critical, #f87171);
}

/* ------------------ FLOW NODE ------------------ */

.cloudcanvas-flow-node {
  position: relative;
  transition: box-shadow 0.1s ease, border-color 0.1s ease;
}

.cloudcanvas-flow-node.is-pulsing {
  border-color: var(--cc-accent, #38bdf8);
  box-shadow: var(--cc-flow-pulse, 0 0 20px rgba(56, 189, 248, 0.6));
}

.cloudcanvas-flow-port {
  position: absolute;
  top: 50%;
  width: 10px;
  height: 10px;
  transform: translateY(-50%);
  border: 2px solid var(--cc-bg, #0f1117);
  border-radius: var(--cc-radius-pill, 9999px);
  background: var(--cc-accent, #38bdf8);
}

.cloudcanvas-flow-port-in {
  left: -5px;
}

.cloudcanvas-flow-port-out {
  right: -5px;
}

.cloudcanvas-flow-type {
  flex: none;
  color: var(--cc-text-muted, #94a3b8);
  font-size: var(--cc-type-xs, 11px);
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.cloudcanvas-flow-body {
  flex: 1;
  color: var(--cc-text-muted, #94a3b8);
  font-size: var(--cc-type-sm, 12px);
  line-height: 1.4;
}

.cloudcanvas-flow-action-btn {
  width: 100%;
  margin-top: var(--cc-space-2, 8px);
}

/* ------------------ WORKSPACE GROUP ------------------ */

/* The one widget that holds blits: its children sit in its own scope, placed
   by the core, under the shared card surface. So no surface here, only a header. */
.cloudcanvas-workspace-card {
  display: flex;
  flex-direction: column;
  color: var(--cc-text, #e2e8f0);
}

.cloudcanvas-workspace-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--cc-space-2, 8px);
}

.cloudcanvas-workspace-title {
  display: flex;
  align-items: center;
  gap: var(--cc-space-2, 8px);
  min-width: 0;
  font-size: var(--cc-type-lg, 15px);
  font-weight: var(--cc-weight-semibold, 600);
}

.cloudcanvas-workspace-title-text {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cloudcanvas-workspace-focus-btn {
  flex: none;
}

.cloudcanvas-workspace-badge {
  display: inline-flex;
  align-items: center;
  flex: none;
  min-height: 18px;
  padding: 0 var(--cc-space-2, 8px);
  border: 1px solid var(--cc-badge-border, rgba(56, 189, 248, 0.3));
  border-radius: var(--cc-radius-pill, 9999px);
  background: var(--cc-badge-bg, rgba(56, 189, 248, 0.15));
  color: var(--cc-badge-text, #38bdf8);
  font-size: var(--cc-type-xs, 11px);
  font-weight: var(--cc-weight-semibold, 600);
  line-height: 1;
  white-space: nowrap;
}

/* ------------------ MEDIA CARD ------------------ */

.cloudcanvas-media-card {
  padding: 0;
  overflow: hidden;
}

.cloudcanvas-media-viewport {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: none;
  overflow: hidden;
  width: 100%;
  height: var(--cc-media-max-height, 120px);
  background: var(--cc-scope-bg, rgba(0, 0, 0, 0.2));
  color: var(--cc-text, #e2e8f0);
}

.cloudcanvas-media-img,
.cloudcanvas-media-placeholder {
  display: block;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.cloudcanvas-media-img {
  object-fit: cover;
}

/* The render toggles image and placeholder with the hidden attribute; the block display above must not undo it. */
.cloudcanvas-media-img[hidden],
.cloudcanvas-media-placeholder[hidden] {
  display: none;
}

.cloudcanvas-media-content {
  display: flex;
  flex-direction: column;
  flex: 1;
  gap: var(--cc-space-1, 4px);
  min-height: 0;
  padding: var(--cc-space-2, 8px) var(--cc-space-3, 12px);
}

.cloudcanvas-media-caption {
  color: var(--cc-text-muted, #94a3b8);
  font-size: var(--cc-type-sm, 12px);
  line-height: 1.4;
}
`;var Va=`
/* ------------------ BREADCRUMB BAR ------------------ */

.cloudcanvas-breadcrumb-card {
  display: inline-flex;
  align-items: center;
  gap: var(--cc-space-2, 8px);
  max-width: 100%;
  padding: var(--cc-space-1, 4px) var(--cc-space-3, 12px);
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  border-radius: var(--cc-radius-pill, 9999px);
  background: var(--cc-card-bg, rgba(30, 41, 59, 0.85));
  backdrop-filter: blur(var(--cc-card-blur, 12px));
  -webkit-backdrop-filter: blur(var(--cc-card-blur, 12px));
  box-shadow: var(--cc-shadow-1, 0 4px 16px rgba(0, 0, 0, 0.4));
  color: var(--cc-text, #e2e8f0);
  font-size: var(--cc-type-sm, 12px);
  user-select: none;
}

.cloudcanvas-breadcrumb-back-btn {
  flex: none;
  border-radius: var(--cc-radius-pill, 9999px);
}

.cloudcanvas-breadcrumb-path {
  display: flex;
  align-items: center;
  gap: var(--cc-space-1, 4px);
  min-width: 0;
  color: var(--cc-text-muted, #94a3b8);
}

/* The root crumb is a real button on the trail's own colours. */
.cloudcanvas-breadcrumb-crumb {
  min-height: var(--cc-control-min, 28px);
  padding: 0 var(--cc-space-1, 4px);
  border: 0;
  border-radius: var(--cc-radius-sm, 6px);
  background: transparent;
  color: inherit;
  font: inherit;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.cloudcanvas-breadcrumb-crumb:hover {
  background: var(--cc-scope-bg, rgba(0, 0, 0, 0.2));
  color: var(--cc-text, #e2e8f0);
}

.cloudcanvas-breadcrumb-separator {
  flex: none;
}

.cloudcanvas-breadcrumb-current {
  min-width: 0;
  overflow: hidden;
  color: var(--cc-text, #e2e8f0);
  font-weight: var(--cc-weight-semibold, 600);
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* ------------------ CHAT MESSAGE ------------------ */

.cloudcanvas-chat-message-card {
  flex-direction: row;
  gap: var(--cc-space-2, 8px);
  padding: var(--cc-space-2, 8px) var(--cc-space-3, 12px);
  user-select: none;
  transition: border-color 0.15s ease;
}

.cloudcanvas-chat-message-card:hover {
  border-color: var(--cc-card-border-hover, rgba(255, 255, 255, 0.18));
}

/*
 * A caller-supplied avatar colour arrives as two custom properties written by
 * the widget (the fill, and a foreground computed to read on it); with none
 * supplied, the badge tokens stand in, which the theme already keeps readable.
 */
.cloudcanvas-chat-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 34px;
  height: 34px;
  border: 1px solid var(--cc-badge-border, rgba(56, 189, 248, 0.3));
  border-radius: var(--cc-radius-pill, 9999px);
  background: var(--cc-chat-avatar-bg, var(--cc-badge-bg, rgba(56, 189, 248, 0.15)));
  color: var(--cc-chat-avatar-text, var(--cc-badge-text, #38bdf8));
  font-size: var(--cc-type-md, 13px);
  font-weight: var(--cc-weight-semibold, 600);
  line-height: 1;
  text-transform: uppercase;
}

.cloudcanvas-chat-content {
  display: flex;
  flex-direction: column;
  flex: 1;
  gap: var(--cc-space-1, 4px);
  min-width: 0;
}

.cloudcanvas-chat-meta {
  display: flex;
  align-items: baseline;
  gap: var(--cc-space-2, 8px);
  min-width: 0;
}

.cloudcanvas-chat-author {
  min-width: 0;
  overflow: hidden;
  color: var(--cc-text, #e2e8f0);
  font-size: var(--cc-type-md, 13px);
  font-weight: var(--cc-weight-semibold, 600);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cloudcanvas-chat-time {
  flex: none;
  color: var(--cc-text-muted, #94a3b8);
  font-size: var(--cc-type-xs, 11px);
}

.cloudcanvas-chat-text {
  color: var(--cc-text, #e2e8f0);
  font-size: var(--cc-type-md, 13px);
  line-height: 1.45;
  word-break: break-word;
}

.cloudcanvas-chat-reactions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--cc-space-1, 4px);
  margin-top: var(--cc-space-1, 4px);
}

/* A reaction is a toggle button; \`aria-pressed\` is both its state and its style hook. */
.cloudcanvas-chat-reaction-pill {
  display: inline-flex;
  align-items: center;
  gap: var(--cc-space-1, 4px);
  min-height: var(--cc-control-min, 28px);
  padding: 0 var(--cc-space-2, 8px);
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  border-radius: var(--cc-radius-pill, 9999px);
  background: var(--cc-scope-bg, rgba(0, 0, 0, 0.2));
  color: var(--cc-text, #e2e8f0);
  font-family: inherit;
  font-size: var(--cc-type-xs, 11px);
  line-height: 1;
  cursor: pointer;
  user-select: none;
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.cloudcanvas-chat-reaction-pill:hover {
  border-color: var(--cc-accent, #38bdf8);
}

.cloudcanvas-chat-reaction-emoji {
  line-height: 1;
}

.cloudcanvas-chat-reaction-count {
  font-variant-numeric: tabular-nums;
}

.cloudcanvas-chat-reaction-pill[aria-pressed="true"] {
  border-color: var(--cc-badge-border, rgba(56, 189, 248, 0.3));
  background: var(--cc-badge-bg, rgba(56, 189, 248, 0.15));
  color: var(--cc-badge-text, #38bdf8);
  font-weight: var(--cc-weight-semibold, 600);
}

/* ------------------ CHAT COMPOSER ------------------ */

.cloudcanvas-chat-input-bar {
  flex-direction: row;
  align-items: center;
  gap: var(--cc-space-2, 8px);
  padding: var(--cc-space-2, 8px);
}

.cloudcanvas-chat-input-field {
  flex: 1;
  min-width: 0;
  min-height: var(--cc-control-min, 28px);
  padding: var(--cc-space-1, 4px) var(--cc-space-2, 8px);
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  border-radius: var(--cc-radius-sm, 6px);
  /* The border is the field: a tinted well put the muted placeholder at
     4.25:1 on the light card, and the card itself already clears it. */
  background: transparent;
  color: var(--cc-text, #e2e8f0);
  font-family: inherit;
  font-size: var(--cc-type-md, 13px);
  line-height: 1.35;
  transition: border-color 0.15s ease;
}

.cloudcanvas-chat-input-field::placeholder {
  color: var(--cc-text-muted, #94a3b8);
  opacity: 1;
}

.cloudcanvas-chat-input-field:focus {
  border-color: var(--cc-accent, #38bdf8);
}

.cloudcanvas-chat-send-btn {
  flex: none;
}

/* ------------------ CALENDAR EVENT ------------------ */

.cloudcanvas-event-card {
  gap: var(--cc-space-1, 4px);
  padding: var(--cc-space-2, 8px) var(--cc-space-3, 12px);
  border-left: 4px solid var(--cc-severity-normal, #38bdf8);
  user-select: none;
  transition: border-color 0.15s ease, transform 0.15s ease;
}

.cloudcanvas-event-card:hover {
  transform: translateY(-1px);
}

.cloudcanvas-event-card[data-severity="critical"] {
  border-left-color: var(--cc-severity-critical, #f87171);
  animation: cloudcanvas-component-alarm 2s infinite ease-in-out;
}

.cloudcanvas-event-card[data-severity="high"] {
  border-left-color: var(--cc-severity-high, #fbbf24);
}

.cloudcanvas-event-card[data-severity="info"] {
  border-left-color: var(--cc-severity-info, #34d399);
}

@keyframes cloudcanvas-component-alarm {
  0%, 100% {
    box-shadow: var(--cc-shadow-1, 0 4px 16px rgba(0, 0, 0, 0.4));
  }
  50% {
    box-shadow: var(--cc-severity-critical-glow, 0 0 16px rgba(248, 113, 113, 0.6));
  }
}

.cloudcanvas-event-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--cc-space-2, 8px);
}

.cloudcanvas-event-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  font-size: var(--cc-type-sm, 12px);
  font-weight: var(--cc-weight-semibold, 600);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cloudcanvas-event-badge[data-severity="critical"] {
  background: var(--cc-severity-critical, #f87171);
}

.cloudcanvas-event-badge[data-severity="high"] {
  background: var(--cc-severity-high, #fbbf24);
}

.cloudcanvas-event-badge[data-severity="normal"] {
  background: var(--cc-severity-normal, #38bdf8);
}

.cloudcanvas-event-badge[data-severity="info"] {
  background: var(--cc-severity-info, #34d399);
}

.cloudcanvas-event-time {
  color: var(--cc-text-muted, #94a3b8);
  font-size: var(--cc-type-xs, 11px);
}

.cloudcanvas-event-actions {
  display: flex;
  gap: var(--cc-space-1, 4px);
  margin-top: var(--cc-space-1, 4px);
}

.cloudcanvas-event-btn {
  flex: 1;
}

/* Two equal actions; the one that closes the event reads as the primary. */
.cloudcanvas-event-ack {
  font-weight: var(--cc-weight-medium, 500);
}

.cloudcanvas-event-resolve {
  font-weight: var(--cc-weight-semibold, 600);
}

/* ------------------ ENVIRONMENT ------------------ */

@media (pointer: coarse) {
  .cloudcanvas-component-btn,
  .cloudcanvas-check-item,
  .cloudcanvas-chat-reaction-pill,
  .cloudcanvas-chat-input-field,
  .cloudcanvas-breadcrumb-crumb {
    min-height: var(--cc-control-min-coarse, 44px);
  }

  .cloudcanvas-sticky-swatch {
    width: var(--cc-control-min-coarse, 44px);
    height: var(--cc-control-min-coarse, 44px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .cloudcanvas-component-btn,
  .cloudcanvas-component-meter::-webkit-progress-value,
  .cloudcanvas-sticky-note,
  .cloudcanvas-sticky-swatch::before,
  .cloudcanvas-check-item,
  .cloudcanvas-flow-node,
  .cloudcanvas-chat-message-card,
  .cloudcanvas-chat-reaction-pill,
  .cloudcanvas-chat-input-field,
  .cloudcanvas-breadcrumb-crumb,
  .cloudcanvas-event-card {
    transition: none;
  }

  .cloudcanvas-telemetry-status[data-status="critical"],
  .cloudcanvas-event-card[data-severity="critical"] {
    animation: none;
  }

  .cloudcanvas-event-card:hover {
    transform: none;
  }
}
`;var Wa="cloudcanvas-components-styles",Tu=`${Ga}${Ha}${Va}`;function I(){if(typeof document>"u")return null;let e=document.getElementById(Wa);if(e)return e;let t=document.createElement("style");return t.id=Wa,t.textContent=Tu,document.head.appendChild(t),t}var Su="sticky-note",Xa=Object.freeze(["yellow","pink","cyan","lime","orange"]),F=Object.freeze({ROOT:"cloudcanvas-sticky-note",PINHEAD:"cloudcanvas-sticky-pinhead",HEADER:"cloudcanvas-sticky-header",TITLE:"cloudcanvas-sticky-title",TAG:"cloudcanvas-sticky-tag",BODY:"cloudcanvas-sticky-body",EDITOR:"cloudcanvas-sticky-editor",FOOTER:"cloudcanvas-sticky-footer",SWATCHES:"cloudcanvas-sticky-swatches",SWATCH:"cloudcanvas-sticky-swatch"}),Eu="yellow";function Au(e){return Xa.includes(e)?e:Eu}function Yr(e){let t=r=>e.querySelector(`.${r}`);return{card:t(F.ROOT),body:t(F.BODY),editor:t(F.EDITOR)}}function Ou(e){let{body:t,editor:r}=Yr(e.el);return!r||!r.hidden?!1:(r.value=k(e.spec.stickyNote?.body),ze(e,r),E(t,!1),E(r,!0),r.focus(),!0)}function Ur(e,t=!0){let{body:r,editor:n}=Yr(e.el);if(!n||n.hidden)return!1;let o=n.value.trim();return E(n,!1),E(r,!0),t&&(W(e,"body",o),e.emit("note:edited",{body:o})),ye(e),!0}function ku(e){return`<button class="${F.SWATCH}" type="button" data-theme="${e}" aria-label="${e}" aria-pressed="false" title="${e}"></button>`}var _u=`<div class="cloudcanvas-component ${F.ROOT}"><div class="${F.PINHEAD}"></div><div class="${F.HEADER}"><div class="${F.TITLE}"></div><span class="${F.TAG}"></span></div><div class="${F.BODY}"></div><textarea class="${F.EDITOR}" aria-label="Note body" hidden></textarea><div class="${F.FOOTER}"><div class="${F.SWATCHES}" role="group" aria-label="Note colour">`+Xa.map(ku).join("")+"</div></div></div>";function Lu(e,t){let r=h(e),{card:n,body:o,editor:a}=Yr(e);t(o,"dblclick",l=>{l.stopPropagation(),Ou(r)}),t(a,"keydown",l=>{l.key==="Escape"?(l.stopPropagation(),Ur(r,!1)):l.key==="Enter"&&(l.ctrlKey||l.metaKey)&&(l.preventDefault(),Ur(r,!0))}),t(a,"blur",()=>Ur(r,!0));let c=Array.from(e.querySelectorAll(`.${F.SWATCH}`));for(let l of c)t(l,"click",()=>W(r,"color",l.getAttribute("data-theme")));let i=e.querySelector(`.${F.TITLE}`),s=e.querySelector(`.${F.TAG}`);return{card:n,titleText:p(i),tag:s,tagText:p(s),bodyText:p(o),swatches:c}}function Cu(e,t,r){let n=Au(t.get("color")),o=k(t.get("tag")),a=Number(t.get("tilt"));m(e.titleText,t.get("title")),m(e.bodyText,t.get("body")),m(e.tagText,o===""?"":`#${o}`),E(e.tag,o!==""),b(e.card,"data-theme",n,r,"theme"),b(e.card,"style",`--cc-sticky-tilt:${Number.isFinite(a)?a:0}deg;`,r,"tilt");for(let c of e.swatches){let i=c.getAttribute("data-theme")===n?"true":"false";c.getAttribute("aria-pressed")!==i&&c.setAttribute("aria-pressed",i)}}var Ru=Object.freeze({name:Su,html:_u,keys:["title","body","color","tag","tilt"],bind:Lu,render:Cu});function Ka(){return I(),w(Ru)}var $u="[data-blit-root]";function Bt(e){let t=e.el.closest($u);return t?h(t):null}function jt(e,t,r,n,o){let a=typeof t?.closest=="function"?t.closest(`.${r}`):null;if(!a||!e.contains(a)||!Array.isArray(n))return-1;let c=a.getAttribute(Ee);return n.findIndex((i,s)=>String(o(i,s))===c)}function ut(e,t={}){let r={...e};for(let[n,o]of Object.entries(t))o!==void 0&&(r[n]=o);return r}var Nu="task-card",U=Object.freeze({ROOT:"cloudcanvas-task-card",HEADER:"cloudcanvas-task-header",TITLE:"cloudcanvas-task-title",PRIORITY:"cloudcanvas-task-priority",CHECKLIST:"cloudcanvas-task-checklist",ITEM:"cloudcanvas-check-item",ITEM_DONE:"is-done",BOX:"cloudcanvas-check-box",LABEL:"cloudcanvas-check-label",PROGRESS:"cloudcanvas-task-progress"}),Iu=Object.freeze(["urgent","high","normal","low"]),Mu="task:updated",zu="normal",Gr=new WeakMap,Pu=0;function Hr(e,t){return e&&e.id!==void 0&&e.id!==null?e.id:t}function Du(e){let t=typeof e=="string"?e.toLowerCase():"";return Iu.includes(t)?t:zu}function qa(e){if(!Array.isArray(e)||e.length===0)return 0;let t=e.filter(r=>r&&r.done).length;return Math.round(t/e.length*100)}function Bu(e,t){let r=_(e).items;if(!Array.isArray(r)||!r[t])return!1;let n=r.map((a,c)=>c===t?{...a,done:!a.done}:a),o=qa(n);return we(e,{items:n,progress:o}),e.emit(Mu,{index:t,item:n[t],progress:o}),!0}var ju=`<div class="cloudcanvas-component cloudcanvas-component-card ${U.ROOT}"><div class="${U.HEADER}"><div class="${U.TITLE}"></div><span class="cloudcanvas-component-chip ${U.PRIORITY}"></span></div><ul class="${U.CHECKLIST}"></ul><progress class="cloudcanvas-component-meter ${U.PROGRESS}" max="100" aria-label="Checklist progress"></progress></div>`;function Fu(e){return e.id?e.id:(Gr.has(e)||Gr.set(e,`cc-task-${Pu+=1}`),Gr.get(e))}function Uu(e){return(t,r)=>{let n=document.createElement("li");n.className=U.ITEM;let o=document.createElement("input");o.className=U.BOX,o.setAttribute("type","checkbox"),o.id=`${e}-item-${String(Hr(t,r))}`;let a=document.createElement("label");return a.className=U.LABEL,a.setAttribute("for",o.id),p(a),n.append(o,a),n}}function Yu(e,t,r){let n=e.firstElementChild,o=e.lastElementChild,a=!!(t&&t.done),c=t&&t.text!==void 0&&t.text!==null?t.text:`Item ${r+1}`;n.checked!==a&&(n.checked=a),m(o.firstChild,c),e.classList.contains(U.ITEM_DONE)!==a&&e.classList.toggle(U.ITEM_DONE,a)}function Gu(e,t){let r=h(e),n=c=>e.querySelector(`.${c}`),o=n(U.CHECKLIST);t(o,"change",c=>{let i=jt(o,c.target,U.ITEM,_(r).items,Hr);i!==-1&&Bu(r,i)});let a=n(U.PRIORITY);return{titleText:p(n(U.TITLE)),priority:a,priorityText:p(a),checklist:o,progress:n(U.PROGRESS),makeRow:Uu(Fu(e))}}function Hu(e,t,r){let n=Du(t.get("priority")),o=t.get("items"),a=Array.isArray(o)?o:[];m(e.titleText,t.get("title")),m(e.priorityText,n),b(e.priority,"data-priority",n,r,"priority"),le(e.checklist,a,{key:Hr,create:e.makeRow,update:Yu}),b(e.progress,"value",String(qa(a)),r,"progress")}var Vu=Object.freeze({name:Nu,html:ju,keys:["title","priority","items","assignee","progress"],bind:Gu,render:Hu});function Za(){return I(),w(Vu)}var Wu="telemetry-gauge",Z=Object.freeze({ROOT:"cloudcanvas-telemetry-card",HEADER:"cloudcanvas-telemetry-header",TITLE:"cloudcanvas-telemetry-title",STATUS:"cloudcanvas-telemetry-status",READOUT:"cloudcanvas-telemetry-readout",VALUE:"cloudcanvas-telemetry-value",UNIT:"cloudcanvas-telemetry-unit",BAR:"cloudcanvas-telemetry-bar"});var Ja=70,Qa=90;function Xu(e,t=Ja,r=Qa){return e>=r?"critical":e>=t?"warning":"nominal"}var Ku=`<div class="cloudcanvas-component cloudcanvas-component-card ${Z.ROOT}"><div class="${Z.HEADER}"><div class="${Z.TITLE}"></div><span class="cloudcanvas-component-chip ${Z.STATUS}"></span></div><div class="${Z.READOUT}"><span class="${Z.VALUE}"></span><span class="${Z.UNIT}"></span></div><progress class="cloudcanvas-component-meter ${Z.BAR}" max="100"></progress></div>`;function qu(e){let t=n=>e.querySelector(`.${n}`),r=t(Z.STATUS);return{titleText:p(t(Z.TITLE)),status:r,statusText:p(r),valueText:p(t(Z.VALUE)),unitText:p(t(Z.UNIT)),bar:t(Z.BAR)}}function Zu(e,t,r){let n=ee(t.get("value"),0),o=Xu(n,ee(t.get("warn"),Ja),ee(t.get("crit"),Qa)),a=t.get("title");m(e.titleText,a),m(e.unitText,t.get("unit")),m(e.valueText,String(Math.round(n))),m(e.statusText,o),b(e.status,"data-status",o,r,"status"),b(e.bar,"data-status",o,r,"barStatus"),b(e.bar,"value",String(Math.min(100,Math.max(0,n))),r,"value"),b(e.bar,"aria-label",a==null?"":String(a),r,"label")}var Ju=Object.freeze({name:Wu,html:Ku,keys:["title","unit","description","warn","crit","value","delta"],bind:qu,render:Zu});function ec(){return I(),w(Ju)}y();y();var Ft="http://www.w3.org/2000/svg",Qu=new Set(["svg","g","defs","symbol","use","marker","clipPath","mask","pattern","path","rect","circle","ellipse","line","polyline","polygon","text","tspan","textPath","foreignObject","linearGradient","radialGradient","stop","filter","feGaussianBlur","feOffset","feBlend","feColorMatrix","feMerge","feMergeNode","title","desc","image"]);function ef(e){return Qu.has(e)?document.createElementNS(Ft,e):document.createElement(e)}function tf(e,t,r){if(r!=null){if(t==="class"||t==="className"){e.setAttribute("class",String(r));return}if(t==="style"){rf(e,r);return}if(t.length>2&&t.startsWith("on")&&typeof r=="function"){e.addEventListener(t.slice(2).toLowerCase(),r);return}if(typeof r=="boolean"){r?e.setAttribute(t,""):e.removeAttribute(t);return}e.setAttribute(t,String(r))}}function rf(e,t){if(typeof t=="string"){e.setAttribute("style",t);return}if(t&&typeof t=="object")for(let[r,n]of Object.entries(t))n!=null&&e.style.setProperty(r,String(n))}function tc(e,t){if(!(t==null||t===!1||t===!0)){if(Array.isArray(t)){for(let r of t)tc(e,r);return}if(typeof t=="string"||typeof t=="number"){e.appendChild(document.createTextNode(String(t)));return}t&&typeof t.nodeType=="number"&&e.appendChild(t)}}function De(e,t,...r){let n=ef(e);if(t&&typeof t=="object")for(let[o,a]of Object.entries(t))tf(n,o,a);for(let o of r)tc(n,o);return n}y();y();var rc=`/* ------------------ BOARD ------------------ */

[data-blit-root] {
  background-color: var(--cc-bg, #0f1117);
  background-image: radial-gradient(
    circle at var(--cc-grid-dot-size, 1px) var(--cc-grid-dot-size, 1px),
    var(--cc-grid-dot, rgba(255, 255, 255, 0.12)) var(--cc-grid-dot-size, 1px),
    transparent 0
  );
  background-size: var(--cc-grid-size, 24px) var(--cc-grid-size, 24px);
  color: var(--cc-text, #e2e8f0);
  font-family: var(--cc-font, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif);
  font-size: var(--cc-type-md, 13px);
  user-select: none;
  -webkit-user-select: none;
}

[data-blit-root] [data-blit] {
  transition: box-shadow 0.15s ease, border-color 0.15s ease, opacity 0.2s ease;
}

/* The root is one tab stop and its blits are roving targets (the keyboard
   add-on); both show the same ring, and only for keyboard focus. */
[data-blit-root]:focus-visible,
[data-blit-root] [data-blit]:focus-visible {
  outline: var(--cc-focus-ring-width, 2px) solid var(--cc-focus-ring, var(--cc-accent, #38bdf8));
  outline-offset: var(--cc-focus-ring-offset, 2px);
}

/* A compositor hint is a promise to keep a layer alive: made only while a blit
   actually moves, so a board of still blits costs no layers. */
[data-blit].cc-moving {
  will-change: transform;
}

@media (prefers-reduced-motion: reduce) {
  [data-blit-root] [data-blit] {
    transition: none;
  }
}

`;var nc=`/* ------------------ UTILITY ------------------ */

/* Announcement target for assistive technology: in the accessibility tree,
   out of the visual one. */
.cloudcanvas-live-region {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}

`;var nf=`/* ------------------ DISPLAY WIDGETS ------------------ */

:is([data-type="card"], [data-type="media"], [data-type="vector-pointer"])[data-blit]:not([data-chrome="false"]),
[data-blit][data-chrome="true"] {
  box-sizing: border-box;
  padding: var(--cc-space-3, 12px) var(--cc-space-4, 16px);
  background: var(--cc-card-bg, rgba(30, 41, 59, 0.85));
  backdrop-filter: blur(var(--cc-card-blur, 12px));
  -webkit-backdrop-filter: blur(var(--cc-card-blur, 12px));
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  border-radius: var(--cc-radius-md, 10px);
  box-shadow: var(--cc-shadow-1, 0 4px 16px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.06));
  max-width: var(--cc-card-max-width, 340px);
  color: var(--cc-text, #e2e8f0);
  font-family: var(--cc-font, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif);
}

[data-blit][style*="width"]:not([data-chrome="false"]) {
  max-width: none;
}

:is([data-type="card"], [data-type="media"], [data-type="vector-pointer"])[data-blit]:not([data-chrome="false"]):hover,
[data-blit][data-chrome="true"]:hover {
  border-color: var(--cc-card-border-hover, rgba(255, 255, 255, 0.18));
  box-shadow: var(--cc-shadow-2, 0 12px 32px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.09));
}

/* After the hover lift, each at its specificity, so the toggle outranks it under the pointer too.
   Transparent rather than removed: the box keeps its border width and moves by nothing. */
:is([data-type="card"], [data-type="media"], [data-type="vector-pointer"])[data-blit][data-bordered="false"],
:is([data-type="card"], [data-type="media"], [data-type="vector-pointer"])[data-blit][data-bordered="false"]:hover,
[data-blit][data-bordered="false"],
[data-blit][data-bordered="false"]:hover {
  border-color: transparent;
}

/* A widget toggles its empty sections with the hidden attribute; a host rule giving one a display must not show it. */
[data-type] [hidden] {
  display: none;
}

/* Selectable text takes the caret; the header stays the drag handle. */
[data-blit][data-selectable-text="true"] {
  user-select: text;
  -webkit-user-select: text;
  cursor: auto;
}

[data-blit][data-selectable-text="true"] [data-drag-handle] {
  user-select: none;
  -webkit-user-select: none;
  cursor: grab;
}

`,of=`.cloudcanvas-primitive-badge {
  display: inline-flex;
  align-items: center;
  gap: var(--cc-space-1, 4px);
  padding: var(--cc-space-1, 4px) var(--cc-space-2, 8px);
  border-radius: var(--cc-radius-pill, 9999px);
  background: var(--cc-badge-bg, rgba(56, 189, 248, 0.15));
  color: var(--cc-badge-text, #38bdf8);
  border: 1px solid var(--cc-badge-border, rgba(56, 189, 248, 0.3));
  font-size: var(--cc-type-sm, 12px);
  font-weight: var(--cc-weight-semibold, 600);
  line-height: 1;
  white-space: nowrap;
}

`,af=`.cloudcanvas-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--cc-space-3, 12px);
  margin-bottom: var(--cc-space-2, 8px);
}

.cloudcanvas-card-title {
  font-size: var(--cc-type-lg, 15px);
  font-weight: var(--cc-weight-semibold, 600);
  color: var(--cc-text, #e2e8f0);
  line-height: 1.25;
}

.cloudcanvas-card-badge-slot {
  display: inline-flex;
  align-items: center;
  flex: none;
}

.cloudcanvas-card-body {
  font-size: var(--cc-type-md, 13px);
  color: var(--cc-text-muted, #94a3b8);
  line-height: 1.45;
}

.cloudcanvas-card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--cc-space-2, 8px);
  margin-top: var(--cc-space-3, 12px);
  font-size: var(--cc-type-xs, 11px);
  color: var(--cc-text-muted, #94a3b8);
}

/* A single-line ellipsised run states its line-height, or the footer's height moves with the host page's. */
.cloudcanvas-card-author {
  font-size: var(--cc-type-xs, 11px);
  line-height: 1.45;
  color: var(--cc-text-muted, #94a3b8);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cloudcanvas-card-action-btn {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: var(--cc-control-min, 28px);
  padding: var(--cc-space-1, 4px) var(--cc-space-2, 8px);
  background: var(--cc-btn-bg, rgba(56, 189, 248, 0.12));
  border: 1px solid var(--cc-btn-border, rgba(56, 189, 248, 0.35));
  border-radius: var(--cc-radius-sm, 6px);
  color: var(--cc-btn-text, #7dd3fc);
  font-family: inherit;
  font-size: var(--cc-type-xs, 11px);
  font-weight: var(--cc-weight-medium, 500);
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.cloudcanvas-card-action-btn:hover {
  background: var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22));
  border-color: var(--cc-accent, #38bdf8);
}

/* A coarse pointer gets the full 44px target without changing the desktop look. */
@media (pointer: coarse) {
  .cloudcanvas-card-action-btn {
    min-height: var(--cc-control-min-coarse, 44px);
  }
}

.cloudcanvas-card-html {
  min-width: 0;
}

`,cf=`.cloudcanvas-card-media {
  display: block;
  width: 100%;
  max-height: var(--cc-media-max-height, 120px);
  object-fit: cover;
  border-radius: var(--cc-radius-sm, 6px);
  background: var(--cc-scope-bg, rgba(0, 0, 0, 0.2));
}

.cloudcanvas-card-caption {
  margin: var(--cc-space-2, 8px) 0 0;
  font-size: var(--cc-type-xs, 11px);
  color: var(--cc-text-muted, #94a3b8);
  line-height: 1.35;
}

.cloudcanvas-card-gauge-row {
  display: flex;
  align-items: center;
  gap: var(--cc-space-3, 12px);
  padding: var(--cc-space-1, 4px) 0;
}

.cloudcanvas-card-needle-slot {
  display: flex;
  align-items: center;
  flex: none;
}

.cloudcanvas-card-gauge {
  flex: 1;
  min-width: 0;
}

.cloudcanvas-card-label {
  margin-bottom: var(--cc-space-1, 4px);
  font-size: var(--cc-type-xs, 11px);
  color: var(--cc-text-muted, #94a3b8);
}

.cloudcanvas-card-meter-slot {
  display: block;
}

`,sf=`.cloudcanvas-card-scope {
  width: 100%;
  min-height: 0;
  margin: 0;
}

[data-scope].cloudcanvas-card-scope:empty {
  display: none;
}

.cloudcanvas-card-scope.cc-populated {
  box-sizing: border-box;
  margin-top: var(--cc-space-2, 8px);
  min-height: var(--cc-scope-min-height, 40px);
  border-radius: var(--cc-radius-sm, 6px);
  background: var(--cc-scope-bg, rgba(0, 0, 0, 0.2));
  outline: 1px dashed var(--cc-scope-border, rgba(255, 255, 255, 0.15));
  outline-offset: -1px;
  overflow: var(--cc-scope-overflow, hidden);
}

@media (prefers-reduced-motion: reduce) {
  .cloudcanvas-card-action-btn {
    transition: none;
  }

  /* The SVG generators write their own inline transitions. */
  .cloudcanvas-card-needle-slot svg,
  .cloudcanvas-card-meter-slot * {
    transition: none !important;
  }
}

`,oc=[nf,of,af,cf,sf].join("");var ac=`/* ------------------ DRAG ------------------ */

:where([data-blit][data-drag]) {
  cursor: grab;
}

:where([data-blit][data-drag]:active, [data-blit].is-dragging) {
  cursor: grabbing;
}

/* A dragged blit clears its neighbours; a scope's children stay inside its well. */
[data-blit].is-dragging {
  z-index: var(--cc-z-drag, 1100);
}

.cloudcanvas-grab-handle {
  display: none;
  position: absolute;
  top: 0;
  left: 0;
  box-sizing: border-box;
  width: var(--cc-grab-handle-size, 12px);
  height: var(--cc-grab-handle-size, 12px);
  transform: translate(-50%, -50%);
  border-radius: var(--cc-radius-sm, 6px);
  background: var(--cc-grab-handle-bg, radial-gradient(var(--cc-grab-handle-dot, rgba(255, 255, 255, 0.7)) 0.75px, transparent 1px) 0 0 / 4px 4px, var(--cc-grab-handle-fill, rgba(30, 41, 59, 0.92)));
  box-shadow: var(--cc-grab-handle-ring, 0 0 0 1px rgba(8, 10, 16, 0.65));
  cursor: grab;
  z-index: var(--cc-z-grab, 1101);
  touch-action: none;
}

:where([data-blit][data-chrome="false"].is-selected) > .cloudcanvas-grab-handle,
:where([data-blit].is-selected) > .cloudcanvas-grab-handle:where([data-cc-grab="always"]) {
  display: block;
}

.cloudcanvas-grab-handle:active {
  cursor: grabbing;
}

/* A coarse pointer gets a target it can actually hit. */
@media (pointer: coarse) {
  .cloudcanvas-grab-handle {
    width: var(--cc-grab-handle-size-coarse, 20px);
    height: var(--cc-grab-handle-size-coarse, 20px);
  }
}

`;var cc=`/* ------------------ FOCUS ------------------ */

[data-blit].is-focused {
  box-shadow: var(
    --cc-shadow-focus,
    0 0 0 2px var(--cc-focus, #833446),
    0 10px 30px var(--cc-focus-glow, rgba(131, 52, 70, 0.35))
  ) !important;
}

`;var ic=`
[data-blit].is-layout-row, [data-scope].is-layout-row {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: var(--cc-layout-gap, var(--cc-space-2, 8px));
}
[data-blit].is-layout-column, [data-scope].is-layout-column {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--cc-layout-gap, var(--cc-space-2, 8px));
}
[data-blit].is-layout-grid, [data-scope].is-layout-grid {
  display: grid;
  grid-auto-flow: row;
  align-items: start;
  justify-items: start;
  grid-template-columns: var(--cc-grid-columns, repeat(auto-fill, minmax(120px, 1fr)));
  gap: var(--cc-layout-gap, var(--cc-space-2, 8px));
}
[data-blit-root] [data-blit].is-flow-child {
  position: relative;
  top: auto;
  left: auto;
}
`;var sc=`/* ------------------ PAN ------------------ */

[data-blit-root][data-pan] {
  user-select: none;
  -webkit-user-select: none;
  touch-action: none;
}

`;var lc=`/*
 * Resize handles, appended by the resize trait: direct children of the blit, so
 * a content render never takes them away. Each carries \`data-cc-control\`, which
 * is what makes the pan add-on decline the deferred capture and the drag add-on
 * stand down on it (\`CONTROL_SELECTOR\`, \`../trait.js\`).
 *
 * Visibility is the \`hidden\` property, written by the trait - so no \`display\` is
 * declared here, and the user-agent \`[hidden]\` rule keeps working on a page that
 * never loaded this stylesheet. The reset below only defends it from a host
 * sheet that gives every div a display value.
 */
.cloudcanvas-resize-handle {
  position: absolute;
  box-sizing: border-box;
  width: var(--cc-resize-handle-size, 10px);
  height: var(--cc-resize-handle-size, 10px);
  border-radius: var(--cc-radius-sm, 6px);
  background: var(--cc-resize-handle-bg, var(--cc-accent, #38bdf8));
  box-shadow: var(--cc-resize-handle-ring, 0 0 0 1px rgba(8, 10, 16, 0.65));
  z-index: var(--cc-z-drag, 1100);
  touch-action: none;
}

.cloudcanvas-resize-handle[hidden] {
  display: none !important;
}

/* A coarse pointer gets a target it can actually hit. */
@media (pointer: coarse) {
  .cloudcanvas-resize-handle {
    width: var(--cc-resize-handle-size-coarse, 20px);
    height: var(--cc-resize-handle-size-coarse, 20px);
  }
}

/*
 * One rule per direction: where the handle sits on the box, and what the pointer
 * says it will do. The \`translate\` is what centres it *on* the edge rather than
 * inside it, so the affordance straddles the boundary it moves.
 */
.cloudcanvas-resize-handle[data-cc-resize-handle="nw"] {
  top: 0;
  left: 0;
  transform: translate(-50%, -50%);
  cursor: nwse-resize;
}

.cloudcanvas-resize-handle[data-cc-resize-handle="n"] {
  top: 0;
  left: 50%;
  transform: translate(-50%, -50%);
  cursor: ns-resize;
}

.cloudcanvas-resize-handle[data-cc-resize-handle="ne"] {
  top: 0;
  right: 0;
  transform: translate(50%, -50%);
  cursor: nesw-resize;
}

.cloudcanvas-resize-handle[data-cc-resize-handle="w"] {
  top: 50%;
  left: 0;
  transform: translate(-50%, -50%);
  cursor: ew-resize;
}

.cloudcanvas-resize-handle[data-cc-resize-handle="e"] {
  top: 50%;
  right: 0;
  transform: translate(50%, -50%);
  cursor: ew-resize;
}

.cloudcanvas-resize-handle[data-cc-resize-handle="sw"] {
  bottom: 0;
  left: 0;
  transform: translate(-50%, 50%);
  cursor: nesw-resize;
}

.cloudcanvas-resize-handle[data-cc-resize-handle="s"] {
  bottom: 0;
  left: 50%;
  transform: translate(-50%, 50%);
  cursor: ns-resize;
}

.cloudcanvas-resize-handle[data-cc-resize-handle="se"] {
  bottom: 0;
  right: 0;
  transform: translate(50%, 50%);
  cursor: nwse-resize;
}

/* A resize is a drag of the box: it clears its neighbours the same way, and the
   grab cursor must not fight the direction cursor under the pointer. */
[data-blit].is-resizing {
  z-index: var(--cc-z-drag, 1100);
  cursor: default;
}

`;var dc=`/* ------------------ SELECTION ------------------ */

[data-blit].is-selected {
  outline: var(--cc-focus-ring-width, 2px) solid var(--cc-accent, #38bdf8);
  outline-offset: var(--cc-focus-ring-offset, 2px);
}

`;var uc=`/* ------------------ SVG STATE & 3D INTERPOLATION ------------------ */

.cloudcanvas-svg-state-wrapper {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: visible;
  pointer-events: none;
  transform-style: preserve-3d;
}

.cloudcanvas-svg-state-host {
  width: 100%;
  height: 100%;
  display: block;
  overflow: visible;
  pointer-events: none;
  transform-style: preserve-3d;
  transform-origin: center center;
}

.cloudcanvas-svg-state-path {
  vector-effect: non-scaling-stroke;
  transform-box: fill-box;
  transform-origin: center center;
}

/* The interpolation writes its own inline transitions. */
@media (prefers-reduced-motion: reduce) {
  .cloudcanvas-svg-state-path,
  .cloudcanvas-svg-state-host {
    transition: none !important;
  }
}

`;var fc=`/* ------------------ TOASTS ------------------ */

.cloudcanvas-toasts {
  position: absolute;
  right: 24px;
  bottom: 24px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: 360px;
  z-index: var(--cc-z-overlay, 60);
  pointer-events: none;
}

.cloudcanvas-toast {
  padding: var(--cc-space-3, 12px) var(--cc-space-4, 16px);
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.12));
  border-left: 4px solid var(--cc-accent, #3b82f6);
  border-radius: var(--cc-radius-md, 8px);
  background: var(--cc-menu-bg, rgba(15, 23, 42, 0.92));
  color: var(--cc-text, #f8fafc);
  font-family: var(--cc-font, system-ui, sans-serif);
  font-size: var(--cc-type-sm, 13px);
  line-height: 1.4;
  box-shadow: var(--cc-shadow-2, 0 10px 25px -5px rgba(0, 0, 0, 0.5));
  opacity: 0;
  transform: translateY(10px);
  transition: opacity 0.25s ease, transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  pointer-events: auto;
}

.cloudcanvas-toast.is-shown { opacity: 1; transform: translateY(0); }
.cloudcanvas-toast-success { border-left-color: #22c55e; }
.cloudcanvas-toast-warning { border-left-color: #eab308; }

`;var pc="--cc-";function mc(e,t){let r=e?e.style:null;if(!r)return null;if(t==null)return lf(r),e;for(let[n,o]of Object.entries(t))n.startsWith(pc)&&(o==null?r.removeProperty(n):r.setProperty(n,String(o)));return e}function lf(e){let t=[];for(let r=0;r<e.length;r+=1){let n=e.item(r);n&&n.startsWith(pc)&&t.push(n)}for(let r of t)e.removeProperty(r)}var df="cloudcanvas-styles";function L(e,t){return typeof document>"u"?null:document.getElementById(df)??at(`blit-css-${e}`,t)}function hc(){return L("board",rc)}var Vr=3,gc=5,Wr="data-cc-control",uf=["button","a[href]","input","select","textarea","label",'[contenteditable=""]','[contenteditable="true"]',`[${Wr}]`].join(", ");function Ut(e){return!e||typeof e.closest!="function"?!1:!!e.closest(uf)}function me(e){return Number.isFinite(e)?e:null}function Yt(e,t){return e._downX===null||e._downY===null||!Number.isFinite(t?.clientX)||!Number.isFinite(t?.clientY)?!0:Math.hypot(t.clientX-e._downX,t.clientY-e._downY)>Vr}var Gt="is-selected";function Ht(e){let t=e.getAttribute("aria-label");if(t)return t;let r=e.getAttribute("data-type"),n=r?e.getAttribute(`data-${r}`):null;if(n&&n.startsWith("{"))try{let{title:o}=JSON.parse(n);if(typeof o=="string"&&o)return o}catch{}return e.getAttribute("data-title")??""}function bc(e){return!!(e.el&&e.el.classList.contains(Gt))}function Xr(e,t){let r=t?t.target:null;return!!(r&&typeof r.closest=="function"&&r.closest(`[${A}]`)===e.el)}function Kr(e){return e.isPrimary!==!1&&e.button===0}function te(e,t,r,n){for(let o of t)e.addEventListener(o,r,n);return()=>{for(let o of t)e.removeEventListener(o,r,n)}}function Oe(e,t,r){let n=t??g(e.el)?.root;if(!n||n.host!==e.el)throw new TypeError(`${r}: expected a root collection, blit('#app')`);return n}function ff(e){let t={x:0,y:0};return{root:e,point(r){let n=e.host.getBoundingClientRect(),o=e.camera;return o.is3d?(t=o.unproject(r.clientX-n.left,r.clientY-n.top,n)??t,t):{x:(r.clientX-n.left-o.x)/o.scale,y:(r.clientY-n.top-o.y)/o.scale}}}}function pf(e,t,r,n){let o=s=>{n.move&&n.move(e,t,s,r)},a=s=>{c(),n.release&&n.release(e,t,s,r)},c=()=>{window.removeEventListener("pointermove",o),window.removeEventListener("pointerup",a),window.removeEventListener("pointercancel",a)},i=t.on("pointerdown",s=>{!Kr(s)||!Xr(t,s)||n.press(e,t,s,r)&&(c(),window.addEventListener("pointermove",o),window.addEventListener("pointerup",a),window.addEventListener("pointercancel",a))});return()=>{i(),c()}}function X(e,t={}){let r={...e,...t};return(o,a,c)=>{let i=r.init(a&&typeof a=="object"?a:{});r.attach&&r.attach(i,o);let s=[];return r.press&&s.push(pf(i,o,ff(c),r)),r.mount&&s.push(r.mount(i,o,c)),()=>{for(let l of s)typeof l=="function"&&l();r.detach&&r.detach(i,o)}}}var yc="var(--cc-connector, rgba(56, 189, 248, 0.6))",xc="data-blit-svg",mf="connectable",qr=new WeakMap;function hf(e){return{connections:new Set(e.connections||e.targets||e.connectTo||[]),stroke:e.stroke||yc,strokeWidth:e.strokeWidth||2,dashed:e.dashed!==void 0?e.dashed:!0,revision:0,_dependencies:[]}}function gf(e,t,r,n){let o=Number.isFinite(t.minX)&&Number.isFinite(r.minX);return{key:e,d:o?ta(t,r):ea(t.centerX,t.centerY,r.centerX,r.centerY),stroke:G(n.stroke,yc),strokeWidth:T(n.strokeWidth||2,2),dashed:n.dashed}}function bf(e,t){let r=e._ccConnector||(e._ccConnector={}),n=t.dashed?"6,4":"none";r.d!==t.d&&(r.d=t.d,e.setAttribute("d",t.d)),r.stroke!==t.stroke&&(r.stroke=t.stroke,e.setAttribute("stroke",t.stroke)),r.strokeWidth!==t.strokeWidth&&(r.strokeWidth=t.strokeWidth,e.setAttribute("stroke-width",String(t.strokeWidth))),r.dash!==n&&(r.dash=n,e.setAttribute("stroke-dasharray",n))}function xf(e,t){le(e,t,{key:r=>r.key,create:()=>De("path",{fill:"none","vector-effect":"non-scaling-stroke"}),update:bf})}function vf(e){let t=e.plane.querySelector(`:scope > svg[${xc}]`);if(t)return t;let r=document.createElementNS(Ft,"svg");return r.setAttribute(xc,""),r.setAttribute("aria-hidden","true"),r.style.cssText="position:absolute;left:0;top:0;width:1px;height:1px;overflow:visible;pointer-events:none",e.plane.appendChild(r),r}function vc(e){let{x:t,y:r,w:n,h:o}=e.bounds;return{minX:t,minY:r,maxX:t+n,maxY:r+o,centerX:t+n/2,centerY:r+o/2}}function wc(e){return e.isConnected&&!e.closest("[hidden]")}function yf(e,t){let r=e.host.ownerDocument.getElementById(String(t)),n=r&&wc(r)?g(r):null;return n&&n.handle?n.handle:null}function wf(e,t){let r=[];for(let[n,o]of t.sources)if(wc(n.el))for(let a of o.connections){let c=yf(e,a);c&&c!==n&&r.push(gf(`${n.el.id}->${a}`,vc(n),vc(c),o))}xf(t.host,r)}function Tf(e,t,r){let n=qr.get(r);if(!n){let o=document.createElementNS(Ft,"g");o.setAttribute("data-trait",mf),vf(r).appendChild(o),n={host:o,sources:new Map,pass:null},n.pass=()=>wf(r,n),r.hooks.write.add(n.pass),qr.set(r,n)}return n.sources.set(t,e),v(r),()=>{if(n.sources.delete(t),n.sources.size>0){v(r);return}r.hooks.write.delete(n.pass),n.host.remove(),qr.delete(r)}}var Ke=X({init:hf,mount:Tf});var Sf="flow-node",D=Object.freeze({ROOT:"cloudcanvas-flow-node",PULSING:"is-pulsing",PORT:"cloudcanvas-flow-port",PORT_IN:"cloudcanvas-flow-port-in",PORT_OUT:"cloudcanvas-flow-port-out",HEADER:"cloudcanvas-flow-header",TITLE:"cloudcanvas-flow-title",TYPE:"cloudcanvas-flow-type",BODY:"cloudcanvas-flow-body",ACTION:"cloudcanvas-flow-action-btn"}),Zr="flow:pulse",Ef=400,Af="process",Vt=new WeakMap;function Tc(e){let t=Vt.get(e);t!==void 0&&(clearTimeout(t),Vt.delete(e))}function Of(e){let t=e.el.querySelector(`.${D.ROOT}`);return t?(Tc(e.el),t.classList.add(D.PULSING),Vt.set(e.el,setTimeout(()=>{t.classList.remove(D.PULSING),Vt.delete(e.el)},Ef)),!0):!1}function kf(e){return e.emit(Zr,{origin:e.el.id,timestamp:Date.now(),relayChain:[]})}function _f(e){let t=e.spec.connect,r=t&&typeof t=="object"?t.connections??t.targets??t.connectTo:null;return Array.isArray(r)?r:[]}function Lf(e,t){Of(e);let r=[...Array.isArray(t?.relayChain)?t.relayChain:[],e.el.id];for(let n of _f(e)){if(r.includes(n))continue;let o=e.find(n);o&&o!==e&&o.emit(Zr,{...t,relayChain:r})}}var Cf=`<div class="cloudcanvas-component cloudcanvas-component-card ${D.ROOT}"><div class="${D.PORT} ${D.PORT_IN}"></div><div class="${D.PORT} ${D.PORT_OUT}"></div><div class="${D.HEADER}"><div class="${D.TITLE}"></div><span class="${D.TYPE}"></span></div><div class="${D.BODY}"></div><button class="cloudcanvas-component-btn ${D.ACTION}" type="button">⚡ Transmit Pulse</button></div>`;function Rf(e,t){let r=h(e),n=o=>e.querySelector(`.${o}`);return t(n(D.ACTION),"click",()=>kf(r)),t(e,Zr,o=>{o.target===e&&Lf(r,o.detail?.payload)}),t(e,"remove",o=>{o.target===e&&Tc(e)}),{titleText:p(n(D.TITLE)),typeText:p(n(D.TYPE)),bodyText:p(n(D.BODY))}}function $f(e,t){let r=t.get("nodeType");m(e.titleText,t.get("title")),m(e.bodyText,t.get("description")),m(e.typeText,r==null||r===""?Af:r)}var Nf=Object.freeze({name:Sf,html:Cf,keys:["title","description","nodeType"],bind:Rf,render:$f});function Sc(){return I(),h.use({connect:Ke}),w(Nf)}y();y();var qe="is-focused";function If(e){return{padding:e.padding!==void 0?Number(e.padding):50,maxZoom:e.maxZoom!==void 0?Number(e.maxZoom):3,focusOnClick:!!e.focusOnClick,frame:e.frame!==!1,_downX:null,_downY:null}}function Mf(e,t,r){return e._downX=me(r?.clientX),e._downY=me(r?.clientY),!0}function zf(e,t){let r=e._downX,n=e._downY;return e._downX=null,e._downY=null,r===null||n===null||!Number.isFinite(t?.clientX)||!Number.isFinite(t?.clientY)?!1:Math.hypot(t.clientX-r,t.clientY-n)<gc}function Pf(e,t,r){L("focus",cc);let n=r.host.querySelector(`.${qe}`);if(n&&n!==t.el&&(n.classList.remove(qe),g(n)?.handle?.emit("focus:change",!1)),t.el.classList.contains(qe)||(t.el.classList.add(qe),t.emit("focus:change",!0)),e.frame===!1)return{x:r.camera.x,y:r.camera.y,scale:r.camera.scale};let{x:o,y:a,w:c,h:i}=t.bounds,s=r.camera.fit({x:o,y:a,width:c,height:i},r.hostRect,{padding:e.padding,maxZoom:e.maxZoom});return v(r),s}function Df(e,t,r,n){return!zf(e,r)||!e.focusOnClick?!1:(Pf(e,t,n.root),!0)}function Bf(e,t){return()=>{t.el.classList.contains(qe)&&(t.el.classList.remove(qe),t.emit("focus:change",!1))}}var Ze=X({init:If,press:Mf,release:Df,mount:Bf});y();y();y();var jf="view:change",Jr=new WeakMap;function Ec(e,t){let r=g(e.el)?.root;if(!r)throw new TypeError(`${t}: expected a root collection, blit('#app')`);return r}function Qr(e){let t=Jr.get(e);return t||(t={back:[],forward:[]},Jr.set(e,t)),t}function en(e,t){for(let r of[t.back,t.forward]){let n=r.filter(o=>o.root===null||fe(e.host,o.root.el));n.length!==r.length&&r.splice(0,r.length,...n)}return t}function Ac(e){return{root:e.view?h(e.view):null,camera:{x:e.camera.x,y:e.camera.y,scale:e.camera.scale}}}function Oc(e,t,r,n){let{x:o,y:a,scale:c}=n,i=t.view?h(t.view):null,{back:s,forward:l}=en(t,r);e.emit(jf,{root:i,camera:{x:o,y:a,scale:c},back:s.length,forward:l.length})}function Ff(e,t,r,n){e.root=r.root;let{x:o,y:a,scale:c}=r.camera;typeof t.camera.animateTo=="function"&&!n.immediate?t.camera.animateTo(o,a,c,n):Object.assign(t.camera,{x:o,y:a,scale:c}),v(t)}function Be(e,t,r={}){let n=Ec(e,"history.go"),o=en(n,Qr(n)),a=typeof t=="string"?e.find(t):h(t);if(!a)throw new TypeError(`history.go: no blit "${String(t)}" in this root`);let c=r.promote!==!1,i=c&&(n.view??n.host)===a.el;return o.forward.length=0,i||o.back.push(Ac(n)),c&&(e.root=a),Oc(e,n,o,e.view(a,r)),a}function kc(e,t={}){let r=Ec(e,"history.back"),n=en(r,Qr(r));if(n.back.length===0)return!1;let o=n.back.pop();return n.forward.push(Ac(r)),Ff(e,r,o,t),Oc(e,r,n,o.camera),!0}function _c(e,t,r=g(e.el)?.root){if(!r||r.host!==e.el)throw new TypeError("history: expected a root collection, blit('#app')");return Qr(r),()=>{Jr.delete(r)}}var Uf="workspace-group",he=Object.freeze({ROOT:"cloudcanvas-workspace-card",HEADER:"cloudcanvas-workspace-header",TITLE:"cloudcanvas-workspace-title",TITLE_TEXT:"cloudcanvas-workspace-title-text",BADGE:"cloudcanvas-workspace-badge",FOCUS:"cloudcanvas-workspace-focus-btn"}),Yf=80,Gf=2.5,Wt=new WeakMap;function Hf(e,t={}){let r=Bt(e);if(!r||r.el===e.el)return!1;let n=e.spec.focus,{padding:o=Yf,maxZoom:a=Gf}=n&&typeof n=="object"?n:{};return Be(r,e,{promote:!0,padding:o,maxZoom:a,...t}),!0}function Lc(e){let t=0;for(let r of e.children)r.hasAttribute("data-blit")&&(t+=1);return t}function Cc(e){return`${e} ${e===1?"item":"items"}`}function Vf(e,t,r){if(Wt.has(e)||typeof MutationObserver>"u")return;let n=new MutationObserver(()=>m(r,Cc(Lc(t))));n.observe(t,{childList:!0}),Wt.set(e,n)}function Wf(e){Wt.get(e)?.disconnect(),Wt.delete(e)}var Xf=`<div class="cloudcanvas-component cloudcanvas-component-card ${he.ROOT}"><div class="${he.HEADER}"><div class="${he.TITLE}"><span aria-hidden="true">📁</span><span class="${he.TITLE_TEXT}"></span><span class="${he.BADGE}"></span></div><button class="cloudcanvas-component-btn ${he.FOCUS}" type="button">🔍 Focus View</button></div><div data-scope></div></div>`;function Kf(e,t){let r=h(e),n=c=>e.querySelector(`.${c}`),o=e.querySelector("[data-scope]"),a=p(n(he.BADGE));return t(n(he.FOCUS),"click",()=>Hf(r)),t(e,"remove",c=>{c.target===e&&Wf(e)}),Vf(e,o,a),{titleText:p(n(he.TITLE_TEXT)),badgeText:a,scope:o}}function qf(e,t){m(e.titleText,t.get("title")),m(e.badgeText,Cc(Lc(e.scope)))}var Zf=Object.freeze({name:Uf,html:Xf,keys:["title","category"],bind:Kf,render:qf,defaults:{layout:"free"}});function Rc(){return I(),h.use({focus:Ze}),w(Zf)}var Jf="media-card",ae=Object.freeze({ROOT:"cloudcanvas-media-card",VIEWPORT:"cloudcanvas-media-viewport",IMAGE:"cloudcanvas-media-img",PLACEHOLDER:"cloudcanvas-media-placeholder",CONTENT:"cloudcanvas-media-content",TITLE:"cloudcanvas-media-title",CAPTION:"cloudcanvas-media-caption"}),Qf=`<svg class="${ae.PLACEHOLDER}" viewBox="0 0 300 180" aria-hidden="true"><rect fill="currentColor" width="100%" height="100%" opacity="0.08"></rect><path fill="currentColor" d="M50 140 L110 80 L160 120 L210 60 L270 140 Z" opacity="0.45"></path><circle fill="currentColor" cx="80" cy="50" r="18" opacity="0.7"></circle></svg>`,ep=`<div class="cloudcanvas-component cloudcanvas-component-card ${ae.ROOT}"><div class="${ae.VIEWPORT}"><img class="${ae.IMAGE}" hidden>${Qf}</div><div class="${ae.CONTENT}"><div class="${ae.TITLE}"></div><div class="${ae.CAPTION}"></div></div></div>`;function tp(e){let t=r=>e.querySelector(`.${r}`);return{image:t(ae.IMAGE),placeholder:t(ae.PLACEHOLDER),titleText:p(t(ae.TITLE)),captionText:p(t(ae.CAPTION))}}function rp(e,t,r){let n=k(t.get("title")),o=de(t.get("src"),""),a=o!=="";m(e.titleText,n),m(e.captionText,t.get("caption")),a&&(b(e.image,"src",o,r,"src"),b(e.image,"alt",n,r,"alt")),E(e.image,a),e.placeholder.hasAttribute("hidden")!==a&&e.placeholder.toggleAttribute("hidden",a)}var np=Object.freeze({name:Jf,html:ep,keys:["title","caption","src"],bind:tp,render:rp});function $c(){return I(),h.use({focus:Ze}),w(np)}var op="breadcrumb-bar",ge=Object.freeze({ROOT:"cloudcanvas-breadcrumb-card",BACK:"cloudcanvas-breadcrumb-back-btn",PATH:"cloudcanvas-breadcrumb-path",CRUMB:"cloudcanvas-breadcrumb-crumb",SEPARATOR:"cloudcanvas-breadcrumb-separator",CURRENT:"cloudcanvas-breadcrumb-current"}),ap="navigation:back",cp="Dashboard";function Nc(e){let t=Bt(e),r=t!==null&&t.el!==e.el&&kc(t);return e.emit(ap,{from:e.el.id}),r}var ip=`<nav class="cloudcanvas-component ${ge.ROOT}" aria-label="Breadcrumb"><button class="cloudcanvas-component-btn ${ge.BACK}" type="button">⬅ Back</button><div class="${ge.PATH}"><button class="${ge.CRUMB}" type="button"></button><span class="${ge.SEPARATOR}" aria-hidden="true">›</span><span class="${ge.CURRENT}" aria-current="page"></span></div></nav>`;function sp(e){let t=e.parent;return t?_(t).title:void 0}function lp(e,t){let r=h(e),n=a=>e.querySelector(`.${a}`),o=n(ge.CRUMB);return t(n(ge.BACK),"click",()=>Nc(r)),t(o,"click",()=>Nc(r)),{rootText:p(o),currentText:p(n(ge.CURRENT)),parentTitle:sp(r)}}function dp(e,t){let r=t.get("rootName"),n=t.get("title"),o=n==null||n===""?e.parentTitle||"Focused Scope":n;m(e.rootText,`🏠 ${r??cp}`),m(e.currentText,o)}var up=Object.freeze({name:op,html:ip,keys:["title","rootName"],bind:lp,render:dp});function Ic(){return I(),w(up)}var Mc="chat-message",fp="chat-input",C=Object.freeze({ROOT:"cloudcanvas-chat-message-card",AVATAR:"cloudcanvas-chat-avatar",CONTENT:"cloudcanvas-chat-content",META:"cloudcanvas-chat-meta",AUTHOR:"cloudcanvas-chat-author",TIME:"cloudcanvas-chat-time",TEXT:"cloudcanvas-chat-text",REACTIONS:"cloudcanvas-chat-reactions",PILL:"cloudcanvas-chat-reaction-pill",PILL_EMOJI:"cloudcanvas-chat-reaction-emoji",PILL_COUNT:"cloudcanvas-chat-reaction-count",INPUT_BAR:"cloudcanvas-chat-input-bar",INPUT_FIELD:"cloudcanvas-chat-input-field",SEND:"cloudcanvas-chat-send-btn"}),pp="chat:reaction",mp="chat:sent",hp=/^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i,gp=20,bp=70,xp=85;function vp(e){let t=k(e).trim().split(/\s+/).filter(r=>r.length>0).slice(0,2).map(r=>r[0].toUpperCase()).join("");return t===""?"U":t}function yp(e){let t=k(e).trim();return hp.test(t)?`--cc-chat-avatar-bg:${t};--cc-chat-avatar-text:${Pe(t)};`:""}function zc(e,t){return e&&e.emoji!==void 0&&e.emoji!==null?e.emoji:t}function wp(e,t){let r=_(e).reactions;if(!Array.isArray(r)||!r[t])return!1;let n=r[t],o=Number(n.count)||0,a=n.reacted?{...n,reacted:!1,count:Math.max(0,o-1)}:{...n,reacted:!0,count:o+1};return W(e,"reactions",r.map((c,i)=>i===t?a:c)),e.emit(pp,{reaction:a,messageId:e.el.id}),!0}function Tp(e){let t=e.parent;return t&&!t.el.hasAttribute("data-blit-root")?t:null}function Sp(e,t){let r=k(t).trim();if(r==="")return null;let n=Tp(e),o=n?Ip(n,{x:gp,y:bp+(n.blits.length-1)*xp,w:360,h:75,author:"You",handle:"@you",text:r,time:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}):null;return e.emit(mp,{text:r,channel:n&&n.el.id||null}),o}var Ep=`<article class="cloudcanvas-component cloudcanvas-component-card ${C.ROOT}"><span class="${C.AVATAR}" aria-hidden="true"></span><div class="${C.CONTENT}"><div class="${C.META}"><span class="${C.AUTHOR}"></span><span class="${C.TIME}"></span></div><div class="${C.TEXT}"></div><div class="${C.REACTIONS}"></div></div></article>`;function Ap(){let e=document.createElement("button");e.className=C.PILL,e.setAttribute("type","button"),e.setAttribute("aria-pressed","false");for(let t of[C.PILL_EMOJI,C.PILL_COUNT]){let r=document.createElement("span");r.className=t,p(r),e.appendChild(r)}return e}function Op(e,t){let r=t&&t.reacted?"true":"false";m(e.firstElementChild.firstChild,t&&t.emoji),m(e.lastElementChild.firstChild,t&&t.count),e.getAttribute("aria-pressed")!==r&&e.setAttribute("aria-pressed",r)}function kp(e,t){let r=h(e),n=c=>e.querySelector(`.${c}`),o=n(C.REACTIONS);t(o,"click",c=>{let i=jt(o,c.target,C.PILL,_(r).reactions,zc);i!==-1&&wp(r,i)});let a=n(C.AVATAR);return{avatar:a,avatarText:p(a),authorText:p(n(C.AUTHOR)),timeText:p(n(C.TIME)),bodyText:p(n(C.TEXT)),reactions:o}}function _p(e,t,r){let n=k(t.get("author")),o=k(t.get("handle")),a=t.get("reactions");m(e.avatarText,vp(n)),b(e.avatar,"style",yp(t.get("avatarColor")),r,"avatarStyle"),m(e.authorText,o===""?n:`${n} (${o})`),m(e.timeText,t.get("time")),m(e.bodyText,t.get("text")),le(e.reactions,Array.isArray(a)?a:[],{key:zc,create:Ap,update:Op})}var Lp=`<form class="cloudcanvas-component cloudcanvas-component-card ${C.INPUT_BAR}"><input class="${C.INPUT_FIELD}" type="text" aria-label="Message" autocomplete="off"><button class="cloudcanvas-component-btn ${C.SEND}" type="submit">Send</button></form>`;function Cp(e,t){let r=h(e),n=e.querySelector(`.${C.INPUT_BAR}`),o=e.querySelector(`.${C.INPUT_FIELD}`);return t(n,"submit",a=>{a.preventDefault(),Sp(r,o.value)&&(o.value="")}),{field:o}}function Rp(e,t,r){b(e.field,"placeholder",k(t.get("placeholder")),r,"placeholder")}var $p=Object.freeze({name:Mc,html:Ep,keys:["author","handle","avatarColor","time","text","reactions"],bind:kp,render:_p}),Np=Object.freeze({name:fp,html:Lp,keys:["placeholder"],bind:Cp,render:Rp});function tn(){return I(),h.use({connect:Ke}),w($p)}function Pc(){return I(),w(Np)}function Ip(e,t={}){tn();let{replyTo:r,...n}=t,o=r?{connect:{connections:[r],strokeWidth:2,dashed:!0}}:{};return e.blit(N(Mc,ut({x:20,y:80,w:360,h:85,chrome:!1,author:"User",handle:"",avatarColor:"",time:"12:00 PM",text:"",reactions:[{emoji:"👍",count:1,reacted:!1},{emoji:"❤️",count:2,reacted:!1}],...o},n)))}var Mp="calendar-event",H=Object.freeze({ROOT:"cloudcanvas-event-card",HEADER:"cloudcanvas-event-header",TITLE:"cloudcanvas-event-title",BADGE:"cloudcanvas-event-badge",TIME:"cloudcanvas-event-time",ACTIONS:"cloudcanvas-event-actions",BUTTON:"cloudcanvas-event-btn",ACK:"cloudcanvas-event-ack",RESOLVE:"cloudcanvas-event-resolve"}),zp=Object.freeze(["critical","high","normal","info"]),Pp="alert:acknowledged",Dp="alert:resolved",Bp="normal";function jp(e){return zp.includes(e)?e:Bp}function Bc(e,t,r,n){we(e,t);let o=k(_(e).title);e.emit("announce",`${o} ${r}`),e.emit(n,{eventId:e.el.id,title:o})}function Fp(e){let t=_(e).severity==="critical";Bc(e,t?{status:"acknowledged",severity:"high"}:{status:"acknowledged"},"acknowledged",Pp)}function Up(e){Bc(e,{status:"resolved",severity:"info"},"resolved",Dp)}function Dc(e,t){return`<button class="cloudcanvas-component-btn ${H.BUTTON} ${e}" type="button">${t}</button>`}var Yp=`<div class="cloudcanvas-component cloudcanvas-component-card ${H.ROOT}"><div class="${H.HEADER}"><div class="${H.TITLE}"></div><span class="cloudcanvas-component-chip ${H.BADGE}"></span></div><div class="${H.TIME}"></div><div class="${H.ACTIONS}">${Dc(H.ACK,"Ack")}${Dc(H.RESOLVE,"Resolve")}</div></div>`;function Gp(e,t){let r=h(e),n=a=>e.querySelector(`.${a}`);t(n(H.ACK),"click",()=>Fp(r)),t(n(H.RESOLVE),"click",()=>Up(r));let o=n(H.BADGE);return{card:n(H.ROOT),titleText:p(n(H.TITLE)),badge:o,badgeText:p(o),timeText:p(n(H.TIME))}}function Hp(e,t,r){let n=jp(t.get("severity"));m(e.titleText,t.get("title")),m(e.timeText,t.get("time")),m(e.badgeText,t.get("status")),b(e.card,"data-severity",n,r,"severity"),b(e.badge,"data-severity",n,r,"badgeSeverity")}var Vp=Object.freeze({name:Mp,html:Yp,keys:["title","time","severity","status"],bind:Gp,render:Hp});function jc(){return I(),w(Vp)}var Wp="cloudcanvas-editable-input",Xp="edited",Kp=[".cloudcanvas-card-title",".cloudcanvas-sticky-title",".cloudcanvas-task-title",".cloudcanvas-telemetry-title",".cloudcanvas-flow-title",".cloudcanvas-media-title",".cloudcanvas-workspace-title-text"].join(", ");function qp(e,t){for(let r of e.el.querySelectorAll(t))if(r.closest("[data-blit]")===e.el)return r;return null}function Zp(e,t,r){W(e,t,r),e.emit(Xp,{key:t,value:r})}function Jp(e,t,r){let n=document.createElement("input");n.className=Wp,n.setAttribute("type","text"),n.setAttribute("aria-label",`Edit ${t}`);let o=_(e)[t];return n.value=o==null?r.textContent:String(o),n}function Qp(e,t,r="title"){if(!ie(e)||Jn(e)||!t?.parentNode)return null;let n=t.textContent,o=Jp(e,r,t);ze(e,o),t.hidden=!0,t.parentNode.insertBefore(o,t.nextSibling),o.focus(),o.select();let a=!0,c=i=>{a&&(a=!1,o.remove(),t.hidden=!1,i&&Zp(e,r,o.value.trim()||n),ye(e))};return o.addEventListener("keydown",i=>{i.key==="Enter"?(i.preventDefault(),c(!0)):i.key==="Escape"&&(i.stopPropagation(),c(!1))}),o.addEventListener("blur",()=>c(!0)),c}function Fc(e,t){let{targetKey:r="title",selector:n=Kp}=t&&typeof t=="object"?t:{},o=null,a=c=>{let i=qp(e,n);!i||!i.contains(c.target)||(c.stopPropagation(),o=Qp(e,i,r)??o)};return e.el.addEventListener("dblclick",a),()=>{e.el.removeEventListener("dblclick",a),o?.(!1)}}var Uc="drag:end",rn="resize:end";function Xt(e,t){return Math.round(e/t)*t}function Yc(e,t=24){let r=Xt(e.x,t),n=Xt(e.y,t);return(r!==e.x||n!==e.y)&&e.set({x:r,y:n}),{x:r,y:n}}function em(e,t=24,r=null){let{w:n,h:o}=e.size,a=Number.isFinite(r?.width)?r.width:n,c=Number.isFinite(r?.height)?r.height:o,i=Math.max(t,Xt(a,t)),s=Math.max(t,Xt(c,t));(i!==a||s!==c)&&e.set({w:i,h:s});let{x:l,y:u}=Yc(e,t);return{x:l,y:u,width:i,height:s}}function Gc(e,t){let{gridSize:r,enabled:n=!0}=t&&typeof t=="object"?t:{},o=Number(r)>0?Number(r):24,a=c=>{let i=c.detail?.payload;!n||c.target!==e.el||i?.cancelled||(c.type===rn?em(e,o,i):Yc(e,o))};return e.el.addEventListener(Uc,a),e.el.addEventListener(rn,a),()=>{e.el.removeEventListener(Uc,a),e.el.removeEventListener(rn,a)}}var tm=Object.freeze([Ka,Za,ec,Sc,Rc,$c,Ic,tn,Pc,jc]);function Hc(){let e=tm.map(t=>t().el.getAttribute("data-type"));return h.use({editable:Fc,snapToGrid:Gc}),e}y();ce();y();y();var rm=Object.freeze([{value:"",label:"None (default)"},{value:"0 4px 16px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.12), inset 0 -1px 0 rgba(0, 0, 0, 0.25)",label:"Raised"},{value:"inset 0 2px 4px rgba(0, 0, 0, 0.45), inset 0 -1px 0 rgba(255, 255, 255, 0.06)",label:"Inset (pressed)"},{value:"0 12px 32px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.12)",label:"Floating"}]),nm=Object.freeze([{value:"",label:"(default)"},{value:"400",label:"Regular (400)"},{value:"500",label:"Medium (500)"},{value:"600",label:"Semibold (600)"},{value:"700",label:"Bold (700)"}]),om=Object.freeze([{value:"",label:"(default)"},{value:'var(--cc-font, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif)',label:"System"},{value:'Georgia, "Times New Roman", serif',label:"Serif"},{value:"var(--cc-font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace)",label:"Monospace"}]),am=Object.freeze([{value:"",label:"(default)"},{value:"left",label:"Left"},{value:"center",label:"Center"},{value:"right",label:"Right"},{value:"justify",label:"Justify"}]),Vc=Object.freeze([{value:"start",label:"Start"},{value:"center",label:"Center"},{value:"end",label:"End"},{value:"stretch",label:"Stretch"}]),Kt=Object.freeze([Object.freeze({property:"color",label:"Text colour",control:"color",reflow:!1}),Object.freeze({property:"background-color",label:"Background",control:"color",reflow:!1}),Object.freeze({property:"border-radius",label:"Corner radius",control:"length",reflow:!1}),Object.freeze({property:"box-shadow",label:"Bevel / shadow",control:"select",options:rm,reflow:!1}),Object.freeze({property:"padding",label:"Padding",control:"length",reflow:!0}),Object.freeze({property:"margin",label:"Margin",control:"length",reflow:!0}),Object.freeze({property:"font-size",label:"Font size",control:"length",reflow:!0}),Object.freeze({property:"font-weight",label:"Font weight",control:"select",options:nm,reflow:!0}),Object.freeze({property:"font-family",label:"Font family",control:"select",options:om,reflow:!0}),Object.freeze({property:"text-align",label:"Text align",control:"select",options:am,reflow:!1}),Object.freeze({property:"align-self",label:"Align self",control:"presets",options:Vc,reflow:!0,flowOnly:!0}),Object.freeze({property:"justify-self",label:"Justify self",control:"presets",options:Vc,reflow:!0,flowOnly:!0})]),cm=new Map(Kt.map(e=>[e.property,e])),im=Object.freeze({radius:"border-radius",background:"background-color",shadow:"box-shadow"});function Wc(e){let t=im[e]??String(e).replace(/[A-Z]/g,n=>`-${n.toLowerCase()}`),r=cm.get(t);if(!r)throw new TypeError(`style: "${e}" is not a styleable property; expected one of `+Kt.map(n=>n.property).join(", "));return r}function Xc(e,t){if(typeof t=="number"&&Number.isFinite(t))return e.control==="length"?`${t}px`:String(t);if(typeof t=="string")return t.trim();throw new TypeError(`style: the value for "${e.property}" must be a string or a finite number`)}function nn(e){let t=g(e),r=t&&R(t);r&&(r.measure.add(t),v(r))}function Kc(e,t,r){let n=Wc(t),o=Xc(n,r),a=e.el.style;return o===""?a.removeProperty(n.property):a.setProperty(n.property,o),n.reflow&&nn(e.el),a.getPropertyValue(n.property)}function sm(e){if(e===!0)return[];if(!e||typeof e!="object"||Array.isArray(e))throw new TypeError("style: expected a {property: value} map");return Object.entries(e).map(([t,r])=>{let n=Wc(t);return[n,Xc(n,r)]})}function qc(e,t){let r;try{r=sm(t)}catch(o){throw e.el.removeAttribute("data-style"),o}let n=[];for(let[o,a]of r)a!==""&&(e.el.style.setProperty(o.property,a),n.push(o));return n.some(o=>o.reflow)&&nn(e.el),()=>{for(let o of n)e.el.style.removeProperty(o.property);n.some(o=>o.reflow)&&nn(e.el)}}var lm=Object.freeze(["text","number","checkbox","select"]),dm=2800,um=300;function fm(e,t){if(e.control==="number"){let n=Number(t);return Number.isFinite(n)?{value:n}:{error:`"${e.key}" must be a number`}}if(e.control==="checkbox")return{value:!!t};let r=t==null?"":String(t);return e.control==="select"&&!e.options.some(n=>n.value===r)?{error:`"${e.key}" is not one of the offered values`}:{value:r}}function Zc(e,t){let r=t&&typeof t=="object"?t:{},n={};for(let o of e.params){if(!Object.hasOwn(r,o.key)){if(o.required)return{valid:!1,error:`missing parameter "${o.key}"`};continue}let a=fm(o,r[o.key]);if(a.error)return{valid:!1,error:a.error};n[o.key]=a.value}return{valid:!0,params:n}}function pm(e,t){let r=typeof e?.key=="string"?e.key:"";if(r==="")throw new Error(`ActionRegistry: action "${t}" has a parameter with no key`);if(!lm.includes(e.control))throw new Error(`ActionRegistry: parameter "${r}" of "${t}" has an unknown control`);if(e.control==="select"&&!Array.isArray(e.options))throw new Error(`ActionRegistry: select parameter "${r}" of "${t}" needs options`);return Object.freeze({key:r,label:e.label||r,control:e.control,required:e.required!==!1,options:e.control==="select"?Object.freeze([...e.options]):null,placeholder:e.placeholder||""})}var on=class{constructor(){this._definitions=new Map}register(t,r){if(typeof t!="string"||t==="")throw new Error("ActionRegistry.register: type must be a non-empty string");if(typeof r?.run!="function")throw new Error(`ActionRegistry.register: "${t}" requires a run function`);if(this._definitions.has(t))throw new Error(`ActionRegistry.register: "${t}" is already registered`);let n=Array.isArray(r.params)?r.params:[],o=Object.freeze({type:t,label:r.label||t,params:Object.freeze(n.map(a=>pm(a,t))),run:r.run});return this._definitions.set(t,o),o}has(t){return this._definitions.has(t)}get(t){return this._definitions.get(t)}unregister(t){return this._definitions.delete(t)}list(){return Array.from(this._definitions.values())}describe(t){return this._definitions.get(t)?.params??[]}validate(t,r){let n=this._definitions.get(t);return n?Zc(n,r):{valid:!1,error:`unknown action type "${t}"`}}run(t,r,n,o={}){let a=this._definitions.get(t);if(!a)throw new TypeError(`ActionRegistry.run: unknown action type "${t}"`);let c=Zc(a,n);if(!c.valid)throw new TypeError(`ActionRegistry.run: ${c.error}`);return a.run(r,c.params,o)}},mm=Object.freeze(Kt.map(e=>Object.freeze({value:e.property,label:e.label}))),hm=Object.freeze([{value:"toggle",label:"Toggle"},{value:"hide",label:"Hide"},{value:"show",label:"Show"}]),gm=Object.freeze([{value:"info",label:"Info"},{value:"success",label:"Success"},{value:"warning",label:"Warning"}]);function qt(e,t){return(ie(e)?_(e)[t]:e.spec.fill?.[t])??""}function bm(e){return e==="html"||e==="__proto__"||e==="constructor"||e==="prototype"||e.startsWith("cc:")}function Jc(e,t){let r=Object.keys(t).find(bm);if(r!==void 0)throw new TypeError(`reactions: the content key "${r}" is reserved`);return ie(e)?we(e,t):e.set({fill:t})}function xm(e,{mode:t}){let r=e.el.style.getPropertyValue("visibility")==="hidden",n=t==="hide"||t!=="show"&&!r;return n?e.el.style.setProperty("visibility","hidden"):e.el.style.removeProperty("visibility"),n}function vm(e,{key:t="count",step:r}){let n=t||"count",o=(Number(qt(e,n))||0)+(Number.isFinite(r)?r:1),a={[n]:ie(e)?o:String(o)},c=String(qt(e,"title"));return n!=="title"&&c.includes(":")&&(a.title=`${c.split(":")[0].trim()}: ${o}`),Jc(e,a),o}function ym(e,t,r="info"){if(typeof document>"u")return null;L("toast",fc);let n=e?.el.querySelector(":scope > [data-blit-overlay]")??document.body,o=n.querySelector(":scope > .cloudcanvas-toasts");o||(o=n.appendChild(document.createElement("div")),o.className="cloudcanvas-toasts",o.setAttribute("role","status"));let a=o.appendChild(document.createElement("div"));return a.className=`cloudcanvas-toast cloudcanvas-toast-${r}`,a.textContent=t,requestAnimationFrame(()=>a.classList.add("is-shown")),setTimeout(()=>{a.classList.remove("is-shown"),setTimeout(()=>a.remove(),um)},dm),a}function wm(e,t){return e.blits.find(r=>qt(r,"title")===t||qt(r,"name")===t)??null}function Qc(e=Zt){return e.has("set-content")||(e.register("set-content",{label:"Set content",params:[{key:"key",label:"Content key",control:"text",placeholder:"title"},{key:"value",label:"Value",control:"text"}],run:(t,{key:r,value:n})=>Jc(t,{[r]:n})}),e.register("set-style",{label:"Set style",params:[{key:"property",label:"Property",control:"select",options:mm},{key:"value",label:"CSS value",control:"text",placeholder:"e.g. #ff0000"}],run:(t,{property:r,value:n})=>Kc(t,r,n)}),e.register("toggle-visibility",{label:"Toggle visibility",params:[{key:"mode",label:"Mode",control:"select",options:hm,required:!1}],run:xm}),e.register("focus",{label:"Focus (zoom to)",params:[{key:"promote",label:"Zoom in",control:"checkbox",required:!1}],run:(t,{promote:r},{app:n})=>Be(n,t,{promote:!!r})}),e.register("increment-counter",{label:"Increment counter",params:[{key:"key",label:"Content key",control:"text",placeholder:"count"},{key:"step",label:"Step",control:"number",required:!1}],run:vm}),e.register("notify",{label:"Show notification",params:[{key:"message",label:"Message",control:"text",placeholder:"Action completed successfully"},{key:"variant",label:"Variant",control:"select",options:gm,required:!1}],run:(t,{message:r,variant:n},{app:o})=>!!ym(o,r||"Notification",n||"info")}),e.register("navigate-page",{label:"Navigate to page",params:[{key:"page",label:"Page name",control:"text",placeholder:"index.html"}],run:(t,{page:r},{app:n})=>Be(n,wm(n,r.trim())??t)})),e}var Zt=new on;var Tm=z("reactions"),ti=Object.freeze(["press","select","drag:start","drag:end","resize:start","resize:end","edit","action","focus:change"]),Sm=Object.freeze({press:"click"}),Em=new Set(ti);function Am(){return`rx_${Math.random().toString(36).slice(2,10)}`}var an=class{constructor(t=Zt){this.registry=t,this._bindings=new Map}add(t){let{id:r,source:n,signal:o,action:a={}}=t&&typeof t=="object"?t:{};if(typeof n!="string"||n==="")throw new TypeError("reactions.add: a source is required");if(!Em.has(o))throw new TypeError(`reactions.add: "${o}" is not a signal`);if(typeof a?.target!="string"||a.target==="")throw new TypeError("reactions.add: an action.target is required");let c=this.registry.validate(a.type,a.params);if(!c.valid)throw new TypeError(`reactions.add: ${c.error}`);let i={id:typeof r=="string"&&r?r:Am(),source:n,signal:o,action:{type:a.type,target:a.target,params:c.params}};return this._bindings.set(i.id,i),i}remove(t){return this._bindings.delete(t)}get(t){return this._bindings.get(t)}all(){return Array.from(this._bindings.values())}forSource(t){return this.all().filter(r=>r.source===t)}matching(t,r){return this.all().filter(n=>n.source===t&&n.signal===r)}references(t){return this.all().some(r=>r.source===t||r.action.target===t)}prune(t){let r=0;for(let[n,o]of this._bindings)t(o.source)&&t(o.action.target)||(this._bindings.delete(n),r+=1);return r}clear(){this._bindings.clear()}toJSON(){return this.all().map(({id:t,source:r,signal:n,action:o})=>({id:t,source:r,signal:n,action:{type:o.type,target:o.target,params:{...o.params}}}))}load(t,{exists:r,warn:n}={}){this.clear();let o=[],a=c=>{o.push(c),n?.(c)};for(let c of Array.isArray(t)?t:[]){let i=r?[c?.source,c?.action?.target].find(s=>s&&!r(s)):void 0;if(i){a(`reaction skipped: blit "${i}" is gone`);continue}try{this.add(c)}catch(s){a(`reaction skipped: ${s.message}`)}}return o}},ei=new WeakMap;function cn(e){let t=ei.get(e.el);return t||(t=new an,ei.set(e.el,t)),t}function Om(e){let t=e.detail?.source;if(t?.el)return t;let r=e.target?.closest?.("[data-blit]");return r?g(r)?.handle??null:null}function km(e,t,r,n,o){let a=e.find(r.action.target);if(a)try{t.registry.run(r.action.type,a,r.action.params,{app:e,source:n,target:a,event:o})}catch(c){Tm.error(`reaction "${r.id}" (${r.action.type}) failed`,c)}}function ri(e,t,r){Oe(e,r,"reactions");let n=cn(e);n.registry===Zt&&Qc();let o=ti.map(a=>te(e.el,[Sm[a]??a],c=>{if(a==="select"&&c.detail?.payload===!1)return;let i=Om(c);if(!(!i||i===e||!i.el.id))for(let s of n.matching(i.el.id,a))km(e,n,s,i,c)}));return()=>{for(let a of o)a()}}var _m="cloudcanvas-live-region",Lm="position:absolute;width:1px;height:1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0;",Cm=" ";function Rm(e){if(typeof document>"u"||!e)return null;let t=document.createElement("div");return t.className=_m,t.setAttribute("role","status"),t.setAttribute("aria-live","polite"),t.setAttribute("aria-atomic","true"),t.setAttribute("style",Lm),e.appendChild(t),t}function je(e,t){if(!e)return!1;let r=t==null?"":String(t).trim();return r===""?!1:(e.textContent=e.textContent===r?r+Cm:r,!0)}function ni(e){return Ht(e)||e.id||"item"}function $m(e,t){let r=!1,n=()=>{r=!1,t.querySelector(".is-focused")||je(e,"Focus cleared")};return o=>{let{payload:a}=o.detail??{},c=ni(o.target);o.type==="announce"?je(e,a):o.type==="children:load"?je(e,`${a?.length??0} items loaded in ${c}`):o.type==="children:error"?je(e,`Failed to load ${c}`):o.type==="edit"?je(e,a?`Editing ${c}`:`Finished editing ${c}`):a?je(e,`Focused ${c}`):r||(r=!0,queueMicrotask(n))}}function oi(e,t,r){Oe(e,r,"announce"),L("announce",nc);let n=e.el,o=Rm(n),a=te(n,["focus:change","edit","announce","children:load","children:error"],$m(o,n)),c=e.root.el,i=e.tick(()=>{e.root.el!==c&&(c=e.root.el,je(o,c===n?"Viewing the whole canvas":`Viewing ${ni(c)}`))},"read");return()=>{a(),i(),o?.remove()}}y();y();var sn="http://www.w3.org/2000/svg",Je="cursor-focus",Qe="cursor-selected",et="cursor-activated",Nm=Object.freeze([Je,Qe,et]),ai="cloudcanvas-cursor-layer",Im="var(--cc-cursor-focus, var(--cc-focus, #833446))",Mm="var(--cc-cursor-selected, #38bdf8)",zm="var(--cc-cursor-activated, #34d399)",Pm="var(--cc-cursor-label, var(--cc-text, #e2e8f0))",si=-1,Dm=Object.freeze({width:800,height:600,left:0,top:0}),Bm="position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;overflow:visible;",jm=Object.freeze({[Je]:Object.freeze({name:Je,color:Im,padding:8,label:""}),[Qe]:Object.freeze({name:Qe,color:Mm,padding:6}),[et]:Object.freeze({name:et,color:zm,padding:4})});function Fm(e){if(!e||typeof document>"u")return null;let t=e.querySelector(`svg.${ai}`);if(t)return t;let r=document.createElementNS(sn,"svg");return r.setAttribute("class",ai),r.setAttribute("style",Bm),r.setAttribute("aria-hidden","true"),e.appendChild(r),r}function Um(e){let{x:t,y:r,w:n,h:o}=e.bounds;return{minX:t,minY:r,maxX:t+n,maxY:r+o,width:n,height:o}}function li(e,t={}){let r=t.hostRect||Dm,n=t.viewport,o=Um(e);if(!n||typeof n.canvasToScreen!="function")return o;let a=[[o.minX,o.minY],[o.maxX,o.minY],[o.minX,o.maxY],[o.maxX,o.maxY]].map(([s,l])=>n.canvasToScreen(s,l,r)).filter(Boolean);if(a.length===0)return null;let c=a.map(s=>s.x-(r.left||0)),i=a.map(s=>s.y-(r.top||0));return{minX:Math.min(...c),minY:Math.min(...i),maxX:Math.max(...c),maxY:Math.max(...i)}}function Ym(e,t={}){if(!e||e.active===!1)return!1;let r=e.element??e.el??null;if(r&&(r.isConnected===!1||r.closest?.("[hidden]")))return!1;let n=t.participates;return!(typeof n=="function"&&!n(e))}function Gm(e,t){return{layer:e.layer||null,color:G(e.color,t.color),padding:T(e.padding!==void 0?e.padding:t.padding,8),label:e.label!==void 0?e.label:t.label||"",target:null,_group:null,_shape:null,_drawnTarget:void 0,_drawnVersion:si,_visible:!1}}var Hm={setTarget(e){let t=e||null;return t===this.target?!1:(this.target=t,!0)},setLayer(e){let t=e||null;return t===this.layer?this.layer:(this.layer=t,this._reset(),this.layer)},visibleTarget(e={}){return Ym(this.target,e)?this.target:null},renderCursor(e){if(!this.layer||!e||!e.context)return!1;let t=this.visibleTarget(e.context);if(!this._changed(t,e))return!1;if(this._drawnTarget=t,this._drawnVersion=e.viewportVersion,!t)return this._setVisible(!1);let r=li(t,e.context);return r?(this.draw(this.group(),r,e.context),this._setVisible(!0),!0):this._setVisible(!1)},_changed(e,t){return this._drawnTarget!==e||this._drawnVersion!==t.viewportVersion?!0:!!(e&&typeof t.isDirty=="function"&&t.isDirty(e))},group(){if(this._group)return this._group;let e=document.createElementNS(sn,"g");return e.setAttribute("data-cursor",this.name),this.layer.appendChild(e),this._group=e,e},shape(e,t={}){if(this._shape)return this._shape;let r=document.createElementNS(sn,e);for(let[n,o]of Object.entries(t))r.setAttribute(n,o);return this.group().appendChild(r),this._shape=r,r},_setVisible(e){return!this._group||this._visible===e?!1:(this._group.setAttribute("display",e?"inline":"none"),this._visible=e,!0)},resolveLabel(){if(this.label===null)return"";if(this.label)return this.label;let e=this.target?.el??this.target?.element??null;return e?Ht(e):""},_reset(){this._group=null,this._shape=null,this._drawnTarget=void 0,this._drawnVersion=si,this._visible=!1},onDetach(){this._group&&this._group.remove(),this._reset()}};function Vm(e,t,r){let n=e.minX-t,o=e.minY-t,a=e.maxX+t,c=e.maxY+t;return[`M ${n} ${o+r} L ${n} ${o} L ${n+r} ${o}`,`M ${a-r} ${o} L ${a} ${o} L ${a} ${o+r}`,`M ${a} ${c-r} L ${a} ${c} L ${a-r} ${c}`,`M ${n+r} ${c} L ${n} ${c} L ${n} ${c-r}`].join(" ")}var Wm=Object.freeze({[Je]:{extra:e=>({showFrustum:e.showFrustum!==void 0?!!e.showFrustum:!0,labelColor:G(e.labelColor,Pm)}),methods:{draw(e,t,r){e.innerHTML=this.frustum(t,r)+oa(t,{color:this.color,labelColor:this.labelColor,label:this.resolveLabel(),padding:this.padding})},frustum(e,t){if(!this.showFrustum)return"";let r=this.target?this.target.parent:null;if(!r)return"";let n=li(r,t);return n?.maxX-n?.minX>0?na(n,e,{stroke:this.color}):""}}},[Qe]:{extra:()=>({}),methods:{draw(e,t){let r=this.shape("rect",{class:"cloudcanvas-cursor-selected",fill:"none",rx:6,"stroke-width":2,"stroke-dasharray":"3,3"});r.setAttribute("stroke",this.color),r.setAttribute("x",(t.minX-this.padding).toFixed(1)),r.setAttribute("y",(t.minY-this.padding).toFixed(1)),r.setAttribute("width",(t.maxX-t.minX+this.padding*2).toFixed(1)),r.setAttribute("height",(t.maxY-t.minY+this.padding*2).toFixed(1))}}},[et]:{extra:e=>({armLength:T(e.armLength,12)}),methods:{draw(e,t){let r=this.shape("path",{class:"cloudcanvas-cursor-activated",fill:"none","stroke-width":2,"stroke-linecap":"round"});r.setAttribute("stroke",this.color),r.setAttribute("d",Vm(t,this.padding,this.armLength))}}}});function Xm(e,t){let r=Wm[e],n=Object.assign(Object.create(Hm),r.methods);return Object.assign(n,{name:e},Gm(t,jm[e]),r.extra(t))}var ci=Object.freeze({select:e=>[Qe,!!e],"focus:change":e=>[Je,!!e],activate:()=>[et,!0],deactivate:()=>[et,!1]});function ii(e){let{x:t,y:r,w:n,h:o}=e.bounds;return`${t},${r},${n},${o}`}function Km(e){return{canvasToScreen:(t,r,n={})=>{if(!e.is3d)return{x:t*e.scale+e.x+(n.left||0),y:r*e.scale+e.y+(n.top||0)};let o=e.project(t,r,n);return o&&{x:o.x+(n.left||0),y:o.y+(n.top||0)}}}}function qm(e,t,r){let n={context:t,viewportVersion:r,isDirty:o=>ii(o)!==e._drawnKey};e.renderCursor(n)&&(e._drawnKey=e._drawnTarget?ii(e._drawnTarget):void 0)}function Zm(e,t,r){let n=Fm(r.overlay),o=Nm.map(d=>Xm(d,{...e.options[d]||{},layer:n})),a=new Map(o.map(d=>[d.name,d])),c=Km(r.camera),i=0,s=d=>{let f=g(d.target)?.handle;if(!f||f.el===r.host)return;let[x,O]=ci[d.type](d.detail?d.detail.payload:null),M=a.get(x);O?M.setTarget(f):M.target===f&&M.setTarget(null),v(r)},l=(d,f)=>{let x=Array.from(r.host.querySelectorAll(f)).pop(),O=x&&g(x)?.handle;O&&a.get(d).setTarget(O)};l(Je,".is-focused"),l(Qe,".is-selected");let u=Object.keys(ci).map(d=>Jm(r.host,d,s));return u.push(t.tick(d=>{d.cameraMoved&&(i+=1);let f={hostRect:d.hostRect,viewport:c};for(let x of o)qm(x,f,i)},"write")),()=>{for(let d of u)d();for(let d of o)d.onDetach()}}function Jm(e,t,r){return e.addEventListener(t,r),()=>e.removeEventListener(t,r)}var di=X({init:e=>({options:e}),mount:Zm});var Qm="cloudcanvas-grab-handle",eh="data-cc-grab",th="data-drag-handle",fi="is-dragging";function rh(e={}){return{dragging:!1,dragOffset:{x:0,y:0},_downX:null,_downY:null,_translating:!1,handle:typeof e.handle=="boolean"?e.handle:null}}function nh(e,t,r,n){if(Ut(r?r.target:null))return!1;e.dragging=!0,e._translating=!1,e._downX=me(r?.clientX),e._downY=me(r?.clientY),t.el&&t.el.classList&&t.el.classList.add(fi);let o=n.point(r);return e.dragOffset={x:o.x-t.x,y:o.y-t.y},!0}function oh(e,t,r,n){if(!e.dragging||!e._translating&&!Yt(e,r))return;e._translating||(e._translating=!0,t.emit("drag:start",{x:t.x,y:t.y}));let o=n.point(r);t.set({x:o.x-e.dragOffset.x,y:o.y-e.dragOffset.y})}function ah(e,t){let r=e._translating;return e._downX=null,e._downY=null,e._translating=!1,e.dragging&&(e.dragging=!1,t.el&&t.el.classList&&t.el.classList.remove(fi)),r}function ch(e,t){return e.emit("drag:end",{x:e.x,y:e.y,cancelled:t===void 0}),!0}function ui(e,t,r){return ah(e,t)?ch(t,r):!1}function ih(e,t){let r=t?.closest?.("[data-selectable-text]");return r===e.el&&r.getAttribute("data-selectable-text")!=="false"&&!t.closest(`[${th}]`)}function sh(e,t){if(L("drag",ac),e.handle===!1)return;let r=document.createElement("div");return r.className=Qm,r.setAttribute("aria-hidden","true"),e.handle===!0&&r.setAttribute(eh,"always"),t.el.appendChild(r),()=>r.remove()}var pi=X({init:rh,press:(e,t,r,n)=>!ih(t,r?.target)&&nh(e,t,r,n),move:oh,release:ui,detach:(e,t)=>ui(e,t),mount:sh});y();y();var lh=40,dh=4,mi=1.2,hi=24,uh=200,fh="application",ph="canvas",mh="Interactive canvas";function xi(e){for(let t of Object.values(e))t&&typeof t=="object"&&xi(t);return Object.freeze(e)}var gi=xi({host:{ArrowLeft:{action:"pan",dx:-1,dy:0},ArrowRight:{action:"pan",dx:1,dy:0},ArrowUp:{action:"pan",dx:0,dy:-1},ArrowDown:{action:"pan",dx:0,dy:1},"+":{action:"zoom",direction:1},"=":{action:"zoom",direction:1},"-":{action:"zoom",direction:-1},_:{action:"zoom",direction:-1},0:{action:"reset"},Enter:{action:"enter-blits"},Escape:{action:"back"},Home:{action:"unfocus"}},blit:{ArrowDown:{action:"step",delta:1},ArrowRight:{action:"step",delta:1},ArrowUp:{action:"step",delta:-1},ArrowLeft:{action:"step",delta:-1},Enter:{action:"focus"}," ":{action:"act"},Escape:{action:"exit"}}}),hh=new Set(["INPUT","TEXTAREA","SELECT","OPTION","BUTTON","SUMMARY"]);function gh(e){return!e||typeof e!="object"?!1:e.isContentEditable===!0||hh.has(e.tagName)}function bh(e,t=mh){let r=[],n=[["role",fh],["aria-roledescription",ph],["aria-label",t]];for(let[o,a]of n)!e||typeof e.setAttribute!="function"||e.hasAttribute?.(o)||(e.setAttribute(o,a),r.push(o));return r}function xh(e,t){for(let r of t??[])e.removeAttribute(r)}function vh(e,t,r){return{host:e,root:t,camera:t.camera,wake:()=>v(t),...r}}function yh(e,t,r){if(!t||gh(t.target))return!1;let n=r.targetOf(t),o=(n?gi.blit:gi.host)[t.key];if(!o)return!1;let a=n?Th(e,o,n,t,r):wh(e,o,t,r);return a&&typeof t.preventDefault=="function"&&t.preventDefault(),a}function wh(e,t,r,n){let{camera:o,actions:a}=n;if(t.action==="pan"){let c=lh*(r.shiftKey===!0?dh:1);o.panBy(t.dx*c,t.dy*c)}else if(t.action==="zoom"){let c=n.root.hostRect;o.zoomAt(t.direction>0?mi:1/mi,c.width/2,c.height/2,c)}else{if(t.action==="enter-blits")return Eh(e,n);if(typeof a[t.action]=="function")a[t.action]();else return!1}return n.wake(),!0}function Th(e,t,r,n,o){switch(t.action){case"step":return Oh(e,r,t.delta,o);case"focus":return o.actions.focus(r),!0;case"act":return o.actions.act(r,n)?(typeof n.stopPropagation=="function"&&n.stopPropagation(),!0):!1;case"exit":return Ah(e,o);default:return!1}}function Sh(e){return e.sort((t,r)=>t.bounds.minY!==r.bounds.minY?t.bounds.minY-r.bounds.minY:t.bounds.minX!==r.bounds.minX?t.bounds.minX-r.bounds.minX:t.id<r.id?-1:1),e.map(t=>t.target)}function Eh(e,t){let r=vi(e,t);if(r.length===0)return!1;let n=t.current();return yi(e,n&&r.includes(n)?n:r[0],t)}function Ah(e,t){return e.current=null,!t.host||typeof t.host.focus!="function"?!1:(t.host.focus({preventScroll:!0}),!0)}function Oh(e,t,r,n){let o=e.order?.includes(t)?e.order:vi(e,n);if(o.length===0)return!1;let a=o.indexOf(t);return yi(e,a<0?o[0]:o[(a+r+o.length)%o.length],n)}function vi(e,t){return e.order=t.order(),e.order}function yi(e,t,r){let n=t?r.elementOf(t):null;return!n||typeof n.focus!="function"?!1:(n.hasAttribute("tabindex")||(n.setAttribute("tabindex","-1"),e.tabbed?.add(n)),n.focus({preventScroll:!0}),e.current=t,_h(r,r.boundsOf(t)),!0)}function kh(e,t,r,n){return e>=r&&t<=n?0:t-e>n-r||e<r?r-e:n-t}function _h(e,t){if(!t)return!1;let{camera:r}=e,n=e.root.hostRect,o=(i,s,l,u,d)=>kh(i*r.scale+l+u-hi,s*r.scale+l+u+hi,l,l+(d||0)),a=o(t.minX,t.maxX,n.left||0,r.x,n.width),c=o(t.minY,t.maxY,n.top||0,r.y,n.height);return a===0&&c===0?!1:(typeof r.animateTo=="function"?r.animateTo(r.x+a,r.y+c,r.scale,{duration:uh}):r.panBy(a,c),e.wake(),!0)}function Lh(e,t,r){let n=Object.assign(r.state??{},{current:null,order:[],tabbed:new Set});n.tabindexAdded=r.tabStop!==!1&&!e.hasAttribute("tabindex"),n.tabindexAdded&&e.setAttribute("tabindex","0"),n.aria=bh(e,r.label);let o=vh(e,t,r.hooks),a=te(e,["keydown"],c=>yh(n,c,o));return()=>{a(),n.tabindexAdded&&e.removeAttribute("tabindex"),xh(e,n.aria);for(let c of n.tabbed)c.removeAttribute("tabindex")}}function bi(e){let{x:t,y:r,w:n,h:o}=g(e).handle.bounds;return{minX:t,minY:r,maxX:t+n,maxY:r+o}}function Ch(e){let t=e.el,r=(n,o)=>g(n).handle.emit("action",{key:o});return{targetOf(n){let o=n.target&&typeof n.target.closest=="function"?n.target.closest(`[${A}]`):null;return o&&o!==t?o:null},order:()=>Sh(Array.from(t.querySelectorAll(`[${A}]`)).filter(n=>!n.closest("[hidden]")).map(n=>({target:n,bounds:bi(n),id:n.id}))),elementOf:n=>n,boundsOf:bi,current:()=>t.querySelector(".is-focused"),actions:{focus:n=>r(n,"Enter"),act:n=>r(n," ").defaultPrevented,reset:()=>e.view(),back:()=>{e.root.el!==t&&(e.root=e.root.parent),e.view()},unfocus:()=>{e.root=null,e.view()}}}}function wi(e,t,r){let{label:n,tabStop:o}=t&&typeof t=="object"?t:{};return Lh(e.el,Oe(e,r,"keyboard"),{label:n,tabStop:o,hooks:Ch(e)})}y();y();y();y();y();y();function Ti(e,t=!1){let r=e.el;if(e.anchor||!r.parentNode)return!1;let n=R(e);if(n)for(let a of[r,...r.querySelectorAll(`[${A}]`)])He(n,a);t||e.traits?.(e,!1);let o=r.ownerDocument.createComment(`blit ${r.id||""}`);return r.parentNode.insertBefore(o,r),r.parentNode.removeChild(r),e.anchor=o,ht(o,e),!0}function ln(e,t=!1){let r=e.anchor;return!r||(e.anchor=null,ht(r,null),!r.parentNode)?!1:(r.parentNode.insertBefore(e.el,r),r.parentNode.removeChild(r),t||e.traits?.(e,!0),!0)}var Qt=Object.freeze({FREE:"free",ROW:"row",COLUMN:"column",GRID:"grid"}),Si=new Set(Object.values(Qt)),Ei=Object.freeze({row:"is-layout-row",column:"is-layout-column",grid:"is-layout-grid"}),dn="is-flow-child",Ai="--cc-layout-gap",ki="cc-populated",be=new WeakMap,Jt=new WeakMap;function tt(e){return!!e&&e!==Qt.FREE}function Rh(e){if(e==null||e===!0)return Qt.FREE;if(!Si.has(e))throw new TypeError(`layout: unknown mode "${e}"; expected one of ${Array.from(Si).join(", ")}`);return e}function $h(e,{height:t,populated:r,flow:n}){e.style.minHeight=r&&!n?`${t}px`:"",e.classList.toggle(ki,r)}function er(e){return e.root?e.root.plane:Le(e.el)}function ft(e,t){let r=e.el;if(!tt(be.get($(r))))return Ge(e);let n=g(r),{w:o,h:a}=n;return o!==null&&(t.first||t.changed.has("w"))&&(r.style.width=`${o}px`),a!==null&&(t.first||t.changed.has("h"))&&(r.style.height=`${a}px`),n.heldPort?.inFlow&&n.heldPort(e,{...t,flow:!0}),!1}function _i(e){return e.port===ft?!1:(e.heldPort=e.port,e.port=ft,!0)}function Li(e,t){return e.fx=null,e.fy=null,e.port!==ft?!1:(e.port=e.heldPort??null,e.heldPort=null,St(e.el),e.changed.add("x"),t&&(t.dirty.add(e),v(t)),!0)}function Ci(e,t){let r=e.el;r.classList.contains(dn)!==t&&(r.classList.toggle(dn,t),t&&(r.style.transform=""),St(r))}function Ri(e,t,r){t?_i(e):Li(e,r),Ci(e,t)}function tr(e){let t=er(g(e));return Array.from(t.querySelectorAll("[data-blit]")).filter(r=>$(r)===e).map(g).filter(Boolean)}function Nh(e){let t=0,r=!1;for(let n of tr(e))!n.el.isConnected||n.el.hidden||(r=!0,t=Math.max(t,n.y+_e(n).h));return{height:Math.ceil(t),populated:r,flow:tt(be.get(e))}}function Ih(e,t){for(let r of t.dirty){let n=$(r.el),o=e.parentOf.get(r.el);o!==n&&(o&&e.invalidated.add(o),e.parentOf.set(r.el,n)),be.has(n)&&e.invalidated.add(n);let a=tt(be.get(n));a&&_i(r),(a||r.port===ft)&&e.flowSync.push([r,a])}for(let r of e.invalidated)be.has(r)&&r.isConnected&&!g(r).root&&e.wells.push([r,Nh(r)]);e.invalidated.clear(),zh(e,t)}function Mh(e){let t=[];for(let r of tr(e)){let n=r.el;!n.isConnected||n.hidden||!n.classList.contains(dn)||(r.fx=Number(n.offsetLeft)||0,r.fy=Number(n.offsetTop)||0,t.push(r.fx,r.fy,r.mw,r.mh))}return t.join()}function zh(e,t){for(let r of e.containers){if(!tt(be.get(r))||!r.isConnected)continue;let n=Mh(r);if(e.boxes.get(r)===n)continue;e.boxes.set(r,n);let o=g(r);o.root||t.measure.add(o),v(t)}}function Ph(e,t){for(let[r,n]of e.flowSync)n||Li(r,t),Ci(r,n);e.flowSync.length>0&&v(t),e.flowSync.length=0;for(let[r,n]of e.wells){let o=e.applied.get(r);if(o&&o.height===n.height&&o.populated===n.populated&&o.flow===n.flow)continue;e.applied.set(r,n);let a=g(r);$h(er(a),n),t.measure.add(a),v(t)}e.wells.length=0}function Dh(e){let t=Jt.get(e);if(t)return t;t={count:0,invalidated:new Set,parentOf:new WeakMap,applied:new WeakMap,flowSync:[],wells:[],offs:[],containers:new Set,boxes:new WeakMap};let r=g(e.host).handle;return t.offs.push(r.tick(()=>Ih(t,e),"read"),r.tick(()=>Ph(t,e),"write")),Jt.set(e,t),L("layout",ic),ct({flow:ft}),t}function $i(e,t){for(let r of Object.values(Ei))e.classList.remove(r);tt(t)&&e.classList.add(Ei[t])}function Ni(e,t,r=R(g(e.el))){let n;try{n=Rh(t)}catch(i){throw e.el.removeAttribute("data-layout"),i}if(!r)throw new TypeError("layout: a potential blit has no root");let o=Dh(r),a=er(g(e.el));o.count+=1,o.containers.add(e.el),be.set(e.el,n),$i(a,n);for(let i of tr(e.el))Ri(i,tt(n),r);Oi(e);let c=e.on("remove",i=>{i.detail?.source!==e&&Oi(e)});return()=>{c(),Bh(e,r,o,a)}}function Bh(e,t,r,n){be.delete(e.el),r.containers.delete(e.el),r.boxes.delete(e.el),$i(n,Qt.FREE);for(let o of tr(e.el))Ri(o,!1,t);if(n.style.minHeight="",n.classList.remove(ki),r.applied.delete(e.el),r.count-=1,!(r.count>0)){for(let o of r.offs)o();Jt.delete(t)}}function Ii(e,t){let r=er(g(e.el)),n=t===null||t===!0?NaN:Number(t);if(!(!Number.isFinite(n)||n<0))return r.style.setProperty(Ai,`${n}px`),()=>r.style.removeProperty(Ai)}function Oi(e){let t=R(g(e.el)),r=t&&Jt.get(t);return!r||!be.has(e.el)?!1:(r.invalidated.add(e.el),v(t),!0)}y();y();y();ce();var jh=z("motion"),un=Object.freeze({linear:e=>e,"ease-out-cubic":e=>1-Math.pow(1-e,3),"ease-in-out":e=>e<.5?4*e*e*e:1-Math.pow(-2*e+2,3)/2}),Fh="ease-out-cubic",fn="cc-moving",Mi="(prefers-reduced-motion: reduce)";function Uh(e){return typeof e=="function"?e:Object.hasOwn(un,e)?un[e]:un[Fh]}function Yh(e,t,r){return e===t?t:e<=0||t<=0?e+(t-e)*r:e*Math.pow(t/e,r)}var zi=null;function Gh(){let e={matches:!1,query:null,onChange:null};if(typeof globalThis.matchMedia!="function")return e;try{e.query=globalThis.matchMedia(Mi)}catch(r){return jh.debug(`matchMedia rejected "${Mi}"`,r),e}let t=e.query;return t&&(e.matches=!!t.matches,e.onChange=r=>{e.matches=!!(r&&"matches"in r?r.matches:t.matches)},typeof t.addEventListener=="function"?t.addEventListener("change",e.onChange):typeof t.addListener=="function"&&t.addListener(e.onChange)),e}function Pi(){return zi??=Gh(),zi.matches}var rr=class extends Re{constructor(t){super(t),this.animation=null,this.onWake=null}_wake(){typeof this.onWake=="function"&&this.onWake()}panBy(t,r){this.stopAnimation(),super.panBy(t,r),this._wake()}panTo(t,r){this.stopAnimation(),super.panTo(t,r),this._wake()}setZoom(t){this.stopAnimation(),super.setZoom(t),this._wake()}zoomAt(t,r,n,o){this.stopAnimation(),super.zoomAt(t,r,n,o),this._wake()}fit(t,r,n={}){if(n.immediate){let c=super.fit(t,r,n);return this.stopAnimation(),this._wake(),c}let o=this.fitTarget(t,r,n),a=n.duration!==void 0?Number(n.duration):400;return this.animateTo(o.x,o.y,o.scale,{duration:a,easing:n.easing}),o}animateTo(t,r,n,o={}){let a=typeof o.onComplete=="function"?o.onComplete:null;if(Pi()){this.animation=null,this.x=Number(t),this.y=Number(r),this.scale=Number(n),a&&a(),this._wake();return}this.animation={startX:this.x,startY:this.y,startScale:this.scale,targetX:t,targetY:r,targetScale:n,duration:o.duration||400,easing:Uh(o.easing),elapsed:0,onComplete:a},this._wake()}stopAnimation(){this.animation=null}get isAnimating(){return!!this.animation}update(t=16){let r=this.animation;if(!r)return;r.elapsed+=t;let n=Math.min(1,r.elapsed/r.duration);if(n>=1){this.x=r.targetX,this.y=r.targetY,this.scale=r.targetScale,this.animation=null,r.onComplete&&r.onComplete();return}let o=r.easing(n);this.x=r.startX+(r.targetX-r.startX)*o,this.y=r.startY+(r.targetY-r.startY)*o,this.scale=Yh(r.startScale,r.targetScale,o)}screenToCanvas(t,r,n={}){let[o,a]=[n.left||0,n.top||0];return this.is3d?this.unproject(t-o,r-a,n):{x:(t-o-this.x)/this.scale,y:(r-a-this.y)/this.scale}}canvasToScreen(t,r,n={}){let[o,a]=[n.left||0,n.top||0];if(this.is3d){let c=this.project(t,r,n);return c&&{x:c.x+o,y:c.y+a}}return{x:t*this.scale+this.x+o,y:r*this.scale+this.y+a}}};function Di(e){let t=R(g(e.el));if(!t)throw new TypeError("motion: a potential blit has no root");return t.camera instanceof rr||(t.camera=new rr(t.camera)),t.camera.onWake=()=>v(t),t.camera}y();y();var Hh=400,pn=new WeakMap,Vh=32,Wh=24,Xh=Object.freeze({minX:1/0,minY:1/0,maxX:-1/0,maxY:-1/0});function Kh(e,t){let{x:r,y:n,scale:o}=e;return e.is3d?qh(e,t):{minX:-r/o,minY:-n/o,maxX:(t.width-r)/o,maxY:(t.height-n)/o}}function qh(e,t){let{width:r,height:n}=t,o=e.unproject(r/2,n/2,t);if(!o)return Xh;let a=[[0,0],[r,0],[r,n],[0,n]],c=a.map(([d,f])=>e.unproject(d,f,t)),i=c.filter(Boolean);c.forEach((d,f)=>{let x=(f+1)%4;if(!d==!c[x])return;let[O,M]=d?[a[f],a[x]]:[a[x],a[f]];i.push(Zh(e,t,O,M))});let s=Vh*Math.max(r,n)/e.scale,l=i.map(d=>d.x),u=i.map(d=>d.y);return{minX:Math.max(Math.min(...l),o.x-s),minY:Math.max(Math.min(...u),o.y-s),maxX:Math.min(Math.max(...l),o.x+s),maxY:Math.min(Math.max(...u),o.y+s)}}function Zh(e,t,[r,n],[o,a]){let c=l=>e.unproject(r+(o-r)*l,n+(a-n)*l,t),[i,s]=[0,1];for(let l=0;l<Wh;l+=1){let u=(i+s)/2;c(u)?i=u:s=u}return c(i)}function Jh(e,t,r){return e.x+e.w<t.minX-r||e.x>t.maxX+r||e.y+e.h<t.minY-r||e.y>t.maxY+r}function Qh(e,t,r){if(!r.cameraMoved&&!t.pending)return;t.pending=!1;let n=Kh(e.camera,r.hostRect);for(let[o,a]of t.members){let c=Jh(Ye(o),n,a/e.camera.scale);c!==!!o.anchor&&(c?Ti(o,!0):ln(o,!0)&&e.measure.add(o))}}function eg(e){let t=pn.get(e);if(!t){t={members:new Map,pending:!0,off:null};let r=n=>Qh(e,t,n);e.hooks.structure.add(r),t.off=()=>e.hooks.structure.delete(r),pn.set(e,t)}return t}function Bi(e,t,r){if(!r||$(e.el)!==r.host)return;let n=g(e.el),o=Number.isFinite(t?.margin)?t.margin:Hh,a=eg(r);return a.members.set(n,o),a.pending=!0,v(r),()=>{a.members.delete(n),n.anchor&&ln(n,!0),a.members.size===0&&(a.off(),pn.delete(r))}}ce();y();y();var tg=z("pan"),rg=16,ng=800,ji=160,og=.01,ag=.0015,cg=40;function ig(e,t){return e===1?rg:e===2?Number(t)||ng:1}function Fi(e){return Math.min(ji,Math.max(-ji,e))}function sg(e,t){let r=ig(Number(e.deltaMode)||0,t);return{dx:Fi((Number(e.deltaX)||0)*r),dy:Fi((Number(e.deltaY)||0)*r)}}function lg(e){if((Number(e.deltaMode)||0)!==0)return!0;let t=Number(e.deltaY)||0;return(Number(e.deltaX)||0)===0&&Math.abs(t)>=cg&&Number.isInteger(t)}function dg(e,t){return Math.exp(-e*t)}var ug="[data-cc-scroll]";function fg(e){let t=e?e.target:null;return!t||typeof t.closest!="function"?null:t.closest(ug)}function mn(e){if(!Array.isArray(e)||e.length<2)return null;let[t,r]=e;return{dist:Math.hypot(r.x-t.x,r.y-t.y),midX:(t.x+r.x)/2,midY:(t.y+r.y)/2}}var pg="_ccTextRegion";function mg(e={}){return e.isPanning=!1,e.lastPointer={x:0,y:0},e.activePointers=new Map,e.pinch=null,e._pendingCapture=null,e}function hg(e,t,r){return{host:e,camera:t.camera,wake:()=>v(t),target:r}}function gg(e){return{press(t){let r=t.target&&typeof t.target.closest=="function"?t.target.closest(`[${A}]`):null;return r&&r!==e?r:null}}}function nr(e){return Array.from(e.activePointers.values())}function hn(e,t,r){if(!e||t===void 0||typeof e[r]!="function")return!1;try{let n=typeof e.hasPointerCapture!="function"||e.hasPointerCapture(t);return r==="releasePointerCapture"&&!n?!1:(e[r](t),!0)}catch(n){return tg.debug(`${r}(${t}) refused`,n),!1}}function bg(e,t){return e._pendingCapture={pointerId:t.pointerId,x:Number(t.clientX),y:Number(t.clientY),declined:Ut(t?t.target:null)||t[pg]===!0},e._pendingCapture}function xg(e,t,r){let n=e._pendingCapture;return!n||n.declined||n.pointerId!==t.pointerId||!(Math.hypot(t.clientX-n.x,t.clientY-n.y)>Vr)?!1:(e._pendingCapture=null,hn(r,t.pointerId,"setPointerCapture"))}function vg(e,t){e.isPanning=!1;for(let r of e.activePointers.keys())hn(t.host,r,"setPointerCapture");return e._pendingCapture=null,e.pinch=mn(nr(e)),e.pinch}function yg(e,t){let r=e.pinch,n=mn(nr(e));if(!n)return e.pinch=null,!1;let o=t.host.getBoundingClientRect();return r.dist>0&&n.dist>0&&t.camera.zoomAt(n.dist/r.dist,r.midX-o.left,r.midY-o.top,o),Ui(t,{x:r.midX,y:r.midY},{x:n.midX,y:n.midY}),t.wake(),e.pinch=n,!0}function wg(e){if(e.activePointers.size>=2)return e.pinch=mn(nr(e)),!0;e.pinch=null;let[t]=nr(e);return t?(e.lastPointer={x:t.x,y:t.y},e.isPanning=!0,!0):!1}function Ui(e,t,r){let n=e.camera;if(!n.is3d)return n.panBy(r.x-t.x,r.y-t.y),!0;let o=e.host.getBoundingClientRect(),a=n.unproject(t.x-o.left,t.y-o.top,o),c=n.unproject(r.x-o.left,r.y-o.top,o);return!a||!c?!1:(n.panBy(n.scale*(c.x-a.x),n.scale*(c.y-a.y)),!0)}function Yi(e){return!!(e.isPanning||e.pinch)}function Gi(e){return e.pinch=null,e.isPanning=!1,e.activePointers.clear(),e._pendingCapture=null,!0}function Tg(e,t,r){let n=t.button===0&&e.activePointers.size===1;if(!(t.isPrimary===!0&&t.button===0)&&!n)return null;if(bg(e,t),e.activePointers.set(t.pointerId,{x:t.clientX,y:t.clientY}),e.activePointers.size>=2)return vg(e,r),null;let o=r.target?.press?.(t);return o||(r.noPress||(e.isPanning=!0,e.lastPointer={x:t.clientX,y:t.clientY}),null)}function Sg(e,t,r){let n=e.activePointers.get(t.pointerId);if(n&&(n.x=t.clientX,n.y=t.clientY),e.pinch)return n?yg(e,r):!1;if(n&&Yi(e)&&xg(e,t,r.host),!e.isPanning)return!1;let o={x:t.clientX,y:t.clientY};return Ui(r,e.lastPointer,o)&&(e.lastPointer=o),r.wake(),!0}function Eg(e,t,r){if(hn(r.host,t?t.pointerId:void 0,"releasePointerCapture"),t&&t.pointerId!==void 0&&e.activePointers.delete(t.pointerId),e._pendingCapture=null,e.pinch&&wg(e))return!1;let n=e.isPanning;return e.isPanning=!1,n}function Ag(e,t){return Yi(e)?(t&&typeof t.preventDefault=="function"&&t.preventDefault(),Gi(e),!0):!1}function Og(e,t){let r=!!(e.ctrlKey||e.metaKey);if(!r&&fg(e)||(e.preventDefault(),!t.host))return!1;let n=t.host.getBoundingClientRect(),{dx:o,dy:a}=sg(e,n.height);if(o===0&&a===0)return!1;if(a!==0&&(r||lg(e))){let c=dg(a,r?og:ag);t.camera.zoomAt(c,e.clientX-n.left,e.clientY-n.top,n)}else t.camera.panBy(-o,-a);return t.wake(),!0}function kg(e,t,r){let n=r.state??mg(),o=hg(e,t,r.target);o.noPress=r.press===!1;let a=[te(e,["pointerdown"],c=>Tg(n,c,o)),te(window,["pointermove"],c=>Sg(n,c,o)),te(window,["pointerup","pointercancel"],c=>Eg(n,c,o)),te(e,["contextmenu"],c=>Ag(n,c))];return r.wheel!==!1&&a.push(te(e,["wheel"],c=>Og(c,o),{passive:!1})),()=>{for(let c of a)c();r.state||Gi(n)}}function Hi(e,t,r){let n=t&&typeof t=="object"?t:{};return L("pan",sc),kg(e.el,Oe(e,r,"pan"),{wheel:n.wheel!==!1,press:n.press!==!1,target:gg(e.el)})}var _g=Object.freeze(["n","s","e","w","ne","nw","se","sw"]),gn="data-cc-resize-handle",Lg="cloudcanvas-resize-handle",qi="is-resizing",Vi=Object.freeze({width:40,height:24}),Zi=Object.freeze({n:Object.freeze({x:0,y:-1}),s:Object.freeze({x:0,y:1}),e:Object.freeze({x:1,y:0}),w:Object.freeze({x:-1,y:0}),ne:Object.freeze({x:1,y:-1}),nw:Object.freeze({x:-1,y:-1}),se:Object.freeze({x:1,y:1}),sw:Object.freeze({x:-1,y:1})});function Cg(e){let t=Xi(e.minWidth,Vi.width),r=Xi(e.minHeight,Vi.height);return{directions:jg(e.directions),minWidth:t,minHeight:r,maxWidth:Ki(e.maxWidth,t),maxHeight:Ki(e.maxHeight,r),alwaysVisibleHandles:!!e.alwaysVisibleHandles,handles:new Map,resizing:!1,_downX:null,_downY:null,_sizing:!1,_origin:null,_downCanvas:null,_direction:null,_applied:null,_reportApplied:!1,_onSelect:null,_offSelect:null}}function Rg(e,t){Ng(e,t),bn(e,t),e._onSelect=()=>bn(e,t),e._offSelect=t.on("select",e._onSelect)}function $g(e,t){Qi(e,t),e._offSelect&&e._offSelect(),e._onSelect=null,e._offSelect=null;for(let r of e.handles.values())r.remove();e.handles.clear()}function Ng(e,t){if(!t.el||typeof document>"u")return 0;for(let r of e.directions){if(e.handles.has(r))continue;let n=document.createElement("div");n.className=Lg,n.setAttribute(gn,r),n.setAttribute(Wr,"resize"),n.setAttribute("aria-hidden","true"),n.hidden=!0,t.el.appendChild(n),e.handles.set(r,n)}return e.handles.size}function Ig(e,t){return e.alwaysVisibleHandles||e.resizing?!0:!!(t&&bc(t))}function bn(e,t){let r=Ig(e,t);for(let n of e.handles.values())n.hidden=!r;return r}function Ji(e,t){return!e||!Number.isFinite(t?.clientX)||!Number.isFinite(t?.clientY)?null:e.point(t)}function Mg(e,t,r,n){let o=Pg(e,r);if(!o)return!1;e.resizing=!0,e._sizing=!1,e._direction=o,e._downX=me(r?.clientX),e._downY=me(r?.clientY),e._downCanvas=Ji(n,r);let{w:a,h:c}=t.size;return e._origin={x:t.x,y:t.y,width:a,height:c},t.el&&t.el.classList&&t.el.classList.add(qi),!0}function zg(e,t,r,n){if(!e.resizing||!e._sizing&&!Yt(e,r))return;e._sizing||(e._sizing=!0,t.emit("resize:start",{width:e._origin.width,height:e._origin.height,direction:e._direction}));let o=Ji(n,r);!o||!e._downCanvas||(e._applied=Bg(t,Dg(e,o.x-e._downCanvas.x,o.y-e._downCanvas.y)))}function Qi(e,t,r){let n=e._sizing;e._downX=null,e._downY=null,e._downCanvas=null,e._sizing=!1,e.resizing&&(e.resizing=!1,e._direction=null,t.el&&t.el.classList&&t.el.classList.remove(qi),bn(e,t)),e._origin=null;let o=e._applied;if(e._applied=null,!n)return!1;let{w:a,h:c}=e._reportApplied&&o?{w:o.width,h:o.height}:t.size;return t.emit("resize:end",{width:a,height:c,cancelled:r===void 0}),!0}function Pg(e,t){let r=t?t.target:null;if(!r||typeof r.closest!="function")return null;let n=r.closest(`[${gn}]`);if(!n)return null;let o=n.getAttribute(gn);return e.handles.get(o)===n?o:null}function Dg(e,t,r){let n=Zi[e._direction],o=e._origin,a=Wi(n.x,o.width,t,e.minWidth,e.maxWidth,o.x),c=Wi(n.y,o.height,r,e.minHeight,e.maxHeight,o.y);return{x:a.origin,y:c.origin,width:a.size,height:c.size}}function Bg(e,t){return(t.x!==e.x||t.y!==e.y)&&e.set({x:t.x,y:t.y}),e.set({w:t.width,h:t.height}),t}function Wi(e,t,r,n,o,a){if(e===0)return{size:t,origin:a};let c=Math.min(Math.max(t+e*r,n),o);return{size:c,origin:e<0?a+(t-c):a}}function jg(e){if(e==null)return[..._g];if(!Array.isArray(e))throw new TypeError("ResizableTrait: `directions` must be an array of direction strings");let t=[];for(let r of e){if(Zi[r]===void 0)throw new Error(`ResizableTrait: unknown resize direction "${r}"`);t.includes(r)||t.push(r)}if(t.length===0)throw new Error("ResizableTrait: `directions` cannot be empty");return t}function Xi(e,t){let r=Number(e);return Number.isFinite(r)&&r>0?r:t}function Ki(e,t){let r=Number(e);return Number.isFinite(r)?Math.max(r,t):1/0}var es=X({init:Cg,attach:Rg,detach:$g,press:Mg,move:zg,release:Qi,mount:e=>{e._reportApplied=!0,L("resize",lc)}});y();var or=new WeakMap;function Fg(e){return{selected:!!e.selected}}function ts(e,t){t.el&&t.el.classList&&t.el.classList.toggle(Gt,e.selected)}function ar(e,t,r){return e.selected===r?!1:(e.selected=r,ts(e,t),t.emit("select",r),!0)}function Ug(e,t){let r=or.get(e.el);return r?ar(r,e,!!t):!1}function Yg(e){let t=R(g(e.el));if(t)for(let r of t.host.querySelectorAll(`.${Gt}`))r!==e.el&&or.has(r)&&Ug(g(r).handle,!1)}function Gg(e,t){L("select",dc),or.set(t.el,e),e.selected&&t.emit("select",!0);let r=t.on("pointerdown",n=>{if(!(!Kr(n)||!Xr(t,n))){if(n.shiftKey){ar(e,t,!e.selected);return}Yg(t),ar(e,t,!0)}});return()=>{r(),or.delete(t.el)}}var rs=X({init:Fg,attach:ts,detach:(e,t)=>ar(e,t,!1),mount:Gg});y();y();ce();y();y();var Hg=new WeakMap;var ns=new WeakMap;function xn(e,t){let r=g(e.el);if(!r)throw new TypeError("gpuContent: not a blit");t?ns.set(r,t):ns.delete(r);let n=Vg(r);return n&&(n.touched.add(r),v(n.root)),e}function Vg(e){let t=R(e);return t&&Hg.get(t)||null}var rt=z("sprites"),cr=4096,ke=new Map,os=new WeakMap;function Wg(e){return`url("${e.replace(/["\\]/g,"\\$&").replace(/[\n\r\f]/g,r=>`\\${r.charCodeAt(0).toString(16)} `)}")`}function cs(e,t){return e.frames.get(String(t))??null}function Xg(e,t){let r=Number(t.w),n=Number(t.h)||r;if(!(r>0&&n>0))throw new TypeError("sheet: grid needs a positive w (and h)");let o=Math.floor(e.width/r),a=o*Math.floor(e.height/n);a>cr&&!(Number(t.count)<=cr)&&rt.warn(`a ${r}x${n} grid cuts ${a} frames; the first ${cr} are kept`);let c=Math.min(Number(t.count)||1/0,a,cr);for(let i=0;i<c;i+=1)e.frames.set(String(i),[i%o*r,Math.floor(i/o)*n,r,n])}function Kg(e,t){if(typeof e!="string"||!e)throw new TypeError("sheet: name must be a non-empty string");if(t===void 0)return ke.get(e)??null;let r=t.src===void 0?"":de(t.src);if(t.src!==void 0&&!r)throw new TypeError(`sheet: "${String(t.src)}" is not a safe image URL`);let n=t.image;if(!n&&r&&(n=new Image,n.crossOrigin="anonymous",n.src=r),!n)throw new TypeError("sheet: needs a src or an image");let o={image:n,url:r,width:0,height:0,loaded:!1,animations:t.animations??{},frames:new Map(Object.entries(t.frames??{}))},a=typeof n.decode=="function"&&!n.complete?n.decode():Promise.resolve();return o.ready=a.then(()=>{o.width=n.naturalWidth||n.width||0,o.height=n.naturalHeight||n.height||0,t.grid&&Xg(o,t.grid),o.loaded=!0}),o.ready.catch(c=>rt.warn(`sheet "${e}" did not load`,c)),ke.set(e,o),o}function is(e,t,r){let[n,o,a,c]=r,{width:i,height:s}=t;if(xn(e,{texture:t.image,uv:[n/i,o/s,(n+a)/i,(o+c)/s]}),!t.url)return;let l=e.size,u=(l.w||a)/a,d=(l.h||c)/c;Object.assign(e.el.style,{backgroundImage:Wg(t.url),backgroundSize:`${i*u}px ${s*d}px`,backgroundPosition:`${-n*u}px ${-o*d}px`,backgroundRepeat:"no-repeat"})}function as(e){let t=os.get(e);return t||(t={playing:new Set},e.hooks.write.add(r=>{for(let n of Array.from(t.playing))qg(t,n,r.dt*ot)}),e.hooks.busy.add(()=>Array.from(t.playing).some(r=>ss(r.b.el))),os.set(e,t),t)}var ss=e=>e.isConnected&&!e.closest("[hidden]");function qg(e,t,r){let{animation:n,record:o,b:a}=t;if(!ss(a.el))return;t.time+=r;let c=Math.floor(t.time*(Number(n.fps)||12)/1e3);if(n.loop===!1&&c>=n.frames.length){e.playing.delete(t),a.emit("sprite:end",{animation:t.name});return}let i=c%n.frames.length;if(i===t.index)return;t.index=i;let s=cs(o,n.frames[i]);s&&is(a,o,s)}function Zg(e){if(e.sheet!==void 0)return ke.has(e.sheet)?{record:ke.get(e.sheet),release(){}}:void 0;if(typeof e.src!="string")return;let t={src:e.src,frames:e.frames,grid:e.grid,animations:e.animations},r=`inline:${JSON.stringify(t)}`;if(!ke.has(r))try{Kg(r,t).users=0}catch(a){rt.warn("an inline sheet was refused",a);return}let n=ke.get(r);n.users+=1;let o=!1;return{record:n,release(){o||(o=!0,(n.users-=1)===0&&ke.get(r)===n&&ke.delete(r))}}}function ls(e,t,r){let n=t&&typeof t=="object"?t:{},o=Zg(n);if(!o){rt.warn(`no sheet named "${String(n.sheet??n.src)}"`);return}let{record:a}=o,c=!0,i=null;return a.ready.then(()=>{if(!c||!g(e.el))return;let s=n.play===void 0||!Object.hasOwn(a.animations,n.play)?null:a.animations[n.play];n.play!==void 0&&!s?.frames?.length&&rt.warn(`sheet "${n.sheet}" has no animation "${n.play}"`);let l=s?s.frames[0]:n.frame??0,u=cs(a,l);if(!u){rt.warn(`sheet "${n.sheet}" has no frame "${String(l)}"`);return}is(e,a,u),s&&r&&(i={b:e,record:a,animation:s,name:n.play,time:0,index:0},as(r).playing.add(i),v(r))},()=>{}),()=>{c=!1,o.release(),i&&r&&as(r).playing.delete(i),xn(e,null),Object.assign(e.el.style,{backgroundImage:"",backgroundSize:"",backgroundPosition:"",backgroundRepeat:""})}}function Jg(e,t=1.5){if(!Array.isArray(e)||e.length<=2)return e?[...e]:[];if(t<=0)return[...e];let r=t*t;function n(c,i,s){let l=i.x,u=i.y,d=s.x-l,f=s.y-u;if(d!==0||f!==0){let x=((c.x-l)*d+(c.y-u)*f)/(d*d+f*f);x>1?(l=s.x,u=s.y):x>0&&(l+=d*x,u+=f*x)}return d=c.x-l,f=c.y-u,d*d+f*f}function o(c,i,s,l,u){let d=l,f=-1;for(let x=i+1;x<s;x+=1){let O=n(c[x],c[i],c[s]);O>d&&(f=x,d=O)}f!==-1&&(f-i>1&&o(c,i,f,l,u),u.push(c[f]),s-f>1&&o(c,f,s,l,u))}let a=[e[0]];return o(e,0,e.length-1,r,a),a.push(e[e.length-1]),a}function ds(e,t={}){if(!Array.isArray(e)||e.length===0)return"";let r=typeof t.precision=="number"?t.precision:2,n=f=>Number(f).toFixed(r),o=[];for(let f of e)if(f&&typeof f=="object"){let x=Number(f.x!==void 0?f.x:f[0]),O=Number(f.y!==void 0?f.y:f[1]);Number.isFinite(x)&&Number.isFinite(O)&&o.push({x,y:O})}if(o.length===0)return"";if(o.length===1){let f=o[0];return`M ${n(f.x)} ${n(f.y)} L ${n(f.x+.1)} ${n(f.y+.1)}`}let a=t.tolerance!==void 0?Number(t.tolerance):1.5,c=a>0&&o.length>2?Jg(o,a):o;if(c.length===2){let f=c[0],x=c[1];return`M ${n(f.x)} ${n(f.y)} L ${n(x.x)} ${n(x.y)}`}let i=!!t.closed,s=typeof t.smoothing=="number"?t.smoothing:.25,l=c.length,u=`M ${n(c[0].x)} ${n(c[0].y)}`,d=i?l:l-1;for(let f=0;f<d;f+=1){let x=i?c[(f-1+l)%l]:f===0?c[0]:c[f-1],O=c[f],M=i?c[(f+1)%l]:c[f+1],re=i?c[(f+2)%l]:f+2<l?c[f+2]:M,V=O.x+(M.x-x.x)*s,pt=O.y+(M.y-x.y)*s,ws=M.x-(re.x-O.x)*s,Ts=M.y-(re.y-O.y)*s;u+=` C ${n(V)} ${n(pt)}, ${n(ws)} ${n(Ts)}, ${n(M.x)} ${n(M.y)}`}return i&&(u+=" Z"),u}function Qg(e,t=100,r=100,n={}){if(!e||e.length<3)return"";let o=e.length,a=[],c=Math.PI*2/o;for(let i=0;i<o;i+=1){let s=i*c,l=Math.max(0,Number(e[i])||0);a.push({x:t+l*Math.cos(s),y:r+l*Math.sin(s)})}return ds(a,{...n,tolerance:0,closed:!0})}function ir(e,t=16,r={}){let n=Math.max(4,Number(t)||16),o=Number(r.cx!==void 0?r.cx:100),a=Number(r.cy!==void 0?r.cy:100),c=Number(r.defaultRadius||50);if(Array.isArray(e)&&e.length>=3){let s=[],l=e.length;for(let u=0;u<n;u+=1){let d=u/n*l,f=Math.floor(d),x=d-f,O=e[f%l],M=e[(f+1)%l];s.push({x:O.x+(M.x-O.x)*x,y:O.y+(M.y-O.y)*x})}return ds(s,{...r,tolerance:0,closed:!0})}if(typeof e=="string"&&e.trim().length>0){let s=e.match(/-?\d+(?:\.\d+)?/g);if(s&&s.length>=6){let l=[];for(let u=0;u<s.length-1;u+=2)l.push({x:parseFloat(s[u]),y:parseFloat(s[u+1])});if(l.length>=3)return ir(l,n,r)}}let i=new Float32Array(n).fill(c);return Qg(i,o,a,r)}var eb="cloudcanvas-svg-state-wrapper",tb="cloudcanvas-svg-state-host",rb="cloudcanvas-svg-state-path",nb=350,ob="cubic-bezier(0.16, 1, 0.3, 1)",fs="var(--cc-surface-2, rgba(56, 189, 248, 0.15))",ps="var(--cc-accent, #38bdf8)",us=new WeakMap;function ab(e){let t={viewBox:e.viewBox||"0 0 200 200",perspective:Number(e.perspective)||800,rx:Number(e.rx)||0,ry:Number(e.ry)||0,rz:Number(e.rz)||0,depth:Number(e.depth)||0,duration:typeof e.duration=="number"?e.duration:nb,easing:e.easing||ob,normalizeSegments:typeof e.normalizeSegments=="number"?e.normalizeSegments:0,bindVector:typeof e.bindVector=="number"?e.bindVector:null,states:new Map,currentState:void 0,bindings:null},r=e.states&&typeof e.states=="object"?e.states:{};for(let[o,a]of Object.entries(r))t.states.set(o,ib(t,a));t.states.size===0&&t.states.set("default",cb(t));let n=Array.from(t.states.keys());return t.currentState=e.initialState&&t.states.has(e.initialState)?e.initialState:n[0],t}function cb(e){return{d:e.normalizeSegments>0?ir("",e.normalizeSegments,{cx:100,cy:100,defaultRadius:50}):"M 100 50 A 50 50 0 1 0 100 150 A 50 50 0 1 0 100 50 Z",fill:fs,stroke:ps,strokeWidth:2,transform:"none"}}function ib(e,t){if(!t||typeof t!="object")return{d:"",fill:"none",stroke:"currentColor",strokeWidth:2};let r=t.d||"";return e.normalizeSegments>0&&r&&(r=ir(r,e.normalizeSegments,{cx:100,cy:100})),{d:r,fill:t.fill!==void 0?t.fill:fs,stroke:t.stroke!==void 0?t.stroke:ps,strokeWidth:t.strokeWidth!==void 0?t.strokeWidth:2,strokeDasharray:t.strokeDasharray||"none",strokeDashoffset:t.strokeDashoffset!==void 0?t.strokeDashoffset:0,opacity:t.opacity!==void 0?t.opacity:1,transform:t.transform||"none",filter:t.filter||"",bloom:t.bloom!==void 0?t.bloom:!1}}function sb(e,t,r){let n=De("path",{class:rb,"vector-effect":"non-scaling-stroke"}),o=De("defs",{}),a=De("svg",{class:tb,viewBox:e.viewBox,preserveAspectRatio:"xMidYMid meet"},[o,n]),c=De("div",{class:eb,style:`perspective: ${e.perspective}px; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; overflow: visible;`},[a]);r.appendChild(c);let i=()=>{sr(t),t.emit("svg:transitionend",{state:e.currentState})};return n.addEventListener("transitionend",i),e.bindings={wrapper:c,svg:a,defs:o,path:n,cleanupTimer:null,_onTransitionEnd:i},ub(e,t,e.currentState,!0),db(e,{rx:e.rx,ry:e.ry,rz:e.rz,depth:e.depth}),e.bindings}function lb(e,t){let r=e.bindings;r&&(r.cleanupTimer&&clearTimeout(r.cleanupTimer),r.cleanupTimer=null,r.path.removeEventListener("transitionend",r._onTransitionEnd),r.wrapper.remove(),sr(t),e.bindings=null)}function db(e,{rx:t,ry:r,rz:n,depth:o}={}){t!==void 0&&(e.rx=Number(t)||0),r!==void 0&&(e.ry=Number(r)||0),n!==void 0&&(e.rz=Number(n)||0),o!==void 0&&(e.depth=Number(o)||0),!(!e.bindings||!e.bindings.svg)&&(e.bindings.svg.style.transform=`translateZ(${e.depth}px) rotateX(${e.rx}deg) rotateY(${e.ry}deg) rotateZ(${e.rz}deg)`)}function ub(e,t,r,n=!1,o={}){let a=e.states.get(r);if(!e.bindings||!e.bindings.path||!a)return;let c=e.bindings.path;n?(c.style.transition="none",sr(t)):fb(e,t,c,o),a.d&&(c.setAttribute("d",a.d),c.style.d=`path("${a.d}")`),c.setAttribute("fill",a.fill),c.setAttribute("stroke",a.stroke),c.setAttribute("stroke-width",String(a.strokeWidth)),c.setAttribute("stroke-dasharray",a.strokeDasharray),c.setAttribute("stroke-dashoffset",String(a.strokeDashoffset)),c.setAttribute("opacity",String(a.opacity)),c.style.transform=a.transform&&a.transform!=="none"?a.transform:"",c.style.filter=pb(a)}function fb(e,t,r,n){let o=typeof n.duration=="number"?n.duration:e.duration,a=n.easing||e.easing;r.style.transition=`d ${o}ms ${a}, transform ${o}ms ${a}, fill ${o}ms ease, stroke ${o}ms ease, stroke-width ${o}ms ease, filter ${o}ms ease`,mb(t);let c=e.bindings;c.cleanupTimer&&clearTimeout(c.cleanupTimer),c.cleanupTimer=setTimeout(()=>{sr(t),c.cleanupTimer=null},o+80)}function pb(e){if(!e.bloom)return e.filter||"";let t=typeof e.bloom=="number"?e.bloom:1,r=`drop-shadow(0 0 ${4*t}px ${e.stroke}) drop-shadow(0 0 ${12*t}px ${e.fill})`;return e.filter?`${e.filter} ${r}`:r}function mb(e){e.el&&e.el.classList&&e.el.classList.add(fn)}function sr(e){e.el&&e.el.classList&&e.el.classList.remove(fn)}var ms=X({init:ab,attach:(e,t)=>sb(e,t,t.el),detach:lb,mount:(e,t)=>(L("svg-state",uc),us.set(t.el,e),()=>us.delete(t.el))});var S=Object.freeze({HEADER:"cloudcanvas-card-header",TITLE:"cloudcanvas-card-title",BADGE_SLOT:"cloudcanvas-card-badge-slot",BODY:"cloudcanvas-card-body",GAUGE_ROW:"cloudcanvas-card-gauge-row",FOOTER:"cloudcanvas-card-footer",AUTHOR:"cloudcanvas-card-author",ACTION_BTN:"cloudcanvas-card-action-btn",NEEDLE_SLOT:"cloudcanvas-card-needle-slot",GAUGE:"cloudcanvas-card-gauge",LABEL:"cloudcanvas-card-label",METER_SLOT:"cloudcanvas-card-meter-slot",MEDIA:"cloudcanvas-card-media",CAPTION:"cloudcanvas-card-caption",HTML:"cloudcanvas-card-html",SCOPE:"cloudcanvas-card-scope"});var gs="#38bdf8",hb=36,gb=0,bb=100,B=(e,t,r="",n="")=>`<${e} class="${t}"${n}>${r}</${e}>`,vn=B("div",S.HEADER,B("div",S.TITLE)+B("span",S.BADGE_SLOT)," data-drag-handle"),xb=B("div",S.HTML,""," hidden"),yn=B("div",S.SCOPE,""," data-scope");function K(e,t){for(let r of e.querySelectorAll(`.${t}`))if(r.closest("[data-blit]")===e)return r;return null}function vb(e,t){return e==null?{text:"",color:t}:typeof e=="object"?{text:e.text==null?"":String(e.text),color:G(e.color,t)}:{text:String(e),color:t}}function wn(e,t,r,n=vb(t.get("badge"),gs)){m(e.title,t.get("title")),Xe(e.badge,n.text?ra(n.text,n.color):"",r,"badge",`${n.text}|${n.color}`),E(e.badge,!!n.text)}function Tn(e){return{header:K(e,S.HEADER),title:p(K(e,S.TITLE)),badge:K(e,S.BADGE_SLOT),html:K(e,S.HTML)}}function yb(e,t,r,n){let o=t.has("html")?String(t.get("html")??""):null;for(let a of n)a&&E(a,o===null);return e.html?(E(e.html,o!==null),o!==null&&Xe(e.html,o,r,"html",o),o!==null):!1}var Sn=Object.freeze({layout:"free"}),wb={name:"card",defaults:Sn,html:vn+B("div",S.BODY)+B("div",S.FOOTER,B("span",S.AUTHOR)+B("button",S.ACTION_BTN,"",' type="button"'))+xb+yn,keys:null,bind:e=>{let t={...Tn(e),body:K(e,S.BODY),footer:K(e,S.FOOTER),action:K(e,S.ACTION_BTN)};return{...t,bodyText:p(t.body),authorText:p(K(e,S.AUTHOR)),actionText:p(t.action)}},render(e,t,r){if(yb(e,t,r,[e.header,e.body,e.footer]))return;wn(e,t,r);let n=t.get("body")??"",o=t.get("author")??"",a=t.get("actionText")??"";m(e.bodyText,n),E(e.body,n!==""),m(e.authorText,o),m(e.actionText,a),b(e.action,"data-action",String(a),r,"action"),E(e.action,a!==""),E(e.footer,o!==""||a!=="")}},Tb={name:"media",defaults:Sn,html:vn+B("div",S.BODY,`<img class="${S.MEDIA}">`+B("p",S.CAPTION))+yn,keys:["title","badge","src","alt","caption"],bind:e=>{let t=K(e,S.CAPTION);return{...Tn(e),image:K(e,S.MEDIA),caption:t,captionText:p(t)}},render(e,t,r){wn(e,t,r),b(e.image,"src",de(t.get("src"),aa()),r,"src"),b(e.image,"alt",String(t.get("alt")??""),r,"alt");let n=t.get("caption")??"";m(e.captionText,n),E(e.caption,n!=="")}},Sb={name:"vector-pointer",defaults:Sn,html:vn+B("div",`${S.BODY} ${S.GAUGE_ROW}`,B("div",S.NEEDLE_SLOT)+B("div",S.GAUGE,B("div",S.LABEL)+B("div",S.METER_SLOT)))+yn,keys:["title","angle","magnitude","color","label"],bind:e=>({...Tn(e),needle:K(e,S.NEEDLE_SLOT),label:p(K(e,S.LABEL)),meter:K(e,S.METER_SLOT)}),render(e,t,r){let n=Number(t.get("angle"))||0,o=Number(t.get("magnitude"))||0,a=G(t.get("color"),gs);wn(e,t,r,{text:`${n.toFixed(0)}°`,color:a}),Xe(e.needle,Jo(n,{color:a,size:hb}),r,"needle",`${n}|${a}`),m(e.label,t.get("label")??`Mag: ${o.toFixed(1)}`),Xe(e.meter,Qo(o,gb,bb,{color:a}),r,"meter",`${o}|${a}`)}},Eb={name:"raw",html:B("div",S.HTML),keys:["html"],bind:e=>({html:K(e,S.HTML)}),render:(e,t,r)=>{let n=String(t.get("html")??"");Xe(e.html,n,r,"html",n)}},hs=Object.freeze([wb,Tb,Sb,Eb]);function bs(){L("card",oc);for(let e of hs)w(e);return hs.map(e=>e.name)}var Ab=Object.freeze({drag:pi,select:rs,resize:es,focus:Ze,connect:Ke,edit:eo,layout:Ni,gap:Ii,style:qc,offload:Bi,svgState:ms,sprite:ls,pan:Hi,keyboard:wi,announce:oi,cursors:di,history:_c,reactions:ri});function xs(e,{label:t="Board"}={}){h.use(Ab),hc(),bs();let r=h(e);return Di(r),r.set({pan:!0,keyboard:{label:t},announce:!0,cursors:!0,history:!0,reactions:!0}),r}function vs(e){let t=[],r=n=>{for(let o of n.blits)t.push(o),r(o)};return r(e),t}function Ob(e){let t=oe(e);return t?ie(t):null}var ys=Object.freeze({blit:h,type:oe,contentKey:Ob,contentKeys:no,safeUrl:de});function kb(){return[...Ya(),...Hc()]}return _s(_b);})();
