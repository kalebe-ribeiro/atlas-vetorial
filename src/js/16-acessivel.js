/* Uso simples e acessível: caminhos da página inicial, aula guiada sempre à vista, roda do mouse
   que rola a página, teclado no gráfico e rótulos para leitores de tela. Só interface. */
(()=>{'use strict';
const $=id=>document.getElementById(id),P=window.atlasProjeto;if(!P)return;
const home=()=>document.body.classList.contains('project-home');

/* ---------- Página inicial: três caminhos ---------- */
$('startFirst')?.addEventListener('click',()=>P.goActivity('atividade-1'));
$('startGuided')?.addEventListener('click',()=>{const s=$('guidedLesson');if(!s)return;s.value=s.options[1].value;s.dispatchEvent(new Event('change'))});

/* ---------- Aula guiada ----------
   Com uma aula ativa, os passos saem do menu do topo (que fecha ao clicar no gráfico)
   e ficam numa faixa logo abaixo do nome do módulo. "Encerrar aula" devolve tudo ao menu. */
const dock=$('lessonDock'),bar=$('guidedToolbar'),sel=$('guidedLesson'),menuSpot=bar?.parentElement;
if(dock&&bar&&sel&&menuSpot){
  const end=document.createElement('button');end.type='button';end.className='minor-btn lesson-end';end.textContent='Encerrar aula';
  end.addEventListener('click',()=>{sel.value='';sel.dispatchEvent(new Event('change'))});
  const place=()=>{const on=!!sel.value;
    if(on&&bar.parentElement!==dock){dock.append(bar);bar.append(end);$('projectGuides').open=false}
    else if(!on&&bar.parentElement===dock){end.remove();menuSpot.append(bar)}
    dock.hidden=!on;bar.classList.toggle('docked',on)};
  sel.addEventListener('change',()=>requestAnimationFrame(place));
}

/* ---------- Gráfico principal ---------- */
const cv=$('mainCanvas');
if(cv){
  // Roda do mouse rola a página; zoom só com Ctrl/⌘ + roda (a pinça do touchpad já chega com Ctrl).
  const hint=document.createElement('div');hint.className='wheel-hint';hint.setAttribute('aria-hidden','true');
  hint.textContent='Para dar zoom: Ctrl + roda do mouse, pinça no touchpad ou os botões + e −';document.body.append(hint);let timer=0;
  document.addEventListener('wheel',e=>{if(e.target!==cv||e.ctrlKey||e.metaKey)return;e.stopPropagation();
    const r=cv.getBoundingClientRect();hint.style.left=(r.left+r.width/2)+'px';hint.style.top=Math.max(r.top+40,Math.min(r.bottom-40,innerHeight/2))+'px';
    hint.classList.add('on');clearTimeout(timer);timer=setTimeout(()=>hint.classList.remove('on'),1500)},{capture:true,passive:true});

  // Teclado: o gráfico entra na ordem de Tab; setas movem (ou giram em 3D), + e − dão zoom, 0 volta à vista inicial.
  cv.tabIndex=0;cv.setAttribute('role','img');
  const dim=()=>typeof detectDim==='function'?detectDim():2;
  const label=()=>cv.setAttribute('aria-label','Gráfico do módulo '+(P.modules[P.currentModule]||'')+'. Com o gráfico em foco, as setas '+(dim()===3?'giram a figura':'movem a vista')+', + e − dão zoom e 0 volta à vista inicial.');
  label();cv.addEventListener('focus',label);
  cv.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key;let used=true;
    if(k.startsWith('Arrow')){const dx=k==='ArrowLeft'?-1:k==='ArrowRight'?1:0,dy=k==='ArrowUp'?-1:k==='ArrowDown'?1:0;
      if(dim()===3){state.yaw+=dx*.12;state.pitch=Math.max(-1.48,Math.min(1.48,state.pitch+dy*.12))}
      else{const step=e.shiftKey?80:24;state.panx-=dx*step;state.pany-=dy*step}render()}
    else if(k==='+'||k==='='||e.code==='NumpadAdd')$('zoomIn')?.click();
    else if(k==='-'||k==='_'||e.code==='NumpadSubtract')$('zoomOut')?.click();
    else if(k==='0'||e.code==='Numpad0')$('resetView')?.click();
    else used=false;
    if(used)e.preventDefault()});
  const prevSetTab=setTab;setTab=function(t){prevSetTab(t);label()};
}

/* ---------- Atalho "Pular para o conteúdo" ---------- */
$('skipLink')?.addEventListener('click',e=>{e.preventDefault();const t=home()?$('p3Detail'):cv;t?.focus();t?.scrollIntoView({block:'center'})});

/* ---------- Rótulos e movimento ---------- */
$('fieldPreset')?.setAttribute('aria-label','Campos clássicos');
// Quem pediu menos movimento ao sistema não recebe a animação local ligada por padrão.
if(matchMedia('(prefers-reduced-motion: reduce)').matches){const a=$('v12AnimateLocal');if(a?.checked){a.checked=false;a.dispatchEvent(new Event('input'))}}
})();
