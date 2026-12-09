/* Seções recolhíveis no painel de controles e busca única (atividades, módulos e controles). Só interface. */
(()=>{'use strict';
const $=id=>document.getElementById(id),P=window.atlasProjeto;if(!P)return;
const PANEL_TAB={panelFields:'fields',panelCurves:'curves',panelSurfaces:'surfaces',panelIntegrals:'integrals',panelScalarCurtain:'scalarCurtain',panelSurfaceIntegrals:'surfaceIntegrals',panelGreen:'green',panelStokes:'stokes',panelGauss:'gauss',panelAnalysisCommon:'divergence',panelDivergence:'divergence',panelCurl:'curl',panelConservative:'conservative',panelElectric:'electric',panelMaterial:'material'};
const VISIVEIS=3;// seções cujo título fica à vista; as demais ficam em "Mais controles"
const SECT='.group,.v10-lab,.v9-editor,.explore-strip,.v13-lab';
const TITLE='.group-title,.v9-title,strong,h3,h4,[class*=title],[class*=head]';
const text=e=>(e?.textContent||'').replace(/\s+/g,' ').trim();

/* ---------- Seções recolhíveis ---------- */
/* Tudo começa recolhido; a chave mudou para que o estado salvo com o padrão antigo não reabra seções. */
const KEY='atlas-v4-secoes';let saved={};try{saved=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(saved))}catch(e){}};
const sections=[];// {panel, el, title, key}
for(const panel of document.querySelectorAll('#controls > div[id^=panel]')){
  let n=0;
  for(const el of panel.children){
    if(!el.matches(SECT))continue;
    const first=el.firstElementChild;if(!first||!first.matches(TITLE)||!text(first))continue;
    const key=panel.id+':'+n,idx=n++;
    first.classList.add('cg-title');first.setAttribute('role','button');first.tabIndex=0;
    el.classList.add('cg');
    const set=open=>{el.classList.toggle('cg-collapsed',!open);first.setAttribute('aria-expanded',String(open))};
    set(key in saved?saved[key]:false);
    const toggle=()=>{const open=el.classList.contains('cg-collapsed');set(open);saved[key]=open;save()};
    first.addEventListener('click',e=>{if(e.target.closest('input,select,button,a,textarea'))return;toggle()});
    first.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}});
    sections.push({panel,el,title:text(first).replace(/^[^\p{L}\p{N}]+/u,''),key,set,extra:idx>=VISIVEIS});
  }
}
/* ---------- Mais controles ----------
   Cada painel mostra só as primeiras seções; o resto fica atrás de "Mais controles (N)",
   para quem chega não encarar 30 controles de uma vez. A escolha fica salva por painel. */
const MKEY='atlas-v4-mais';let more={};try{more=JSON.parse(localStorage.getItem(MKEY)||'{}')}catch(e){}
const panelMore=new Map();
for(const panel of new Set(sections.map(x=>x.panel))){
  const mine=sections.filter(x=>x.panel===panel),extras=mine.filter(x=>x.extra);if(!extras.length)continue;
  const b=document.createElement('button');b.type='button';b.className='cg-more';
  const show=on=>{for(const x of extras)x.el.classList.toggle('cg-hidden',!on);b.setAttribute('aria-expanded',String(on));
    b.textContent=on?'Menos controles':'Mais controles ('+extras.length+')';b.title=on?'Esconder as seções extras deste painel':'Mostrar: '+extras.map(x=>x.title).join(', ')};
  b.addEventListener('click',()=>{const on=b.getAttribute('aria-expanded')!=='true';show(on);more[panel.id]=on;try{localStorage.setItem(MKEY,JSON.stringify(more))}catch(e){}if(on)extras[0].el.querySelector('.cg-title')?.focus()});
  mine[VISIVEIS-1].el.after(b);show(more[panel.id]===true);panelMore.set(panel,show);
}
// "Abrir tudo / Fechar tudo" para os painéis visíveis.
const desc=$('controlsDesc');
if(desc&&sections.length){
  const bar=document.createElement('div');bar.className='cg-bar';
  const mk=(label,open)=>{const b=document.createElement('button');b.type='button';b.className='cg-all';b.textContent=label;
    b.addEventListener('click',()=>{for(const s of sections)if(!s.panel.classList.contains('hide')){if(open&&s.extra)panelMore.get(s.panel)?.(true);s.set(open);saved[s.key]=open}save()});return b};
  bar.append(mk('Abrir tudo',true),mk('Fechar tudo',false));desc.after(bar);
}

