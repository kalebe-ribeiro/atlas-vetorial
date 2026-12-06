/* Barra superior (menus suspensos) e painéis laterais recolhíveis. Só interface. */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const menus=[...document.querySelectorAll('header>details')];
// Um menu aberto por vez; fecha ao clicar fora, com Esc e ao escolher um módulo.
for(const d of menus)d.addEventListener('toggle',()=>{if(d.open)for(const o of menus)if(o!==d)o.open=false});
document.addEventListener('click',e=>{for(const d of menus)if(d.open&&!d.contains(e.target))d.open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape')for(const d of menus)if(d.open){d.open=false;d.querySelector('summary').focus()}});
const nav=$('mainNav');if(nav)nav.addEventListener('click',e=>{if(e.target.closest('[data-tab]'))$('projectIndex').open=false});
// Recolher controles (esquerda) e resultados (direita); a escolha fica salva neste navegador.
const ws=document.querySelector('.workspace'),key='atlas-v3-paineis';
let saved={};try{saved=JSON.parse(localStorage.getItem(key)||'{}')}catch(e){}
function apply(side,on){ws.classList.toggle('no-'+side,on);const b=$('toggle-'+side);if(b)b.setAttribute('aria-pressed',String(on));
  requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')))}
for(const side of ['left','right']){const b=$('toggle-'+side);if(!b||!ws)continue;
  apply(side,saved[side]===true);
  b.addEventListener('click',()=>{saved[side]=!ws.classList.contains('no-'+side);apply(side,saved[side]);try{localStorage.setItem(key,JSON.stringify(saved))}catch(e){}})}
})();
