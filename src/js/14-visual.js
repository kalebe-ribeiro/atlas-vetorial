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
/* Menu "Atividades", dica de primeira visita e atalho "/". */
(()=>{'use strict';
const $=id=>document.getElementById(id),P=window.atlasProjeto;if(!P)return;
const list=$('activityList'),menu=$('activityMenu');
if(list&&menu){
  const order=x=>{const m=/^atividade-(\d+)$/.exec(x.id);return m?+m[1]:x.id==='exemplo-planar'?10:11};const acts=P.activities().sort((a,b)=>order(a)-order(b));
  for(const x of acts){const b=document.createElement('button');b.type='button';b.className='activity-item';
    const m=/^Atividade (\d+) · (.*)$/.exec(x.title);
    const num=document.createElement('span');num.className='activity-num';num.textContent=m?m[1]:(x.id==='exemplo-planar'?'E1':'E2');
    const txt=document.createElement('span');txt.className='activity-text';
    const t=document.createElement('b');t.textContent=m?m[2]:x.title.replace(/^Exemplo próprio /,'Exemplo ');
    const where=document.createElement('small');where.textContent='Módulo: '+(P.modules[x.tab]||x.tab);
    txt.append(t,where);b.append(num,txt);
    b.addEventListener('click',()=>{menu.open=false;P.goActivity(x.id)});list.append(b)}
}
// Dica para quem abre o laboratório pela primeira vez.
const tip=$('firstTip'),seen='atlas-v3-dica-vista';
const showTip=()=>{try{if(tip&&!localStorage.getItem(seen))tip.hidden=false}catch(e){}};
if(tip){$('firstTipClose').addEventListener('click',()=>{tip.hidden=true;try{localStorage.setItem(seen,'1')}catch(e){}});
  new MutationObserver(()=>{if(!document.body.classList.contains('project-home'))showTip()}).observe(document.body,{attributes:true,attributeFilter:['class']});
  if(!document.body.classList.contains('project-home'))showTip()}
// "/" abre a busca de módulos (fora de campos de texto).
document.addEventListener('keydown',e=>{if(e.key!=='/'||e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))return;
  e.preventDefault();const d=$('projectIndex');d.open=true;setTimeout(()=>$('v23Search')?.focus(),0)});
})();