/* ---------- Índice da busca ---------- */
// Texto normalizado: sem acentos, minúsculo, palavras separadas por um espaço e cercadas por espaços.
const norm=s=>' '+String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()+' ';
const has=(h,t)=>h.includes(' '+t);// a palavra começa com t
const entries=[];
const D=typeof PROJECT_ACTIVITIES!=='undefined'?PROJECT_ACTIVITIES:[];
const acts=P.activities();
for(const a of D){
  const ext=acts.find(x=>x.id==='atividade-'+a.id);
  entries.push({kind:'Atividade',badge:a.id,title:a.title,sub:'Módulo: '+(P.modules[ext?.tab]||''),
    hay:norm(['atividade '+a.id,a.title,a.formula,a.math,a.build,a.cases,...a.criteria].join(' ')),head:norm('atividade '+a.id+' '+a.title),
    go:()=>P.goActivity('atividade-'+a.id)});
}
const EXTRA={'exemplo-planar':'E1 exemplo próprio planar cilindro girando efeito Magnus circulação Kutta Joukowski escoamento sustentação estagnação','exemplo-espacial':'E2 exemplo próprio espacial tornado vórtice Lamb Oseen corrente ascendente Stokes rotacional'};
for(const x of acts.filter(x=>EXTRA[x.id])){
  entries.push({kind:'Atividade',badge:x.id==='exemplo-planar'?'E1':'E2',title:x.title.replace(/^Exemplo próprio /,'Exemplo '),sub:'Módulo: '+P.modules[x.tab],
    hay:norm(x.title+' '+EXTRA[x.id]),head:norm(x.title),go:()=>P.goActivity(x.id)});
}
const navText={};for(const b of document.querySelectorAll('#mainNav [data-tab]'))navText[b.dataset.tab]=text(b).replace(/^\d+/,'');
for(const [tab,name] of Object.entries(P.modules)){
  const secs=sections.filter(s=>PANEL_TAB[s.panel.id]===tab).map(s=>s.title);
  entries.push({kind:'Módulo',badge:'M',title:navText[tab]||name,sub:secs.slice(0,3).join(' · '),
    hay:norm([name,navText[tab],...secs].join(' ')),head:norm(name+' '+(navText[tab]||'')),go:()=>P.go(tab)});
}
entries.push({kind:'Módulo',badge:'P',title:'Início: sumário e diário da equipe',sub:'Critérios, casos de validação, tolerância, exportar e importar o diário',
  hay:norm('roteiro projeto diário registro critérios aceitação casos validação tolerância analítico computacional evidência exportar importar json csv responsáveis progresso atividades testadas'),
  head:norm('roteiro projeto diário'),go:()=>$('projectHomeBtn').click()});
for(const s of sections){
  const tab=PANEL_TAB[s.panel.id];if(!tab)continue;
  const items=[...s.el.querySelectorAll('label,.field-label,button,option,.group-title,strong')].map(e=>({e,t:text(e)})).filter(x=>x.t&&x.t.length<90);
  entries.push({kind:'Controle',badge:'C',title:s.title,sub:'Painel de controles · '+(s.panel.id==='panelAnalysisCommon'?'Divergente, Rotacional e Conservativos':P.modules[tab]),tab,section:s,items,
    hay:norm(s.title+' '+items.map(x=>x.t).join(' ')),head:norm(s.title)});
}

function search(q){
  const toks=norm(q).split(' ').filter(Boolean);if(!toks.length)return[];
  const out=[];
  for(const en of entries){
    if(!toks.every(t=>has(en.hay,t)))continue;
    let score=0;for(const t of toks){if(has(en.head,t))score+=5;if(en.head.includes(' '+t+' '))score+=2}
    if(en.kind==='Atividade')score+=1.5;else if(en.kind==='Módulo')score+=1;
    let hit=null;if(en.items){hit=en.items.find(x=>toks.every(t=>has(norm(x.t),t)))||en.items.find(x=>toks.some(t=>has(norm(x.t),t)))}
    out.push({en,score,hit});
  }
  return out.sort((a,b)=>b.score-a.score);
}

