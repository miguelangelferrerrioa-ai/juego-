/* ===== Ordenador: la interfaz se agranda sola en pantallas grandes (como el zoom del navegador, pero automático) y se ve nítida.
   Se aplica 'zoom' a la página y se corrigen las medidas que el navegador no escala (posición del ratón, rectángulos, innerWidth,
   devicePixelRatio; las unidades vw/vh las convierte tools/build.py a calc(…/var(--zf))). Así todo el juego ve una pantalla de
   ~1280×720 a doble resolución, igual que con Ctrl+. En el móvil no hace nada. Ajuste: Configuración → Tamaño de la interfaz. ===== */
(function(){
'use strict';
const W=window,mm=q=>{try{return matchMedia(q).matches}catch(e){return false}};
const PC=W.IS_PC=mm('(pointer:fine)')&&mm('(hover:hover)')&&!(navigator.maxTouchPoints>0);
const D=(o,k)=>Object.getOwnPropertyDescriptor(o,k);
const iwD=D(W,'innerWidth')||D(Window.prototype,'innerWidth'),ihD=D(W,'innerHeight')||D(Window.prototype,'innerHeight'),dprD=D(W,'devicePixelRatio')||D(Window.prototype,'devicePixelRatio');
const rIW=()=>iwD.get.call(W),rIH=()=>ihD.get.call(W),rDPR=()=>dprD.get.call(W);
let Z=1;W.uiZoom=()=>Z;
function pref(){try{return localStorage.getItem('ats_ui')||'auto'}catch(e){return 'auto'}}
function want(){if(!PC)return 1;const p=pref();if(p!=='auto'){const v=parseFloat(p);return isFinite(v)?Math.max(1,Math.min(3,v)):1}
 /* automático: que la pantalla "útil" mida unos 720 px de alto (el juego está pensado para ~415 en el móvil) */return Math.max(1,Math.min(2.5,Math.round(rIH()/720*20)/20))}
function apply(){const z=want();if(Math.abs(z-Z)<.001&&document.documentElement.style.zoom!==''===(z!==1))return;Z=z;const de=document.documentElement;de.style.zoom=Z===1?'':String(Z);de.style.setProperty('--zf',String(Z));try{dispatchEvent(new Event('resize'))}catch(e){}}
W.setUiZoom=v=>{try{localStorage.setItem('ats_ui',String(v))}catch(e){}apply()};
if(PC){
 /* medidas que el navegador da sin escalar: se pasan a las de la página */
 const div=(proto,k)=>{const d=D(proto,k);if(!d||!d.get)return;Object.defineProperty(proto,k,{configurable:true,enumerable:d.enumerable,get(){const v=d.get.call(this);return Z===1?v:v/Z}})};
 ['clientX','clientY','pageX','pageY','x','y','offsetX','offsetY','movementX','movementY'].forEach(k=>div(MouseEvent.prototype,k));
 try{['clientX','clientY','pageX','pageY'].forEach(k=>div(Touch.prototype,k))}catch(e){}
 const gbr=Element.prototype.getBoundingClientRect;Element.prototype.getBoundingClientRect=function(){const r=gbr.call(this);return Z===1?r:new DOMRect(r.x/Z,r.y/Z,r.width/Z,r.height/Z)};
 const gcr=Element.prototype.getClientRects;Element.prototype.getClientRects=function(){const L=gcr.call(this);if(Z===1)return L;const a=[...L].map(r=>new DOMRect(r.x/Z,r.y/Z,r.width/Z,r.height/Z));a.item=i=>a[i];return a};
 const efp=Document.prototype.elementFromPoint,esfp=Document.prototype.elementsFromPoint;Document.prototype.elementFromPoint=function(x,y){return efp.call(this,x*Z,y*Z)};if(esfp)Document.prototype.elementsFromPoint=function(x,y){return esfp.call(this,x*Z,y*Z)};
 Object.defineProperty(W,'innerWidth',{configurable:true,get:()=>rIW()/Z});Object.defineProperty(W,'innerHeight',{configurable:true,get:()=>rIH()/Z});
 Object.defineProperty(W,'devicePixelRatio',{configurable:true,get:()=>rDPR()*Z});
 try{const vv=W.visualViewport;if(vv){div(VisualViewport.prototype,'width');div(VisualViewport.prototype,'height')}}catch(e){}
 /* en ordenador hay GPU de sobra: hasta ×2 de resolución (en el móvil se queda en ×1,5) */
 W.DPRCAP=2;
 apply();let rt=0;addEventListener('resize',e=>{if(e.isTrusted){clearTimeout(rt);rt=setTimeout(apply,150)}});
 /* clic derecho: cancela la construcción en curso o cierra el panel abierto (en vez del menú del navegador) */
 addEventListener('contextmenu',e=>{if(e.target&&e.target.closest&&e.target.closest('input,textarea'))return;e.preventDefault();try{if(W.placing&&W.endPlace){endPlace();return}}catch(er){}try{if(typeof placing!=='undefined'&&placing){endPlace();return}}catch(er){}try{const p=document.getElementById('pan');if(p&&p.style.display==='block'){try{sel=0}catch(er){}hide()}}catch(er){}});
 /* el botón derecho no cuenta como toque en el mapa (si no, al soltarlo seleccionaba lo que hubiera debajo) */['pointerdown','pointerup','mousedown','mouseup'].forEach(t=>addEventListener(t,e=>{if(e.button===2&&e.target&&e.target.tagName==='CANVAS')e.stopPropagation()},true));
 document.documentElement.classList.add('is-pc');
}
/* guía: controles en ordenador */
addEventListener('load',()=>{try{if(PC&&typeof GD!=='undefined'&&!GD.some(g=>g[0]==='Jugar en ordenador'))GD.push(['Jugar en ordenador',()=>'<p><b>Ratón:</b> clic para seleccionar y construir · arrastrar para mover la cámara · <b>rueda</b> para acercar y alejar · <b>clic derecho</b> cancela la construcción o cierra el panel abierto.</p><p><b>Teclado:</b> <b>W A S D</b> o flechas para mover la cámara · <b>+ / −</b> zoom · <b>R</b> girar el edificio · <b>Intro</b> confirmar · <b>Esc</b> cancelar y cerrar.</p><p><b>Tamaño de la interfaz:</b> en pantallas grandes se agranda sola. Puedes elegir otro tamaño en Configuración → Tamaño de la interfaz.</p>'])}catch(e){}});
})();