/* ---------- Ir até um controle ---------- */
function reveal(en,hit){
  const ws=document.querySelector('.workspace');if(ws?.classList.contains('no-left'))$('toggle-left')?.click();
  // O painel de análise é comum a divergente, rotacional e conservativos: não trocar de módulo se já estiver num deles.
  const shared=en.section.panel.id==='panelAnalysisCommon'&&['divergence','curl','conservative'].includes(P.currentModule);
  if((P.currentModule!==en.tab&&!shared)||document.body.classList.contains('project-home'))P.go(shared?P.currentModule:en.tab);
  if(en.section.extra)panelMore.get(en.section.panel)?.(true);
  en.section.set(true);saved[en.section.key]=true;save();
  setTimeout(()=>{let target=hit?.e||en.section.el;if(target.tagName==='OPTION')target=target.closest('select')||en.section.el;
    target.scrollIntoView({block:'center'});const f=target.closest('label,.component,select')||target;
    f.classList.remove('search-flash');void f.offsetWidth;f.classList.add('search-flash');
    if(target.matches('input,select,button'))target.focus({preventScroll:true})},80);
}

/* ---------- Caixa de busca no topo ---------- */
const box=$('globalSearch'),input=$('globalSearchInput'),list=$('globalSearchResults');
if(!box||!input||!list)return;
let results=[],sel=0;
function render(){
  list.replaceChildren();const q=input.value.trim();
  if(!q){list.hidden=true;return}
  const all=search(q);const by={Atividade:[],Módulo:[],Controle:[]};
  for(const r of all){const g=by[r.en.kind];if(g.length<(r.en.kind==='Controle'?8:5))g.push(r)}
  results=[...by.Atividade,...by.Módulo,...by.Controle];sel=0;
  if(!results.length){const p=document.createElement('p');p.className='gs-empty';p.textContent='Nada encontrado para "'+q+'". Tente outra palavra: rotacional, orientação, fluxo, anel…';list.append(p);list.hidden=false;return}
  let i=0;
  for(const [kind,label] of [['Atividade','Atividades'],['Módulo','Módulos e páginas'],['Controle','Controles nos painéis']]){
    if(!by[kind].length)continue;const h=document.createElement('div');h.className='gs-head';h.textContent=label;list.append(h);
    for(const r of by[kind]){const idx=i++;const b=document.createElement('button');b.type='button';b.className='gs-item';b.id='gs-'+idx;b.setAttribute('role','option');
      const badge=document.createElement('span');badge.className='gs-badge gs-'+kind.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();badge.textContent=r.en.badge;
      const t=document.createElement('span');t.className='gs-text';const bt=document.createElement('b');bt.textContent=r.en.title;const sm=document.createElement('small');
      sm.textContent=r.hit&&r.hit.t!==r.en.title&&norm(r.hit.t)!==r.en.head?r.hit.t+' · '+r.en.sub:r.en.sub;t.append(bt,sm);b.append(badge,t);
      b.addEventListener('mousemove',()=>{sel=idx;mark()});b.addEventListener('click',()=>choose(idx));list.append(b)}
  }
  list.hidden=false;mark();
}
function mark(){list.querySelectorAll('.gs-item').forEach((b,j)=>b.setAttribute('aria-selected',String(j===sel)));const cur=$('gs-'+sel);if(cur){input.setAttribute('aria-activedescendant',cur.id);cur.scrollIntoView({block:'nearest'})}}
function choose(i){const r=results[i];if(!r)return;list.hidden=true;input.blur();if(r.en.kind==='Controle')reveal(r.en,r.hit);else r.en.go()}
input.addEventListener('input',render);
input.addEventListener('focus',()=>{if(input.value.trim())render()});
input.addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'){e.preventDefault();sel=Math.min(results.length-1,sel+1);mark()}
  else if(e.key==='ArrowUp'){e.preventDefault();sel=Math.max(0,sel-1);mark()}
  else if(e.key==='Enter'){e.preventDefault();choose(sel)}
  else if(e.key==='Escape'){list.hidden=true;input.blur()}});
document.addEventListener('click',e=>{if(!box.contains(e.target))list.hidden=true});
document.addEventListener('keydown',e=>{if(e.key!=='/'||e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target;
  if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))return;e.preventDefault();input.focus();input.select()});
})();
