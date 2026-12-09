
'use strict';
// Interpretador matemático determinístico, sem eval, bibliotecas ou rede.
const FUNCS={sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan,atan2:Math.atan2,sqrt:Math.sqrt,abs:Math.abs,exp:Math.exp,log:Math.log,ln:Math.log,log10:Math.log10,floor:Math.floor,ceil:Math.ceil,round:Math.round,sign:Math.sign,min:Math.min,max:Math.max,pow:Math.pow,sinh:Math.sinh,cosh:Math.cosh,tanh:Math.tanh};
function compileExpr(source){
 const raw=String(source??'').trim().replace(/π/g,'pi').replace(/θ/g,'theta').replace(/φ/g,'phi').replace(/−/g,'-');if(!raw)throw Error('Expressão vazia.');
 const re=/\s*(?:(\d*\.\d+(?:[eE][+-]?\d+)?|\d+\.?\d*(?:[eE][+-]?\d+)?)|([A-Za-z_][A-Za-z_\d]*)|([()+\-*/^,]))/gy;let tokens=[],i=0;
 while(i<raw.length){re.lastIndex=i;const m=re.exec(raw);if(!m)throw Error('Símbolo não permitido em: '+raw.slice(i,Math.min(i+15,raw.length)));tokens.push(m[1]?{type:'num',value:Number(m[1])}:m[2]?{type:'id',value:m[2].toLowerCase()}:{type:m[3],value:m[3]});i=re.lastIndex;}
 let p=0;const peek=()=>tokens[p]?.type;const eat=t=>{if(peek()!==t)throw Error('Esperado "'+t+'" em '+raw);return tokens[p++];};
 function primary(){const t=tokens[p++];if(!t)throw Error('Expressão incompleta: '+raw);if(t.type==='num')return{type:'num',value:t.value};if(t.type==='('){const n=parse(0);eat(')');return n;}
 if(t.type==='+'||t.type==='-')return{type:'unary',op:t.type,a:parse(4)};
 if(t.type==='id'){if(peek()==='('){if(!FUNCS[t.value])throw Error('Função desconhecida: '+t.value);eat('(');const args=[];if(peek()!==')'){args.push(parse(0));while(peek()===','){eat(',');args.push(parse(0));}}eat(')');return{type:'call',fn:t.value,args};}
 if(!['x','y','z','t','u','v','s','theta','phi','pi','e'].includes(t.value))throw Error('Variável desconhecida: '+t.value);return{type:'var',value:t.value};}
 throw Error('Expressão inválida próxima a '+t.value);
 }
 function parse(min){let left=primary();while(true){const op=peek();const priority={'+':1,'-':1,'*':2,'/':2,'^':4}[op];if(priority===undefined||priority<min)break;p++;const right=parse(op==='^'?priority:priority+1);left={type:'binary',op,a:left,b:right};}return left;}
 const root=parse(0);if(p<tokens.length)throw Error('Confira a multiplicação explícita em: '+raw+' (por exemplo, 2*x).');
 function evalNode(n,vars){switch(n.type){case'num':return n.value;case'var':return n.value==='pi'?Math.PI:n.value==='e'?Math.E:(vars[n.value]??0);case'unary':return n.op==='-'?-evalNode(n.a,vars):evalNode(n.a,vars);case'binary':{const a=evalNode(n.a,vars),b=evalNode(n.b,vars);switch(n.op){case'+':return a+b;case'-':return a-b;case'*':return a*b;case'/':return a/b;case'^':return Math.pow(a,b);}}case'call':return FUNCS[n.fn](...n.args.map(q=>evalNode(q,vars)));}}
 return vars=>evalNode(root,vars);
}
function el(id){return document.getElementById(id)}const clamp=(a,l,h)=>Math.max(l,Math.min(h,a));const fmt=(a,n=5)=>Number.isFinite(a)?(Math.abs(a)<1e-10?'0':a.toLocaleString('pt-BR',{maximumFractionDigits:n})):String(a);const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const add=(a,b)=>a.map((v,i)=>v+b[i]);const sub=(a,b)=>a.map((v,i)=>v-b[i]);const mul=(a,s)=>a.map(v=>v*s);const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);const norm=a=>Math.hypot(...a);const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const FIELD_PRESETS={
 custom2:{name:'Personalizado (ℝ²)',dim:2,c:['-y','x','0']},custom3:{name:'Personalizado (ℝ³)',dim:3,c:['-y','x','z']},rotor:{name:'Rotação · F = (−y, x)',dim:2,c:['-y','x','0']},radial:{name:'Radial · F = (x, y)',dim:2,c:['x','y','0']},saddle:{name:'Sela · F = (x, −y)',dim:2,c:['x','-y','0']},spiral:{name:'Espiral · F = (x−y, x+y)',dim:2,c:['x-y','x+y','0']},trig:{name:'Trigonométrico · (sin y, cos x)',dim:2,c:['sin(y)','cos(x)','0']},lesson:{name:'Exemplo da aula · (xy, x−y)',dim:2,c:['x*y','x-y','0']},
 vortex3:{name:'Rotação axial · (−y, x, 0)',dim:3,c:['-y','x','0']},radial3:{name:'Radial 3D · (x, y, z)',dim:3,c:['x','y','z']},helix3:{name:'Campo helicoidal · (−y,x,1)',dim:3,c:['-y','x','1']},mix3:{name:'Sela espacial · (x,−y,−z)',dim:3,c:['x','-y','-z']},trig3:{name:'Trigonométrico · (sin z, cos x, sin y)',dim:3,c:['sin(z)','cos(x)','sin(y)']}
};
const CURVE_PRESETS={
 circle:{name:'Circunferência · raio 2',c:['2*cos(t)','2*sin(t)','0'],a:'0',b:'2*pi',dim:2},
 line:{name:'Segmento · (0,0) → (3,2)',c:['3*t','2*t','0'],a:'0',b:'1',dim:2},
 parabola:{name:'Parábola · (t, t²)',c:['t','t^2','0'],a:'-2',b:'2',dim:2},
 ellipse:{name:'Elipse · (3 cos t; 1,5 sin t)',c:['3*cos(t)','1.5*sin(t)','0'],a:'0',b:'2*pi',dim:2},
 helix:{name:'Hélice espacial',c:['2*cos(t)','2*sin(t)','t/3'],a:'0',b:'4*pi',dim:3},
 trefoil:{name:'Curva espacial tipo nó trevo',c:['(2+cos(3*t))*cos(2*t)','(2+cos(3*t))*sin(2*t)','sin(3*t)'],a:'0',b:'2*pi',dim:3},
 zigzag:{name:'Exercício · dois segmentos (0,0)–(2,0)–(3,2)',c:['por trechos','por trechos','0'],a:'0',b:'1.5',dim:2,special:true},
 custom:{name:'Minha curva · editar fórmulas',c:['2*cos(t)','2*sin(t)','0'],a:'0',b:'2*pi',dim:2}
};
const SURFACE_PRESETS={
 paraboloid:{name:'Paraboloide · z = (x²+y²)/4',c:['u','v','(u^2+v^2)/4'],b:['-2','2','-2','2']},
 saddle:{name:'Paraboloide hiperbólico · z = (x²−y²)/4',c:['u','v','(u^2-v^2)/4'],b:['-2','2','-2','2']},
 sphere:{name:'Esfera · raio 2',c:['2*sin(v)*cos(u)','2*sin(v)*sin(u)','2*cos(v)'],b:['0','2*pi','0','pi']},
 cylinder:{name:'Cilindro circular · raio 1,5',c:['1.5*cos(u)','1.5*sin(u)','v'],b:['0','2*pi','-2','2']},
 waves:{name:'Superfície ondulada',c:['u','v','sin(u)*cos(v)'],b:['-3','3','-3','3']},
 torus:{name:'Toro parametrizado',c:['(2+0.7*cos(v))*cos(u)','(2+0.7*cos(v))*sin(u)','0.7*sin(v)'],b:['0','2*pi','0','2*pi']},
 custom:{name:'Minha superfície · editar fórmulas',c:['u','v','u*v/4'],b:['-2','2','-2','2']}
};
const state={surfIntMode:'identity',surfIntInit:false,tab:'fields',fieldKey:'rotor',dim:2,curveKey:'circle',surfaceKey:'paraboloid',curveMode:'identity',surfaceMode:'identity',integralMode:'identity',progress:0.25,play:false,lastTime:0,flowPhase:0,analysisPhase:0,zoom:1,yaw:-0.72,pitch:0.46,panx:0,pany:0,hoverCanvas:false,mouseWorld:[0,0,0],mouseCanvas:[0,0],streamSeeds:[],fieldParticles:[],flowRunning:true,emissionAccumulator:0,emissionIndex:0};
let fieldFn,curveFn,surfaceFn,scalarFn,lastIntegral=null,lastFieldError='',raf=null;
function setSelectOptions(id,entries,selected){const e=el(id);e.innerHTML='';for(const [value,label] of entries){const op=document.createElement('option');op.value=value;op.textContent=label;e.appendChild(op);}if(selected)e.value=selected;}
function fieldEntries(dim){return Object.entries(FIELD_PRESETS).filter(([key,p])=>p.dim===dim).map(([key,p])=>[key,p.name]);}
function refreshFieldOptions(key=state.fieldKey){setSelectOptions('fieldPreset',fieldEntries(state.dim),key);setSelectOptions('integralFieldPreset',[...fieldEntries(2),...fieldEntries(3)],state.fieldKey);}
function applyField(key){let d=FIELD_PRESETS[key];if(!d)return;state.fieldKey=key;state.dim=d.dim;['fieldX','fieldY','fieldZ'].forEach((id,i)=>el(id).value=d.c[i]);refreshFieldOptions(key);updateDimButtons();}
// Troca ℝ² ↔ ℝ³ mantendo P e Q. Em ℝ³, R começa em 0; de volta a ℝ², R sai (se P ou Q usam z, valem no plano z = 0).
// Se as componentes coincidem com um campo clássico da nova dimensão, o seletor mostra esse campo.
function switchFieldDim(dim){if(dim===state.dim)return;const P=el('fieldX').value.trim()||'0',Q=el('fieldY').value.trim()||'0';
 const c=[P,Q,'0'],same=x=>String(x).replace(/\s+/g,''),hit=Object.entries(FIELD_PRESETS).find(([k,d])=>d.dim===dim&&!k.startsWith('custom')&&d.c.slice(0,dim).every((x,i)=>same(x)===same(c[i])));
 state.fieldKey=hit?hit[0]:(dim===2?'custom2':'custom3');state.dim=dim;['fieldX','fieldY','fieldZ'].forEach((id,i)=>el(id).value=c[i]);refreshFieldOptions(state.fieldKey);updateDimButtons();}
function applyCurve(key){let d=CURVE_PRESETS[key];if(!d)return;state.curveKey=key;['curveX','curveY','curveZ'].forEach((id,i)=>{el(id).value=d.c[i];el(id).disabled=!!d.special;});el('tMin').value=d.a;el('tMax').value=d.b;el('tMin').disabled=!!d.special;el('tMax').disabled=!!d.special;el('piecewiseHelp').textContent=d.special?'Trecho 1: γ(t)=(2t,0), 0≤t≤1. Trecho 2: γ(t)=(2t,4t−4), 1≤t≤3/2.':'Expressões com t; use 2*pi para um período completo.';el('curvePreset').value=key;el('integralCurvePreset').value=key;}
function applySurface(key){let d=SURFACE_PRESETS[key];if(!d)return;state.surfaceKey=key;['surfaceX','surfaceY','surfaceZ'].forEach((id,i)=>el(id).value=d.c[i]);['uMin','uMax','vMin','vMax'].forEach((id,i)=>el(id).value=d.b[i]);el('surfacePreset').value=key;}
function updateDimButtons(){document.querySelectorAll('[data-dim]').forEach(x=>x.classList.toggle('active',Number(x.dataset.dim)===state.dim));el('fieldZRow').classList.toggle('hide',state.dim===2);el('showStream').parentNode.classList.toggle('hide',state.dim===3);el('showHeat').parentNode.classList.toggle('hide',state.dim===3);el('densityValue').textContent=el('density').value+' × '+el('density').value+(state.dim===3?' × 3':'');}
// Caixas-espelho: o mesmo campo, curva ou superfície editável em mais de um módulo. A caixa de origem continua sendo a fonte;
// a espelho repassa o que é digitado e é recopiada a cada atualização, exceto enquanto está sendo digitada.
const MIRRORS=[['integralFieldX','fieldX'],['integralFieldY','fieldY'],['integralFieldZ','fieldZ'],
 ['integralCurveX','curveX'],['integralCurveY','curveY'],['integralCurveZ','curveZ'],['integralTMin','tMin'],['integralTMax','tMax'],
 ['curtainCurveX','curveX'],['curtainCurveY','curveY'],['curtainTMin','tMin'],['curtainTMax','tMax'],
 ['surfIntX','surfaceX'],['surfIntY','surfaceY'],['surfIntZ','surfaceZ'],['surfIntUMin','uMin'],['surfIntUMax','uMax'],['surfIntVMin','vMin'],['surfIntVMax','vMax'],
 ['surfIntFieldX','fieldX'],['surfIntFieldY','fieldY'],['surfIntFieldZ','fieldZ'],
 ['integralPsi','curvePsi'],['curtainPsi','curvePsi'],['surfIntPsiU','surfPsiU'],['surfIntPsiV','surfPsiV']];
function syncMirrors(){for(const[m,s]of MIRRORS){const box=el(m),src=el(s);if(!box||!src)continue;if(box!==document.activeElement)box.value=src.value;box.disabled=src.disabled;}el('integralFieldZRow')?.classList.toggle('hide',state.dim===2);
 for(const[row,sel]of[['curvePsiRow','curveReparam'],['integralPsiRow','integralReparam'],['curtainPsiRow','v10CurtainReparam'],['surfPsiRow','surfaceReparam'],['surfIntPsiRow','surfaceIntReparam']])el(row)?.classList.toggle('hide',el(sel).value!=='custom');}
function setupMirrors(){listenInput(['curvePsi','surfPsiU','surfPsiV']);for(const[m,s]of MIRRORS)el(m).addEventListener('input',e=>{if(m.startsWith('surfIntField')&&state.dim!==3)switchFieldDim(3);el(s).value=e.target.value;el(s).dispatchEvent(new Event('input'));});}
// Escolher "Personalizado" no seletor mantém as componentes atuais como ponto de partida, em vez de trocar por (−y, x).
function chooseField(key){const d=FIELD_PRESETS[key];if(!d)return;if(!key.startsWith('custom')){applyField(key);return;}if(d.dim!==state.dim)switchFieldDim(d.dim);state.fieldKey=key;refreshFieldOptions(key);updateDimButtons();}
function compileField(){const c=[el('fieldX').value,el('fieldY').value,el('fieldZ').value].map(compileExpr);fieldFn=(pos)=>{const vars={x:pos[0],y:pos[1],z:pos[2]??0};return c.map(f=>f(vars));};}
function compileCurve(){if(state.curveKey==='zigzag'){curveFn={a:0,b:1.5,at(t){return t<=1?[2*t,0,0]:[2*t,4*t-4,0];},deriv(t,side=0){return t<1-1e-9||(Math.abs(t-1)<=1e-9&&side<0)?[2,0,0]:[2,4,0];},breaks:[1],dim:2,special:true};return;}
 const c=[el('curveX').value,el('curveY').value,el('curveZ').value].map(compileExpr),a=compileExpr(el('tMin').value)({}),b=compileExpr(el('tMax').value)({});if(!Number.isFinite(a)||!Number.isFinite(b)||a>=b)throw Error('O domínio da curva deve satisfazer t inicial < t final.');
 const at=t=>c.map(f=>f({t}));const h=Math.max(1e-6,(b-a)*2e-5);curveFn={a,b,at,dim:Math.max(...[at(a),at(b),at((a+b)/2)].map(p=>Math.abs(p[2])))>1e-9?3:2,breaks:[],deriv(t){const left=Math.max(a,t-h),right=Math.min(b,t+h);return mul(sub(at(right),at(left)),1/(right-left));}};
}
function compileSurface(){const c=[el('surfaceX').value,el('surfaceY').value,el('surfaceZ').value].map(compileExpr),b=['uMin','uMax','vMin','vMax'].map(id=>compileExpr(el(id).value)({}));if(!b.every(Number.isFinite)||b[0]>=b[1]||b[2]>=b[3])throw Error('Domínios inválidos. Exija u inicial < u final e v inicial < v final.');surfaceFn={b,at:(u,v)=>c.map(f=>f({u,v}))};}
/* Reparametrizações personalizadas. Curva: t = a + (b − a)·ψ(s); superfície: (u, v) a partir de (U, V)(s, t) em [0, 1]².
   As regras são conferidas por amostragem antes de usar; enquanto a fórmula nova não passa, vale a última válida. */
const PSI={src:null,fn:s=>s*s*s,rev:false},SPSI={src:null,fn:(s,t)=>[s*s,t],rev:false};
function compileCustomPsi(){const src=el('curvePsi').value;if(src===PSI.src)return;const f=compileExpr(src),g=s=>f({s});const v0=g(0),v1=g(1);
 if(!Number.isFinite(v0)||!Number.isFinite(v1))throw Error('ψ(s) precisa estar definida em s = 0 e em s = 1.');
 const inc=Math.abs(v0)<1e-9&&Math.abs(v1-1)<1e-9,dec=Math.abs(v0-1)<1e-9&&Math.abs(v1)<1e-9;
 if(!inc&&!dec)throw Error(`ψ precisa levar 0 e 1 em 0 e 1 (ou em 1 e 0); agora ψ(0) = ${fmt(v0,4)} e ψ(1) = ${fmt(v1,4)}.`);
 let prev=v0;for(let i=1;i<=600;i++){const s=i/600,v=g(s);if(!Number.isFinite(v))throw Error('ψ(s) não está definida em s = '+fmt(s,3)+'.');if(inc?v<=prev:v>=prev)throw Error('ψ(s) precisa ser estritamente monótona em [0, 1]; ela '+(inc?'para de crescer':'para de decrescer')+' perto de s = '+fmt(s,3)+'.');prev=v;}
 PSI.src=src;PSI.fn=g;PSI.rev=dec;}
function compileCustomSurfPsi(){const src=el('surfPsiU').value+'|'+el('surfPsiV').value;if(src===SPSI.src)return;const fu=compileExpr(el('surfPsiU').value),fv=compileExpr(el('surfPsiV').value),g=(s,t)=>[fu({s,t}),fv({s,t})];
 const N=40,eps=1e-7,corner=p=>p.every(x=>Math.abs(x)<1e-9||Math.abs(x-1)<1e-9),onEdge=p=>Math.min(p[0],1-p[0],p[1],1-p[1])<1e-7;
 const C=[[0,0],[1,0],[0,1],[1,1]].map(([s,t])=>g(s,t));if(!C.every(corner)||new Set(C.map(p=>p.map(Math.round).join())).size<4)throw Error('(U, V) precisa levar os quatro cantos de [0, 1]² nos quatro cantos, um em cada.');
 let sign=0;for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const s=i/N,t=j/N,p=g(s,t);if(!p.every(Number.isFinite))throw Error(`(U, V) não está definida em (s, t) = (${fmt(s,3)}, ${fmt(t,3)}).`);
  if(p.some(x=>x<-eps||x>1+eps))throw Error(`(U, V) sai do quadrado [0, 1]² em (s, t) = (${fmt(s,3)}, ${fmt(t,3)}).`);
  if((i===0||i===N||j===0||j===N)&&!onEdge(p))throw Error('(U, V) precisa levar a borda de [0, 1]² na borda; em (s, t) = ('+fmt(s,3)+', '+fmt(t,3)+') ela cai no interior.');
  const h=1e-5,s0=Math.max(0,s-h),s1=Math.min(1,s+h),t0=Math.max(0,t-h),t1=Math.min(1,t+h),a=g(s1,t),b=g(s0,t),c=g(s,t1),d=g(s,t0);
  const det=((a[0]-b[0])*(c[1]-d[1])-(a[1]-b[1])*(c[0]-d[0]))/((s1-s0)*(t1-t0));if(Math.abs(det)>1e-6){const sg=Math.sign(det);if(sign&&sg!==sign)throw Error('O jacobiano de (U, V) muda de sinal perto de (s, t) = ('+fmt(s,3)+', '+fmt(t,3)+'); assim a troca de parâmetros dobra o quadrado.');sign=sg;}}
 if(!sign)throw Error('O jacobiano de (U, V) é zero em todo o quadrado.');SPSI.src=src;SPSI.fn=g;SPSI.rev=sign<0;}
function curveReverses(mode){return mode==='reverse'||(mode==='custom'&&PSI.rev);}
function surfaceReverses(mode){return mode==='reverse'||mode==='swap'||(mode==='custom'&&SPSI.rev);}
function surfaceUV(s,t,mode){switch(mode){case'square':return[s*s,t];case'smooth':return[3*s*s-2*s*s*s,t];case'reverse':return[1-s,t];case'swap':return[t,s];case'custom':return SPSI.fn(s,t);default:return[s,t];}}
function normalizedPhi(s,mode){switch(mode){case'square':return s*s;case'smooth':return 3*s*s-2*s*s*s;case'reverse':return 1-s;case'custom':return PSI.fn(s);default:return s;}}
function phiDerivative(s,mode){switch(mode){case'square':return 2*s;case'smooth':return 6*s*(1-s);case'reverse':return -1;case'custom':{const h=1e-5,a=Math.max(0,s-h),b=Math.min(1,s+h);return(PSI.fn(b)-PSI.fn(a))/(b-a);}default:return 1;}}
function curveParam(q,mode,side=0){const c=curveFn;const t=c.a+(c.b-c.a)*normalizedPhi(q,mode),dt=(c.b-c.a)*phiDerivative(q,mode);const tangent=c.deriv(t,(side===0?0:side*Math.sign(dt||1)));return{t,pos:c.at(t),velocity:mul(tangent,dt),tangent};}
function surfaceParam(s,t,mode){const[U,V]=surfaceUV(s,t,mode);const b=surfaceFn.b;return surfaceFn.at(b[0]+(b[1]-b[0])*U,b[2]+(b[3]-b[2])*V);}
function normSurface(s,t,mode){const h=1e-4;const us=mul(sub(surfaceParam(clamp(s+h,0,1),t,mode),surfaceParam(clamp(s-h,0,1),t,mode)),1/(clamp(s+h,0,1)-clamp(s-h,0,1)));const vs=mul(sub(surfaceParam(s,clamp(t+h,0,1),mode),surfaceParam(s,clamp(t-h,0,1),mode)),1/(clamp(t+h,0,1)-clamp(t-h,0,1)));return{us,vs,n:cross(us,vs)};}
function sampleCurve(n=180){return Array.from({length:n+1},(_,i)=>curveFn.at(curveFn.a+(curveFn.b-curveFn.a)*i/n));}
function detectDim(){if(state.tab==='material')return 2;if(isAnalysisTab())return analysis.dim;return state.tab==='fields'?state.dim:['surfaces','surfaceIntegrals','stokes','gauss'].includes(state.tab)?3:state.tab==='green'?2:curveFn?.dim??2;}
function integralBreaks(mode){if(!curveFn.breaks.length)return[0,1];const out=[0,1];for(const t of curveFn.breaks){let lo=0,hi=1,asc=!curveReverses(mode);for(let i=0;i<45;i++){const mid=(lo+hi)/2;const val=curveFn.a+(curveFn.b-curveFn.a)*normalizedPhi(mid,mode);if((val<t)===asc)lo=mid;else hi=mid;}out.push((lo+hi)/2);}return out.sort((a,b)=>a-b);}
function integrand(q,mode,kind,side=0){const p=curveParam(q,mode,side),f=fieldFn(p.pos);if(!p.pos.every(Number.isFinite)||!p.velocity.every(Number.isFinite))return NaN;if(kind==='scalar')return scalarFn({x:p.pos[0],y:p.pos[1],z:p.pos[2]})*norm(p.velocity);return dot(f,p.velocity);}
function simpson(kind,mode){let sum=0,parts=integralBreaks(mode);for(let j=0;j<parts.length-1;j++){const a=parts[j],b=parts[j+1],n=400,step=(b-a)/n;let s=integrand(a,mode,kind,+1)+integrand(b,mode,kind,-1);for(let i=1;i<n;i++)s+=(i%2?4:2)*integrand(a+i*step,mode,kind,0);sum+=s*step/3;}return sum;}
function surfaceArea(mode){let sum=0,n=42;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=(i+.5)/n,y=(j+.5)/n;sum+=norm(normSurface(x,y,mode).n)/(n*n);}return sum;}
function calculateIntegral(){scalarFn=compileExpr(el('scalarExpr').value);lastIntegral={s0:simpson('scalar','identity'),s1:simpson('scalar',state.integralMode),v0:simpson('vector','identity'),v1:simpson('vector',state.integralMode)};}
// Renderizador Canvas 2D/3D com câmera ortográfica e movimento livre.
const canvas=el('mainCanvas'),ctx=canvas.getContext('2d');let CW=900,CH=550,DPR=1;
function resizeCanvas(){const b=canvas.getBoundingClientRect();if(b.width<1||b.height<1)return;DPR=Math.min(2,window.devicePixelRatio||1);CW=b.width;CH=b.height;canvas.width=Math.round(CW*DPR);canvas.height=Math.round(CH*DPR);ctx.setTransform(DPR,0,0,DPR,0,0);render();if(state.tab==='integrals')renderCharts();if(['curves','green','stokes','gauss'].includes(state.tab))v8UpdateCharts();}
function project(p,dim=detectDim()){let x=p[0]||0,y=p[1]||0,z=p[2]||0;const scale=Math.min(CW,CH)/(dim===3?8.5:9.0)*state.zoom;
 if(dim===2)return[CW/2+state.panx+scale*x,CH/2+state.pany-scale*y,0];
 return atlasCamera.project([x,y,z],CW/2+state.panx,CH/2+state.pany,scale,-state.yaw,-state.pitch);}
function worldLine(a,b,color='#d1d4d7',width=1,dash=null,dim=detectDim()){const p=project(a,dim),q=project(b,dim);if(!p.every(Number.isFinite)||!q.every(Number.isFinite))return;ctx.save();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash||[]);ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.stroke();ctx.restore();}
function worldPolyline(pts,color,width=2,dash=null,dim=detectDim()){ctx.save();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash||[]);ctx.lineJoin='round';ctx.lineCap='round';let active=false;ctx.beginPath();for(let i=0;i<pts.length;i++){const p=project(pts[i],dim);if(!p.every(Number.isFinite)){active=false;continue;}if(!active){ctx.moveTo(p[0],p[1]);active=true;}else ctx.lineTo(p[0],p[1]);}ctx.stroke();ctx.restore();}
function dotAt(pos,color,r=5,dim=detectDim()){const q=project(pos,dim);if(!q.every(Number.isFinite))return;ctx.save();ctx.beginPath();ctx.arc(q[0],q[1],r,0,2*Math.PI);ctx.fillStyle=color;ctx.fill();ctx.lineWidth=1.2;ctx.strokeStyle='rgba(23,25,29,.7)';ctx.stroke();ctx.restore();ctx.beginPath();ctx.arc(q[0],q[1],r+3,0,2*Math.PI);ctx.strokeStyle=color+'88';ctx.lineWidth=1;ctx.stroke();}
function arrowAt(a,b,color,width=1.65,dim=detectDim()){const p=project(a,dim),q=project(b,dim);const dx=q[0]-p[0],dy=q[1]-p[1],d=Math.hypot(dx,dy);if(!Number.isFinite(d)||d<.7||d>2000)return;
 const vx=dx/d,vy=dy/d,k=clamp(d*.24,3.5,8);ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.stroke();ctx.beginPath();ctx.moveTo(q[0],q[1]);ctx.lineTo(q[0]-vx*k-vy*k*.5,q[1]-vy*k+vx*k*.5);ctx.lineTo(q[0]-vx*k+vy*k*.5,q[1]-vy*k-vx*k*.5);ctx.closePath();ctx.fill();}
function labelAt(p,text,color='#4f5254',dim=detectDim()){let q=project(p,dim);ctx.font='11px system-ui';ctx.fillStyle=color;ctx.fillText(text,q[0]+7,q[1]-8);}
function drawGrid2D(){for(let k=-10;k<=10;k++){worldLine([k,-10],[k,10],k===0?'#82a1bc':'#dcdee2',k===0?1.35:.65,null,2);worldLine([-10,k],[10,k],k===0?'#82a1bc':'#dcdee2',k===0?1.35:.65,null,2);}labelAt([4.1,0],'x','#4f5254',2);labelAt([0,4.1],'y','#4f5254',2);}
function drawGrid3D(){for(let k=-4;k<=4;k++){worldLine([k,-4,0],[k,4,0],'#dde0e3',.8,null,3);worldLine([-4,k,0],[4,k,0],'#dde0e3',.8,null,3);}
 worldLine([-4.4,0,0],[4.5,0,0],'#b05265',1.4,null,3);worldLine([0,-4.4,0],[0,4.5,0],'#007871',1.4,null,3);worldLine([0,0,-4],[0,0,4.5],'#716ebe',1.4,null,3);labelAt([4.3,0,0],'x','#9e515d',3);labelAt([0,4.3,0],'y','#006760',3);labelAt([0,0,4.3],'z','#6c61ab',3);}
function colorForMagnitude(m){const t=clamp(m/5,0,1);const r=Math.round(0+190*t),g=Math.round(118-38*t),b=Math.round(110-90*t);return`rgb(${r},${g},${b})`;}
function drawField(){if(state.dim===2)drawField2D();else drawField3D();}
function inverseProject2D(px,py){const scale=Math.min(CW,CH)/9.0*state.zoom;return[(px-CW/2-state.panx)/scale,-(py-CH/2-state.pany)/scale,0];}
function integrateFieldLine(seed,sign=1,dim=2,maxSteps=120){let p=[...seed],pts=[];for(let k=0;k<maxSteps;k++){if(Math.abs(p[0])>4.6||Math.abs(p[1])>4.6||Math.abs((p[2]||0))>4.6)break;pts.push([p[0],p[1],p[2]||0]);let f=fieldFn([p[0],p[1],p[2]||0]);let len=norm(f);if(!Number.isFinite(len)||len<.02)break;let dt=(sign*(dim===2?.085:.075))/(1+.12*len);p=[p[0]+f[0]*dt,p[1]+f[1]*dt,(p[2]||0)+(f[2]||0)*dt];}return pts;}
let flowCache={key:'',lines:[]};
function getAutoStreamlines(dim){const density=Number(el('density').value),key=[dim,density,el('fieldX').value,el('fieldY').value,el('fieldZ').value].join('|');if(flowCache.key===key)return flowCache.lines;const lines=[];
 if(dim===2){const spacing=1.45-.1*(density-5)/2;for(let sx=-3.2;sx<=3.21;sx+=spacing)for(let sy=-3.1;sy<=3.11;sy+=spacing){for(const sign of [-1,1]){const pts=integrateFieldLine([sx,sy,0],sign,2,115);if(pts.length>=3)lines.push({pts,sign,meta:pathLengths(pts)});}}}
 else{const seeds=[];for(let z=-1.4;z<=1.41;z+=1.4)for(let a=-1;a<=1.01;a+=1){seeds.push([2.2*a,-2.2,z]);seeds.push([-2.2,2.2*a,z]);}for(const seed of seeds){const fw=integrateFieldLine(seed,1,3,75),bw=integrateFieldLine(seed,-1,3,55),pts=bw.slice().reverse().concat(fw.slice(1));if(pts.length>=4)lines.push({pts,sign:1,meta:pathLengths(pts)});}}
 flowCache={key,lines};return lines;}
function pathLengths(pts){let lens=[0],total=0;for(let i=1;i<pts.length;i++){total+=norm(sub(pts[i],pts[i-1]));lens.push(total);}return{lens,total};}
function pointAlongPath(pts,meta,s){if(!pts.length)return null;const total=meta.total;if(total<1e-9)return pts[0];let target=((s%1)+1)%1*total;let lens=meta.lens;let i=1;while(i<lens.length&&lens[i]<target)i++;if(i>=lens.length)return pts[pts.length-1];const a=pts[i-1],b=pts[i],seg=lens[i]-lens[i-1],t=seg<1e-9?0:(target-lens[i-1])/seg;return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,(a[2]||0)+((b[2]||0)-(a[2]||0))*t];}
function drawMovingParticles(pts,color,dim=2,count=2,offset=0){if(pts.length<2)return;const meta=pathLengths(pts);if(meta.total<.16)return;for(let j=0;j<count;j++){const pos=pointAlongPath(pts,meta,state.flowPhase+offset+j/count);if(pos)dotAt(pos,color,dim===2?3.1:3.0,dim);}}
function drawSenseArrowOnPath(pts,color,dim=2,offset=.5){if(pts.length<3)return;const meta=pathLengths(pts);if(meta.total<.45)return;const a=pointAlongPath(pts,meta,offset-.018),b=pointAlongPath(pts,meta,offset+.018);if(a&&b)arrowAt(a,b,color,1.4,dim);}
function updateFieldProbeText(){const badge=el('fieldProbe');if(!badge)return;if(state.tab!=='fields'||!el('showProbe').checked||state.dim!==2||!state.hoverCanvas){badge.style.display='none';return;}const p=state.mouseWorld,F=fieldFn(p),m=norm(F);badge.style.display='inline-block';badge.innerHTML='<i style="background:var(--purple)"></i>'+`P=(${fmt(p[0],2)}; ${fmt(p[1],2)}) &nbsp; F≈(${fmt(F[0],2)}; ${fmt(F[1],2)}) &nbsp; ‖F‖≈${fmt(m,2)}`;}
function drawFieldProbe(){updateFieldProbeText();if(state.tab!=='fields'||!el('showProbe').checked||state.dim!==2||!state.hoverCanvas)return;const p=state.mouseWorld,F=fieldFn(p),m=norm(F);dotAt(p,'#7467ce',4.3,2);if(Number.isFinite(m)&&m>1e-7)arrowAt(p,add(p,mul(F,Math.min(.52,.48*Math.tanh(m/2))/m)),'#7063b0',2.1,2);const q=project(p,2);const boxText=`P=(${fmt(p[0],2)}; ${fmt(p[1],2)})  F=(${fmt(F[0],2)}; ${fmt(F[1],2)})`;ctx.save();ctx.font='12px sans-serif';const pad=7,w=ctx.measureText(boxText).width+2*pad,x=clamp(q[0]+12,12,CW-w-8),y=clamp(q[1]-32,12,CH-28);ctx.fillStyle='rgba(233,236,239,.9)';ctx.strokeStyle='#9c9ddc';ctx.lineWidth=1;ctx.beginPath();ctx.roundRect(x,y,w,24,8);ctx.fill();ctx.stroke();ctx.fillStyle='#29282b';ctx.fillText(boxText,x+pad,y+16);ctx.restore();}
function addStreamSeed(pos){state.streamSeeds.push({pos:[pos[0],pos[1],pos[2]||0],dim:state.dim});if(state.streamSeeds.length>14)state.streamSeeds.shift();}
function spawnFieldParticle(pos){if(!pos.every(Number.isFinite))return;state.fieldParticles.push({pos:[pos[0],pos[1],pos[2]||0],dim:state.dim,trail:[[pos[0],pos[1],pos[2]||0]],age:0,life:18});if(state.fieldParticles.length>180)state.fieldParticles.splice(0,state.fieldParticles.length-180);}
function particleVelocity(pos){const F=fieldFn(pos);return F&&F.every(Number.isFinite)?F:null;}
function stepFieldParticles(delta){if(!fieldFn||delta<=0)return;const speed=Number(el('flowSpeed').value)/100,limit=Number(el('particleTrail').value)||55;
state.fieldParticles=state.fieldParticles.filter(pt=>{if(pt.dim!==state.dim)return true;let p=pt.pos.slice();const steps=Math.max(2,Math.ceil(delta*speed*28)),h=delta*speed/steps;for(let k=0;k<steps;k++){const k1=particleVelocity(p);if(!k1){pt.age=pt.life+1;break;}const mid=add(p,mul(k1,h*.5)),k2=particleVelocity(mid);if(!k2){pt.age=pt.life+1;break;}p=add(p,mul(k2,h));if(!p.every(Number.isFinite)||Math.abs(p[0])>5.1||Math.abs(p[1])>5.1||Math.abs(p[2]||0)>5.1){pt.age=pt.life+1;break;}pt.trail.push(p.slice());if(pt.trail.length>limit)pt.trail.splice(0,pt.trail.length-limit);}pt.pos=p;pt.age+=delta;return pt.age<pt.life;});}
function emitFieldParticles(delta){if(!el('continuousEmission').checked||!state.streamSeeds.some(p=>p.dim===state.dim))return;state.emissionAccumulator+=delta*Number(el('emissionRate').value);const seeds=state.streamSeeds.filter(p=>p.dim===state.dim);let iterations=0;while(state.emissionAccumulator>=1&&iterations<8){const seed=seeds[(state.emissionIndex++)%seeds.length];spawnFieldParticle(seed.pos);state.emissionAccumulator-=1;iterations++;}}
function drawInteractiveFieldObjects(dim){const seeds=state.streamSeeds.filter(s=>s.dim===dim);seeds.forEach((seed,k)=>{const fw=integrateFieldLine(seed.pos,1,dim,dim===2?135:90),bw=integrateFieldLine(seed.pos,-1,dim,dim===2?95:65),pts=bw.slice().reverse().concat(fw.slice(1));if(pts.length>1){worldPolyline(pts,'#5b5100',2.4,null,dim);if(el('showSenseArrows').checked)drawSenseArrowOnPath(pts,'#453806',dim,.46);if(el('animateFlow').checked)drawMovingParticles(pts,'#6a5500',dim,Math.max(1,Number(el('flowParticles').value||2)-1),(0.11*k)%1);}dotAt(seed.pos,'#483f00',5,dim);if(dim===2)labelAt(seed.pos,'s'+(k+1),'#433804',dim);});state.fieldParticles.filter(p=>p.dim===dim).forEach(pt=>{if(pt.trail.length>1)worldPolyline(pt.trail,'#915319cc',1.9,null,dim);dotAt(pt.pos,'#995c00',4.3,dim);});}
function drawField2D(){drawGrid2D();if(el('showHeat').checked){const n=45,step=8/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=-4+(i+.5)*step,y=-4+(j+.5)*step,m=norm(fieldFn([x,y,0]));if(!Number.isFinite(m))continue;let q=project([x-step*.53,y+step*.53],2),r=project([x+step*.53,y-step*.53],2);ctx.fillStyle=`rgba(${Math.round(190*clamp(m/5,0,1))},${Math.round(118-38*clamp(m/5,0,1))},${Math.round(110-90*clamp(m/5,0,1))},0.07)`;ctx.fillRect(q[0],q[1],r[0]-q[0]+.4,r[1]-q[1]+.4);}}
 if(el('showStream').checked){const lines=getAutoStreamlines(2),particles=Number(el('flowParticles').value||2);for(const item of lines)worldPolyline(item.pts,item.sign>0?'#23948b66':'#68a3c144',.95,null,2);
   for(let i=0;i<lines.length;i++){const item=lines[i];if(el('showSenseArrows').checked&&item.sign>0)drawSenseArrowOnPath(item.pts,'#00645e',2,.52+.07*Math.sin(i));if(el('animateFlow').checked&&item.sign>0)drawMovingParticles(item.pts,'#007d4c',2,particles,(i*.137)%1);}}
 if(el('showVectors').checked){const n=Number(el('density').value);for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=-3.5+7*i/(n-1),y=-3.5+7*j/(n-1),f=fieldFn([x,y,0]),m=Math.hypot(f[0],f[1]);if(!Number.isFinite(m)||m<1e-7)continue;const length=.43*Math.tanh(m/2.2);const end=[x+length*f[0]/m,y+length*f[1]/m,0];arrowAt([x,y,0],end,colorForMagnitude(m),1.5,2);}}
 drawInteractiveFieldObjects(2);drawFieldProbe();}
function drawField3D(){drawGrid3D();if(el('showStream').checked){const lines=getAutoStreamlines(3),particles=Number(el('flowParticles').value||2);for(let idx=0;idx<lines.length;idx++){const pts=lines[idx].pts;worldPolyline(pts,'#00877b77',1.1,null,3);if(el('showSenseArrows').checked)drawSenseArrowOnPath(pts,'#00665d',3,.58);if(el('animateFlow').checked)drawMovingParticles(pts,'#00645d',3,particles,(idx*.173)%1);}}
 if(el('showVectors').checked){const n=Number(el('density').value),items=[];for(let k=0;k<3;k++)for(let i=0;i<n;i++)for(let j=0;j<n;j++){const p=[-2.75+5.5*i/(n-1),-2.75+5.5*j/(n-1),-2+2*k],f=fieldFn(p),m=norm(f);if(!Number.isFinite(m)||m<1e-8)continue;const length=.35*Math.tanh(m/2.4);items.push({p,q:add(p,mul(f,length/m)),m,depth:project(p,3)[2]});}items.sort((a,b)=>b.depth-a.depth);for(const item of items)arrowAt(item.p,item.q,colorForMagnitude(item.m),1.4,3);}
 drawInteractiveFieldObjects(3);}function drawCurve(){const dim=curveFn.dim;if(dim===2)drawGrid2D();else drawGrid3D();const pts=sampleCurve(320);worldPolyline(pts,'#007c73',3,null,dim);worldPolyline(pts,'#985c00a8',1.9,[8,8],dim);const mode=state.tab==='integrals'?state.integralMode:state.curveMode;let p0=curveParam(state.progress,'identity'),p1=curveParam(state.progress,mode);dotAt(p0.pos,'#007c73',6,dim);dotAt(p1.pos,'#995a00',5,dim);
 if(el('showTangents').checked&&state.tab==='curves'){const t0=norm(p0.velocity),t1=norm(p1.velocity);if(t0>1e-7)arrowAt(p0.pos,add(p0.pos,mul(p0.velocity,.65/t0)),'#007c73',2.2,dim);if(t1>1e-7)arrowAt(p1.pos,add(p1.pos,mul(p1.velocity,.65/t1)),'#995a00',2.2,dim);}
 if(state.tab==='integrals'){const num=35;for(let i=0;i<=num;i++){const q=i/num,pos=curveParam(q,'identity').pos;const F=fieldFn(pos),m=norm(F);if(Number.isFinite(m)&&m>1e-6){let end=add(pos,mul(F,Math.min(.38,.4*Math.tanh(m/2))/m));arrowAt(pos,end,'#7468bf89',1.1,dim);}}}}
function drawSurface(){drawGrid3D();const mode=state.tab==='surfaceIntegrals'?state.surfIntMode:state.surfaceMode,N=30,cells=[];for(let i=0;i<N;i++)for(let j=0;j<N;j++){const a=surfaceParam(i/N,j/N,'identity'),b=surfaceParam((i+1)/N,j/N,'identity'),c=surfaceParam((i+1)/N,(j+1)/N,'identity'),d=surfaceParam(i/N,(j+1)/N,'identity');const mid=mul(add(add(a,b),add(c,d)),.25);cells.push({points:[a,b,c,d],depth:project(mid,3)[2],n:cross(sub(b,a),sub(d,a))});}
 cells.sort((a,b)=>b.depth-a.depth);for(const f of cells){const normal=norm(f.n)>1e-12?f.n[2]/norm(f.n):0;const lit=clamp(.55+.2*normal,0,1);ctx.beginPath();f.points.forEach((p,i)=>{const q=project(p,3);i===0?ctx.moveTo(q[0],q[1]):ctx.lineTo(q[0],q[1]);});ctx.closePath();ctx.fillStyle=`rgba(${Math.round(118+62*lit)},${Math.round(160+50*lit)},${Math.round(186+40*lit)},.78)`;ctx.fill();ctx.strokeStyle='#d3d7d955';ctx.lineWidth=.45;ctx.stroke();}
 const mesh=(m,col,width,dash)=>{for(let fixed=0;fixed<=8;fixed++){const x=fixed/8;const along1=[],along2=[];for(let i=0;i<=90;i++){const t=i/90;along1.push(surfaceParam(x,t,m));along2.push(surfaceParam(t,x,m));}worldPolyline(along1,col,width,dash,3);worldPolyline(along2,col,width,dash,3);}};
 if(el('surfaceMeshOriginal').checked)mesh('identity','#00777070',.8,null);
 if(el('surfaceMeshNew').checked)mesh(mode,'#915b00cc',1.3,mode==='identity'?[4,4]:null);
 const s=state.progress,v=Number(el('surfaceProbeV').value)/100;const pp=surfaceParam(s,v,mode);dotAt(pp,'#e0a400',5,3);if((state.tab==='surfaceIntegrals'?el('surfIntShowNormals'):el('showNormals')).checked){const Nvec=normSurface(s,v,mode).n,k=norm(Nvec);if(k>1e-10)arrowAt(pp,add(pp,mul(Nvec,1.0/k)),'#8756ac',2.5,3);}
}
function render(){if(!ctx||CW<=0)return;ctx.clearRect(0,0,CW,CH);if(!fieldFn||!curveFn||!surfaceFn)return;try{if(state.tab==='fields')drawField();else if(state.tab==='material')materialDraw();else if(state.tab==='surfaces')drawSurface();else if(state.tab==='surfaceIntegrals')drawSurfaceIntegral();else if(state.tab==='green')drawGreen();else if(state.tab==='stokes')drawStokes();else if(state.tab==='gauss')drawGauss();else if(isAnalysisTab())analysisDraw();else drawCurve();}catch(e){setError('Não foi possível desenhar: '+e.message);}}
function drawChart(id,kind){const e=el(id),b=e.getBoundingClientRect();if(b.width<1)return;const dpr=Math.min(2,window.devicePixelRatio||1);e.width=b.width*dpr;e.height=b.height*dpr;const C=e.getContext('2d');C.setTransform(dpr,0,0,dpr,0,0);const w=b.width,h=b.height,pad={l:35,r:9,t:14,b:20};C.clearRect(0,0,w,h);
 if(!lastIntegral)return;const xs=Array.from({length:201},(_,i)=>i/200),series=['identity',state.integralMode].map(mode=>xs.map(q=>integrand(q,mode,kind)));const finite=series.flat().filter(Number.isFinite);if(!finite.length)return;let lo=Math.min(0,...finite),hi=Math.max(0,...finite);if(hi-lo<1e-9){hi+=1;lo-=1;}const ypx=v=>pad.t+(hi-v)/(hi-lo)*(h-pad.t-pad.b);const xpx=q=>pad.l+q*(w-pad.l-pad.r);C.font='10px sans-serif';C.strokeStyle='#d6d9dc';C.fillStyle='#5f7a8f';C.lineWidth=1;for(let i=0;i<=4;i++){let v=lo+(hi-lo)*i/4,y=ypx(v);C.beginPath();C.moveTo(pad.l,y);C.lineTo(w-pad.r,y);C.stroke();C.fillText(fmt(v,1),3,y+3);}for(let k=0;k<2;k++){C.beginPath();C.strokeStyle=k===0?'#007c73':'#995a00';C.lineWidth=k===0?2:1.7;C.setLineDash(k===0?[]:[5,3]);let active=false;for(let i=0;i<xs.length;i++){const v=series[k][i];if(!Number.isFinite(v)){active=false;continue;}if(!active){C.moveTo(xpx(xs[i]),ypx(v));active=true;}else C.lineTo(xpx(xs[i]),ypx(v));}C.stroke();}C.setLineDash([]);C.fillStyle='#66696b';C.fillText('s',w-12,h-5);C.fillText('0',pad.l-3,h-5);C.fillText('1',w-14,h-5);}
function renderCharts(){if(state.tab==='material'){materialDrawCharts();return;}if(state.tab!=='integrals')return;drawChart('scalarPlot','scalar');drawChart('vectorPlot','vector');}
function setError(message=''){el('errorBox').textContent=message;el('errorBox').classList.toggle('show',!!message);}
function card(title,body,note=''){return `<div class="math-card"><div class="eyebrow">${title}</div>${body}${note?`<div class="note">${note}</div>`:''}</div>`;}
function math(m){return `<div class="math">${escapeHtml(m)}</div>`;}
function kpi(value,label,orange=false){return `<div class="kpi${orange?' orange':''}"><b>${fmt(value,6)}</b><small>${label}</small></div>`;}
function keyStat(label,value){return `<div class="stat"><span>${label}</span><b>${value}</b></div>`;}
function curveLength(){const n=1000;let l=0,prev=curveFn.at(curveFn.a);for(let i=1;i<=n;i++){const p=curveFn.at(curveFn.a+(curveFn.b-curveFn.a)*i/n);l+=norm(sub(p,prev));prev=p;}return l;}
function fieldInfo(){let p=[1,1,state.dim===3?1:0],f=fieldFn(p),h=1e-4;const partial=(index,coordinate)=>{let left=[...p],right=[...p];left[coordinate]-=h;right[coordinate]+=h;return(fieldFn(right)[index]-fieldFn(left)[index])/(2*h);};
 const div=partial(0,0)+partial(1,1)+(state.dim===3?partial(2,2):0),curl=state.dim===3?[partial(2,1)-partial(1,2),partial(0,2)-partial(2,0),partial(1,0)-partial(0,1)]:partial(1,0)-partial(0,1);
 const comp=[el('fieldX').value,el('fieldY').value,...(state.dim===3?[el('fieldZ').value]:[])].join(', ');
 return card('Definição',math(`F(x,y${state.dim===3?',z':''}) = (${comp})`),'Cada seta representa F(p) aplicada no ponto p. O comprimento foi normalizado visualmente para evitar saturação.')+
 card('Leitura no ponto de teste',math(`p = (${p.slice(0,state.dim).join(', ')})`)+`<div class="stat-grid">${keyStat('F(p)',escapeHtml('('+f.slice(0,state.dim).map(x=>fmt(x,3)).join('; ')+')'))}${keyStat('‖F(p)‖',fmt(norm(f.slice(0,state.dim)),4))}</div>`)+
 card('Operadores diferenciais',math(`div F ≈ ${fmt(div)}`)+math(state.dim===2?`rot F = ∂Q/∂x − ∂P/∂y ≈ ${fmt(curl)}`:`rot F ≈ (${curl.map(x=>fmt(x,3)).join('; ')})`),'Derivadas parciais aproximadas por diferenças centrais no ponto p.')+
 card('Para investigar','<div class="explain">Compare campos radiais, rotacionais e gradientes. Ative as linhas de fluxo em ℝ²; no espaço, gire a visualização para perceber a direção de cada vetor.</div>');
}
function reparamDescription(mode,a,b){const A=fmt(a,4),D=fmt(b-a,4),B=fmt(b,4);switch(mode){case'square':return`φ(s) = ${A} + ${D}·s²`;case'smooth':return`φ(s) = ${A} + ${D}·(3s²−2s³)`;case'reverse':return`φ(s) = ${B} − ${D}·s`;case'custom':return`φ(s) = ${A} + ${D}·ψ(s),  ψ(s) = ${el('curvePsi').value}`;default:return`φ(s) = ${A} + ${D}·s`;}}
function curveInfo(){const c=curveFn,mode=state.curveMode;const pos=curveParam(state.progress,mode),v=norm(pos.velocity),l=curveLength();const names=state.curveKey==='zigzag'?'γ(t) = (2t,0) [0,1]; (2t,4t−4) [1,3/2]':`γ(t) = (${['curveX','curveY','curveZ'].map(id=>el(id).value).join(', ')})`;
 return card('Curva original',math(names)+math(`t ∈ [${fmt(c.a,4)}, ${fmt(c.b,4)}]`),'A imagem geométrica é o conjunto dos pontos γ(t).')+
 card('Mudança de parâmetro',math(reparamDescription(mode,c.a,c.b))+math('γ̃(s) = γ(φ(s)),      0 ≤ s ≤ 1')+`<div class="stat-grid">${keyStat('s atual',fmt(state.progress,4))}${keyStat('t = φ(s)',fmt(pos.t,4))}${keyStat('‖dγ̃/ds‖',fmt(v,4))}${keyStat('Orientação',curveReverses(mode)?'Invertida':'Preservada')}</div>`,'Os pontos ciano e laranja representam instantes de parâmetros normalizados iguais, mas velocidades e posições podem ser diferentes.')+
 card('Comprimento de arco',kpi(l,'unidades de comprimento')+math('L(γ) = ∫ ‖γ′(t)‖ dt'),'O comprimento permanece o mesmo sob reparametrizações regulares que percorrem toda a curva, inclusive ao inverter a orientação.')+
 card('Regra da cadeia',math('dγ̃/ds = γ′(φ(s)) · φ′(s)'),'Uma reparametrização altera a velocidade; se φ′(s) é negativa, inverte o sentido de percurso.');}
function surfaceInfo(){const b=surfaceFn.b,mode=state.surfaceMode,p=surfaceParam(state.progress,Number(el('surfaceProbeV').value)/100,mode),N=normSurface(state.progress,Number(el('surfaceProbeV').value)/100,mode),area0=surfaceArea('identity'),area1=mode==='identity'?area0:surfaceArea(mode);
 let transformation={identity:'u = u₀ + (u₁−u₀)s,  v = v₀ + (v₁−v₀)t',square:'u = u₀ + (u₁−u₀)s²,  v = v₀ + (v₁−v₀)t',smooth:'u = u₀ + (u₁−u₀)(3s²−2s³),  v = v₀ + (v₁−v₀)t',swap:'u = u₀ + (u₁−u₀)t,  v = v₀ + (v₁−v₀)s',custom:'u = u₀ + (u₁−u₀)U(s,t),  v = v₀ + (v₁−v₀)V(s,t),  U = '+el('surfPsiU').value+',  V = '+el('surfPsiV').value,reverse:'u = u₀ + (u₁−u₀)(1−s),  v = v₀ + (v₁−v₀)t'}[mode];
 return card('Superfície',math('X(u,v) = ('+['surfaceX','surfaceY','surfaceZ'].map(id=>el(id).value).join(', ')+')')+math(`u ∈ [${fmt(b[0],3)}, ${fmt(b[1],3)}], v ∈ [${fmt(b[2],3)}, ${fmt(b[3],3)}]`))+
 card('Reparametrização',math(transformation)+math('X̃(s,t) = X(u(s,t),v(s,t))'),'A malha laranja é a imagem das linhas coordenadas do novo domínio.')+
 card('Elemento de área',math('dS = ‖Xᵤ × Xᵥ‖ du dv')+kpi(area0,'área aproximada')+`<div class="stat-grid">${keyStat('Área reparametrizada',fmt(area1,4))}${keyStat('Diferença',fmt(Math.abs(area1-area0),5))}</div>`,'Área aproximada por amostragem do jacobiano de superfície. Diferenças pequenas decorrem da quadratura.')+
 card('Vetores tangentes e normal',math('X̃ₛ × X̃ₜ ≈ ('+N.n.map(x=>fmt(x,3)).join('; ')+')')+math('‖X̃ₛ × X̃ₜ‖ ≈ '+fmt(norm(N.n)))+math('P = ('+p.map(x=>fmt(x,3)).join('; ')+')'),'A seta lilás indica a normal orientada do novo sistema de parâmetros. Inverter u ou trocar parâmetros pode mudar o sentido da normal.');
}
function integralInfo(){const c=curveFn,m=state.integralMode,R=lastIntegral;if(!R)return'';const f=el('scalarExpr').value,comp=[el('fieldX').value,el('fieldY').value,...(state.dim===3?[el('fieldZ').value]:[])].join(', '),n0=c.dim===3?3:2;
 const originalCurves=state.curveKey==='zigzag'?'γ(t) por trechos: (2t,0), (2t,4t−4)':`γ(t) = (${['curveX','curveY','curveZ'].map(id=>el(id).value).slice(0,n0).join(', ')})`;
 const diffS=Math.abs(R.s1-R.s0),diffV=Math.abs(R.v1-(curveReverses(m)?-R.v0:R.v0));
 let html=card('Dados do problema',math(originalCurves)+math('f(x,y,z) = '+f)+math('F = ('+comp+')')+math(reparamDescription(m,c.a,c.b)));
 if(el('showScalarInt').checked)html+=card('Integral de linha escalar',math('I₁ = ∫γ f ds = ∫ f(γ(t)) ‖γ′(t)‖ dt')+kpi(R.s0,'original')+`<div class="stat-grid">${keyStat('Reparametrizada',fmt(R.s1,6))}${keyStat('Diferença absoluta',fmt(diffS,7))}</div>`,'A orientação não altera ∫ f ds porque ds é um elemento de comprimento não negativo.');
 if(el('showVectorInt').checked)html+=card('Integral de campo vetorial',math('I₂ = ∫γ F · dr = ∫ F(γ(t)) · γ′(t) dt')+kpi(R.v0,'original',true)+`<div class="stat-grid">${keyStat('Reparametrizada',fmt(R.v1,6))}${keyStat('Erro em relação ao sinal esperado',fmt(diffV,7))}</div>`,'Ao inverter a orientação, ∫ F · dr muda de sinal; ∫ f ds não muda.');
 if(state.curveKey==='zigzag'&&state.fieldKey==='lesson')html+=card('Conferência exata do exemplo da aula',math('∫γ xy dx + (x−y) dy = 17/3')+math('17/3 = '+fmt(17/3,9))+`<div class="stat-grid">${keyStat('Valor numérico',fmt(R.v0,8))}${keyStat('Erro absoluto',fmt(Math.abs(R.v0-17/3),9))}</div>`,'No primeiro segmento, a integral vale zero. No segundo, use (x,y)=(2t,4t−4), com 1 ≤ t ≤ 3/2.');
 html+=card('Interpretação geométrica','<div class="explain"><span style="color:var(--cyan)">∫ f ds</span> pondera os comprimentos dos pequenos trechos da curva. <span style="color:var(--orange)">∫ F · dr</span> acumula o trabalho realizado pela componente tangencial do campo ao longo do percurso.</div>');return html;
}
function updateInfo(){try{let h=state.tab==='material'?materialInfo():['surfaceIntegrals','green','stokes','gauss'].includes(state.tab)?theoremInfo():isAnalysisTab()?analysisInfo():state.tab==='fields'?fieldInfo():state.tab==='curves'?curveInfo():state.tab==='surfaces'?surfaceInfo():integralInfo();el('mathContent').innerHTML=h;}catch(e){setError('Painel matemático: '+e.message);}}
function updateLegend(){let legend='';if(state.tab==='fields')legend='<span><i style="background:var(--cyan)"></i>Vetores F(p)</span><span><i style="background:var(--orange)"></i>Maior magnitude</span><span id="fieldProbe" style="display:none"></span>';
 if(state.tab==='material')legend='<span><i style="background:#00766a"></i>Região transportada</span><span><i style="background:#995a00"></i>Região inicial / DΦₜ</span><span><i style="background:#7c5cab"></i>Centro e tangentes</span>';
 if(state.tab==='curves')legend='<span><i style="background:var(--cyan)"></i>Trajetória original · ponto</span><span><i style="background:var(--orange)"></i>Reparametrização · ponto</span>';
 if(state.tab==='surfaces')legend='<span><i style="background:var(--cyan)"></i>Malha original</span><span><i style="background:var(--orange)"></i>Malha nova</span><span><i style="background:#8756ac"></i>Normal</span>';
 if(state.tab==='integrals')legend='<span><i style="background:var(--cyan)"></i>Curva orientada</span><span><i style="background:#7468bf"></i>Campo na curva</span>';
 if(state.tab==='surfaceIntegrals')legend='<span><i style="background:var(--cyan)"></i>Superfície</span><span><i style="background:var(--orange)"></i>Nova malha</span><span><i style="background:#8756ac"></i>Normal e campo</span>';
 if(state.tab==='green')legend='<span><i style="background:var(--cyan)"></i>Região D</span><span><i style="background:var(--orange)"></i>Fronteira orientada</span><span><i style="background:#7467ce"></i>Campo F</span>';
 if(state.tab==='stokes')legend='<span><i style="background:var(--cyan)"></i>Superfície Σ</span><span><i style="background:var(--orange)"></i>Curva ∂Σ</span><span><i style="background:#8756ac"></i>Normais</span>';
 if(state.tab==='gauss')legend='<span><i style="background:var(--cyan)"></i>Fronteira ∂V</span><span><i style="background:#8756ac"></i>Normais</span>';
 if(state.tab==='divergence')legend='<span><i style="background:var(--cyan)"></i>Campo F</span><span><i style="background:var(--orange)"></i>Caixa de fluxo</span>';
 if(state.tab==='curl')legend='<span><i style="background:var(--orange)"></i>Círculo orientado</span><span><i style="background:#8756ac"></i>rot F em ℝ³</span>';
 if(state.tab==='conservative')legend='<span><i style="background:var(--cyan)"></i>Trajeto direto</span><span><i style="background:var(--orange)"></i>Trajeto via C</span><span><i style="background:#7b63c2"></i>Curvas de nível</span>';
 el('legend').innerHTML=legend+'<span class="hint">Arrastar · mover ou girar &nbsp; | &nbsp; Ctrl + roda · zoom</span>';
 const is3=detectDim()===3;el('modeLabel').textContent=(is3?'ℝ³':'ℝ²')+' · '+({fields:'Campo vetorial',curves:'Curva e reparametrização',surfaces:'Superfície parametrizada',integrals:'Integrais de linha',surfaceIntegrals:'Integrais de superfície',green:'Teorema de Green',stokes:'Teorema de Stokes',gauss:'Teorema de Gauss',divergence:'Divergência e fontes',curl:'Rotacional e circulação',conservative:'Potenciais e trabalhos',material:'Fluxo de regiões e jacobiano'}[state.tab]);}
function updateAll(){syncMirrors();setError();try{compileField();compileCurve();compileSurface();{const m={curves:state.curveMode,integrals:state.integralMode,scalarCurtain:el('v10CurtainReparam').value}[state.tab];if(m==='custom')compileCustomPsi();const n={surfaces:state.surfaceMode,surfaceIntegrals:state.surfIntMode}[state.tab];if(n==='custom')compileCustomSurfPsi();}if(state.tab==='integrals')calculateIntegral();else lastIntegral=null;if(isAnalysisTab())analysisCompute();else analysis.result=null;if(['surfaceIntegrals','green','stokes','gauss'].includes(state.tab))calculateTheorem();else theorem.result=null;updateInfo();updateLegend();render();renderCharts();}catch(e){theorem.result=null;analysis.result=null;el('mathContent').innerHTML='';render();setError(e.message);}}
function setTab(tab){
 state.tab=tab;state.play=false;el('animateBtn').textContent=['green','stokes','gauss','surfaceIntegrals','surfaces'].includes(tab)?'▶ Animar varredura':'▶ Animar percurso';
 document.querySelectorAll('.nav-btn').forEach(x=>x.classList.toggle('active',x.dataset.tab===tab));
 const titles={fields:['Configuração do campo','Escolha um campo clássico ou digite suas componentes.','Visualização do campo vetorial'],curves:['Parametrização de curvas','Compare a mesma curva com diferentes leis de percurso.','Curva · imagem, orientação e velocidade'],surfaces:['Parametrização de superfícies','Compare imagens, malhas e orientações normais.','Superfície · malhas paramétricas'],integrals:['Integrais de linha','Dois tipos de integral sobre a mesma curva.','Integrais escalar e vetorial · comparação'],surfaceIntegrals:['Integrais de superfície','Calcule ∯ g dS e o fluxo ∯ F·n dS.','Superfície · escalar e fluxo orientado'],green:['Teorema de Green','Relacione circulação na borda e rotacional no interior.','Green · região plana e fronteira'],stokes:['Teorema de Stokes','Compare a circulação na borda com o fluxo do rotacional.','Stokes · superfície orientada e borda'],gauss:['Teorema de Gauss','Compare fluxo exterior e integral volumétrica do divergente.','Gauss · superfície fechada e volume'],divergence:['Divergente','Visualize fontes, sumidouros e fluxo por uma pequena caixa.','Divergente · interpretação local'],curl:['Rotacional','Compare rotacional e circulação ao redor de um disco.','Rotacional · circulação local'],conservative:['Campos conservativos','Compare caminhos e experimente uma função potencial.','Campos conservativos · potenciais e caminhos'],material:['Fluxo material e deformação','Acompanhe uma região transportada, o jacobiano e suas variações de área.','Fluxo material · região sob Φₜ']};
 el('controlsTitle').textContent=titles[tab][0];el('controlsDesc').textContent=titles[tab][1];el('viewTitle').textContent=titles[tab][2];
 for(const key of ['Fields','Curves','Surfaces','Integrals','SurfaceIntegrals','Green','Stokes','Gauss','Divergence','Curl','Conservative','Material'])el('panel'+key).classList.toggle('hide',tab!==key[0].toLowerCase()+key.slice(1));
 el('panelAnalysisCommon').classList.toggle('hide',!ANALYSIS_TABS.includes(tab));
 el('progressRow').classList.toggle('hide',tab==='fields'||tab==='material'||ANALYSIS_TABS.includes(tab));
 el('progressTitle').textContent=['green','stokes'].includes(tab)?'Posição na fronteira':(['surfaceIntegrals','surfaces','gauss'].includes(tab)?'Posição na superfície':'Posição no percurso');
 el('integrandSection').classList.toggle('show',tab==='integrals');el('curveDiagnostics').classList.toggle('show',tab==='curves');el('theoremCharts').classList.toggle('show',['green','stokes','gauss'].includes(tab));el('materialCharts').classList.toggle('show',tab==='material');el('materialStatus').style.display=tab==='material'?'block':'none';
 if(tab==='surfaceIntegrals'){
   el('surfaceIntPreset').value=state.surfaceKey;
   if(state.surfIntInit && Array.from(el('surfaceIntFieldPreset').options).some(x=>x.value===state.fieldKey))el('surfaceIntFieldPreset').value=state.fieldKey;
   if(!state.surfIntInit){state.surfIntInit=true;applyField('radial3');el('surfaceIntFieldPreset').value='radial3';}
 }
 state.panx=0;state.pany=0;state.zoom=['green','stokes','gauss'].includes(tab)?1.5:1;updateAll();if(tab==='material'){materialDrawCharts();materialUpdateControls();}if(el('flowStatus'))updateFlowUi();requestAnimationFrame(resizeCanvas);
}
function listenInput(ids,fn=updateAll){ids.forEach(id=>el(id).addEventListener('input',fn));}
function setup(){setSelectOptions('curvePreset',Object.entries(CURVE_PRESETS).map(([id,p])=>[id,p.name]),'circle');setSelectOptions('integralCurvePreset',Object.entries(CURVE_PRESETS).map(([id,p])=>[id,p.name]),'circle');setSelectOptions('surfacePreset',Object.entries(SURFACE_PRESETS).map(([id,p])=>[id,p.name]),'paraboloid');
 applyField('rotor');applyCurve('circle');applySurface('paraboloid');el('fieldZRow').classList.add('hide');el('fieldClickMode').value='seed';el('flowSpeedLabel').textContent=el('flowSpeed').value+'%';el('flowParticleLabel').textContent=el('flowParticles').value;updateFieldProbeText();
 document.querySelectorAll('.nav-btn[data-tab]').forEach(x=>x.addEventListener('click',()=>setTab(x.dataset.tab)));
 document.querySelectorAll('[data-dim]').forEach(x=>x.addEventListener('click',()=>{switchFieldDim(Number(x.dataset.dim));updateAll();}));
 el('fieldPreset').addEventListener('change',e=>{chooseField(e.target.value);updateAll();});el('integralFieldPreset').addEventListener('change',e=>{chooseField(e.target.value);updateAll();});
 setupMirrors();
 el('curvePreset').addEventListener('change',e=>{applyCurve(e.target.value);updateAll();});el('integralCurvePreset').addEventListener('change',e=>{applyCurve(e.target.value);updateAll();});el('surfacePreset').addEventListener('change',e=>{applySurface(e.target.value);updateAll();});
 el('curveReparam').addEventListener('change',e=>{state.curveMode=e.target.value;updateAll();});el('integralReparam').addEventListener('change',e=>{state.integralMode=e.target.value;updateAll();});el('surfaceReparam').addEventListener('change',e=>{state.surfaceMode=e.target.value;updateAll();});
 listenInput(['fieldX','fieldY','fieldZ'],()=>{state.fieldKey=state.dim===2?'custom2':'custom3';el('fieldPreset').value=state.fieldKey;el('integralFieldPreset').value=state.fieldKey;if(state.dim===3)el('surfaceIntFieldPreset').value='custom3';updateAll();});listenInput(['curveX','curveY','curveZ','tMin','tMax'],()=>{if(state.curveKey!=='zigzag')state.curveKey='custom';el('curvePreset').value='custom';el('integralCurvePreset').value='custom';el('v10CurtainCurve').value='custom';updateAll();});listenInput(['surfaceX','surfaceY','surfaceZ','uMin','uMax','vMin','vMax'],()=>{state.surfaceKey='custom';el('surfacePreset').value='custom';el('surfaceIntPreset').value='custom';updateAll();});
 listenInput(['density','showHeat','showStream','showVectors','showTangents','showNormals','surfaceMeshOriginal','surfaceMeshNew','scalarExpr','showScalarInt','showVectorInt','animateFlow','showSenseArrows','showProbe','fieldClickMode'],()=>{updateDimButtons();updateAll();});
 listenInput(['flowSpeed','flowParticles'],()=>{el('flowSpeedLabel').textContent=el('flowSpeed').value+'%';el('flowParticleLabel').textContent=el('flowParticles').value;render();});
 el('progressSlider').addEventListener('input',e=>{state.progress=Number(e.target.value)/1000;el('progressLabel').textContent=fmt(state.progress*100,1)+'%';render();if(['curves','surfaces','surfaceIntegrals','green','stokes','gauss'].includes(state.tab))updateInfo();v8UpdateCharts();});
 el('resetProgress').addEventListener('click',()=>{state.progress=0;el('progressSlider').value=0;el('progressLabel').textContent='0%';if(['curves','surfaces','surfaceIntegrals','green','stokes','gauss'].includes(state.tab))updateInfo();render();});
 el('animateBtn').addEventListener('click',()=>{state.play=!state.play;const label=['green','stokes','gauss','surfaceIntegrals','surfaces'].includes(state.tab)?'varredura':'percurso';el('animateBtn').textContent=state.play?'❚❚ Pausar animação':`▶ Animar ${label}`;if(state.play)state.lastTime=0;});
 el('clearStreamSeeds').addEventListener('click',()=>{state.streamSeeds=[];render();});
 el('clearParticles').addEventListener('click',()=>{state.fieldParticles=[];render();});
 el('flowPause').addEventListener('click',()=>{state.flowRunning=!state.flowRunning;updateFlowUi();render();});
 el('flowStep').addEventListener('click',()=>{advanceFlow(1/25);render();});
 for(const id of ['emissionRate','particleTrail'])el(id).addEventListener('input',()=>{updateFlowUi();render();});
 el('continuousEmission').addEventListener('change',()=>{state.emissionAccumulator=0;updateFlowUi();});
 el('addManualSeed').addEventListener('click',()=>{const p=readManualSeed();if(!p)return;addStreamSeed(p);render();});
 el('spawnManualParticle').addEventListener('click',()=>{const p=readManualSeed();if(!p)return;spawnFieldParticle(p);render();});

 el('computeBtn').addEventListener('click',updateAll);
 el('lessonExample').addEventListener('click',()=>{applyCurve('zigzag');applyField('lesson');el('scalarExpr').value='y';state.integralMode='identity';el('integralReparam').value='identity';state.progress=.25;el('progressSlider').value=250;el('progressLabel').textContent='25%';setTab('integrals');});
 el('zoomIn').addEventListener('click',()=>{state.zoom=clamp(state.zoom*1.2,.2,9);render();});el('zoomOut').addEventListener('click',()=>{state.zoom=clamp(state.zoom/1.2,.2,9);render();});el('resetView').addEventListener('click',()=>{state.zoom=1;state.panx=0;state.pany=0;state.yaw=-.72;state.pitch=.46;render();});
 let drag=null,dragDistance=0,suppressCanvasClick=false,lastMaterialDragRebuild=0;canvas.addEventListener('pointerdown',e=>{if(state.tab==='electric')return;canvas.setPointerCapture(e.pointerId);let v8Handle=v8FindGrabHandle(e);let mat=false;if(state.tab==='material'&&material.cache&&el('materialDragCenter').checked){const r=canvas.getBoundingClientRect(),q=project(materialCurrent().center.slice(0,2),2);mat=Math.hypot(e.clientX-r.left-q[0],e.clientY-r.top-q[1])<25;if(mat){material.playing=false;materialSetTime(0);}}drag={x:e.clientX,y:e.clientY,material:mat,v8Handle};dragDistance=0;el('canvasWrap').classList.add('dragging');});canvas.addEventListener('pointermove',e=>{if(state.tab==='electric')return;if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;dragDistance+=Math.hypot(dx,dy);const materialDrag=drag.material,v8Handle=drag.v8Handle;drag={x:e.clientX,y:e.clientY,material:materialDrag,v8Handle};if(v8Handle){v8DragHandle(v8Handle,e);return;}if(materialDrag){const r=canvas.getBoundingClientRect(),p=inverseProject2D(e.clientX-r.left,e.clientY-r.top);el('materialX').value=p[0].toFixed(2);el('materialY').value=p[1].toFixed(2);const now=performance.now();if(now-lastMaterialDragRebuild>100){materialRebuild(true);lastMaterialDragRebuild=now;}return;}if(dragDistance<5)return;if(detectDim()===3){state.yaw+=dx*.009;state.pitch=clamp(state.pitch+dy*.009,-1.48,1.48);}else{state.panx+=dx;state.pany+=dy;}render();});const stop=()=>{if(state.tab==='electric')return;if(drag?.v8Handle){updateAll();suppressCanvasClick=true;}else if(drag?.material){materialRebuild(true);suppressCanvasClick=true;}else suppressCanvasClick=dragDistance>=5;drag=null;el('canvasWrap').classList.remove('dragging');};canvas.addEventListener('pointerup',stop);canvas.addEventListener('pointercancel',stop);
 canvas.addEventListener('wheel',e=>{e.preventDefault();state.zoom=clamp(state.zoom*Math.exp(-e.deltaY*.0015),.2,9);render();},{passive:false});const canvasMove=e=>{const rect=canvas.getBoundingClientRect();state.mouseCanvas=[e.clientX-rect.left,e.clientY-rect.top];state.hoverCanvas=true;if(state.dim===2)state.mouseWorld=inverseProject2D(state.mouseCanvas[0],state.mouseCanvas[1]);if(state.tab==='fields')render();};canvas.addEventListener('mousemove',canvasMove);canvas.addEventListener('mouseenter',canvasMove);canvas.addEventListener('mouseleave',()=>{state.hoverCanvas=false;updateFieldProbeText();render();});canvas.addEventListener('click',e=>{if(suppressCanvasClick){suppressCanvasClick=false;return;}const rect=canvas.getBoundingClientRect(),px=e.clientX-rect.left,py=e.clientY-rect.top;if(state.tab==='fields'&&state.dim===2){const p=inverseProject2D(px,py),mode=el('fieldClickMode').value;if(mode==='seed'||mode==='both')addStreamSeed(p);if(mode==='particle'||mode==='both')spawnFieldParticle(p);if(mode!=='none')render();}else if(state.tab==='material'&&el('materialDragCenter').checked){const p=inverseProject2D(px,py);el('materialX').value=p[0].toFixed(2);el('materialY').value=p[1].toFixed(2);materialRebuild();}else if(state.tab==='curves'){v8SelectCurve(px,py);}else if(isAnalysisTab()&&analysis.dim===2&&el('analysisClickPoint').checked&&!((state.tab==='conservative')&&el('v8DragPaths').checked)){const p=inverseProject2D(px,py);el('analysisX').value=fmt(p[0],2);el('analysisY').value=fmt(p[1],2);updateAll();}});window.addEventListener('resize',()=>requestAnimationFrame(resizeCanvas));
 setupExtensions();setupAnalysis();setupV6();setupMaterial();setTab('fields');resizeCanvas();requestAnimationFrame(animate);}
function advanceFlow(delta){const speed=Number(el('flowSpeed').value)/100;state.flowPhase=(state.flowPhase+delta*.38*speed)%1;emitFieldParticles(delta);stepFieldParticles(delta);}
function animate(now){const delta=state.lastTime?clamp((now-state.lastTime)/1000,0,.08):0;state.lastTime=now;if(document.hidden||!canvas.getClientRects().length||document.querySelector('[role=dialog].open')){requestAnimationFrame(animate);return}let changed=false;
 if(state.tab==='fields'&&state.flowRunning){advanceFlow(delta);changed=!!(el('animateFlow').checked||state.fieldParticles.length||el('continuousEmission').checked);}
 if(state.tab==='material'&&material.playing&&material.cache){materialSetTime(material.t+delta*Number(el('materialSpeed').value||1),true);if(material.t>=material.maxT-1e-9)material.playing=false;materialUpdateControls();if(now-material.lastInfoUi>160||!material.playing){updateInfo();material.lastInfoUi=now;}changed=false;}
 if(isAnalysisTab()&&state.flowRunning){state.analysisPhase=(state.analysisPhase+delta*.22)%1;changed=(state.tab==='divergence'&&el('divergenceDidactic').checked)||(state.tab==='curl'&&el('curlDidactic').checked)||(state.tab==='conservative'&&el('conservativeDidactic').checked);}
 const animatedTabs=['curves','surfaces','integrals','surfaceIntegrals','green','stokes','gauss'];if(state.play&&animatedTabs.includes(state.tab)){state.progress=(state.progress+delta/9*v12SweepRate())%1;el('progressSlider').value=Math.round(state.progress*1000);el('progressLabel').textContent=fmt(state.progress*100,1)+'%';changed=true;if(now-v8.lastInfo>200){updateInfo();v8.lastInfo=now;}if(now-v8.lastChart>250){v8UpdateCharts();v8.lastChart=now;}}
 if(changed)render();if(state.tab==='fields')updateFlowUi();requestAnimationFrame(animate);}
// Atlas Vetorial v4 — Integrais, análise vetorial e animação de fluxo.
// Todos os cálculos são locais; o interpretador matemático original é reutilizado.
const GREEN_PRESETS={rotation:['-y/2','x/2'],full:['-y','x'],gradient:['2*x','2*y'],poly:['-y^3','x^3'],custom:['-y/2','x/2']};
const STOKES_PRESETS={rotation:['-y/2','x/2','0'],full:['-y','x','0'],constant:['0','0','1'],gradient:['2*x','2*y','2*z'],other:['z','0','-x'],custom:['-y/2','x/2','0']};
const GAUSS_PRESETS={radial:['x','y','z'],constant:['0','0','1'],rotation:['-y','x','0'],cubic:['x^3','y^3','z^3'],custom:['x','y','z']};
const theorem={surfaceFn:null,greenFn:null,stokesFn:null,gaussFn:null,scalarFn:null,result:null};
const TAU=2*Math.PI;
function positiveNumber(id){const e=el(id),v=Number(e.value);if(!Number.isFinite(v)||v<=0||v>8){const nome=(e.labels&&e.labels[0]?e.labels[0].textContent:id).trim();throw Error(nome+' precisa ser maior que 0 e no máximo 8.');}return v;}
function finiteNumber(id){const v=Number(el(id).value);if(!Number.isFinite(v)||Math.abs(v)>8)throw Error('Valor inválido em '+id+'.');return v;}
function vectorExpr(ids){const f=ids.map(id=>compileExpr(el(id).value));return p=>f.map(fn=>fn({x:p[0],y:p[1],z:p[2]||0}));}
function validVal(v){if(!Number.isFinite(v))throw Error('A função não está definida ou apresenta valores não finitos na região de integração.');return v;}
function dPartial(f,p,i,j){const h=1e-4;let a=p.slice(),b=p.slice();a[j]-=h;b[j]+=h;return validVal((f(b)[i]-f(a)[i])/(2*h));}
function divergence3(f,p){return dPartial(f,p,0,0)+dPartial(f,p,1,1)+dPartial(f,p,2,2);}
function curl3(f,p){return [dPartial(f,p,2,1)-dPartial(f,p,1,2),dPartial(f,p,0,2)-dPartial(f,p,2,0),dPartial(f,p,1,0)-dPartial(f,p,0,1)];}
function rot2(f,p){return dPartial(f,p,1,0)-dPartial(f,p,0,1);}
function integrateSimpson1(f,a,b,n=600){if(n%2)n++;const h=(b-a)/n;let sum=validVal(f(a))+validVal(f(b));for(let i=1;i<n;i++)sum+=(i%2?4:2)*validVal(f(a+i*h));return sum*h/3;}
function calcSurfaceIntegral(){const scalar=compileExpr(el('surfIntScalar').value), field=vectorExpr(['fieldX','fieldY','fieldZ']);
 theorem.scalarFn=scalar;theorem.surfaceFn=field;const n=60;
 function val(mode){let A=0,S=0,V=0;for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){
 const s=i/n,t=j/n,p=surfaceParam(s,t,mode),N=normSurface(s,t,mode).n,wi=(i===0||i===n)?1:(i%2?4:2),wj=(j===0||j===n)?1:(j%2?4:2),w=wi*wj/(9*n*n),jac=validVal(norm(N));
 const g=validVal(scalar({x:p[0],y:p[1],z:p[2]})),f=field(p);A+=jac*w;S+=g*jac*w;V+=validVal(dot(f,N))*w;
 }return{area:A,scalar:S,flux:V};}
 const orig=val('identity'),mode=val(state.surfIntMode);theorem.result={orig,mode};}
/* Região entre dois gráficos: a ≤ x ≤ b, g₁(x) ≤ y ≤ g₂(x). a e b (meias-extensões usadas para escala) viram o raio que contém D;
   box é o retângulo que envolve D. As regras são conferidas por amostragem. */
function greenGraphs(){const xa=compileExpr(el('greenXa').value)({}),xb=compileExpr(el('greenXb').value)({}),f1=compileExpr(el('greenG1').value),f2=compileExpr(el('greenG2').value),g1=x=>f1({x}),g2=x=>f2({x});
 if(!Number.isFinite(xa)||!Number.isFinite(xb))throw Error('a e b precisam ser números (aceitam expressões como -pi).');if(!(xa<xb))throw Error('A região entre gráficos precisa de a < b.');
 let lo=Infinity,hi=-Infinity,area=0;const N=400;for(let i=0;i<=N;i++){const x=xa+(xb-xa)*i/N,y1=g1(x),y2=g2(x);
  if(!Number.isFinite(y1)||!Number.isFinite(y2))throw Error(`g₁ e g₂ precisam estar definidas em todo [a, b]; em x = ${fmt(x,3)} uma delas não está.`);
  if(y1>y2+1e-12)throw Error(`É preciso g₁(x) ≤ g₂(x) em [a, b]; em x = ${fmt(x,3)}, g₁ = ${fmt(y1,4)} e g₂ = ${fmt(y2,4)}.`);
  lo=Math.min(lo,y1);hi=Math.max(hi,y2);area+=(y2-y1)*((i===0||i===N)?1:(i%2?4:2))*(xb-xa)/(3*N);}
 if(!(area>1e-9))throw Error('g₁ e g₂ coincidem em todo [a, b]: a região tem área zero.');
 const M=Math.max(Math.abs(xa),Math.abs(xb),Math.abs(lo),Math.abs(hi));return{kind:'graphs',xa,xb,g1,g2,area,box:[xa,xb,lo,hi],R:M,a:M,b:M};}
function greenInside(g,x,y){if(g.kind==='rectangle')return Math.abs(x)<g.a&&Math.abs(y)<g.b;if(g.kind==='graphs')return x>g.xa&&x<g.xb&&y>g.g1(x)&&y<g.g2(x);return x*x/(g.a*g.a)+y*y/(g.b*g.b)<1;}
function greenGeometry(){if(el('greenRegion').value==='graphs')return greenGraphs();const kind=el('greenRegion').value,R=positiveNumber('greenR'),a=positiveNumber('greenA'),b=positiveNumber('greenB');return{kind,R,a:kind==='disk'?R:a,b:kind==='disk'?R:b};}
function greenEdge(g,t){if(g.kind==='graphs'){const w=g.xb-g.xa,pos=t=>{t=clamp(t,0,1);const k=Math.min(3,Math.floor(t*4)),s=t*4-k;
  if(k===0){const x=g.xa+w*s;return[x,g.g1(x),0];}if(k===1){const y1=g.g1(g.xb),y2=g.g2(g.xb);return[g.xb,y1+(y2-y1)*s,0];}
  if(k===2){const x=g.xb-w*s;return[x,g.g2(x),0];}const y1=g.g1(g.xa),y2=g.g2(g.xa);return[g.xa,y2-(y2-y1)*s,0];};
  const tt=((t%1)+1)%1||(t>=1?1:0),k=Math.min(3,Math.floor(tt*4)),h=1e-6,t0=Math.max(k/4,tt-h),t1=Math.min((k+1)/4,tt+h);return{p:pos(tt),dp:mul(sub(pos(t1),pos(t0)),1/(t1-t0))};}
 if(g.kind==='rectangle'){const a=g.a,b=g.b,k=Math.min(3,Math.floor(t)),s=t-k;switch(k){case 0:return{p:[-a+2*a*s,-b,0],dp:[2*a,0,0]};case 1:return{p:[a,-b+2*b*s,0],dp:[0,2*b,0]};case 2:return{p:[a-2*a*s,b,0],dp:[-2*a,0,0]};default:return{p:[-a,b-2*b*s,0],dp:[0,-2*b,0]};}}
 const th=t*TAU;return{p:[g.a*Math.cos(th),g.b*Math.sin(th),0],dp:[-g.a*TAU*Math.sin(th),g.b*TAU*Math.cos(th),0]};}
function greenRectEdge(g,k,s){const a=g.a,b=g.b;switch(k){case 0:return{p:[-a+2*a*s,-b,0],dp:[2*a,0,0]};case 1:return{p:[a,-b+2*b*s,0],dp:[0,2*b,0]};case 2:return{p:[a-2*a*s,b,0],dp:[-2*a,0,0]};default:return{p:[-a,b-2*b*s,0],dp:[0,-2*b,0]};}}
function greenPathPoint(g,fraction,ori){let t=ori===-1?1-fraction:fraction;return greenEdge(g,t*(g.kind==='rectangle'?4:1)).p;}
function calcGreen(){const g=greenGeometry(),f=vectorExpr(['greenP','greenQ']);theorem.greenFn=f;const ori=el('greenOrientation').value==='negative'?-1:1;
 let boundary=0;
 if(g.kind==='graphs'){const N=4800;let prev=greenEdge(g,0).p;for(let i=1;i<=N;i++){const cur=greenEdge(g,i/N).p,mid=greenEdge(g,(i-.5)/N).p;boundary+=dot(f(mid),sub(cur,prev));prev=cur;}}
 else if(g.kind==='rectangle'){for(let k=0;k<4;k++)boundary+=integrateSimpson1(t=>{const q=greenRectEdge(g,k,t);return dot(f(q.p),q.dp);},0,1,240);}
 else boundary=integrateSimpson1(t=>{const q=greenEdge(g,t);return dot(f(q.p),q.dp);},0,1,840);
 let area=0,n=60,m=140;
 if(g.kind==='graphs'){const nx=320,ny=48;for(let i=0;i<=nx;i++){const x=g.xa+(g.xb-g.xa)*i/nx,y1=g.g1(x),y2=g.g2(x),wi=(i===0||i===nx)?1:(i%2?4:2);let inner=0;for(let j=0;j<=ny;j++){const wj=(j===0||j===ny)?1:(j%2?4:2);inner+=validVal(rot2(f,[x,y1+(y2-y1)*j/ny,0]))*wj;}area+=inner*(y2-y1)/(3*ny)*wi*(g.xb-g.xa)/(3*nx);}}
 else if(g.kind==='rectangle'){for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const x=-g.a+2*g.a*i/n,y=-g.b+2*g.b*j/n,wi=(i===0||i===n)?1:(i%2?4:2),wj=(j===0||j===n)?1:(j%2?4:2);area+=rot2(f,[x,y,0])*4*g.a*g.b*wi*wj/(9*n*n);}}
 else{for(let i=0;i<=n;i++)for(let j=0;j<m;j++){const r=i/n,theta=TAU*(j+.5)/m,wi=(i===0||i===n)?1:(i%2?4:2);const p=[g.a*r*Math.cos(theta),g.b*r*Math.sin(theta),0];area+=rot2(f,p)*g.a*g.b*r*TAU*wi/(3*n*m);}}
 theorem.result={g,ori,boundary:ori*boundary,area:ori*area,areaPositive:area};}
/* Superfície de Stokes digitada: X(u, v), u em [0, 1] do centro à borda, v em [0, 2π]. R é o raio da menor bola que a contém (escala do desenho). */
function stokesCustom(){const fx=compileExpr(el('stokesX').value),fy=compileExpr(el('stokesY').value),fz=compileExpr(el('stokesZ').value),X=(u,v)=>[fx({u,v}),fy({u,v}),fz({u,v})];
 let R=0;for(let i=0;i<=20;i++)for(let j=0;j<=40;j++){const u=i/20,v=TAU*j/40,p=X(u,v);if(!p.every(Number.isFinite))throw Error(`X(u, v) não está definida em (u, v) = (${fmt(u,3)}, ${fmt(v,3)}).`);R=Math.max(R,norm(p));}
 const tol=1e-6*Math.max(1,R),c=X(0,0);for(let j=1;j<=16;j++){const v=TAU*j/16;if(norm(sub(X(0,v),c))>tol)throw Error(`X(0, v) precisa ser um só ponto (o centro da superfície); X(0, 0) e X(0, ${fmt(v,3)}) são diferentes.`);}
 for(let i=0;i<=10;i++){const u=i/10;if(norm(sub(X(u,0),X(u,TAU)))>tol)throw Error(`A superfície precisa fechar ao dar a volta: X(u, 0) = X(u, 2π). Falha em u = ${fmt(u,3)}.`);}
 let L=0;for(let j=0;j<64;j++)L+=norm(sub(X(1,TAU*(j+1)/64),X(1,TAU*j/64)));if(L<tol)throw Error('A borda u = 1 se reduz a um ponto. Stokes pede uma superfície com borda.');
 return{kind:'custom',X,R:Math.max(R,.1),h:0,a:0,b:0,k:0};}
function stokesGeometry(){if(el('stokesSurface').value==='custom')return stokesCustom();return{kind:el('stokesSurface').value,R:positiveNumber('stokesR'),h:finiteNumber('stokesH'),a:finiteNumber('stokesA'),b:finiteNumber('stokesB'),k:finiteNumber('stokesK')};}
function stokesAt(g,s,t){if(g.kind==='custom')return g.X(s,TAU*t);const angle=TAU*t,cs=Math.cos(angle),sn=Math.sin(angle),R=g.R;
 if(g.kind==='hemisphere'){const phi=Math.PI/2*s;return[R*Math.sin(phi)*cs,R*Math.sin(phi)*sn,R*Math.cos(phi)];}
 const x=R*s*cs,y=R*s*sn;
 const z=g.kind==='tilted'?g.h+g.a*x+g.b*y:g.kind==='cap'?g.h+g.k*(1-s*s):g.h;
 return[x,y,z];}
function stokesTangents(g,s,t){const h=1e-4,s0=Math.max(0,s-h),s1=Math.min(1,s+h),t0=t-h,t1=t+h;
 const su=mul(sub(stokesAt(g,s1,t),stokesAt(g,s0,t)),1/(s1-s0));
 const sv=mul(sub(stokesAt(g,s,t1),stokesAt(g,s,t0)),1/(2*h));
 return{su,sv,n:cross(su,sv)};}
function calcStokes(){const g=stokesGeometry(),f=vectorExpr(['stokesP','stokesQ','stokesS']);theorem.stokesFn=f;const ori=el('stokesOrientation').value==='negative'?-1:1;
 const boundary=integrateSimpson1(t=>{const p=stokesAt(g,1,t),dt=1e-5,d=mul(sub(stokesAt(g,1,t+dt),stokesAt(g,1,t-dt)),1/(2*dt));return dot(f(p),d);},0,1,800);
 let flux=0,n=56,m=112;for(let i=0;i<=n;i++)for(let j=0;j<m;j++){const s=i/n,t=(j+.5)/m,p=stokesAt(g,s,t),normal=stokesTangents(g,s,t).n,weight=(i===0||i===n)?1:(i%2?4:2);flux+=validVal(dot(curl3(f,p),normal))*weight/(3*n*m);}
 theorem.result={g,ori,boundary:ori*boundary,flux:ori*flux};}
/* Sólido estrelado digitado: 0 ≤ ‖r‖ ≤ ρ(θ, φ). X(φ, θ) = ρ·e_r percorre a fronteira; Xφ × Xθ aponta para fora. */
function gaussCustom(){const f=compileExpr(el('gaussRho').value),rho=(theta,phi)=>f({theta,phi}),X=(phi,theta)=>{const r=rho(theta,phi);return[r*Math.sin(phi)*Math.cos(theta),r*Math.sin(phi)*Math.sin(theta),r*Math.cos(phi)];};
 let R=0;for(let i=0;i<=24;i++)for(let j=0;j<=48;j++){const phi=Math.PI*i/24,theta=TAU*j/48,r=rho(theta,phi);if(!Number.isFinite(r))throw Error(`ρ(θ, φ) não está definida em (θ, φ) = (${fmt(theta,3)}, ${fmt(phi,3)}).`);if(!(r>0))throw Error(`É preciso ρ > 0; em (θ, φ) = (${fmt(theta,3)}, ${fmt(phi,3)}), ρ = ${fmt(r,4)}.`);R=Math.max(R,r);}
 const tol=1e-6*Math.max(1,R);for(let i=0;i<=12;i++){const phi=Math.PI*i/12;if(Math.abs(rho(0,phi)-rho(TAU,phi))>tol)throw Error(`O sólido precisa fechar ao dar a volta: ρ(0, φ) = ρ(2π, φ). Falha em φ = ${fmt(phi,3)}.`);}
 for(const phi of[0,Math.PI])for(let j=1;j<=16;j++)if(Math.abs(rho(TAU*j/16,phi)-rho(0,phi))>tol)throw Error(`No polo φ = ${phi?'π':'0'}, ρ não pode depender de θ (o polo é um ponto só).`);
 const normal=(phi,theta)=>{const h=1e-5,p0=Math.max(0,phi-h),p1=Math.min(Math.PI,phi+h);return cross(mul(sub(X(p1,theta),X(p0,theta)),1/(p1-p0)),mul(sub(X(phi,theta+h),X(phi,theta-h)),1/(2*h)));};
 return{kind:'custom',rho,X,normal,R,H:2*R};}
function gaussGeometry(){if(el('gaussSolid').value==='custom')return gaussCustom();return{kind:el('gaussSolid').value,R:positiveNumber('gaussR'),H:positiveNumber('gaussH')};}
function gaussSphereAt(g,phi,theta){return[g.R*Math.sin(phi)*Math.cos(theta),g.R*Math.sin(phi)*Math.sin(theta),g.R*Math.cos(phi)];}
function calcGauss(){const g=gaussGeometry(),f=vectorExpr(['gaussP','gaussQ','gaussS']);theorem.gaussFn=f;const ori=el('gaussOrientation').value==='inward'?-1:1;
 let flux=0,vol=0,parts={};if(g.kind==='custom'){
 const n=60,m=110;for(let i=0;i<=n;i++)for(let j=0;j<m;j++){const phi=Math.PI*i/n,theta=TAU*(j+.5)/m,w=(i===0||i===n)?1:(i%2?4:2);flux+=validVal(dot(f(g.X(phi,theta)),g.normal(phi,theta)))*w*Math.PI*TAU/(3*n*m);}
 const nr=24,np=40,nt=60;for(let a=0;a<=nr;a++)for(let b=0;b<=np;b++)for(let c=0;c<nt;c++){const s=a/nr,phi=Math.PI*b/np,theta=TAU*(c+.5)/nt,r=g.rho(theta,phi),wr=(a===0||a===nr)?1:(a%2?4:2),wp=(b===0||b===np)?1:(b%2?4:2),q=s*r;
  vol+=validVal(divergence3(f,[q*Math.sin(phi)*Math.cos(theta),q*Math.sin(phi)*Math.sin(theta),q*Math.cos(phi)]))*r*r*r*s*s*Math.sin(phi)*Math.PI*TAU*wr*wp/(9*nr*np*nt);}
 parts={fronteira:flux};
 }else if(g.kind==='sphere'){
 let n=56,m=100;for(let i=0;i<=n;i++)for(let j=0;j<m;j++){
   const phi=Math.PI*i/n,theta=TAU*(j+.5)/m,p=gaussSphereAt(g,phi,theta),weight=(i===0||i===n)?1:(i%2?4:2);
   flux+=dot(f(p),mul(p,g.R*Math.sin(phi)))*weight*Math.PI*TAU/(3*n*m);
 }
 const nr=24,np=40,nt=60;for(let a=0;a<=nr;a++)for(let b=0;b<=np;b++)for(let c=0;c<nt;c++){
 const r=g.R*a/nr,phi=Math.PI*b/np,theta=TAU*(c+.5)/nt;
 const wr=(a===0||a===nr)?1:(a%2?4:2),wp=(b===0||b===np)?1:(b%2?4:2);
 const p=[r*Math.sin(phi)*Math.cos(theta),r*Math.sin(phi)*Math.sin(theta),r*Math.cos(phi)];
 vol+=divergence3(f,p)*r*r*Math.sin(phi)*g.R*Math.PI*TAU*wr*wp/(9*nr*np*nt);
 }parts={casca:flux};
 }else if(g.kind==='cylinder'){
 const nr=34,nz=42,nt=116;let lateral=0,top=0,bottom=0;
 for(let i=0;i<nz;i++)for(let j=0;j<nt;j++){const z=g.H*((i+.5)/nz-.5),th=TAU*(j+.5)/nt,c=Math.cos(th),s=Math.sin(th);const p=[g.R*c,g.R*s,z];lateral+=dot(f(p),[g.R*c,g.R*s,0])*g.H*TAU/(nz*nt);}
 for(let i=0;i<nr;i++)for(let j=0;j<nt;j++){const r=g.R*(i+.5)/nr,th=TAU*(j+.5)/nt,x=r*Math.cos(th),y=r*Math.sin(th),da=r*g.R*TAU/(nr*nt);top+=f([x,y,g.H/2])[2]*da;bottom-=f([x,y,-g.H/2])[2]*da;}
 flux=lateral+top+bottom;parts={lateral,tampaSuperior:top,tampaInferior:bottom};
 const nv=20,nr2=24,nt2=60;for(let i=0;i<=nv;i++)for(let j=0;j<=nr2;j++)for(let k=0;k<nt2;k++){
 const z=g.H*(i/nv-.5),r=g.R*j/nr2,th=TAU*(k+.5)/nt2,wi=(i===0||i===nv)?1:(i%2?4:2),wj=(j===0||j===nr2)?1:(j%2?4:2);
 vol+=divergence3(f,[r*Math.cos(th),r*Math.sin(th),z])*r*g.R*g.H*TAU*wi*wj/(9*nv*nr2*nt2);
 }
 }else{
 const n=46,a=g.R,b=g.R,c=g.H/2;let xface=0,yface=0,zface=0;
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){const q=(i+.5)/n,s=(j+.5)/n,x=-a+2*a*q,y=-b+2*b*q,z=-c+2*c*s;
 xface+=(f([a,y,z])[0]-f([-a,y,z])[0])*(2*b*2*c)/(n*n);
 yface+=(f([x,b,z])[1]-f([x,-b,z])[1])*(2*a*2*c)/(n*n);
 zface+=(f([x,-b+2*b*s,c])[2]-f([x,-b+2*b*s,-c])[2])*(2*a*2*b)/(n*n);
 }flux=xface+yface+zface;parts={facesX:xface,facesY:yface,facesZ:zface};
 const nv=18;for(let i=0;i<=nv;i++)for(let j=0;j<=nv;j++)for(let k=0;k<=nv;k++){
 const x=2*a*(i/nv-.5),y=2*b*(j/nv-.5),z=2*c*(k/nv-.5),wi=(i===0||i===nv)?1:(i%2?4:2),wj=(j===0||j===nv)?1:(j%2?4:2),wk=(k===0||k===nv)?1:(k%2?4:2);
 vol+=divergence3(f,[x,y,z])*8*a*b*c*wi*wj*wk/(27*nv**3);
 }
 }
 theorem.result={g,ori,flux:ori*flux,vol:ori*vol,volOutward:vol,parts};}
function calculateTheorem(){theorem.result=null;if(state.tab==='surfaceIntegrals')calcSurfaceIntegral();if(state.tab==='green')calcGreen();if(state.tab==='stokes')calcStokes();if(state.tab==='gauss')calcGauss();}
function equalityStats(left,right,leftLabel,rightLabel){const diff=Math.abs(left-right),scale=Math.max(Math.abs(left),Math.abs(right),1),rel=100*diff/scale;
 return `<div class="equality-grid"><div><div class="eyebrow">${leftLabel}</div><div class="equality-number">${fmt(left,6)}</div></div><div class="equality-symbol">≈</div><div><div class="eyebrow">${rightLabel}</div><div class="equality-number orange">${fmt(right,6)}</div></div></div><div class="stat-grid">${keyStat('Diferença absoluta',fmt(diff,7))}${keyStat('Diferença relativa',fmt(rel,4)+'%')}</div>`;}
function surfaceIntegralInfo(){const R=theorem.result;if(!R)return'';const m=state.surfIntMode,s=el('surfIntScalar').value;const orient=surfaceReverses(m)?'Invertida':'Preservada';let h=card('A superfície escolhida',math('X(u,v) = ('+['surfaceX','surfaceY','surfaceZ'].map(id=>el(id).value).join(', ')+')')+math('g(x,y,z) = '+s)+math('F(x,y,z) = ('+['fieldX','fieldY','fieldZ'].map(id=>el(id).value).join(', ')+')'), 'Edite X(u,v) no módulo 10. As componentes de F podem ser modificadas no módulo 01.');
 if(el('surfIntShowScalar').checked)h+=card('Integral escalar sobre a superfície',math('∬Σ g dS = ∬D g(X(u,v)) ‖Xu × Xv‖ du dv')+equalityStats(R.orig.scalar,R.mode.scalar,'Parametrização original','Reparametrizada'),'A integral escalar não depende da orientação.');
 if(el('surfIntShowFlux').checked)h+=card('Fluxo orientado',math('∬Σ F · n dS = ∬D F(X) · (Xu × Xv) du dv')+equalityStats(R.orig.flux,orient==='Invertida'?-R.mode.flux:R.mode.flux,'Fluxo original','Novo fluxo corrigido')+`<div class="stat-grid">${keyStat('Fluxo novo (com sinal)',fmt(R.mode.flux,6))}${keyStat('Orientação',orient)}</div>`,'A orientação é definida pela ordem dos parâmetros (u,v). Trocar os parâmetros ou inverter um deles muda o sinal do fluxo.');
 h+=card('Elemento de área',kpi(R.orig.area,'área numérica')+math('dS = ‖Xu × Xv‖ du dv'),state.surfaceKey==='sphere'?'Nesta parametrização esférica, Xu × Xv aponta para o interior da esfera. As derivadas e quadraturas são numéricas.':'Os resultados usam amostragem por pontos médios e derivadas numéricas; parametrizações com singularidades podem exigir uma malha mais fina.');return h;}
function greenInfo(){const R=theorem.result;if(!R)return'';const g=R.g;const dimension=g.kind==='graphs'?`D: ${fmt(g.xa,4)} ≤ x ≤ ${fmt(g.xb,4)},  ${el('greenG1').value} ≤ y ≤ ${el('greenG2').value}`:g.kind==='rectangle'?`D = [−${fmt(g.a,2)},${fmt(g.a,2)}] × [−${fmt(g.b,2)},${fmt(g.b,2)}]`:g.kind==='disk'?`D: x²+y² ≤ ${fmt(g.R*g.R,3)}`:`D: x²/${fmt(g.a*g.a,2)} + y²/${fmt(g.b*g.b,2)} ≤ 1`;
 return card('Região e campo',math(dimension)+math('F = ('+el('greenP').value+', '+el('greenQ').value+')')+math('Orientação: '+(R.ori===1?'positiva (anti-horária)':'negativa (horária)')))+
 card('Teorema de Green',math(R.ori===1?'∮∂D P dx + Q dy = ∬D (∂Q/∂x − ∂P/∂y) dA':'∮∂D (horária) F·dr = −∬D (∂Q/∂x − ∂P/∂y) dA')+equalityStats(R.boundary,R.area,'Circulação orientada','Integral dupla corrigida'),'Se a curva é horária, ambos os lados são multiplicados por −1. A forma usual do teorema exige orientação positiva.')+
 card('Como visualizar','<div class="explain">A região preenchida representa D. As setas na borda mostram o sentido de percurso. As setas interiores representam F; o teorema compara a circulação na fronteira com a soma do rotacional escalar na região.</div>')+
 card('Verificação',math('Rotacional: ∂Q/∂x − ∂P/∂y')+`<div class="stat-grid">${keyStat('Área geométrica',fmt(g.kind==='graphs'?g.area:g.kind==='rectangle'?4*g.a*g.b:Math.PI*g.a*g.b,6))}${keyStat('Integral dupla (orient. +)',fmt(R.areaPositive,6))}</div>`,'Requer F de classe C¹ em uma vizinhança da região. Simpson na fronteira e pontos médios no interior.');}
function stokesInfo(){const R=theorem.result;if(!R)return'';let description={disk:'Disco plano horizontal',tilted:'Disco em plano inclinado',cap:'Calota paraboloidal sobre disco',hemisphere:'Hemisfério superior'}[R.g.kind];
 return card('Superfície e campo',math(R.g.kind==='custom'?'X(u,v) = ('+['stokesX','stokesY','stokesZ'].map(id=>el(id).value).join(', ')+'),  0 ≤ u ≤ 1,  0 ≤ v ≤ 2π':description+' · raio '+fmt(R.g.R,3))+math('F = ('+['stokesP','stokesQ','stokesS'].map(id=>el(id).value).join(', ')+')')+math('Normal '+(R.ori===1?'compatível com parametrização':'invertida')))+
 card('Teorema de Stokes',math('∮∂Σ F · dr = ∬Σ (rot F) · n dS')+equalityStats(R.boundary,R.flux,'Circulação na borda','Fluxo do rotacional'),'Requer F de classe C¹ em uma vizinhança da superfície. A inversão da normal também inverte a borda induzida: ambos os lados trocam de sinal.')+
 card('Orientação induzida',math('Normal orientada: n dS = (Xs × Xt) ds dt')+math('Fronteira compatível: regra da mão direita'),'A malha representa a superfície em ℝ³, as setas laranja percorrem ∂Σ e as normais lilases indicam a orientação. Arraste para girar.')+
 card('O que observar','<div class="explain">Alterne entre disco plano, disco inclinado, calota e hemisfério mantendo a mesma fronteira quando possível. O valor da integral de linha depende apenas da borda e do campo, não da superfície escolhida.</div>');}
function gaussInfo(){const R=theorem.result;if(!R)return'';const name={sphere:'Bola',cylinder:'Cilindro sólido',box:'Paralelepípedo',custom:'Sólido 0 ≤ ‖r‖ ≤ ρ(θ, φ), ρ = '+el('gaussRho').value}[R.g.kind];let extra='';for(const[k,v]of Object.entries(R.parts))extra+=keyStat(({fronteira:'Fronteira ‖r‖ = ρ(θ, φ)',casca:'Superfície da esfera',lateral:'Lateral',tampaSuperior:'Tampa superior',tampaInferior:'Tampa inferior',facesX:'Faces ±x',facesY:'Faces ±y',facesZ:'Faces ±z'})[k],fmt(v,5));
 return card('Sólido e campo',math(R.g.kind==='custom'?name:name+' · parâmetro R = '+fmt(R.g.R,3)+(R.g.kind==='sphere'?'':', altura H = '+fmt(R.g.H,3)))+math('F = ('+['gaussP','gaussQ','gaussS'].map(id=>el(id).value).join(', ')+')')+math('Normal: '+(R.ori===1?'exterior':'interior')))+
 card('Teorema da divergência (Gauss)',math(R.ori===1?'∯∂V F · n_exterior dS = ∭V div F dV':'∯∂V F · n_interior dS = −∭V div F dV')+equalityStats(R.flux,R.vol,'Fluxo pela fronteira','Integral tripla corrigida'),'Requer F de classe C¹ em uma vizinhança do sólido. A normal interior inverte o fluxo, portanto o lado volumétrico recebe sinal negativo.')+
 card('Contribuições do fluxo exterior',`<div class="stat-grid">${extra}</div>`,'O fluxo é calculado por cada face ou parte da superfície fechada, com orientação exterior.')+
 card('Interpretação física','<div class="explain">O divergente mede a densidade local de fontes e sumidouros. Integrá-lo pelo volume dá o fluxo líquido que atravessa a superfície fechada, orientada para fora.</div>');}
function theoremInfo(){if(state.tab==='surfaceIntegrals')return surfaceIntegralInfo();if(state.tab==='green')return greenInfo();if(state.tab==='stokes')return stokesInfo();if(state.tab==='gauss')return gaussInfo();return'';}
function roundedRectanglePoints(g){return[[-g.a,-g.b,0],[g.a,-g.b,0],[g.a,g.b,0],[-g.a,g.b,0]];}
function fillWorldPolygon(points,col,dim){const arr=points.map(p=>project(p,dim));ctx.save();ctx.beginPath();arr.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fillStyle=col;ctx.fill();ctx.restore();}
function drawGreen(){drawGrid2D();v8DrawGreenHeat();const R=theorem.result;if(!R)return;const g=R.g,f=theorem.greenFn;let path=[];
 if(g.kind==='graphs')for(let i=0;i<400;i++)path.push(greenEdge(g,i/400).p);
 else if(g.kind==='rectangle')path=roundedRectanglePoints(g);
 else for(let i=0;i<160;i++){const th=TAU*i/160;path.push([g.a*Math.cos(th),g.b*Math.sin(th),0]);}
 fillWorldPolygon(path,'rgba(0,129,121,.12)',2);worldPolyline([...path,path[0]],'#00766b',3,null,2);
 if(el('greenShowField').checked){const max=Math.max(g.a,g.b),B=g.box||[-max,max,-max,max],sx=(B[1]-B[0])/10,sy=(B[3]-B[2])/10;if(sx>0&&sy>0)for(let ix=B[0];ix<=B[1]+sx*.05;ix+=sx)for(let iy=B[2];iy<=B[3]+sy*.05;iy+=sy){if(!greenInside(g,ix,iy))continue;const p=[ix,iy,0],v=f(p),mag=norm(v);if(mag>1e-8&&Number.isFinite(mag)){const w=.28*Math.tanh(mag/1.2);arrowAt(p,add(p,mul(v,w/mag)),'#6074c6ba',1.2,2);}}}
 const n=11;for(let i=0;i<n;i++){const q=(i+.25)/n,p=greenPathPoint(g,q,R.ori),p2=greenPathPoint(g,(q+.022)%1,R.ori);const dir=sub(p2,p),mag=norm(dir);if(mag>1e-7)arrowAt(p,add(p,mul(dir,.25/mag)),'#8f5b00',2,2);}
 const cur=greenPathPoint(g,state.progress,R.ori);dotAt(cur,'#905900',6,2);
}
function drawFilledSurfaceGrid(at,nu=25,nv=36){const cells=[];for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=at(i/nu,j/nv),b=at((i+1)/nu,j/nv),c=at((i+1)/nu,(j+1)/nv),d=at(i/nu,(j+1)/nv);if(![...a,...b,...c,...d].every(Number.isFinite))continue;cells.push({p:[a,b,c,d],z:project(mul(add(add(a,b),add(c,d)),.25),3)[2]});}
 cells.sort((x,y)=>y.z-x.z);for(const face of cells){const points=face.p.map(p=>project(p,3));ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fillStyle='rgba(73,159,200,.52)';ctx.fill();ctx.lineWidth=.55;ctx.strokeStyle='#116f8344';ctx.stroke();}}
function addNormalArrow(p,n,length=0.6,col='#7d58a0'){const len=norm(n);if(Number.isFinite(len)&&len>1e-9)arrowAt(p,add(p,mul(n,length/len)),col,2.1,3);}
function drawStokes(){drawGrid3D();const R=theorem.result;if(!R)return;const g=R.g,at=(s,t)=>stokesAt(g,s,t);drawFilledSurfaceGrid(at,25,56);
 for(let i=1;i<=5;i++){let p=[];for(let j=0;j<=100;j++)p.push(at(i/5,j/100));worldPolyline(p,'#00727ba0',.7,null,3);}for(let j=0;j<12;j++){let p=[];for(let i=0;i<=40;i++)p.push(at(i/40,j/12));worldPolyline(p,'#00727b82',.7,null,3);}
 let border=[];for(let k=0;k<=190;k++)border.push(at(1,k/190));worldPolyline(border,'#955a00',3,null,3);
 for(let i=0;i<14;i++){const t=(i+.3)/14,p=at(1,R.ori===1?t:1-t),next=at(1,R.ori===1?t+.015:1-t-.015),d=sub(next,p),len=norm(d);if(len>1e-6)arrowAt(p,add(p,mul(d,.34/len)),'#8e5c00',2,3);}
 if(el('stokesShowNormals').checked){for(let i=1;i<=4;i++)for(let j=0;j<12;j+=2){let s=i/5,t=j/12,p=at(s,t),n=stokesTangents(g,s,t).n;addNormalArrow(p,mul(n,R.ori),.6,'#8459a9');}}
 if(el('stokesShowField').checked){const f=theorem.stokesFn;for(let i=1;i<=4;i++)for(let j=0;j<10;j++){const p=at(i/5,j/10),v=f(p),m=norm(v);if(m>1e-7&&Number.isFinite(m))arrowAt(p,add(p,mul(v,.4*Math.tanh(m/2)/m)),'#3c6186a0',1.1,3);}}
 const point=at(1,R.ori===1?state.progress:1-state.progress);dotAt(point,'#905a00',6,3);
}
function drawGauss(){drawGrid3D();const R=theorem.result;if(!R)return;const g=R.g;let at;
 if(g.kind==='custom'){at=(s,t)=>g.X(Math.PI*s,TAU*t);drawFilledSurfaceGrid(at,30,55);for(let i=1;i<6;i++){let p=[];for(let j=0;j<=100;j++)p.push(at(i/6,j/100));worldPolyline(p,'#00727b88',.8,null,3);}for(let j=0;j<12;j++){let p=[];for(let i=0;i<=80;i++)p.push(at(i/80,j/12));worldPolyline(p,'#00727b7a',.8,null,3);}}
 else if(g.kind==='sphere'){at=(s,t)=>gaussSphereAt(g,Math.PI*s,TAU*t);drawFilledSurfaceGrid(at,30,55);for(let i=1;i<6;i++){let p=[];for(let j=0;j<=100;j++)p.push(at(i/6,j/100));worldPolyline(p,'#00727b88',.8,null,3);}for(let j=0;j<12;j++){let p=[];for(let i=0;i<=80;i++)p.push(at(i/80,j/12));worldPolyline(p,'#00727b7a',.8,null,3);}}
 else if(g.kind==='cylinder'){
 const zmin=-g.H/2;
 at=(s,t)=>[g.R*Math.cos(TAU*t),g.R*Math.sin(TAU*t),zmin+g.H*s];drawFilledSurfaceGrid(at,25,65);
 for(const z of [-g.H/2,g.H/2]){const p=[];for(let i=0;i<130;i++)p.push([g.R*Math.cos(TAU*i/130),g.R*Math.sin(TAU*i/130),z]);fillWorldPolygon(p,'rgba(61,155,184,.42)',3);worldPolyline([...p,p[0]],'#006777',1.7,null,3);}
 for(let k=0;k<10;k++){let p=[];for(let i=0;i<=40;i++)p.push(at(i/40,k/10));worldPolyline(p,'#006a7398',.85,null,3);}
 }else{
 const a=g.R,c=g.H/2,pts=[[-a,-a,-c],[a,-a,-c],[a,a,-c],[-a,a,-c],[-a,-a,c],[a,-a,c],[a,a,c],[-a,a,c]];
 for(const ids of [[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]])fillWorldPolygon(ids.map(i=>pts[i]),'rgba(77,161,200,.22)',3);
 for(const [u,v]of [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]])worldLine(pts[u],pts[v],'#006c74',1.8,null,3);
 }
 if(el('gaussShowNormals').checked){const o=R.ori;if(g.kind==='custom'){for(let k=0;k<12;k++){const phi=Math.PI*(k%3+1)/4,theta=TAU*Math.floor(k/3)/4,N=g.normal(phi,theta),L=norm(N);if(L>1e-9)addNormalArrow(g.X(phi,theta),mul(N,o/L),.6);}}
 else if(g.kind==='sphere'){for(let k=0;k<12;k++){const p=gaussSphereAt(g,Math.PI*(k%3+1)/4,TAU*Math.floor(k/3)/4);addNormalArrow(p,mul(p,o),.6);}}
 else if(g.kind==='cylinder'){for(let k=0;k<10;k++){const th=TAU*k/10,p=[g.R*Math.cos(th),g.R*Math.sin(th),0];addNormalArrow(p,mul([Math.cos(th),Math.sin(th),0],o),.6);}addNormalArrow([0,0,g.H/2],[0,0,o],.7);addNormalArrow([0,0,-g.H/2],[0,0,-o],.7);}
 else{const c=g.H/2,a=g.R;for(const[p,n]of [[ [a,0,0],[1,0,0] ],[[-a,0,0],[-1,0,0]],[[0,a,0],[0,1,0]],[[0,-a,0],[0,-1,0]],[[0,0,c],[0,0,1]],[[0,0,-c],[0,0,-1]]])addNormalArrow(p,mul(n,o),.75);}}
 if(el('gaussShowField').checked){const f=theorem.gaussFn;for(let i=0;i<4;i++)for(let j=0;j<4;j++){const p=[g.R*(i-1.5)/2,g.R*(j-1.5)/2,0],v=f(p),mag=norm(v);if(mag>1e-8&&Number.isFinite(mag))arrowAt(p,add(p,mul(v,.45*Math.tanh(mag/2)/mag)),'#51679ea8',1.2,3);}}
}
function drawSurfaceIntegral(){const prev=state.surfaceMode;state.surfaceMode=state.surfIntMode;drawSurface();state.surfaceMode=prev;
 if(el('surfIntShowField').checked){const f=theorem.surfaceFn;for(let i=1;i<7;i++)for(let j=1;j<7;j++){const p=surfaceParam(i/7,j/7,state.surfIntMode),v=f(p),mag=norm(v);if(mag>1e-8&&Number.isFinite(mag))arrowAt(p,add(p,mul(v,.46*Math.tanh(mag/2)/mag)),'#7b5499cc',1.3,3);}}}
function syncSelect(id,value){if(el(id))el(id).value=value;}
function changeGreenPreset(key){const f=GREEN_PRESETS[key];if(f){el('greenP').value=f[0];el('greenQ').value=f[1];}}
function changeStokesPreset(key){const f=STOKES_PRESETS[key];if(f)for(let i=0;i<3;i++)el(['stokesP','stokesQ','stokesS'][i]).value=f[i];}
function changeGaussPreset(key){const f=GAUSS_PRESETS[key];if(f)for(let i=0;i<3;i++)el(['gaussP','gaussQ','gaussS'][i]).value=f[i];}
function setupExtensions(){setSelectOptions('surfaceIntPreset',Object.entries(SURFACE_PRESETS).map(([id,p])=>[id,p.name]),state.surfaceKey);setSelectOptions('surfaceIntFieldPreset',Object.entries(FIELD_PRESETS).filter(([id,p])=>p.dim===3).map(([id,p])=>[id,p.name]),'radial3');
 applyField('rotor'); // Restaura a escolha padrão inicial do módulo de campos; fluxos escolhem seus próprios campos por ação do usuário.
 el('surfaceIntPreset').addEventListener('change',e=>{applySurface(e.target.value);updateAll();});
 el('surfaceIntFieldPreset').addEventListener('change',e=>{chooseField(e.target.value);updateAll();});
 el('surfaceIntReparam').addEventListener('change',e=>{state.surfIntMode=e.target.value;updateAll();});
 ['surfIntScalar','surfIntShowScalar','surfIntShowFlux','surfIntShowNormals','surfIntShowField'].forEach(id=>el(id).addEventListener('input',updateAll));
 el('greenPreset').addEventListener('change',e=>{changeGreenPreset(e.target.value);updateAll();});
 el('greenRegion').addEventListener('change',e=>{const k=e.target.value;el('greenRadiusRow').classList.toggle('hide',k!=='disk');el('greenAxesRow').classList.toggle('hide',k==='disk'||k==='graphs');el('greenGraphsRow').classList.toggle('hide',k!=='graphs');updateAll();});listenInput(['greenXa','greenXb','greenG1','greenG2']);
 ['greenR','greenA','greenB','greenP','greenQ','greenOrientation','greenShowField'].forEach(id=>el(id).addEventListener('input',()=>{if(['greenP','greenQ'].includes(id))syncSelect('greenPreset','custom');updateAll();}));
 el('stokesPreset').addEventListener('change',e=>{changeStokesPreset(e.target.value);updateAll();});
 el('stokesSurface').addEventListener('change',e=>{const c=e.target.value==='custom';el('stokesCustomRow').classList.toggle('hide',!c);el('stokesParamsRow').classList.toggle('hide',c);updateAll();});listenInput(['stokesX','stokesY','stokesZ']);
 ['stokesR','stokesH','stokesA','stokesB','stokesK','stokesP','stokesQ','stokesS','stokesOrientation','stokesShowField','stokesShowNormals'].forEach(id=>el(id).addEventListener('input',()=>{if(['stokesP','stokesQ','stokesS'].includes(id))syncSelect('stokesPreset','custom');updateAll();}));
 el('gaussPreset').addEventListener('change',e=>{changeGaussPreset(e.target.value);updateAll();});el('gaussSolid').addEventListener('change',e=>{const c=e.target.value==='custom';el('gaussCustomRow').classList.toggle('hide',!c);el('gaussParamsRow').classList.toggle('hide',c);updateAll();});listenInput(['gaussRho']);
 ['gaussR','gaussH','gaussP','gaussQ','gaussS','gaussOrientation','gaussShowField','gaussShowNormals'].forEach(id=>el(id).addEventListener('input',()=>{if(['gaussP','gaussQ','gaussS'].includes(id))syncSelect('gaussPreset','custom');updateAll();}));
 changeGreenPreset('rotation');changeStokesPreset('rotation');changeGaussPreset('radial');
}


// Atlas Vetorial v3 · Divergente, rotacional e potencial/independência do caminho.
const ANALYSIS_PRESETS={
 grad2:{dim:2,name:'Gradiente radial · ∇(x²+y²)',f:['2*x','2*y','0'],phi:'x^2+y^2'},
 sink2:{dim:2,name:'Sumidouro · (−x,−y)',f:['-x','-y','0'],phi:'-(x^2+y^2)/2'},
 spin2:{dim:2,name:'Rotação · (−y,x)',f:['-y','x','0'],phi:''},
 saddle2:{dim:2,name:'Gradiente de sela · (x,−y)',f:['x','-y','0'],phi:'(x^2-y^2)/2'},
 cross2:{dim:2,name:'Gradiente de xy · (y,x)',f:['y','x','0'],phi:'x*y'},
 harmonic2:{dim:2,name:'Gradiente harmônico · exp(x)(cos y,−sin y)',f:['exp(x)*cos(y)','-exp(x)*sin(y)','0'],phi:'exp(x)*cos(y)'},
 constant2:{dim:2,name:'Campo constante · (2,−1)',f:['2','-1','0'],phi:'2*x-y'},
 shear2:{dim:2,name:'Cisalhamento · (y,0)',f:['y','0','0'],phi:''},
 mix2:{dim:2,name:'Espiral · (x−y,x+y)',f:['x-y','x+y','0'],phi:''},
 singular2:{dim:2,name:'Vórtice singular · plano sem origem',f:['-y/(x^2+y^2)','x/(x^2+y^2)','0'],phi:'',singular:true},
 custom2:{dim:2,name:'Personalizado (ℝ²)',f:['2*x','2*y','0'],phi:''},
 grad3:{dim:3,name:'Gradiente radial · ∇(x²+y²+z²)',f:['2*x','2*y','2*z'],phi:'x^2+y^2+z^2'},
 spin3:{dim:3,name:'Rotação axial · (−y,x,0)',f:['-y','x','0'],phi:''},
 pair3:{dim:3,name:'Gradiente misto · (y+z,x+z,x+y)',f:['y+z','x+z','x+y'],phi:'x*y+x*z+y*z'},
 cube3:{dim:3,name:'Gradiente cúbico · (3x²,3y²,3z²)',f:['3*x^2','3*y^2','3*z^2'],phi:'x^3+y^3+z^3'},
 zshear3:{dim:3,name:'Rotacional não axial · (0,0,xy)',f:['0','0','x*y'],phi:''},
 solenoid3:{dim:3,name:'Divergente nulo · (yz,−xz,0)',f:['y*z','-x*z','0'],phi:''},
 singular3:{dim:3,name:'Vórtice fora do eixo z',f:['-y/(x^2+y^2)','x/(x^2+y^2)','0'],phi:'',singular:true},
 custom3:{dim:3,name:'Personalizado (ℝ³)',f:['2*x','2*y','2*z'],phi:''}
};
const analysis={dim:2,key:'grad2',fn:null,phi:null,result:null,radius:.4,curlRadius:.6};
const ANALYSIS_TABS=['divergence','curl','conservative'];
function isAnalysisTab(){return ANALYSIS_TABS.includes(state.tab);}
function analysisPos(){const p=['analysisX','analysisY','analysisZ'].map(id=>Number(el(id).value));if(!p.every(Number.isFinite))throw Error('Digite coordenadas finitas para o ponto de análise.');return analysis.dim===2?[p[0],p[1],0]:p;}
function analysisUpdateDim(){
 document.querySelectorAll('[data-analysis-dim]').forEach(b=>b.classList.toggle('active',Number(b.dataset.analysisDim)===analysis.dim));
 el('analysisZRow').classList.toggle('hide',analysis.dim!==3);el('analysisZBox').classList.toggle('hide',analysis.dim!==3);
 setSelectOptions('analysisPreset',Object.entries(ANALYSIS_PRESETS).filter(([,a])=>a.dim===analysis.dim).map(([id,a])=>[id,a.name]),analysis.key);
}
function analysisSetPreset(key){const p=ANALYSIS_PRESETS[key];if(!p)return;v23AnalysisGradientUI(false);analysis.key=key;analysis.dim=p.dim;['analysisP','analysisQ','analysisR'].forEach((id,k)=>el(id).value=p.f[k]);el('analysisPhi').value=p.phi;analysisUpdateDim();if(p.singular){
  ['analysisX','analysisY','analysisZ'].forEach((id,i)=>el(id).value=[1,.6,0][i]);
  if(state.tab==='conservative')analysisResetPaths(true);
 }else if(state.tab==='conservative')analysisResetPaths(false);
}
function analysisResetPaths(singular=!!ANALYSIS_PRESETS[analysis.key]?.singular){
 const c=singular?[1,0,0,0,1,0,-1,-1,0]:[-1.5,-1,0,1.6,1.4,0,-1.7,1.5,0];
 ['pathAx','pathAy','pathAz','pathBx','pathBy','pathBz','pathCx','pathCy','pathCz'].forEach((id,i)=>el(id).value=c[i]);
}
function v23AnalysisGradientUI(on){el('v23AnalysisGradient').checked=on;el('v23AnalysisPotentialBox').classList.toggle('hide',!on);for(const id of ['analysisP','analysisQ','analysisR','analysisPhi'])el(id).disabled=on;}
function analysisCompile(){
 if(el('v23AnalysisGradient').checked){const f=compileExpr(el('v23AnalysisPotential').value),d=analysis.dim;analysis.phi=f;el('analysisPhi').value=el('v23AnalysisPotential').value;const value=p=>f({x:p[0],y:p[1],z:p[2]??0});analysis.fn=p=>{let v=[0,0,0];for(let i=0;i<d;i++){let h=1e-5*Math.max(1,Math.abs(p[i])),a=p.slice(),b=p.slice();a[i]-=h;b[i]+=h;v[i]=(value(b)-value(a))/(2*h)}return v};return;}
 const c=['analysisP','analysisQ','analysisR'].map(id=>compileExpr(el(id).value));
 analysis.fn=p=>c.map(f=>f({x:p[0],y:p[1],z:p[2]??0}));
 analysis.phi=el('analysisPhi').value.trim()?compileExpr(el('analysisPhi').value):null;
}
function analysisPartial(f,p,i,j){const h=1e-4*Math.max(1,Math.abs(p[j]));let a=p.slice(),b=p.slice();a[j]-=h;b[j]+=h;
 const fa=f(a)[i],fb=f(b)[i];return Number.isFinite(fa)&&Number.isFinite(fb)?(fb-fa)/(2*h):NaN;}
function analysisJacobian(p){const J=[[],[],[]];for(let i=0;i<analysis.dim;i++)for(let j=0;j<analysis.dim;j++)J[i][j]=analysisPartial(analysis.fn,p,i,j);return J;}
function analysisDivergence(p){const J=analysisJacobian(p);let v=0;for(let j=0;j<analysis.dim;j++)v+=J[j][j];return v;}
function analysisCurl(p){const J=analysisJacobian(p);return analysis.dim===2?[0,0,J[1][0]-J[0][1]]:[J[2][1]-J[1][2],J[0][2]-J[2][0],J[1][0]-J[0][1]];}
function analysisGradient(p){if(!analysis.phi)return null;let g=[];for(let j=0;j<analysis.dim;j++){
 const h=1e-4*Math.max(1,Math.abs(p[j]));let a=p.slice(),b=p.slice();a[j]-=h;b[j]+=h;
 g.push((analysis.phi({x:b[0],y:b[1],z:b[2]})-analysis.phi({x:a[0],y:a[1],z:a[2]}))/(2*h));
 }return g;}
function analysisFluxBox(p,r){const f=analysis.fn,dim=analysis.dim;const n=24;
 if(dim===2){let total=0;for(let k=0;k<n;k++){const a=-r+(k+.5)*2*r/n;
  const fr=f([p[0]+r,p[1]+a,p[2]]),fl=f([p[0]-r,p[1]+a,p[2]]),fu=f([p[0]+a,p[1]+r,p[2]]),fd=f([p[0]+a,p[1]-r,p[2]]);
  total+=(fr[0]-fl[0]+fu[1]-fd[1])*2*r/n;
 }return{flux:total,measure:(2*r)**2};}
 let total=0;for(let a=0;a<n;a++)for(let b=0;b<n;b++){
 const u=-r+(a+.5)*2*r/n,v=-r+(b+.5)*2*r/n,q=(2*r/n)**2;
 total+=q*(f([p[0]+r,p[1]+u,p[2]+v])[0]-f([p[0]-r,p[1]+u,p[2]+v])[0]
  +f([p[0]+u,p[1]+r,p[2]+v])[1]-f([p[0]+u,p[1]-r,p[2]+v])[1]
  +f([p[0]+u,p[1]+v,p[2]+r])[2]-f([p[0]+u,p[1]+v,p[2]-r])[2]);
 }return{flux:total,measure:(2*r)**3};
}
function analysisCirculation(p,r){const n=720,h=2*Math.PI/n;let total=0;for(let i=0;i<n;i++){
 const t=(i+.5)*h,q=[p[0]+r*Math.cos(t),p[1]+r*Math.sin(t),p[2]],F=analysis.fn(q);
 total+=(-F[0]*r*Math.sin(t)+F[1]*r*Math.cos(t))*h;
 }return{circulation:total,measure:Math.PI*r*r};}
function analysisPoints(){const read=pre=>[Number(el(pre+'x').value),Number(el(pre+'y').value),analysis.dim===3?Number(el(pre+'z').value):0];
 const A=read('pathA'),B=read('pathB'),C=read('pathC');if(![...A,...B,...C].every(Number.isFinite))throw Error('Os pontos dos caminhos devem ser finitos.');return{A,B,C};}
function analysisLineSegment(A,B){const v=sub(B,A),n=500,h=1/n;let sum=0;
 for(let i=0;i<n;i++){const t=(i+.5)*h,p=add(A,mul(v,t)),F=analysis.fn(p),m=dot(F,v.slice(0,F.length));if(!Number.isFinite(m))throw Error('Campo singular em um dos caminhos; modifique A, B ou C.');sum+=m*h;}
 return sum;}
function analysisCompute(){analysisCompile();let p=analysisPos(),J=analysisJacobian(p),div=analysisDivergence(p),curl=analysisCurl(p);
 let r={p,J,div,curl,F:analysis.fn(p),dim:analysis.dim};
 if(![...r.F,div,...curl].every(Number.isFinite))throw Error('O campo não está definido no ponto selecionado. Evite singularidades.');
 if(state.tab==='divergence')r.local=analysisFluxBox(p,analysis.radius);
 if(state.tab==='curl')r.local=analysisCirculation(p,analysis.curlRadius);
 if(state.tab==='conservative'){
  const P=analysisPoints(),straight=analysisLineSegment(P.A,P.B),broken=analysisLineSegment(P.A,P.C)+analysisLineSegment(P.C,P.B);
  const pg=analysisGradient(p),diff=pg?norm(sub(pg,r.F.slice(0,analysis.dim))):null;
  let dv=null;if(analysis.phi){const a=analysis.phi({x:P.A[0],y:P.A[1],z:P.A[2]}),b=analysis.phi({x:P.B[0],y:P.B[1],z:P.B[2]});dv=b-a;}
  const samples=[];for(let i=0;i<6;i++)for(let j=0;j<6;j++)for(let k=0;k<(analysis.dim===3?3:1);k++){
   const q=[-2.4+i*.9,-2.4+j*.9,analysis.dim===3?-.8+k*.8:0],v=analysisCurl(q);if(v.every(Number.isFinite))samples.push(norm(v));
  }r.path={...P,straight,broken,potentialDelta:dv,grad:pg,gradientError:diff,curlMax:samples.length?Math.max(...samples):NaN,curlCount:samples.length};
 }analysis.result=r;
}
function analysisOperatorValue(p){try{return state.tab==='divergence'?analysisDivergence(p):analysisCurl(p)[2];}catch{return NaN;}}
function analysisHeatmap2D(){if(!el('analysisHeat').checked||state.tab==='conservative')return;
 const n=39,step=8/n,pts=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++){
  const x=-4+(i+.5)*step,y=-4+(j+.5)*step,v=analysisOperatorValue([x,y,0]);if(Number.isFinite(v))pts.push({x,y,v});
 }const scale=analysisHeatScale(pts.map(q=>q.v));for(const q of pts){const a=project([q.x-step/2,q.y+step/2],2),b=project([q.x+step/2,q.y-step/2],2);
 const t=Math.tanh(Math.abs(q.v)/scale),c=q.v>=0?[0,124,115]:[200,67,91];ctx.fillStyle=`rgba(${c[0]},${c[1]},${c[2]},${.02+.16*t})`;ctx.fillRect(a[0],a[1],b[0]-a[0]+.6,b[1]-a[1]+.6);
 }}
function analysisHeatScale(values){const a=values.filter(Number.isFinite).map(Math.abs).sort((x,y)=>x-y);return Math.max(.5,a[Math.floor(a.length*.75)]||1);}
function analysisHeatmap3D(){if(!el('analysisHeat').checked||state.tab==='conservative')return;const p=analysisPos(),n=18,step=7/n,items=[];
 for(const z of [p[2]-.9,p[2],p[2]+.9])for(let i=0;i<n;i++)for(let j=0;j<n;j++){
  const x=-3.5+(i+.5)*step,y=-3.5+(j+.5)*step,v=analysisOperatorValue([x,y,z]);if(Number.isFinite(v))items.push({x,y,z,v});
 }const scale=analysisHeatScale(items.map(q=>q.v));items.sort((a,b)=>project([b.x,b.y,b.z],3)[2]-project([a.x,a.y,a.z],3)[2]);
 for(const q of items){const x=q.x,y=q.y,z=q.z,s=step/2,c=q.v>=0?[45,206,173]:[244,99,110],t=Math.tanh(Math.abs(q.v)/scale);
  ctx.beginPath();[[x-s,y-s,z],[x+s,y-s,z],[x+s,y+s,z],[x-s,y+s,z]].forEach((v,i)=>{const a=project(v,3);i?ctx.lineTo(a[0],a[1]):ctx.moveTo(a[0],a[1]);});ctx.closePath();ctx.fillStyle=`rgba(${c[0]},${c[1]},${c[2]},${.02+.14*t})`;ctx.fill();
 }}
function analysisFieldArrows(){if(!el('analysisVectors').checked)return;const n=Number(el('analysisDensity').value),dim=analysis.dim,p=analysisPos();
 const items=[];for(let k=0;k<(dim===3?3:1);k++)for(let i=0;i<n;i++)for(let j=0;j<n;j++){
  const q=[-3.3+6.6*i/(n-1),-3.3+6.6*j/(n-1),dim===3?p[2]-1+k:0],f=analysis.fn(q),m=norm(f.slice(0,dim));
  if(!Number.isFinite(m)||m<1e-8)continue;const v=add(q,mul(f,.37*Math.tanh(m/2.5)/m));items.push({q,v,m,depth:project(q,dim)[2]});
 }items.sort((a,b)=>b.depth-a.depth);for(const o of items)arrowAt(o.q,o.v,colorForMagnitude(o.m),1.35,dim);
}
function analysisContourMap(){if(!el('analysisContours').checked||!analysis.phi||analysis.dim!==2)return;
 const phi=(x,y)=>analysis.phi({x,y,z:0}),N=61,lo=-4,step=8/N,values=[];let all=[];
 for(let i=0;i<=N;i++){let row=[];for(let j=0;j<=N;j++){let v=phi(lo+i*step,lo+j*step);row.push(v);if(Number.isFinite(v))all.push(v);}values.push(row);}
 if(!all.length)return;all.sort((a,b)=>a-b);let low=all[Math.floor(.05*all.length)],hi=all[Math.floor(.95*all.length)];if(!(hi-low>1e-7))return;
 for(let kk=1;kk<=8;kk++){const z=low+(hi-low)*kk/9;
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){
   const vs=[values[i][j],values[i+1][j],values[i+1][j+1],values[i][j+1]],ps=[[lo+i*step,lo+j*step],[lo+(i+1)*step,lo+j*step],[lo+(i+1)*step,lo+(j+1)*step],[lo+i*step,lo+(j+1)*step]];
   if(!vs.every(Number.isFinite))continue;let edges=[];for(let e=0;e<4;e++){const next=(e+1)%4,va=vs[e],vb=vs[next];if((va<z)!==(vb<z)&&Math.abs(va-vb)>1e-12){const t=(z-va)/(vb-va);edges.push([ps[e][0]+t*(ps[next][0]-ps[e][0]),ps[e][1]+t*(ps[next][1]-ps[e][1])]);}}
   if(edges.length===2)worldLine(edges[0],edges[1],'#7b63c286',.9,null,2);
   if(edges.length===4){worldLine(edges[0],edges[1],'#7b63c286',.9,null,2);worldLine(edges[2],edges[3],'#7b63c286',.9,null,2);}
  }
 }
}
function analysisCircle(p,r){const points=Array.from({length:220},(_,i)=>[p[0]+r*Math.cos(2*Math.PI*i/219),p[1]+r*Math.sin(2*Math.PI*i/219),p[2]]);
 worldPolyline(points,'#995a00',3,null,analysis.dim);const t=Math.PI*.38,a=[p[0]+r*Math.cos(t),p[1]+r*Math.sin(t),p[2]],v=[-Math.sin(t),Math.cos(t),0];arrowAt(a,add(a,mul(v,.39)),'#614701',2.6,analysis.dim);
}
function analysisDrawFluxBox(p,r){const d=analysis.dim;
 if(d===2){const pts=[[p[0]-r,p[1]-r],[p[0]+r,p[1]-r],[p[0]+r,p[1]+r],[p[0]-r,p[1]+r],[p[0]-r,p[1]-r]];worldPolyline(pts,'#995a00',2.4,null,2);
  if(el('analysisNormals').checked)for(const [a,n] of [[[r,0],[1,0]],[[-r,0],[-1,0]],[[0,r],[0,1]],[[0,-r],[0,-1]]]){const c=[p[0]+a[0],p[1]+a[1]];arrowAt(c,add(c,mul(n,r*.45)),'#593e11',2,2);}return;}
 const verts=[];for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1])verts.push([p[0]+x*r,p[1]+y*r,p[2]+z*r]);
 for(let i=0;i<8;i++)for(const bit of [1,2,4]){const j=i^bit;if(j>i)worldLine(verts[i],verts[j],'#995a00',2,null,3);}
 if(el('analysisNormals').checked)for(const axis of [0,1,2])for(const s of [-1,1]){let q=p.slice();q[axis]+=s*r;let v=[0,0,0];v[axis]=s*r*.65;arrowAt(q,add(q,v),'#523914',2.3,3);}
}
function analysisDrawPaths(P){const d=analysis.dim;const straight=[P.A,P.B],broken=[P.A,P.C,P.B];
 worldPolyline(straight,'#007c73',3.3,null,d);worldPolyline(broken,'#995a00',3.3,null,d);
 for(const [path,col] of [[straight,'#007c73'],[broken,'#995a00']])for(let i=0;i<path.length-1;i++){
  const p=add(path[i],mul(sub(path[i+1],path[i]),.56)),v=sub(path[i+1],path[i]),m=norm(v);
  if(m>1e-8)arrowAt(p,add(p,mul(v,.35/m)),col,2.2,d);
 }dotAt(P.A,'#352b0c',5,d);dotAt(P.B,'#352b0c',5,d);dotAt(P.C,'#995a00',5,d);
 labelAt(P.A,'A','#372b0e',d);labelAt(P.B,'B','#372b0e',d);labelAt(P.C,'C','#724914',d);
}
function integrateGenericFlow(fn,seed,sign=1,dim=2,maxSteps=55,base=.06){let p=[...seed],pts=[];for(let k=0;k<maxSteps;k++){if(Math.abs(p[0])>4.8||Math.abs(p[1])>4.8||Math.abs((p[2]||0))>4.8)break;pts.push([p[0],p[1],p[2]||0]);const F=fn([p[0],p[1],p[2]||0]),m=norm(F);if(!Number.isFinite(m)||m<1e-7)break;const h=(sign*base)/(1+.18*m);p=[p[0]+F[0]*h,p[1]+F[1]*h,(p[2]||0)+(F[2]||0)*h];}return pts;}
function analysisDrawDivergenceDidactic(p){if(!el('divergenceDidactic').checked)return;const d=analysis.dim,r=Math.max(.14,analysis.radius*.55);let seeds=[];if(d===2){for(let a=0;a<8;a++){const t=2*Math.PI*a/8;seeds.push([p[0]+r*.72*Math.cos(t),p[1]+r*.72*Math.sin(t),0]);}seeds.push([p[0],p[1],0]);}else{for(const sx of [-1,0,1])for(const sy of [-1,0,1])for(const sz of [-1,1])if(Math.abs(sx)+Math.abs(sy)+Math.abs(sz)>0)seeds.push([p[0]+sx*r*.45,p[1]+sy*r*.45,p[2]+sz*r*.45]);}
 seeds.forEach((s,k)=>{const pts=integrateGenericFlow(analysis.fn,s,1,d,d===2?36:28,d===2?.075:.06);if(pts.length>1){worldPolyline(pts,'#00716380',1.2,[4,4],d);const meta=pathLengths(pts),q=pointAlongPath(pts,meta,state.analysisPhase+.09*k);if(q)dotAt(q,'#00564e',3.2,d);}});}
function analysisDrawCurlDidactic(p){if(!el('curlDidactic').checked)return;const d=analysis.dim,rz=(analysis.result?.curl?.[2]||0),sgn=Math.abs(rz)<1e-5?0:(rz>0?1:-1),r=Math.max(.18,analysis.curlRadius*.58),count=6;for(let k=0;k<count;k++){const t=2*Math.PI*(k/count+sgn*state.analysisPhase);const q=[p[0]+r*Math.cos(t),p[1]+r*Math.sin(t),p[2]||0];dotAt(q,'#623f6a',3.8,d===2?2:3);const v=[-sgn*Math.sin(t),sgn*Math.cos(t),0];if(d===2)arrowAt(q,add(q,mul(v,.22)),'#553c62',1.2,2);}const ang=sgn*2*Math.PI*state.analysisPhase*Math.min(1.6,.5*Math.abs(rz));const spokes=[[Math.cos(ang),Math.sin(ang),0],[-Math.sin(ang),Math.cos(ang),0]];spokes.forEach(v=>{const a=add(p,mul(v,.23)),b=add(p,mul(v,-.23));worldLine(a,b,'#594600',2,null,d===2?2:3);});dotAt(p,'#3d310b',4.5,d===2?2:3);}
function piecewisePoint(path,u){if(path.length===2){return add(path[0],mul(sub(path[1],path[0]),u));}const len1=norm(sub(path[1],path[0])),len2=norm(sub(path[2],path[1])),L=len1+len2,t=u*L;if(t<=len1)return add(path[0],mul(sub(path[1],path[0]),len1<1e-9?0:t/len1));return add(path[1],mul(sub(path[2],path[1]),len2<1e-9?0:(t-len1)/len2));}
function analysisDrawConservativeDidactic(P){if(!el('conservativeDidactic').checked)return;const d=analysis.dim,straight=[P.A,P.B],broken=[P.A,P.C,P.B],q1=piecewisePoint(straight,state.analysisPhase),q2=piecewisePoint(broken,state.analysisPhase);if(q1)dotAt(q1,'#006f67',6,d);if(q2)dotAt(q2,'#8d5700',6,d);if(d===2){labelAt(q1,'I₁','#222625',d);labelAt(q2,'I₂','#4d3518',d);}}
function analysisDraw(){const R=analysis.result;if(!R)return;const d=analysis.dim,p=R.p;
 if(d===2){analysisHeatmap2D();drawGrid2D();if(state.tab==='conservative')analysisContourMap();}else{analysisHeatmap3D();drawGrid3D();}
 analysisFieldArrows();
 if(state.tab==='divergence'){analysisDrawFluxBox(p,analysis.radius);analysisDrawDivergenceDidactic(p);}
 if(state.tab==='curl'){
  analysisCircle(p,analysis.curlRadius);
  analysisDrawCurlDidactic(p);
  if(d===3&&el('analysisCurlVectors').checked){for(let x=-2.5;x<=2.6;x+=1.25)for(let y=-2.5;y<=2.6;y+=1.25){const q=[x,y,p[2]],v=analysisCurl(q),m=norm(v);if(!Number.isFinite(m)||m<1e-7)continue;arrowAt(q,add(q,mul(v,.5*Math.tanh(m/2)/m)),'#8556a9',2,3);}}
 }
 if(state.tab==='conservative'&&R.path){analysisDrawPaths(R.path);analysisDrawConservativeDidactic(R.path);}
 if(state.tab!=='conservative'){dotAt(p,'#3d310b',5,d);labelAt(p,'p','#3d310b',d);}
}
function analysisInfo(){const R=analysis.result;if(!R)return '';const d=R.dim,form=el('analysisP').value+', '+el('analysisQ').value+(d===3?', '+el('analysisR').value:'');
 let h=card('Campo e ponto',math(`${el('v23AnalysisGradient').checked?'F = ∇φ, φ = '+el('v23AnalysisPotential').value:'F = ('+form+')'},  p = (${R.p.slice(0,d).map(v=>fmt(v,3)).join('; ')})`)+`<div class="stat-grid">${keyStat('F(p)','('+R.F.slice(0,d).map(x=>fmt(x,4)).join('; ')+')')}${keyStat('Dimensão','ℝ'+d)}</div>`);
 if(state.tab==='divergence'){
  const terms=R.J.slice(0,d).map((a,i)=>a[i]);const ratio=R.local.flux/R.local.measure;
  h+=card('Divergente · valor local',math(d===2?'div F = ∂P/∂x + ∂Q/∂y':'div F = ∂P/∂x + ∂Q/∂y + ∂R/∂z')+math('Termos diagonais: '+terms.map(v=>fmt(v,5)).join(' + '))+kpi(R.div,'div F(p)')+`<div class="analysis-note">${Math.abs(R.div)<.0001?'No ponto escolhido, o campo é localmente sem expansão volumétrica de primeira ordem.':R.div>0?'Divergente positivo: tendência local a espalhar o fluxo (fonte).':'Divergente negativo: tendência local a concentrar o fluxo (sumidouro).'}</div>`);
  h+=card('Teorema de Gauss em pequena escala',math(d===2?'Fluxo(∂D) = ∮ F·n ds':'Fluxo(∂V) = ∬ F·n dS')+`<div class="stat-grid">${keyStat('Fluxo exterior',fmt(R.local.flux,6))}${keyStat(d===2?'Área da caixa':'Volume da caixa',fmt(R.local.measure,6))}${keyStat('Fluxo / medida',fmt(ratio,6))}${keyStat('div F(p)',fmt(R.div,6))}</div>`,'O quociente coincide com a média do divergente sobre a caixa quando o campo é C¹. Não precisa coincidir exatamente com o valor pontual para uma caixa grande.');
 }else if(state.tab==='curl'){
  h+=card('Rotacional · valor local',math(d===2?'rot F = ∂Q/∂x − ∂P/∂y':'rot F = (Rᵧ−Q_z, P_z−Rₓ, Qₓ−Pᵧ)')+kpi(R.curl[2],d===2?'rot F(p)':'componente z')+(d===3?`<div class="stat-grid">${keyStat('rotₓ',fmt(R.curl[0],6))}${keyStat('rotᵧ',fmt(R.curl[1],6))}${keyStat('rot_z',fmt(R.curl[2],6))}${keyStat('‖rot F‖',fmt(norm(R.curl),6))}</div>`:'')+'<div class="analysis-note">A circulação local orientada mede a tendência de rotação. O sinal depende da orientação do disco.</div>');
  h+=card('Circulação sobre o pequeno círculo',math('Circulação = ∮ F·dr')+`<div class="stat-grid">${keyStat('Circulação',fmt(R.local.circulation,6))}${keyStat('Área do disco',fmt(R.local.measure,6))}${keyStat('Circulação / área',fmt(R.local.circulation/R.local.measure,6))}${keyStat('rot_z F(p)',fmt(R.curl[2],6))}</div>`,'Pelo teorema de Stokes/Green, circulação / área é a média do rotacional normal sobre o disco; converge para o valor no centro ao reduzir seu raio.');
 }else if(state.tab==='conservative'){
  const P=R.path,delta=Math.abs(P.straight-P.broken),cmax=P.curlMax,can=analysis.phi!=null;
  h+=card('Teste do rotacional',math(d===2?'rot F = ∂Q/∂x − ∂P/∂y':'rot F = ∇×F')+math(d===2?`rot F(p) ≈ ${fmt(R.curl[2],7)}`:`rot F(p) ≈ (${R.curl.map(x=>fmt(x,5)).join('; ')})`)+`<div class="stat-grid">${keyStat('Máx. |rot| amostrado',fmt(cmax,6))}${keyStat('Pontos regulares testados',String(P.curlCount))}</div>`,'A amostragem não demonstra que o rotacional seja nulo em todo o domínio.');
  h+=card('Comparação de dois caminhos · A → B',math('I₁ = ∫(A→B) F·dr')+math('I₂ = ∫(A→C→B) F·dr')+`<div class="stat-grid">${keyStat('Integral no trajeto 1',fmt(P.straight,6))}${keyStat('Integral no trajeto 2',fmt(P.broken,6))}${keyStat('|I₁ − I₂|',fmt(delta,7))}${keyStat('Integral no laço fechado',fmt(P.straight-P.broken,6))}</div>`,'O segundo percurso passa por C. Um trabalho diferente em dois caminhos admissíveis com os mesmos extremos impede conservatividade global.');
  if(can){h+=card('Verificar potencial candidato',math('φ(x,y,z) = '+el('analysisPhi').value)+math('F = ∇φ  ⇒  ∫ₐᵇ F·dr = φ(B)−φ(A)')+`<div class="stat-grid">${keyStat('φ(B) − φ(A)',fmt(P.potentialDelta,6))}${keyStat('‖∇φ(p) − F(p)‖',fmt(P.gradientError,7))}${keyStat('|I₁ − Δφ|',fmt(Math.abs(P.straight-P.potentialDelta),6))}${keyStat('|I₂ − Δφ|',fmt(Math.abs(P.broken-P.potentialDelta),6))}</div>`,'Um potencial real exige ∇φ = F em todos os pontos do domínio, não apenas no ponto de teste.');}
  let verdict='',warning=false;if(delta>0.045){verdict='Os dois caminhos produzem trabalhos diferentes: o campo não é conservativo no domínio que contém os caminhos.';warning=true;
  }else if(cmax>.008){verdict='Foi detectado rotacional não nulo em pontos regulares: não há potencial nesse domínio.';warning=true;
  }else if(can&&P.gradientError<.008&&Math.abs(P.straight-P.potentialDelta)<.03&&Math.abs(P.broken-P.potentialDelta)<.03){verdict='Resultados compatíveis com o potencial candidato. Para uma prova, verifique simbolicamente F = ∇φ em todo o domínio.';
  }else{verdict='Testes numéricos inconclusivos. Verifique domínio, singularidades, regularidade e igualdade de derivadas em todo ponto.';}
  h+=card('Conclusão didática',`<div class="analysis-note" style="border-left-color:${warning?'#995a00':'#008277'}">${verdict}</div>`+(ANALYSIS_PRESETS[analysis.key]?.singular?'<p class="explain">Contraexemplo: no plano perfurado, o vórtice F=(−y/r², x/r²) tem rot F=0 fora da origem, mas a circulação em torno dela pode ser 2π. Portanto não é globalmente conservativo.</p>':'')+math('Em domínio aberto simplesmente conexo, F∈C¹ e rot F=0 ⇒ F conservativo.'),'A condição de domínio simplesmente conexo é suficiente, mas não necessária. Em ℝ², o rotacional é escalar; em ℝ³, vetorial.');
 }
 return h;
}
function setupAnalysis(){analysisSetPreset('grad2');
 el('analysisImportField').addEventListener('click',()=>{analysis.dim=state.dim;analysis.key=analysis.dim===2?'custom2':'custom3';['analysisP','analysisQ','analysisR'].forEach((id,i)=>el(id).value=el(['fieldX','fieldY','fieldZ'][i]).value);const grad=!!el('v10UseGradient')?.checked;v23AnalysisGradientUI(grad);el('analysisPhi').value=grad?el('v10Phi').value:'';if(grad)el('v23AnalysisPotential').value=el('v10Phi').value;analysisUpdateDim();updateAll();});
 el('v23AnalysisGradient').addEventListener('change',()=>{let on=el('v23AnalysisGradient').checked;v23AnalysisGradientUI(on);if(on&&el('analysisPhi').value.trim())el('v23AnalysisPotential').value=el('analysisPhi').value;updateAll()});el('v23AnalysisPotential').addEventListener('input',updateAll);
 el('analysisPreset').addEventListener('change',e=>{analysisSetPreset(e.target.value);updateAll();});
 document.querySelectorAll('[data-analysis-dim]').forEach(b=>b.addEventListener('click',()=>{analysisSetPreset(Number(b.dataset.analysisDim)===2?'grad2':'grad3');updateAll();}));
 for(const id of ['analysisP','analysisQ','analysisR'])el(id).addEventListener('input',()=>{analysis.key=analysis.dim===2?'custom2':'custom3';el('analysisPreset').value=analysis.key;updateAll();});
 for(const id of ['analysisPhi','analysisX','analysisY','analysisZ','analysisHeat','analysisVectors','analysisDensity','analysisNormals','analysisCurlVectors','analysisContours','pathAx','pathAy','pathAz','pathBx','pathBy','pathBz','pathCx','pathCy','pathCz','analysisClickPoint','divergenceDidactic','curlDidactic','conservativeDidactic'])el(id).addEventListener('input',()=>{el('analysisDensityVal').textContent=el('analysisDensity').value;updateAll();});
 for(const [id,field] of [['analysisRadius','radius'],['curlRadius','curlRadius']])el(id).addEventListener('input',()=>{analysis[field]=Number(el(id).value);el(id+'Val').textContent=fmt(analysis[field],2);updateAll();});
 el('analysisResetPaths').addEventListener('click',()=>{analysisResetPaths();updateAll();});
}

// Atlas 6: stateful experiments, teaching sequences and browser-local presets.
const LESSON_SEQUENCES={
 divergence:[
  {tab:'divergence',preset:'grad2',at:[1,0.7,0],radius:.35,title:'1. Fonte e divergente positivo',body:'Para F=(2x,2y), div F=4. Observe a tendência de expansão e compare o fluxo exterior com a área da pequena caixa.'},
  {tab:'divergence',preset:'sink2',at:[1,0.7,0],radius:.35,title:'2. Sumidouro e divergente negativo',body:'Agora F=(−x,−y). As trajetórias convergem para a origem e div F=−2. Diminua o semilado da caixa para ver a interpretação local.'},
  {tab:'divergence',preset:'spin2',at:[.6,.7,0],radius:.35,title:'3. Rotação sem fonte ou sumidouro',body:'Para F=(−y,x), div F=0. A rotação é visível, mas o fluxo líquido exterior de uma caixa fechada é zero.'},
  {tab:'divergence',preset:'grad3',at:[.7,.6,.5],radius:.45,title:'4. Divergente tridimensional',body:'Para F=(2x,2y,2z), div F=6. Gire a caixa e observe as normais externas e o fluxo total pela sua fronteira.'}
 ],
 curl:[
  {tab:'curl',preset:'spin2',at:[0,0,0],radius:.7,title:'1. Rotação anti-horária',body:'F=(−y,x) tem rot F=2. A circulação positiva na circunferência, dividida pela área do disco, é 2.'},
  {tab:'curl',preset:'grad2',at:[0,0,0],radius:.7,title:'2. Gradiente sem rotacional',body:'F=(2x,2y) tem rot F=0. A pequena roda agora deve ficar parada; movimento radial não é rotação local.'},
  {tab:'curl',preset:'shear2',at:[0,0,0],radius:.7,title:'3. Rotacional negativo',body:'F=(y,0) tem rot F=−1; a circulação orientada na borda é negativa. A roda gira no sentido horário.'},
  {tab:'curl',preset:'spin3',at:[0,0,0],radius:.65,title:'4. Rotacional como vetor',body:'No espaço, rot F=(0,0,2). Gire a vista para observar o vetor de rotacional e a curva circular em um plano z constante.'}
 ],
 conservative:[
  {tab:'conservative',preset:'grad2',at:[1,.7,0],title:'1. Função potencial',body:'F=(2x,2y)=∇(x²+y²). O trabalho entre A e B é a diferença φ(B)−φ(A), independentemente dos trajetos desenhados.'},
  {tab:'conservative',preset:'cross2',at:[1,.7,0],title:'2. Outro gradiente',body:'F=(y,x)=∇(xy). Mude o ponto intermediário C e observe que as duas integrais de linha continuam coincidindo.'},
  {tab:'conservative',preset:'spin2',at:[1,.7,0],title:'3. Campo não conservativo',body:'Para F=(−y,x), rot F=2. Dois trajetos de A a B podem produzir trabalhos diferentes; o caminho importa.'},
  {tab:'conservative',preset:'singular2',at:[1,.6,0],title:'4. Domínio e singularidade',body:'No plano sem a origem, F=(−y/r²,x/r²) possui rot F=0, mas circulação não nula em laços que circundam a origem. Compare os trajetos do exemplo.'}
 ]
};
let lessonName='',lessonIndex=0;
let customFieldRecords=[];
const FIELD_STORAGE_KEY='atlasVetorialV6Campos';
function updateFlowUi(){el('flowPause').textContent=state.flowRunning?'❚❚ Pausar fluxo':'▶ Retomar fluxo';el('guidedPlayback').textContent=state.flowRunning?'❚❚ Pausar':'▶ Reproduzir';el('emissionRateLabel').textContent=el('emissionRate').value+' por segundo';el('particleTrailLabel').textContent=el('particleTrail').value+' pontos';const badge=el('flowStatus');badge.style.display=state.tab==='fields'?'block':'none';if(state.tab==='fields')badge.textContent=(state.flowRunning?'● Fluxo ativo':'Ⅱ Pausado')+' · '+state.streamSeeds.filter(s=>s.dim===state.dim).length+' sementes · '+state.fieldParticles.filter(p=>p.dim===state.dim).length+' partículas';}
function readManualSeed(){const p=['seedX','seedY','seedZ'].map(id=>Number(el(id).value));if(!p.every(Number.isFinite)||p.some(x=>Math.abs(x)>4.2)){setError('Informe coordenadas finitas com módulo até 4,2 para criar uma semente.');return null;}if(state.dim===2)p[2]=0;return p;}
function updateGuidedControls(){const seq=LESSON_SEQUENCES[lessonName];const selected=!!seq;el('guidedPrev').disabled=!selected||lessonIndex===0;el('guidedNext').disabled=!selected||lessonIndex===seq.length-1;el('guidedCounter').textContent=selected?`${lessonIndex+1} de ${seq.length}`:'Selecione um roteiro';if(!selected)el('guidedExplanation').textContent='Escolha um roteiro para que o laboratório configure os campos e proponha comparações sucessivas.';}
function openGuidedStep(){const step=LESSON_SEQUENCES[lessonName]?.[lessonIndex];if(!step)return;setTab(step.tab);analysisSetPreset(step.preset);['analysisX','analysisY','analysisZ'].forEach((id,k)=>el(id).value=step.at[k]);if(step.radius){analysis.radius=step.radius;analysis.curlRadius=step.radius;el('analysisRadius').value=step.radius;el('curlRadius').value=step.radius;el('analysisRadiusVal').textContent=fmt(step.radius,2);el('curlRadiusVal').textContent=fmt(step.radius,2);}state.analysisPhase=0;state.flowRunning=true;updateAll();el('guidedExplanation').textContent=step.title+'. '+step.body;updateFlowUi();updateGuidedControls();}
function setGuidedLesson(name){lessonName=LESSON_SEQUENCES[name]?name:'';lessonIndex=0;updateGuidedControls();if(lessonName)openGuidedStep();}
function storageLoad(){try{const val=JSON.parse(localStorage.getItem(FIELD_STORAGE_KEY)||'[]');return Array.isArray(val)?val.slice(0,30).filter(x=>x&&typeof x.name==='string'&&Array.isArray(x.components)&&x.components.length===3):[];}catch(e){return [];}}
function storageSave(){try{localStorage.setItem(FIELD_STORAGE_KEY,JSON.stringify(customFieldRecords));return true;}catch(e){return false;}}
function refreshSavedFields(selectName=''){const sel=el('savedFieldSelect');sel.innerHTML='';const option=document.createElement('option');option.value='';option.textContent=customFieldRecords.length?'Selecionar campo salvo...':'Nenhum campo salvo';sel.appendChild(option);for(const saved of customFieldRecords){const opt=document.createElement('option');opt.value=saved.name;opt.textContent=`${saved.name} · ℝ${saved.dim}`;sel.appendChild(opt);}sel.value=selectName;}
function saveCurrentField(){const name=el('savedFieldName').value.trim()||('Campo '+(customFieldRecords.length+1));if(name.length>60){el('savedFieldStatus').textContent='Nome muito longo.';return;}const record={name,dim:state.dim,components:['fieldX','fieldY','fieldZ'].map(id=>el(id).value),options:{density:el('density').value,flowSpeed:el('flowSpeed').value,flowParticles:el('flowParticles').value}};const ix=customFieldRecords.findIndex(x=>x.name===name);if(ix>=0)customFieldRecords[ix]=record;else customFieldRecords.push(record);if(customFieldRecords.length>30)customFieldRecords.shift();const stored=storageSave();refreshSavedFields(name);el('savedFieldStatus').textContent=stored?'Campo salvo neste navegador.':'Campo salvo apenas nesta sessão (armazenamento indisponível).';}
function loadSavedField(){const name=el('savedFieldSelect').value,record=customFieldRecords.find(x=>x.name===name);if(!record)return;applyField(record.dim===2?'custom2':'custom3');['fieldX','fieldY','fieldZ'].forEach((id,k)=>el(id).value=record.components[k]);if(record.options)for(const [key,id] of [['density','density'],['flowSpeed','flowSpeed'],['flowParticles','flowParticles']]){if(record.options[key]!=null)el(id).value=record.options[key];}state.fieldKey=record.dim===2?'custom2':'custom3';el('fieldPreset').value=state.fieldKey;el('savedFieldName').value=name;state.streamSeeds=[];state.fieldParticles=[];updateAll();updateFlowUi();el('savedFieldStatus').textContent='Campo '+name+' carregado.';}
function deleteSavedField(){const name=el('savedFieldSelect').value;if(!name)return;customFieldRecords=customFieldRecords.filter(x=>x.name!==name);storageSave();refreshSavedFields();el('savedFieldStatus').textContent='Campo excluído da coleção.';}
function setupV6(){customFieldRecords=storageLoad();refreshSavedFields();updateFlowUi();el('guidedLesson').addEventListener('change',e=>setGuidedLesson(e.target.value));el('guidedPrev').addEventListener('click',()=>{if(lessonIndex>0){lessonIndex--;openGuidedStep();}});el('guidedNext').addEventListener('click',()=>{if(lessonName&&lessonIndex<LESSON_SEQUENCES[lessonName].length-1){lessonIndex++;openGuidedStep();}});el('saveField').addEventListener('click',saveCurrentField);el('loadField').addEventListener('click',loadSavedField);el('deleteField').addEventListener('click',deleteSavedField);el('guidedPlayback').addEventListener('click',()=>{state.flowRunning=!state.flowRunning;updateFlowUi();});el('exportCanvasPng').addEventListener('click',exportCanvasPng);updateGuidedControls();}

function exportCanvasPng(){try{const anchor=document.createElement('a');anchor.download='atlas-vetorial-'+state.tab+'.png';anchor.href=el('mainCanvas').toDataURL('image/png');document.body.appendChild(anchor);anchor.click();anchor.remove();}catch(e){setError('Não foi possível exportar PNG neste navegador: '+e.message);}}


// V7 — Transporte material 2D, fluxo variacional e identidade de Liouville.
// Cada amostra transporta (x,y,J11,J12,J21,J22,Integral(div F)).
const MATERIAL_PRESETS={
 spiral:['0.28*x-y','x+0.28*y'],source:['0.35*x','0.35*y'],sink:['-0.45*x','-0.45*y'],
 rotation:['-y','x'],saddle:['0.45*x','-0.45*y'],shear:['0.8*y','0'],
 translation:['0.65','0.3'],nonlinear:['0.13*x+0.12*x^2','-0.04*y+0.3*x*y'],custom:['0.2*x-y','x+0.2*y']};
const material={maxT:3.2,steps:128,timeStep:0.025,t:0,playing:false,field:null,cache:null,shape:'circle',lastInfoUi:0};
function materialEval(F,x,y){const a=F[0]({x,y,z:0}),b=F[1]({x,y,z:0});if(!Number.isFinite(a)||!Number.isFinite(b)||Math.abs(a)>1e6||Math.abs(b)>1e6)throw Error('O campo material tornou-se singular ou excessivamente grande. Altere o campo ou o centro.');return[a,b];}
function materialDerivatives(F,x,y){const hx=1e-4*Math.max(1,Math.abs(x)),hy=1e-4*Math.max(1,Math.abs(y));const xp=materialEval(F,x+hx,y),xm=materialEval(F,x-hx,y),yp=materialEval(F,x,y+hy),ym=materialEval(F,x,y-hy);return[(xp[0]-xm[0])/(2*hx),(yp[0]-ym[0])/(2*hy),(xp[1]-xm[1])/(2*hx),(yp[1]-ym[1])/(2*hy)];}
function materialRHS(F,v,variational){const x=v[0],y=v[1],f=materialEval(F,x,y);if(!variational)return f;const [a,b,c,d]=materialDerivatives(F,x,y),j11=v[2],j12=v[3],j21=v[4],j22=v[5];return[f[0],f[1],a*j11+b*j21,a*j12+b*j22,c*j11+d*j21,c*j12+d*j22,a+d];}
function materialRK4(F,v,h,variational){const k1=materialRHS(F,v,variational),
 k2=materialRHS(F,v.map((q,i)=>q+h*k1[i]/2),variational),
 k3=materialRHS(F,v.map((q,i)=>q+h*k2[i]/2),variational),
 k4=materialRHS(F,v.map((q,i)=>q+h*k3[i]),variational);
 const out=v.map((q,i)=>q+h*(k1[i]+2*k2[i]+2*k3[i]+k4[i])/6);
 if(out.some(x=>!Number.isFinite(x)||Math.abs(x)>1e9))throw Error('O fluxo material saiu da região numérica estável. Escolha um campo menos intenso ou outro centro.');return out;}
function materialInitialBoundary(shape,x,y,rx,ry,n){const arr=[];
 if(shape!=='square'){for(let j=0;j<n;j++){const th=2*Math.PI*j/n;arr.push([x+rx*Math.cos(th),y+ry*Math.sin(th)]);}return arr;}
 for(let j=0;j<n;j++){const t=4*j/n,side=Math.floor(t),q=t-side;if(side===0)arr.push([x-rx+2*rx*q,y-ry]);else if(side===1)arr.push([x+rx,y-ry+2*ry*q]);else if(side===2)arr.push([x+rx-2*rx*q,y+ry]);else arr.push([x-rx,y+ry-2*ry*q]);}return arr;}
function materialInitialSamples(shape,x,y,rx,ry){const arr=[];
 if(shape==='square'){const n=7;for(let i=0;i<n;i++)for(let j=0;j<n;j++)arr.push([x+rx*(2*(i+.5)/n-1),y+ry*(2*(j+.5)/n-1)]);return arr;}
 const nr=5,na=12;for(let i=0;i<nr;i++)for(let j=0;j<na;j++){const r=Math.sqrt((i+.5)/nr),a=2*Math.PI*(j+.5)/na;arr.push([x+rx*r*Math.cos(a),y+ry*r*Math.sin(a)]);}return arr;}
/* Região material limitada por uma curva fechada digitada. Confere as regras e devolve bordo, pontos internos, centroide e área. */
function materialCustomRegion(){const fx=compileExpr(el('materialCx').value),fy=compileExpr(el('materialCy').value),g=t=>[fx({t}),fy({t})],n=160,pts=[];
 for(let j=0;j<n;j++){const p=g(TAU*j/n);if(!p.every(Number.isFinite))throw Error(`γ(t) não está definida em t = ${fmt(TAU*j/n,3)}.`);if(Math.abs(p[0])>3.5||Math.abs(p[1])>3.5)throw Error('A curva precisa ficar em |x|, |y| ≤ 3,5.');pts.push(p);}
 const e=g(TAU),s=pts[0];if(!e.every(Number.isFinite)||Math.hypot(e[0]-s[0],e[1]-s[1])>1e-6)throw Error('A curva precisa ser fechada: γ(0) = γ(2π).');
 const cross2=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);for(let i=0;i<n;i++)for(let j=i+2;j<n;j++){if(i===0&&j===n-1)continue;const a=pts[i],b=pts[(i+1)%n],c=pts[j],d=pts[(j+1)%n];
  if(cross2(a,b,c)*cross2(a,b,d)<0&&cross2(c,d,a)*cross2(c,d,b)<0)throw Error(`A curva se cruza (perto de t = ${fmt(TAU*i/n,2)} e t = ${fmt(TAU*j/n,2)}); a região precisa de uma borda simples.`);}
 const dense=[];for(let j=0;j<2000;j++)dense.push(g(TAU*j/2000));const area=materialPolygonArea(dense);if(!(area>1e-4))throw Error('A curva não delimita uma região com área.');
 let A=0,cx=0,cy=0;for(let i=0;i<n;i++){const u=pts[i],v=pts[(i+1)%n],k=u[0]*v[1]-v[0]*u[1];A+=k;cx+=(u[0]+v[0])*k;cy+=(u[1]+v[1])*k;}cx/=3*A;cy/=3*A;
 const inside=(x,y)=>{let c=false;for(let i=0,j=n-1;i<n;j=i++){const a=pts[i],b=pts[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;};
 const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),samples=[];
 for(let i=0;i<9;i++)for(let j=0;j<9;j++){const x=x0+(x1-x0)*(i+.5)/9,y=y0+(y1-y0)*(j+.5)/9;if(inside(x,y))samples.push([x,y]);}if(!samples.length)samples.push([cx,cy]);
 return{boundary:pts,samples,area,cx,cy,rx:(x1-x0)/2,ry:(y1-y0)/2};}
function materialPolygonArea(points){let a=0;for(let i=0;i<points.length;i++){const u=points[i],v=points[(i+1)%points.length];a+=u[0]*v[1]-u[1]*v[0];}return Math.abs(a)/2;}
function materialDet(v){return v[2]*v[5]-v[3]*v[4];}
function materialBoundaryFlux(F,border){let flux=0;for(let i=0;i<border.length;i++){const p=border[i],q=border[(i+1)%border.length],fp=materialEval(F,p[0],p[1]),fq=materialEval(F,q[0],q[1]);flux+=0.5*(fp[0]+fq[0])*(q[1]-p[1])-0.5*(fp[1]+fq[1])*(q[0]-p[0]);}return flux;}
function materialBuildCache(){const f=[compileExpr(el('materialP').value),compileExpr(el('materialQ').value)],shape=el('materialShape').value;let cx=Number(el('materialX').value),cy=Number(el('materialY').value),rx=Number(el('materialRx').value),ry=shape==='circle'?rx:Number(el('materialRy').value);
 const C=shape==='custom'?materialCustomRegion():null;if(C){cx=C.cx;cy=C.cy;rx=C.rx;ry=C.ry;}
 else if(![cx,cy,rx,ry].every(Number.isFinite)||Math.abs(cx)>3.5||Math.abs(cy)>3.5||rx<.05||ry<.05||rx>1.2||ry>1.2)throw Error('Centro ou dimensões inválidos para a região inicial.');
 const initial=C?C.boundary:materialInitialBoundary(shape,cx,cy,rx,ry,shape==='square'?80:96),initialSamples=C?C.samples:materialInitialSamples(shape,cx,cy,rx,ry),areaPolygon0=materialPolygonArea(initial),areaAnalytic0=C?C.area:shape==='square'?4*rx*ry:Math.PI*rx*ry;
 let boundary=initial.map(p=>p.slice()),samples=initialSamples.map(p=>[...p,1,0,0,1,0]),center=[cx,cy,1,0,0,1,0];const timeline=[],h=material.maxT/material.steps;
 for(let step=0;step<=material.steps;step++){
   const area=materialPolygonArea(boundary),detC=materialDet(center),avgDet=samples.reduce((sum,v)=>sum+materialDet(v),0)/samples.length;
   const jac=materialDerivatives(f,center[0],center[1]),div=jac[0]+jac[3],curl=jac[2]-jac[1],flux=materialBoundaryFlux(f,boundary);
   const frame={t:step*h,center:center.slice(),boundary:boundary.map(p=>p.slice()),trace:samples.map(p=>[p[0],p[1]]),area,areaRatio:area/areaPolygon0,avgDet,detC,div,curl,flux,fluxRatio:flux/area,logJac:center[6],jac:jac.slice()};
   timeline.push(frame);
   if(step===material.steps)break;
   boundary=boundary.map(p=>materialRK4(f,p,h,false));
   samples=samples.map(p=>materialRK4(f,p,h,true));
   center=materialRK4(f,center,h,true);
 }
 material.field=f;material.shape=shape;material.cache={frames:timeline,area0:areaPolygon0,analyticArea0:areaAnalytic0,rx,ry,origin:[cx,cy],initial,shape};
}
function materialInterpolateFrames(a,b,u){if(u<=1e-10)return a;if(u>=1-1e-10)return b;const lerp=(x,y)=>x+(y-x)*u,blend=(p,q)=>p.map((x,i)=>lerp(x,q[i]));const center=blend(a.center,b.center),boundary=a.boundary.map((p,i)=>blend(p,b.boundary[i])),trace=a.trace.map((p,i)=>blend(p,b.trace[i]));return {t:lerp(a.t,b.t),center,boundary,trace,area:lerp(a.area,b.area),areaRatio:lerp(a.areaRatio,b.areaRatio),avgDet:lerp(a.avgDet,b.avgDet),detC:lerp(a.detC,b.detC),div:lerp(a.div,b.div),curl:lerp(a.curl,b.curl),flux:lerp(a.flux,b.flux),fluxRatio:lerp(a.fluxRatio,b.fluxRatio),logJac:lerp(a.logJac,b.logJac),jac:blend(a.jac,b.jac)};}
function materialCurrent(){if(!material.cache)return null;const pos=clamp(material.t/material.maxT*material.steps,0,material.steps),i=Math.min(material.steps-1,Math.floor(pos)),u=pos-i;return materialInterpolateFrames(material.cache.frames[i],material.cache.frames[i+1],u);}
function materialUpdateControls(){el('materialTime').value=Math.round(material.t*100);el('materialTimeVal').textContent=fmt(material.t,2)+' s';el('materialSpeedVal').textContent=fmt(Number(el('materialSpeed').value),2)+'×';el('materialRxVal').textContent=fmt(Number(el('materialRx').value),2);el('materialRyWrap').classList.toggle('hide',el('materialShape').value==='circle');{const c=el('materialShape').value==='custom';el('materialCustomRow').classList.toggle('hide',!c);el('materialCenterRow').classList.toggle('hide',c);el('materialRx').closest('.two').classList.toggle('hide',c);}el('materialRyVal').textContent=fmt(Number(el('materialRy').value),2);el('materialPlay').textContent=material.playing?'❚❚ Pausar':material.t>=material.maxT?'↺ Reproduzir':'▶ Reproduzir';if(el('materialStatus'))el('materialStatus').textContent=(material.playing?'● Evoluindo':'Ⅱ Pausado')+' · t='+fmt(material.t,2)+' s';}
function materialSetTime(t,skipInfo=false){material.t=clamp(t,0,material.maxT);materialUpdateControls();if(state.tab==='material'){render();materialDrawCharts();if(!skipInfo)updateInfo();}}
function materialRebuild(resetTime=false){try{setError();materialBuildCache();if(resetTime){material.t=0;material.playing=false;}materialSetTime(material.t);if(state.tab==='material'){updateInfo();updateLegend();}}catch(e){material.playing=false;material.cache=null;setError('Fluxo material: '+e.message);if(state.tab==='material'){el('mathContent').innerHTML='';render();}}}
function materialDraw(){if(!material.cache){drawGrid2D();return;}const m=materialCurrent(),c=material.cache;drawGrid2D();
 if(el('materialShowVectors').checked){for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){const p=[i*.75,j*.75],f=materialEval(material.field,p[0],p[1]),length=Math.hypot(...f);if(!Number.isFinite(length)||length<1e-8)continue;const v=Math.min(.32,.36*Math.tanh(length/1.6));arrowAt(p,[p[0]+v*f[0]/length,p[1]+v*f[1]/length],'#318f8ca5',1.1,2);}}
 if(el('materialShowOriginal').checked){const points=c.initial.map(p=>[p[0],p[1],0]);worldPolyline([...points,points[0]],'#995a00b5',2.3,[8,5],2);dotAt([...c.origin,0],'#805409',4.6,2);labelAt([...c.origin,0],'R₀','#7b4e0e',2);}
 const pts=m.boundary.map(p=>[p[0],p[1],0]);ctx.save();ctx.beginPath();pts.forEach((p,i)=>{const q=project(p,2);i===0?ctx.moveTo(q[0],q[1]):ctx.lineTo(q[0],q[1]);});ctx.closePath();ctx.fillStyle='#0083702b';ctx.fill();ctx.strokeStyle='#007467';ctx.lineWidth=3.1;ctx.stroke();ctx.restore();
 if(el('materialShowTracers').checked){const stride=c.shape==='square'?7:8;for(let i=0;i<m.trace.length;i+=stride)dotAt([...m.trace[i],0],'#005c64',2.2,2);const path=[];const idx=Math.floor(material.t/(material.maxT/material.steps));for(let i=0;i<=idx;i+=2)path.push([...c.frames[i].center.slice(0,2),0]);path.push([...m.center.slice(0,2),0]);worldPolyline(path,'#7662b7',1.6,[4,4],2);}
 const cen=[m.center[0],m.center[1],0];dotAt(cen,'#6e528f',6.5,2);labelAt(cen,'Φₜ(p₀)','#583e66',2);
 if(el('materialShowLocal').checked){const a=m.center[2],b=m.center[3],c0=m.center[4],d=m.center[5],rad=.27;const local=[];for(let i=0;i<=80;i++){const t=2*Math.PI*i/80,x=rad*Math.cos(t),y=rad*Math.sin(t);local.push([m.center[0]+a*x+b*y,m.center[1]+c0*x+d*y,0]);}worldPolyline(local,'#864f93',2.3,null,2);}
 if(el('materialShowAxes').checked){const a=m.center[2],b=m.center[3],c0=m.center[4],d=m.center[5],r=.45;arrowAt(cen,[cen[0]+a*r,cen[1]+c0*r,0],'#a34e5c',2.5,2);arrowAt(cen,[cen[0]+b*r,cen[1]+d*r,0],'#8b6000',2.5,2);}
 const pos=project(cen,2);ctx.save();ctx.font='bold 12px sans-serif';ctx.fillStyle='#191c1b';ctx.textAlign='left';ctx.fillText('t='+fmt(material.t,2)+' s',Math.max(12,Math.min(CW-110,pos[0]+15)),Math.max(24,Math.min(CH-12,pos[1]-16)));ctx.restore();}
function materialInfo(){if(!material.cache)return card('Fluxo material','<p class="explain">Preencha um campo regular e escolha a região inicial.</p>');const m=materialCurrent(),c=material.cache,area=m.area,divInt=m.logJac,liouville=Math.exp(divInt),lin=m.detC,err=Math.abs(lin-liouville),errArea=Math.abs(m.areaRatio-m.avgDet),j=m.center;
 const round=s=>fmt(s,5),f=material.field;
 return card('Campo e região transportada',math('F(x,y) = ('+el('materialP').value+', '+el('materialQ').value+')')+math('x′(t) = F(x(t)),   Rₜ = Φₜ(R₀)')+`<div class="stat-grid">${keyStat('Tempo',fmt(material.t,2)+' s')}${keyStat('Centro atual','('+fmt(j[0],3)+'; '+fmt(j[1],3)+')')}${keyStat('Área inicial (geom.)',round(c.analyticArea0))}${keyStat('Área atual (polígono)',round(area))}</div>`,'A área da região transportada é estimada pelo polígono deformado. A área inicial geométrica serve como referência teórica.')+
 card('A área da região inteira',math('A(t) = ∫R₀ det DΦₜ(x) dA(x)')+`<div class="stat-grid">${keyStat('A(t)/A(0) · contorno',round(m.areaRatio))}${keyStat('Média de det DΦₜ em R₀',round(m.avgDet))}${keyStat('Diferença absoluta',round(errArea))}${keyStat('Fluxo exterior ∮ F·n ds',round(m.flux))}</div>`,'A média de det DΦₜ é estimada por uma amostragem uniforme da região inicial. As duas aproximações podem apresentar pequenas diferenças de quadratura.')+
 card('Jacobian local e identidade de Liouville',math('DΦₜ(p₀) ≈ ['+round(j[2])+', '+round(j[3])+'; '+round(j[4])+', '+round(j[5])+']')+math('det DΦₜ(p₀) = exp(∫₀ᵗ div F(Φₛ(p₀)) ds)')+`<div class="stat-grid">${keyStat('det DΦₜ no centro',round(lin))}${keyStat('exp ∫div ao longo do centro',round(liouville))}${keyStat('Diferença absoluta',round(err))}${keyStat('div F no centro',round(m.div))}</div>`,'A identidade vale no ponto; para uma região finita com campo não linear, det DΦₜ no centro não descreve sozinho a mudança total de área.')+
 card('Rotação, cisalhamento e taxa de área',math('D F = ['+m.jac.map(round).join('; ')+']')+`<div class="stat-grid">${keyStat('rot F no centro',round(m.curl))}${keyStat('Velocidade angular local (rot/2)',round(m.curl/2))}${keyStat('Fluxo exterior / área',round(m.fluxRatio))}${keyStat('div F no centro',round(m.div))}</div>`,'O rotacional mede a componente local de rotação; a deformação também depende da parte simétrica de D F. Fluxo exterior/área é a média do divergente na região atual, não necessariamente seu valor no centro.');}
function materialDrawChart(id,keys,colors){if(!material.cache||state.tab!=='material')return;const canvas=el(id),rect=canvas.getBoundingClientRect();if(rect.width<1)return;const dpr=Math.min(2,window.devicePixelRatio||1),w=rect.width,h=rect.height;canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr));const C=canvas.getContext('2d');C.setTransform(dpr,0,0,dpr,0,0);const frames=material.cache.frames,vals=frames.flatMap(q=>keys.map(k=>q[k])).filter(Number.isFinite);if(!vals.length)return;let low=Math.min(0,...vals),high=Math.max(0,...vals);if(high-low<.001){low-=1;high+=1;}const pad={l:41,r:12,t:12,b:20},xp=t=>pad.l+t/material.maxT*(w-pad.l-pad.r),yp=v=>pad.t+(high-v)/(high-low)*(h-pad.t-pad.b);
 C.clearRect(0,0,w,h);C.strokeStyle='#d8dbde';C.lineWidth=1;C.fillStyle='#5a778c';C.font='10px system-ui';for(let i=0;i<5;i++){const v=low+(high-low)*i/4,y=yp(v);C.beginPath();C.moveTo(pad.l,y);C.lineTo(w-pad.r,y);C.stroke();C.fillText(fmt(v,2),2,y+3);}for(let j=0;j<keys.length;j++){C.beginPath();C.strokeStyle=colors[j];C.lineWidth=2;frames.forEach((f,i)=>{const x=xp(f.t),y=yp(f[keys[j]]);i===0?C.moveTo(x,y):C.lineTo(x,y);});C.stroke();}C.strokeStyle='#514700';C.setLineDash([4,4]);C.beginPath();C.moveTo(xp(material.t),pad.t);C.lineTo(xp(material.t),h-pad.b);C.stroke();C.setLineDash([]);C.fillStyle='#606365';C.fillText('0',pad.l-2,h-4);C.fillText(fmt(material.maxT,1)+' s',w-34,h-4);}
function materialDrawCharts(){if(state.tab!=='material'||!material.cache)return;materialDrawChart('materialAreaChart',['areaRatio','detC','avgDet'],['#007c73','#995a00','#007d4c']);materialDrawChart('materialOperatorsChart',['div','curl'],['#007c73','#8556a9']);}
function materialApplyPreset(preset){const pair=MATERIAL_PRESETS[preset];if(!pair)return;el('materialP').value=pair[0];el('materialQ').value=pair[1];if(preset==='nonlinear'){el('materialX').value='0.8';el('materialY').value='0.3';}else{el('materialX').value='0.5';el('materialY').value='0.3';}materialRebuild(true);}
function setupMaterial(){el('materialPreset').addEventListener('change',()=>materialApplyPreset(el('materialPreset').value));for(const id of ['materialP','materialQ'])el(id).addEventListener('change',()=>{el('materialPreset').value='custom';materialRebuild(true);});for(const id of ['materialShape','materialX','materialY','materialRx','materialRy','materialCx','materialCy'])el(id).addEventListener('input',()=>materialRebuild(true));for(const id of ['materialShowOriginal','materialShowVectors','materialShowTracers','materialShowLocal','materialShowAxes'])el(id).addEventListener('input',()=>{if(state.tab==='material')render();});
 el('materialImportField').addEventListener('click',()=>{if(state.dim!==2){setError('Escolha um campo em ℝ² no módulo 01 antes de importar.');return;}el('materialP').value=el('fieldX').value;el('materialQ').value=el('fieldY').value;el('materialPreset').value='custom';materialRebuild(true);});
 el('materialTime').addEventListener('input',()=>{material.playing=false;materialSetTime(Number(el('materialTime').value)/100);});
 el('materialPlay').addEventListener('click',()=>{if(material.cache){if(material.t>=material.maxT-.001)materialSetTime(0);material.playing=!material.playing;materialUpdateControls();}});
 el('materialReset').addEventListener('click',()=>{material.playing=false;materialSetTime(0);});
 el('materialStep').addEventListener('click',()=>{material.playing=false;materialSetTime(material.t+0.1);});
 el('materialSpeed').addEventListener('input',materialUpdateControls);
 el('materialPreset').value='spiral';materialApplyPreset('spiral');}

// Atlas Vetorial 8.0 — Exploração diferencial de curvas, superfícies e teoremas.
const v8={lastHeatKey:'',greenCells:[],greenMax:1,lastInfo:0,dragStamp:0,teacher:false};
function v8ShowValue(id,number){const e=el(id);if(e)e.textContent=fmt(number,2);}
function v8SeriesCanvas(id,series,marker=.25){
 const cvs=el(id);if(!cvs)return;const rect=cvs.getBoundingClientRect();if(rect.width<10)return;
 const dpr=Math.min(2,window.devicePixelRatio||1),w=rect.width,h=rect.height||136;
 cvs.width=Math.round(w*dpr);cvs.height=Math.round(h*dpr);const c=cvs.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);
 const pad={l:39,r:14,t:14,b:23},pts=series.flatMap(v=>v.data).filter(Number.isFinite);if(!pts.length)return;
 let low=Math.min(0,...pts),high=Math.max(0,...pts);if(high-low<1e-9){low-=1;high+=1;}const margin=(high-low)*.09;low-=margin;high+=margin;
 const xp=q=>pad.l+q*(w-pad.l-pad.r),yp=v=>pad.t+(high-v)/(high-low)*(h-pad.t-pad.b);
 c.strokeStyle='#d7dadd';c.fillStyle='#676a6c';c.font='10px system-ui';c.lineWidth=1;for(let i=0;i<5;i++){const y=pad.t+i*(h-pad.t-pad.b)/4,val=high-i*(high-low)/4;c.beginPath();c.moveTo(pad.l,y);c.lineTo(w-pad.r,y);c.stroke();c.fillText(fmt(val,2),3,y+3);}
 if(low<0&&high>0){c.strokeStyle='#95999b';c.setLineDash([3,4]);c.beginPath();c.moveTo(pad.l,yp(0));c.lineTo(w-pad.r,yp(0));c.stroke();c.setLineDash([]);}
 for(const obj of series){c.beginPath();c.strokeStyle=obj.color;c.lineWidth=2;c.lineJoin='round';let active=false;for(let i=0;i<obj.data.length;i++){const v=obj.data[i],q=i/(obj.data.length-1);if(!Number.isFinite(v)){active=false;continue;}const x=xp(q),y=yp(v);if(!active){c.moveTo(x,y);active=true;}else c.lineTo(x,y);}c.stroke();}
 c.save();c.setLineDash([4,4]);c.strokeStyle='#6b4d00a8';c.beginPath();c.moveTo(xp(clamp(marker,0,1)),pad.t);c.lineTo(xp(clamp(marker,0,1)),h-pad.b);c.stroke();c.restore();
 c.fillStyle='#616466';c.fillText('0',pad.l-3,h-7);c.fillText('1',w-pad.r-5,h-7);
}
function v8Curvature(q,mode){
 const pt=curveParam(q,mode),t=pt.t,c=curveFn,span=c.b-c.a;
 if(c.breaks.some(k=>Math.abs(t-k)<span*.002))return NaN;
 const h=Math.min(span*.0005,Math.max(1e-5,span*.0002)),tl=Math.max(c.a,t-h),tr=Math.min(c.b,t+h);
 if(tr-tl<1e-9)return NaN;const d1=c.deriv(t);if(!Number.isFinite(norm(d1))||norm(d1)<1e-5)return NaN;
 const d2=mul(sub(c.deriv(tr),c.deriv(tl)),1/(tr-tl));const crossNorm=norm(cross(d1,d2));return crossNorm/Math.pow(norm(d1),3);
}
function v8PartialArc(progress,mode){const n=100,eps=clamp(progress,0,1);if(eps<1e-9)return 0;let len=0,last=curveParam(0,mode).pos;for(let i=1;i<=n;i++){const p=curveParam(eps*i/n,mode).pos;len+=norm(sub(p,last));last=p;}return len;}
function v8DrawCurveCharts(){const N=180,base=[],alt=[],k0=[],k1=[],mode=state.curveMode;for(let i=0;i<=N;i++){const q=i/N;base.push(norm(curveParam(q,'identity').velocity));alt.push(norm(curveParam(q,mode).velocity));k0.push(v8Curvature(q,'identity'));k1.push(v8Curvature(q,mode));}
 v8SeriesCanvas('curveSpeedPlot',[{data:base,color:'#007c73'},{data:alt,color:'#995a00'}],state.progress);
 v8SeriesCanvas('curveCurvaturePlot',[{data:k0,color:'#007c73'},{data:k1,color:'#995a00'}],state.progress);
}
function v8SelectCurve(px,py){if(state.tab!=='curves'||!el('curveSeek').checked)return false;let min=22,best=0;const N=500;for(let i=0;i<=N;i++){const p=project(curveParam(i/N,'identity').pos,curveFn.dim),d=Math.hypot(px-p[0],py-p[1]);if(d<min){min=d;best=i/N;}}if(min>=22)return false;state.progress=best;el('progressSlider').value=Math.round(best*1000);el('progressLabel').textContent=fmt(best*100,1)+'%';updateInfo();render();v8DrawCurveCharts();return true;}
function v8DrawSurfaceFrame(){
 if(state.tab!=='surfaces'||!el('surfaceFrame').checked)return;
 const s=clamp(state.progress,.002,.998),t=Number(el('surfaceProbeV').value)/100,mode=state.surfaceMode;
 const p=surfaceParam(s,t,mode),data=normSurface(s,t,mode),Nu=norm(data.us),Nv=norm(data.vs),NN=norm(data.n);
 if(!Number.isFinite(NN)||NN<1e-9)return;
 const ds=.085,dt=.085,pa=surfaceParam(clamp(s+ds,.001,.999),t,mode),pb=surfaceParam(clamp(s+ds,.001,.999),clamp(t+dt,.001,.999),mode),pc=surfaceParam(s,clamp(t+dt,.001,.999),mode);
 fillWorldPolygon([p,pa,pb,pc],'#5548008b',3);worldPolyline([p,pa,pb,pc,p],'#4e4100',2,null,3);
 if(Nu>1e-8)arrowAt(p,add(p,mul(data.us,.9/Nu)),'#007c73',2.6,3);
 if(Nv>1e-8)arrowAt(p,add(p,mul(data.vs,.9/Nv)),'#995a00',2.6,3);
 arrowAt(p,add(p,mul(data.n,1.1/NN)),'#7a5397',2.6,3);
 dotAt(p,'#493c02',5.6,3);
}
function v8SurfaceExtraInfo(){const s=state.progress,t=Number(el('surfaceProbeV').value)/100,m=state.surfaceMode,N=normSurface(s,t,m),p=surfaceParam(s,t,m),a=norm(N.us),b=norm(N.vs),area=norm(N.n),co=(a*b>1e-8?dot(N.us,N.vs)/(a*b):NaN);
 return card('Referencial diferencial no ponto',math('P = X̃('+fmt(s,3)+'; '+fmt(t,3)+') = ('+p.map(x=>fmt(x,3)).join('; ')+')')+`<div class="stat-grid">${keyStat('‖X̃ₛ‖',fmt(a,5))}${keyStat('‖X̃ₜ‖',fmt(b,5))}${keyStat('‖X̃ₛ × X̃ₜ‖',fmt(area,5))}${keyStat('Ângulo entre tangentes',Number.isFinite(co)?fmt(Math.acos(clamp(co,-1,1))*180/Math.PI,2)+'°':'Não definido')}</div>`,area<1e-6?'A parametrização perdeu regularidade neste ponto; a normal unitária não está definida.':'Ciano e laranja são direções tangentes; o pequeno paralelogramo representa a variação local de área.');}
function v8GreenHandles(g){if(!g||g.kind==='graphs')return [];return g.kind==='disk'?[{name:'R',p:[g.a,0,0],id:'greenR'}]:[{name:'a',p:[g.a,0,0],id:'greenA'},{name:'b',p:[0,g.b,0],id:'greenB'}];}
function v8ShowGreenHandles(){if(state.tab!=='green'||!el('greenDragBoundary').checked||!theorem.result)return;for(const h of v8GreenHandles(theorem.result.g)){dotAt(h.p,'#e0a400',5.8,2);labelAt(h.p,h.name,'#533a12',2);}}
function v8FindGrabHandle(e){const rect=canvas.getBoundingClientRect(),px=e.clientX-rect.left,py=e.clientY-rect.top;
 if(state.tab==='green'&&el('greenDragBoundary').checked&&theorem.result){for(const item of v8GreenHandles(theorem.result.g)){const q=project(item.p,2);if(Math.hypot(q[0]-px,q[1]-py)<25)return{type:'green',id:item.id};}}
 if(state.tab==='conservative'&&analysis.dim===2&&el('v8DragPaths').checked){const P=analysisPoints();for(const name of ['A','B','C']){const q=project(P[name],2);if(Math.hypot(q[0]-px,q[1]-py)<23)return{type:'path',name};}}
 return null;
}
function v8DragHandle(handle,e){const rect=canvas.getBoundingClientRect(),p=inverseProject2D(e.clientX-rect.left,e.clientY-rect.top);
 if(handle.type==='green'){el(handle.id).value=Math.min(7.5,Math.max(.15,handle.id==='greenB'?Math.abs(p[1]):Math.abs(p[0]))).toFixed(2);}
 if(handle.type==='path'){el('path'+handle.name+'x').value=p[0].toFixed(2);el('path'+handle.name+'y').value=p[1].toFixed(2);}
 const now=performance.now();if(now-v8.dragStamp>75){updateAll();v8.dragStamp=now;}
}
function v8PrepareGreenHeat(){v8.greenCells=[];if(state.tab!=='green'||!el('greenOperatorHeat').checked||!theorem.result)return;const g=theorem.result.g,f=theorem.greenFn,n=36,B=g.box||[-g.a,g.a,-g.b,g.b],dx=(B[1]-B[0])/n,dy=(B[3]-B[2])/n;let max=1e-9;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=B[0]+(i+.5)*dx,y=B[2]+(j+.5)*dy;if(!greenInside(g,x,y))continue;const rot=rot2(f,[x,y,0]);if(!Number.isFinite(rot))continue;max=Math.max(max,Math.abs(rot));v8.greenCells.push({x,y,rot,dx,dy});}v8.greenMax=max;}
function v8DrawGreenHeat(){if(!el('greenOperatorHeat').checked)return;for(const cell of v8.greenCells){const p=project([cell.x-cell.dx*.53,cell.y+cell.dy*.53,0],2),q=project([cell.x+cell.dx*.53,cell.y-cell.dy*.53,0],2),t=Math.abs(cell.rot)/Math.max(1e-8,v8.greenMax),alpha=(.08+.26*t).toFixed(3);ctx.fillStyle=cell.rot>=0?`rgba(255,168,88,${alpha})`:`rgba(100,149,255,${alpha})`;ctx.fillRect(p[0],p[1],q[0]-p[0]+.6,q[1]-p[1]+.6);}}
function v8TheoremFunction(n=160){const R=theorem.result,tab=state.tab;if(!R)return null;const g=R.g,ori=R.ori,bd=[],op=[];let label1='',label2='',help='';
 for(let i=0;i<=n;i++){const q=i/n;
  if(tab==='green'){const t=ori===1?q:1-q,a=greenEdge(g,t*(g.kind==='rectangle'?4:1)),dp=mul(a.dp,ori*(g.kind==='rectangle'?4:1));bd.push(dot(theorem.greenFn(a.p),dp));const p=g.kind==='graphs'?(x=>[x,(g.g1(x)+g.g2(x))/2,0])(g.xa+(g.xb-g.xa)*(.015+.97*q)):[g.a*q*.97,0,0];op.push(rot2(theorem.greenFn,p));label1='Borda orientada: F(γ(q)) · γ′(q)';label2=g.kind==='graphs'?'Rotacional escalar amostrado: linha média de D':'Rotacional escalar amostrado: centro → borda';help=g.kind==='graphs'?'Ciano: integrando da circulação. Laranja: rot F na linha média y = (g₁ + g₂)/2, de x = a até x = b (amostra, não integral de área).':'Ciano: integrando da circulação. Laranja: rot F ao longo do semieixo positivo x (amostra, não integral de área).';}
  else if(tab==='stokes'){const t=ori===1?q:1-q,p=stokesAt(g,1,t),h=1e-4,der=mul(sub(stokesAt(g,1,t+h),stokesAt(g,1,t-h)),ori/(2*h));bd.push(dot(theorem.stokesFn(p),der));const s=.07+.89*q,u=.14,sp=stokesAt(g,s,u),N=stokesTangents(g,s,u).n,NN=norm(N);op.push(NN>1e-8?ori*dot(curl3(theorem.stokesFn,sp),mul(N,1/NN)):NaN);label1='Borda orientada: F(γ(q)) · γ′(q)';label2='Componente normal de rot F · seção radial';help='Ciano: integrando da circulação. Laranja: (rot F)·n_unit em uma direção radial de Σ, sem o fator de área.';}
  else if(tab==='gauss'){let p,N;if(g.kind==='custom'){const phi=Math.PI*(.1+.8*q),M=g.normal(phi,.35),L=norm(M)||1;p=g.X(phi,.35);N=mul(M,ori/L);}else if(g.kind==='sphere'){const phi=Math.PI*(.1+.8*q),theta=.35;p=gaussSphereAt(g,phi,theta);N=mul(p,ori/g.R);}else if(g.kind==='cylinder'){const theta=2*Math.PI*q;p=[g.R*Math.cos(theta),g.R*Math.sin(theta),0];N=[ori*Math.cos(theta),ori*Math.sin(theta),0];}else{p=[g.R,g.R*(2*q-1),0];N=[ori,0,0];}bd.push(dot(theorem.gaussFn(p),N));op.push(divergence3(theorem.gaussFn,[-g.R+2*g.R*q,0,0]));label1='Densidade local F·n em trecho da fronteira';label2='Divergência amostrada: eixo x do sólido';help='Amostras de F·n e div F: estas curvas não são as integrais totais nem precisam ter a mesma área.';}
 }
 return{bd,op,label1,label2,help};}
function v8DrawTheoremCharts(){if(!['green','stokes','gauss'].includes(state.tab)||!theorem.result)return;const d=v8TheoremFunction(160);if(!d)return;el('theoremChartBoundaryLabel').textContent=d.label1;el('theoremChartOperatorLabel').textContent=d.label2;el('theoremChartHint').textContent=d.help;v8SeriesCanvas('theoremBoundaryPlot',[{data:d.bd,color:'#007c73'}],state.progress);v8SeriesCanvas('theoremOperatorPlot',[{data:d.op,color:'#995a00'}],state.progress);}
function v8DrawStokesProbe(){if(state.tab!=='stokes'||!theorem.result)return;const g=theorem.result.g,s=Number(el('stokesProbeS').value)/100,t=Number(el('stokesProbeT').value)/100,p=stokesAt(g,s,t),data=stokesTangents(g,s,t),N=norm(data.n);if(N<1e-8)return;const unit=mul(data.n,theorem.result.ori/N);dotAt(p,'#504300',6,3);arrowAt(p,add(p,mul(unit,1.12)),'#5d4702',2.7,3);}
function v8GaussSample(){if(!theorem.result)return null;const R=theorem.result,g=R.g,q=Number(el('gaussProbe').value)/100,o=R.ori;if(g.kind==='custom'){const phi=Math.PI*(.07+.86*q),N=g.normal(phi,1.05),L=norm(N)||1;return{p:g.X(phi,1.05),n:mul(N,o/L)};}if(g.kind==='sphere'){const p=gaussSphereAt(g,Math.PI*(.07+.86*q),1.05);return{p,n:mul(p,o/g.R)};}if(g.kind==='cylinder'){const th=2*Math.PI*q;return{p:[g.R*Math.cos(th),g.R*Math.sin(th),0],n:[o*Math.cos(th),o*Math.sin(th),0]};}return{p:[g.R,g.R*(2*q-1),0],n:[o,0,0]};}
function v8GaussProbeDraw(){if(state.tab!=='gauss'||!el('gaussShowProbe').checked||!theorem.result)return;const d=v8GaussSample();if(!d)return;dotAt(d.p,'#504400',6,3);arrowAt(d.p,add(d.p,mul(d.n,.95)),'#5c410c',2.8,3);}
function v8TheoremLocalInfo(){if(!theorem.result)return'';if(state.tab==='stokes'){const g=theorem.result.g,s=Number(el('stokesProbeS').value)/100,t=Number(el('stokesProbeT').value)/100,p=stokesAt(g,s,t),D=stokesTangents(g,s,t),N=norm(D.n),curl=curl3(theorem.stokesFn,p),val=N>1e-7?theorem.result.ori*dot(curl,D.n)/N:NaN;return card('Sonda local sobre Σ',`<div class="stat-grid">${keyStat('s, t',fmt(s,2)+'; '+fmt(t,2))}${keyStat('‖Xₛ×Xₜ‖',fmt(N,5))}${keyStat('(rot F)·n_unit',fmt(val,5))}${keyStat('Norma do rot F',fmt(norm(curl),5))}</div>`,'A densidade local do fluxo de rot F precisa ser multiplicada pelo elemento de área orientado para compor a integral de Stokes.');}
 if(state.tab==='gauss'){const d=v8GaussSample();if(!d)return'';const flux=dot(theorem.gaussFn(d.p),d.n);return card('Sonda local na fronteira',math('F(p)·n_unit = '+fmt(flux,6))+`<div class="stat-grid">${keyStat('Ponto',d.p.map(v=>fmt(v,2)).join('; '))}${keyStat('Fluxo local por área',fmt(flux,5))}</div>`,'O fluxo total integra F·n sobre toda a superfície fechada. Uma única amostra não permite determinar a integral.');}return'';}
function setupV8(){
 // Curves and surfaces.
 el('surfaceProbeV').addEventListener('input',()=>{v8ShowValue('surfaceProbeVLabel',Number(el('surfaceProbeV').value)/100);if(state.tab==='surfaces'){render();updateInfo();}});
 el('surfaceFrame').addEventListener('change',()=>{if(state.tab==='surfaces')render();});
 el('v8LineLesson').addEventListener('click',()=>el('lessonExample').click());
 // Green shape, orientation and operator heatmap.
 el('greenOperatorHeat').addEventListener('change',()=>{v8PrepareGreenHeat();render();});
 el('greenDragBoundary').addEventListener('change',render);
 el('greenExample').addEventListener('click',()=>{el('greenRegion').value='disk';el('greenR').value=2;el('greenPreset').value='rotation';changeGreenPreset('rotation');el('greenOrientation').value='positive';updateAll();});
 el('greenReverse').addEventListener('click',()=>{el('greenOrientation').value=el('greenOrientation').value==='positive'?'negative':'positive';updateAll();});
 el('stokesExample').addEventListener('click',()=>{el('stokesSurface').value='disk';el('stokesR').value=1.5;el('stokesPreset').value='rotation';changeStokesPreset('rotation');el('stokesOrientation').value='positive';updateAll();});
 el('stokesReverse').addEventListener('click',()=>{el('stokesOrientation').value=el('stokesOrientation').value==='positive'?'negative':'positive';updateAll();});
 for(const p of ['stokesProbeS','stokesProbeT'])el(p).addEventListener('input',()=>{v8ShowValue(p+'Label',Number(el(p).value)/100);if(state.tab==='stokes'){render();updateInfo();}});
 el('gaussExample').addEventListener('click',()=>{el('gaussSolid').value='sphere';el('gaussR').value=2;el('gaussPreset').value='radial';changeGaussPreset('radial');el('gaussOrientation').value='outward';updateAll();});
 el('gaussReverse').addEventListener('click',()=>{el('gaussOrientation').value=el('gaussOrientation').value==='outward'?'inward':'outward';updateAll();});
 el('gaussProbe').addEventListener('input',()=>{v8ShowValue('gaussProbeLabel',Number(el('gaussProbe').value)/100);if(state.tab==='gauss'){render();updateInfo();}});
 el('gaussShowProbe').addEventListener('change',render);
 // Presentation mode, escape restores full interface.
 el('teacherToggle').addEventListener('click',v8ToggleTeacher);window.addEventListener('keydown',e=>{if(e.key==='Escape'&&v8.teacher)v8ToggleTeacher();});
}
function v8ToggleTeacher(){v8.teacher=!v8.teacher;document.querySelector('.app').classList.toggle('teacher-mode',v8.teacher);el('teacherToggle').setAttribute('aria-pressed',String(v8.teacher));el('teacherToggle').textContent=v8.teacher?'Mostrar painéis':'Modo aula';requestAnimationFrame(resizeCanvas);}
// Wrap established drawing and math routines; preserve the 12 existing modules.
const v8OriginalDrawSurface=drawSurface;
drawSurface=function(){v8OriginalDrawSurface();v8DrawSurfaceFrame();};
const v8OriginalSurfaceInfo=surfaceInfo;
surfaceInfo=function(){return v8OriginalSurfaceInfo()+v8SurfaceExtraInfo();};
const v8OriginalCurveInfo=curveInfo;
curveInfo=function(){const base=v8OriginalCurveInfo(),q=state.progress,mode=state.curveMode;
 return base+card('Leitura diferencial instantânea',`<div class="stat-grid">${keyStat('Curvatura κ',fmt(v8Curvature(q,mode),5))}${keyStat('Comprimento parcial',fmt(v8PartialArc(q,mode),5))}${keyStat('Comprimento total',fmt(curveLength(),5))}${keyStat('Rapidez ‖dγ̃/ds‖',fmt(norm(curveParam(q,mode).velocity),5))}</div>`,'A curvatura é geométrica e não depende da velocidade de percurso (nos pontos regulares). O comprimento parcial depende da orientação.');};
const v8OriginalDrawStokes=drawStokes;
drawStokes=function(){v8OriginalDrawStokes();v8DrawStokesProbe();};
const v8OriginalDrawGauss=drawGauss;
drawGauss=function(){v8OriginalDrawGauss();v8GaussProbeDraw();};
const v8OriginalDrawGreen=drawGreen;
drawGreen=function(){v8OriginalDrawGreen();v8ShowGreenHandles();};
const v8OriginalStokesInfo=stokesInfo;
stokesInfo=function(){return v8OriginalStokesInfo()+v8TheoremLocalInfo();};
const v8OriginalGaussInfo=gaussInfo;
gaussInfo=function(){return v8OriginalGaussInfo()+v8TheoremLocalInfo();};
const v8OriginalUpdateAll=updateAll;
updateAll=function(){v8OriginalUpdateAll();if(state.tab==='green'){v8PrepareGreenHeat();render();}if(['curves','green','stokes','gauss'].includes(state.tab))v8UpdateCharts();};
function v8UpdateCharts(){if(state.tab==='curves')v8DrawCurveCharts();else if(['green','stokes','gauss'].includes(state.tab))v8DrawTheoremCharts();}


// Atlas Vetorial 9.0 - geometria construída com alças; usada pelos motores de integrais existentes.
const v9={curve:{enabled:false,closed:false,points:[],selected:0,add:false},surface:{enabled:false,points:[],selected:[1,1]},undo:[],redo:[],dragStamp:0,heightEditing:false};
function v9Copy(v){return JSON.parse(JSON.stringify(v));}
function v9Snapshot(){return {curve:v9Copy(v9.curve),surface:v9Copy(v9.surface)};}
function v9Record(){v9.undo.push(v9Snapshot());if(v9.undo.length>35)v9.undo.shift();v9.redo=[];}
function v9Restore(snapshot){v9.curve=v9Copy(snapshot.curve);v9.surface=v9Copy(snapshot.surface);v9Sync();updateAll();}
function v9Undo(){if(!v9.undo.length)return;v9.redo.push(v9Snapshot());v9Restore(v9.undo.pop());}
function v9Redo(){if(!v9.redo.length)return;v9.undo.push(v9Snapshot());v9Restore(v9.redo.pop());}
function v9Lerp(a,b,t){return a.map((x,i)=>x+(b[i]-x)*t);}
function v9Cubic(p0,p1,p2,p3,t){return p0.map((_,i)=>.5*(2*p1[i]+(-p0[i]+p2[i])*t+(2*p0[i]-5*p1[i]+4*p2[i]-p3[i])*t*t+(-p0[i]+3*p1[i]-3*p2[i]+p3[i])*t*t*t));}
function v9CubicDeriv(p0,p1,p2,p3,t){return p0.map((_,i)=>.5*((-p0[i]+p2[i])+2*(2*p0[i]-5*p1[i]+4*p2[i]-p3[i])*t+3*(-p0[i]+3*p1[i]-3*p2[i]+p3[i])*t*t));}
function v9CurveEval(t,derivative=false){const P=v9.curve.points,n=P.length;if(n<2)return derivative?[0,0,0]:[0,0,0];const closed=v9.curve.closed&&n>=3,m=closed?n:n-1,u=clamp(t,0,1)*m,i=Math.min(m-1,Math.floor(u)),q=u-i;const idx=j=>closed?((j%n)+n)%n:Math.min(n-1,Math.max(0,j));const p0=P[idx(i-1)],p1=P[idx(i)],p2=P[idx(i+1)],p3=P[idx(i+2)];return derivative?v9CubicDeriv(p0,p1,p2,p3,q).map(x=>x*m):v9Cubic(p0,p1,p2,p3,q);}
function v9SurfaceEval(u,v){const G=v9.surface.points;if(G.length!==4)return[0,0,0];const U=clamp(u,0,1)*3,V=clamp(v,0,1)*3,i=Math.min(2,Math.floor(U)),j=Math.min(2,Math.floor(V)),a=U-i,b=V-j;const idx=k=>clamp(k,0,3),rows=[];
 for(let l=-1;l<=2;l++){const row=j+l;rows.push(v9Cubic(G[idx(i-1)][idx(row)],G[idx(i)][idx(row)],G[idx(i+1)][idx(row)],G[idx(i+2)][idx(row)],a));}return v9Cubic(rows[0],rows[1],rows[2],rows[3],b);}
function v9NewCurve(kind='open'){if(kind==='circle'){v9.curve.points=Array.from({length:8},(_,i)=>[2*Math.cos(i*Math.PI/4),2*Math.sin(i*Math.PI/4),0]);v9.curve.closed=true;}else{v9.curve.points=[[-2,-.65,0],[-1.1,.8,0],[.7,-.3,0],[2,1,0]];v9.curve.closed=false;}v9.curve.selected=0;v9.curve.enabled=true;}
function v9NewSurface(kind='plane'){const G=[];for(let i=0;i<4;i++){G[i]=[];for(let j=0;j<4;j++){const x=-2+4*i/3,y=-2+4*j/3,r2=x*x+y*y;let z=0;if(kind==='hill')z=2.5*Math.exp(-.38*r2);if(kind==='saddle')z=.28*(x*x-y*y);G[i][j]=[x,y,z];}}v9.surface.points=G;v9.surface.selected=[1,1];v9.surface.enabled=true;}
function v9CurveApproximate(){if(!curveFn)return;v9Record();const n=curveFn.dim===3?9:10,P=[];for(let i=0;i<n;i++){const p=curveFn.at(curveFn.a+(curveFn.b-curveFn.a)*i/(n-1));P.push([p[0],p[1],0]);}const delta=norm(sub(P[0],P[P.length-1]));const closed=delta<.08&&P.length>=4;if(closed)P.pop();v9.curve.points=P;v9.curve.closed=closed;v9.curve.selected=0;v9.curve.enabled=true;v9Sync();updateAll();}
function v9SurfaceApproximate(){if(!surfaceFn)return;const G=[];for(let i=0;i<4;i++){G[i]=[];for(let j=0;j<4;j++)G[i][j]=surfaceParam(i/3,j/3,'identity').slice();}v9Record();v9.surface.points=G;v9.surface.selected=[1,1];v9.surface.enabled=true;v9Sync();updateAll();}
function v9Sync(){el('v9CurveEnabled').checked=v9.curve.enabled;el('v9CurveClosed').checked=v9.curve.closed;el('v9CurveAddMode').checked=v9.curve.add;el('v9SurfaceEnabled').checked=v9.surface.enabled;
 const c=el('v9CurveStatus'),sf=el('v9SurfaceStatus');c.textContent=v9.curve.enabled?'Edição ativa':'Desativado';sf.textContent=v9.surface.enabled?'Edição ativa':'Desativado';
 el('v9CurveDetails').textContent=`${v9.curve.points.length} pontos · ${v9.curve.closed?'fechada':'aberta'} · ponto ${v9.curve.selected+1} selecionado`;
 el('v9SurfaceDetails').textContent=`4 × 4 nós · selecionado (${v9.surface.selected[0]+1}, ${v9.surface.selected[1]+1}) · altura editável`;
 for(const id of ['curveX','curveY','curveZ','tMin','tMax'])el(id).disabled=v9.curve.enabled||!!CURVE_PRESETS[state.curveKey]?.special;
 for(const id of ['surfaceX','surfaceY','surfaceZ','uMin','uMax','vMin','vMax'])el(id).disabled=v9.surface.enabled;
 el('curvePreset').disabled=v9.curve.enabled;el('integralCurvePreset').disabled=v9.curve.enabled;el('surfacePreset').disabled=v9.surface.enabled;el('surfaceIntPreset').disabled=v9.surface.enabled;
 const G=v9.surface.points,sel=v9.surface.selected,point=G[sel[0]]?.[sel[1]];
 if(point){el('v9SurfacePoint').value=sel.join(',');el('v9SurfaceHeight').value=clamp(point[2],-6,6);el('v9SurfaceHeightLabel').textContent=fmt(point[2],2);}
 el('v9IntegralCurveNotice').textContent=v9.curve.enabled?'Curva geométrica ativa: a integral e a orientação são recalculadas diretamente do traçado cúbico. Arraste os pontos amarelos no gráfico ou retorne ao módulo 02.':'A integral usa a curva analítica do seletor. Para desenhar uma curva, abra o módulo 02 e ative o editor geométrico.';
 el('v9IntegralCurveNotice').classList.toggle('off',!v9.curve.enabled);
 el('v9IntegralSurfaceNotice').textContent=v9.surface.enabled?'Superfície geométrica ativa: fluxo e área utilizam a malha interpoladora. É possível deformar as alças amarelas nesta vista ou no módulo 10.':'A superfície atual é definida por expressões. No módulo 10, você pode construir uma superfície editável e utilizá-la aqui.';
 el('v9IntegralSurfaceNotice').classList.toggle('off',!v9.surface.enabled);
}
// Substitui apenas a representação matemática ativa. Toda quadratura continua usando curveFn e surfaceFn.
const v9AnalyticCompileCurve=compileCurve;
compileCurve=function(){if(v9.curve.enabled){if(v9.curve.points.length<2)throw Error('Crie pelo menos dois pontos da curva geométrica.');curveFn={a:0,b:1,at:t=>v9CurveEval(t),deriv:t=>v9CurveEval(t,true),breaks:[],dim:2,editor:true};return;}v9AnalyticCompileCurve();};
const v9AnalyticCompileSurface=compileSurface;
compileSurface=function(){if(v9.surface.enabled){surfaceFn={b:[0,1,0,1],at:(u,v)=>v9SurfaceEval(u,v),editor:true};return;}v9AnalyticCompileSurface();};
function v9DrawCurveHandles(){if(!v9.curve.enabled||!['curves','integrals'].includes(state.tab))return;const P=v9.curve.points,n=P.length;if(n<2)return;
 worldPolyline(v9.curve.closed?[...P,P[0]]:P,'#a8730099',1.5,[5,5],2);
 for(let i=0;i<P.length;i++){const selected=i===v9.curve.selected;dotAt(P[i],selected?'#a87300':'#e0a400',selected?8:6,2);labelAt(P[i],String(i+1),'#483b03',2);}
}
function v9DrawSurfaceHandles(){if(!v9.surface.enabled||!['surfaces','surfaceIntegrals'].includes(state.tab)||!el('v9SurfaceShowNet').checked)return;const G=v9.surface.points;for(let i=0;i<4;i++)for(let j=0;j<3;j++)worldLine(G[i][j],G[i][j+1],'#a8730088',1.4,[4,4],3);for(let j=0;j<4;j++)for(let i=0;i<3;i++)worldLine(G[i][j],G[i+1][j],'#a8730088',1.4,[4,4],3);
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){const selected=i===v9.surface.selected[0]&&j===v9.surface.selected[1];dotAt(G[i][j],selected?'#a87300':'#e0a400',selected?8:5,3);if(selected)labelAt(G[i][j],`(${i+1},${j+1})`,'#493c02',3);}}
const v9PreviousDrawCurve=drawCurve;drawCurve=function(){v9PreviousDrawCurve();v9DrawCurveHandles();};
const v9PreviousDrawSurface=drawSurface;drawSurface=function(){v9PreviousDrawSurface();v9DrawSurfaceHandles();};
function v9CurveInfo(){const q=state.progress,m=state.curveMode,C=curveParam(q,m),k=v8Curvature(q,m),len=curveLength();return card('Curva geométrica interpoladora',math('γ: [0,1] → ℝ²; cúbicas interpoladoras por trechos')+`<div class="stat-grid">${keyStat('Pontos de controle',v9.curve.points.length)}${keyStat('Traçado',v9.curve.closed?'Fechado':'Aberto')}${keyStat('Comprimento',fmt(len,5))}${keyStat('Curvatura local',fmt(k,5))}</div>`,'Os pontos amarelos são interpolados por cúbicas de Catmull–Rom com junções de classe C¹ (para nós distintos). A forma editada pode ser diferente da fórmula de origem.')+card('Orientação e parâmetro',math(reparamDescription(m,0,1))+`<div class="stat-grid">${keyStat('Parâmetro s',fmt(q,3))}${keyStat('Ponto γ̃(s)',C.pos.slice(0,2).map(v=>fmt(v,3)).join('; '))}${keyStat('Rapidez',fmt(norm(C.velocity),5))}${keyStat('Comprimento parcial',fmt(v8PartialArc(q,m),5))}</div>`,'Inverter a parametrização não altera a imagem da curva. A integral de campo vetorial muda de sinal; a escalar não.');}
const v9PreviousCurveInfo=curveInfo;curveInfo=function(){return v9.curve.enabled?v9CurveInfo():v9PreviousCurveInfo();};
const v9PreviousIntegralInfo=integralInfo;integralInfo=function(){if(!v9.curve.enabled)return v9PreviousIntegralInfo();const R=lastIntegral;if(!R)return'';const m=state.integralMode,dS=Math.abs(R.s1-R.s0),dv=Math.abs(R.v1-(curveReverses(m)?-R.v0:R.v0));return card('Integral na curva editada',math('γ: [0,1] → ℝ² · trajetória definida pelos pontos de controle')+math('F = ('+el('fieldX').value+', '+el('fieldY').value+')')+math('f = '+el('scalarExpr').value),'A forma da curva é gerada por cúbicas interpoladoras, não pela expressão analítica do seletor.')+card('Integral escalar ∫γ f ds',kpi(R.s0,'valor original')+`<div class="stat-grid">${keyStat('Reparametrizada',fmt(R.s1,6))}${keyStat('Diferença',fmt(dS,7))}</div>`)+card('Integral vetorial ∫γ F·dr',kpi(R.v0,'trabalho orientado',true)+`<div class="stat-grid">${keyStat('Reparametrizada',fmt(R.v1,6))}${keyStat('Erro frente à orientação',fmt(dv,7))}</div>`,'A atualização numérica é automática ao mover os pontos.');};
const v9PreviousSurfaceInfo=surfaceInfo;surfaceInfo=function(){if(!v9.surface.enabled)return v9PreviousSurfaceInfo();const a=surfaceArea('identity'),m=state.surfaceMode,a2=surfaceArea(m),s=state.progress,t=Number(el('surfaceProbeV').value)/100,N=normSurface(s,t,m),p=surfaceParam(s,t,m);return card('Superfície geométrica construída',math('X: [0,1] × [0,1] → ℝ³ · interpolação bicúbica 4 × 4')+`<div class="stat-grid">${keyStat('Área aproximada',fmt(a,5))}${keyStat('Reparametrizada',fmt(a2,5))}${keyStat('Diferença',fmt(Math.abs(a2-a),6))}${keyStat('Elemento local de área',fmt(norm(N.n),5))}</div>`,'A superfície passa pelos 16 nós amarelos e usa interpolação cúbica tensorial. A nova parametrização pode inverter a orientação. O modelo não garante que toda deformação seja regular.')+card('Vetores tangentes e orientação',math('X̃ₛ × X̃ₜ ≈ ('+N.n.map(x=>fmt(x,3)).join('; ')+')')+math('P = ('+p.map(x=>fmt(x,3)).join('; ')+')'))+v8SurfaceExtraInfo();};
// Atualiza a legenda de cálculo quando a superfície geométrica é usada no módulo 11.
const v9PreviousTheoremInfo=theoremInfo;theoremInfo=function(){let h=v9PreviousTheoremInfo();if(state.tab==='surfaceIntegrals'&&v9.surface.enabled)h=card('Superfície editada',math('X: [0,1]² → ℝ³ · malha interpoladora 4 × 4'),'O fluxo e a integral escalar abaixo usam a superfície construída no módulo 10; a expressão exibida no seletor serve apenas como referência anterior.')+h;return h;};
function v9SelectedSurfacePoint(){const [i,j]=v9.surface.selected;return v9.surface.points[i]?.[j];}
function v9GrabHandle(e){const rect=canvas.getBoundingClientRect(),px=e.clientX-rect.left,py=e.clientY-rect.top;if(['curves','integrals'].includes(state.tab)&&v9.curve.enabled){let found=null,dist=24;v9.curve.points.forEach((p,i)=>{const q=project(p,2),d=Math.hypot(q[0]-px,q[1]-py);if(d<dist){found={type:'v9curve',i};dist=d;}});if(found){v9Record();v9.curve.selected=found.i;v9Sync();return found;}}
 if(['surfaces','surfaceIntegrals'].includes(state.tab)&&v9.surface.enabled&&el('v9SurfaceShowNet').checked){let found=null,dist=20;for(let i=0;i<4;i++)for(let j=0;j<4;j++){const q=project(v9.surface.points[i][j],3),d=Math.hypot(q[0]-px,q[1]-py);if(d<dist){found={type:'v9surface',i,j,startY:e.clientY,startZ:v9.surface.points[i][j][2]};dist=d;}}if(found){v9Record();v9.surface.selected=[found.i,found.j];v9Sync();return found;}}
 return null;}
const v9PreviousGrab=v8FindGrabHandle;v8FindGrabHandle=function(e){return v9GrabHandle(e)||v9PreviousGrab(e);};
const v9PreviousDrag=v8DragHandle;v8DragHandle=function(h,e){if(h.type!=='v9curve'&&h.type!=='v9surface')return v9PreviousDrag(h,e);if(h.type==='v9curve'){const rect=canvas.getBoundingClientRect(),p=inverseProject2D(e.clientX-rect.left,e.clientY-rect.top);v9.curve.points[h.i]=[clamp(p[0],-6.5,6.5),clamp(p[1],-6.5,6.5),0];}else{const scale=Math.min(CW,CH)/8.5*state.zoom*Math.max(.2,Math.abs(Math.cos(state.pitch))),newZ=clamp(h.startZ+(h.startY-e.clientY)/scale,-6,6);v9.surface.points[h.i][h.j][2]=newZ;el('v9SurfaceHeight').value=newZ;el('v9SurfaceHeightLabel').textContent=fmt(newZ,2);}
 const now=performance.now();if(now-v9.dragStamp>120){updateAll();v9.dragStamp=now;}else render();};
function v9SyncSurfaceSelect(){el('v9SurfacePoint').innerHTML='';for(let i=0;i<4;i++)for(let j=0;j<4;j++){const opt=document.createElement('option');opt.value=i+','+j;opt.textContent=`Nó (${i+1}, ${j+1})`;el('v9SurfacePoint').appendChild(opt);}v9Sync();}
function v9NewAndRender(type,kind){v9Record();if(type==='curve')v9NewCurve(kind);else v9NewSurface(kind);v9Sync();updateAll();}
function setupV9(){v9NewCurve('circle');v9.curve.enabled=false;v9NewSurface('hill');v9.surface.enabled=false;v9SyncSurfaceSelect();
 el('v9CurveEnabled').addEventListener('change',e=>{v9Record();v9.curve.enabled=e.target.checked;v9Sync();updateAll();});
 el('v9CurveClosed').addEventListener('change',e=>{v9Record();v9.curve.closed=e.target.checked;v9Sync();updateAll();});
 el('v9CurveAddMode').addEventListener('change',e=>{v9.curve.add=e.target.checked;v9Sync();});
 el('v9CurveCircle').addEventListener('click',()=>v9NewAndRender('curve','circle'));
 el('v9CurveNew').addEventListener('click',()=>v9NewAndRender('curve','open'));
 el('v9CurveFromCurrent').addEventListener('click',v9CurveApproximate);
 el('v9CurveRemove').addEventListener('click',()=>{if(v9.curve.points.length<=(v9.curve.closed?3:2))return;v9Record();v9.curve.points.splice(v9.curve.selected,1);v9.curve.selected=Math.min(v9.curve.selected,v9.curve.points.length-1);v9Sync();updateAll();});
 el('v9CurveUndo').addEventListener('click',v9Undo);el('v9CurveRedo').addEventListener('click',v9Redo);
 el('v9CurveToIntegral').addEventListener('click',()=>{v9.curve.enabled=true;v9Sync();setTab('integrals');});
 el('v9SurfaceEnabled').addEventListener('change',e=>{v9Record();v9.surface.enabled=e.target.checked;v9Sync();updateAll();});
 el('v9SurfaceFromCurrent').addEventListener('click',v9SurfaceApproximate);
 for(const kind of ['Plane','Hill','Saddle'])el('v9Surface'+kind).addEventListener('click',()=>v9NewAndRender('surface',kind.toLowerCase()));
 el('v9SurfaceShowNet').addEventListener('change',render);
 el('v9SurfacePoint').addEventListener('change',e=>{v9.surface.selected=e.target.value.split(',').map(Number);v9Sync();render();});
 el('v9SurfaceHeight').addEventListener('pointerdown',()=>{if(!v9.heightEditing){v9Record();v9.heightEditing=true;}});
 el('v9SurfaceHeight').addEventListener('input',e=>{if(!v9.heightEditing){v9Record();v9.heightEditing=true;}const p=v9SelectedSurfacePoint();if(p){p[2]=Number(e.target.value);v9Sync();render();}});
 el('v9SurfaceHeight').addEventListener('change',()=>{v9.heightEditing=false;updateAll();});
 el('v9SurfaceUndo').addEventListener('click',v9Undo);el('v9SurfaceRedo').addEventListener('click',v9Redo);
 el('v9SurfaceToIntegral').addEventListener('click',()=>{v9.surface.enabled=true;v9Sync();setTab('surfaceIntegrals');});
 // A click on an empty part of the plane adds a control point if requested.
 canvas.addEventListener('click',e=>{if(!v9.curve.enabled||!v9.curve.add||!['curves','integrals'].includes(state.tab))return;const rect=canvas.getBoundingClientRect(),p=inverseProject2D(e.clientX-rect.left,e.clientY-rect.top);if(v9.curve.points.some(pt=>norm(sub(pt,p))<.28))return;v9Record();v9.curve.points.push([clamp(p[0],-6.5,6.5),clamp(p[1],-6.5,6.5),0]);v9.curve.selected=v9.curve.points.length-1;v9Sync();updateAll();});
 // Selecting analytic examples returns to analytic mode instead of silently mixing models.
 for(const id of ['curvePreset','integralCurvePreset'])el(id).addEventListener('change',()=>{if(v9.curve.enabled){v9.curve.enabled=false;v9Sync();updateAll();}});
 for(const id of ['surfacePreset','surfaceIntPreset'])el(id).addEventListener('change',()=>{if(v9.surface.enabled){v9.surface.enabled=false;v9Sync();updateAll();}});
 window.addEventListener('keydown',e=>{if(!((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'))return;if(e.target?.matches?.('input,textarea,select,[contenteditable]'))return;e.preventDefault();e.shiftKey?v9Redo():v9Undo();});
}
// Keep state labels consistent on tab switches and after all numerical updates.
const v9PreviousSetTab=setTab;setTab=function(tab){v9PreviousSetTab(tab);v9Sync();};
const v9PreviousUpdateAll=updateAll;updateAll=function(){v9PreviousUpdateAll();if(el('v9CurveEnabled'))v9Sync();};


// ===== Atlas Vetorial 10.0: nova geometria escalar e exploração coordenada =====
const V10_GRADS={radial2:{dim:2,phi:'x^2+y^2',key:'gradRadial2'},saddle2:{dim:2,phi:'x^2-y^2',key:'gradSaddle2'},xy2:{dim:2,phi:'x*y',key:'gradXY2'},harm2:{dim:2,phi:'exp(x)*cos(y)',key:'gradHarm2'},radial3:{dim:3,phi:'x^2+y^2+z^2',key:'gradRadial3'},mixed3:{dim:3,phi:'x*y+x*z+y*z',key:'gradMix3'}};
Object.assign(FIELD_PRESETS,{
 gradRadial2:{name:'Gradiente ∇(x²+y²)',dim:2,c:['2*x','2*y','0'],gradPhi:'x^2+y^2'},
 gradSaddle2:{name:'Gradiente ∇(x²−y²)',dim:2,c:['2*x','-2*y','0'],gradPhi:'x^2-y^2'},
 gradXY2:{name:'Gradiente ∇(xy)',dim:2,c:['y','x','0'],gradPhi:'x*y'},
 gradHarm2:{name:'Gradiente ∇(eˣ cos y)',dim:2,c:['exp(x)*cos(y)','-exp(x)*sin(y)','0'],gradPhi:'exp(x)*cos(y)'},
 gradRadial3:{name:'Gradiente ∇(x²+y²+z²)',dim:3,c:['2*x','2*y','2*z'],gradPhi:'x^2+y^2+z^2'},
 gradMix3:{name:'Gradiente ∇(xy+xz+yz)',dim:3,c:['y+z','x+z','x+y'],gradPhi:'x*y+x*z+y*z'}
});
const v10={grad:null,curtain:null,curtainData:null,paramDragging:false,paramPointerStart:null,lastSurfacePoint:null};
const v10OldApplyField=applyField;
applyField=function(key){v10OldApplyField(key);const p=FIELD_PRESETS[key];if(p&&el('v10UseGradient')){el('v10UseGradient').checked=!!p.gradPhi;if(p.gradPhi)el('v10Phi').value=p.gradPhi;}};
const v10OldCompileField=compileField;
compileField=function(){v10.grad=null;if(!el('v10UseGradient')?.checked){v10OldCompileField();return;}const phi=compileExpr(el('v10Phi').value);v10.grad=phi;fieldFn=p=>{let result=[];for(let i=0;i<state.dim;i++){const d=1e-5*Math.max(1,Math.abs(p[i])),a=p.slice(),b=p.slice();a[i]-=d;b[i]+=d;result[i]=(phi({x:b[0],y:b[1],z:b[2]||0})-phi({x:a[0],y:a[1],z:a[2]||0}))/(2*d);}return state.dim===2?[result[0],result[1],0]:result;};};
const v10OldVectorExpr=vectorExpr;
vectorExpr=function(ids){if(ids.length===3&&ids.join(',')==='fieldX,fieldY,fieldZ'&&v10.grad)return fieldFn;return v10OldVectorExpr(ids);};
function v10ContourDrawing(){if(!v10.grad||!el('v10GradientLevels').checked||state.dim!==2||state.tab!=='fields')return;const phi=v10.grad,N=38,lo=-3.9,hi=3.9,h=(hi-lo)/N,values=[];let min=Infinity,max=-Infinity;for(let i=0;i<=N;i++){values[i]=[];for(let j=0;j<=N;j++){const x=lo+i*h,y=lo+j*h,v=phi({x,y,z:0});values[i][j]=v;if(Number.isFinite(v)){min=Math.min(min,v);max=Math.max(max,v);}}}if(!Number.isFinite(min)||max-min<1e-7)return;
 const levels=Array.from({length:10},(_,k)=>min+(k+1)*(max-min)/11),edges=[[0,1],[1,2],[2,3],[3,0]];
 for(const level of levels)for(let i=0;i<N;i++)for(let j=0;j<N;j++){const a=[[lo+i*h,lo+j*h],[lo+(i+1)*h,lo+j*h],[lo+(i+1)*h,lo+(j+1)*h],[lo+i*h,lo+(j+1)*h]],v=[values[i][j],values[i+1][j],values[i+1][j+1],values[i][j+1]],crosses=[];for(const [r,t] of edges){const A=v[r],B=v[t];if(!Number.isFinite(A)||!Number.isFinite(B)||((A<=level)===(B<=level))||Math.abs(B-A)<1e-12)continue;const f=(level-A)/(B-A);crosses.push([a[r][0]+f*(a[t][0]-a[r][0]),a[r][1]+f*(a[t][1]-a[r][1]),0]);}for(let k=1;k<crosses.length;k+=2)worldLine(crosses[k-1],crosses[k],'#70550477',1.15,null,2);}
}
const v10OldDrawField2D=drawField2D;
drawField2D=function(){v10OldDrawField2D();v10ContourDrawing();};
const v10OldFieldInfo=fieldInfo;
fieldInfo=function(){if(!v10.grad)return v10OldFieldInfo();const p=state.dim===2?[1,1,0]:[1,1,1],F=fieldFn(p),h=1e-3,div=Array.from({length:state.dim},(_,i)=>{const a=p.slice(),b=p.slice();a[i]-=h;b[i]+=h;return(fieldFn(b)[i]-fieldFn(a)[i])/(2*h);}).reduce((a,b)=>a+b,0);return card('Campo definido por um potencial',math('F = ∇φ,  φ(x,y,z) = '+el('v10Phi').value),'As fórmulas de P,Q,R acima são exemplos de referência; com esta opção ativada, os vetores são gerados diretamente pelas derivadas numéricas do potencial digitado.')+card('Gradiente no ponto de teste',math('p = ('+p.slice(0,state.dim).join(', ')+')')+`<div class="stat-grid">${keyStat('∇φ(p)',F.slice(0,state.dim).map(x=>fmt(x,4)).join('; '))}${keyStat('‖∇φ(p)‖',fmt(norm(F),5))}${keyStat('Δφ(p) = div∇φ',fmt(div,5))}</div>`,'Em pontos regulares, o gradiente é normal às curvas de nível. Se φ ∈ C², o rotacional do gradiente é zero.');};

// Orientação e jacobiano: caixa material vs fluxos nas faces.
function v10FluxArrows(){if(state.tab!=='divergence'||!analysis.result||!el('v10FluxFaces').checked)return;const p=analysis.result.p,r=analysis.radius,d=analysis.dim;for(let axis=0;axis<d;axis++)for(let sign of [-1,1]){const c=p.slice(),n=[0,0,0];c[axis]+=sign*r;n[axis]=sign;const F=analysis.fn(c),flux=dot(F,n),mag=Math.abs(flux),color=flux>=0?'#00764e':'#a75431';if(!Number.isFinite(flux))continue;const scale=.25+.22*Math.tanh(mag);arrowAt(c,add(c,mul(n,scale)),color,2.7,d);labelAt(add(c,mul(n,scale+.16)),`${flux>=0?'+':''}${fmt(flux,2)}`,color,d);}}
function v10JacobianDeformation(){if(state.tab!=='divergence'||!analysis.result||!el('v10JacobianPatch').checked)return;const R=analysis.result,p=R.p,d=R.dim,r=analysis.radius*.66,t=Number(el('v10JacobianTime').value);if(d===2){const src=[[-r,-r],[r,-r],[r,r],[-r,r]],q=src.map(v=>{const J=R.J;return[p[0]+v[0]+t*(J[0][0]*v[0]+J[0][1]*v[1]),p[1]+v[1]+t*(J[1][0]*v[0]+J[1][1]*v[1]),0];});fillWorldPolygon(q,'rgba(132,95,200,.10)',2);worldPolyline([...q,q[0]],'#775597',2,[3,4],2);}else{const v=[r,0,0],w=[0,r,0];for(const vec of [v,w,[0,0,r]]){const transported=vec.map((z,i)=>z+t*R.J[i].reduce((a,c,j)=>a+c*vec[j],0));arrowAt(p,add(p,transported),'#7a5295',2,3);}}}
const v10OldAnalysisDraw=analysisDraw;
analysisDraw=function(){v10OldAnalysisDraw();v10FluxArrows();v10JacobianDeformation();if(state.tab==='curl'&&analysis.result){v10DrawCirculation();v10DrawCurlRotation();}};
function v10DrawCirculation(){if(!el('v10CurlTangent').checked)return;const p=analysis.result.p,r=analysis.curlRadius,d=analysis.dim,sgn=el('v10CurlReverse').checked?-1:1;for(let i=0;i<12;i++){const t=2*Math.PI*i/12,q=[p[0]+r*Math.cos(t),p[1]+r*Math.sin(t),p[2]],tangent=[-Math.sin(t)*sgn,Math.cos(t)*sgn,0],f=analysis.fn(q),fTang=dot(f,tangent);const color=fTang>=0?'#00735d':'#a44d59';arrowAt(q,add(q,mul(tangent,.18+.06*Math.tanh(Math.abs(fTang)))),color,1.7,d);}}
function v10DrawCurlRotation(){if(!el('v10CurlJacobian').checked)return;const R=analysis.result,p=R.p,w=R.curl[2]/2,r=.28;
 if(!Number.isFinite(w)||Math.abs(w)<1e-7){labelAt(add(p,[.25,.2,0]),'ω = 0','#6a4c83',R.dim);return;}const mag=clamp(Math.abs(w)*.4,.12,.8);const q=add(p,[r,0,0]);const t=[0,Math.sign(w)*mag,0];arrowAt(q,add(q,t),'#85529b',2,R.dim);labelAt(add(q,t),'ω = rot/2','#764f8b',R.dim);}
const v10OldAnalysisInfo=analysisInfo;
analysisInfo=function(){let html=v10OldAnalysisInfo(),R=analysis.result;if(!R||!['divergence','curl'].includes(state.tab))return html;const d=R.dim;let jac=R.J.slice(0,d).map(a=>'('+a.slice(0,d).map(x=>fmt(x,3)).join('; ')+')').join(' ; ');html+=card('Matriz jacobiana e decomposição',math('DF(p) ≈ ['+jac+']')+`<div class="stat-grid">${keyStat('Traço · div F',fmt(R.div,5))}${keyStat('Vorticidade z · rot F',fmt(R.curl[2],5))}${keyStat('Vel. angular local ωz',fmt(R.curl[2]/2,5))}${keyStat('Deformação / rotação','Parte simétrica / antissimétrica')}</div>`,'A parte antissimétrica (DF−DFᵀ)/2 descreve a rotação infinitesimal; a parte simétrica descreve a deformação local. O rotacional não é a própria velocidade angular: para rotação rígida no plano, ωz = rot_z(F)/2.');if(state.tab==='curl'){const sign=el('v10CurlReverse').checked?-1:1;html+=card('Orientação escolhida para a fronteira',math(sign===1?'Normal: +k; circulação anti-horária':'Normal: −k; circulação horária')+`<div class="stat-grid">${keyStat('Circulação orientada',fmt(sign*R.local.circulation,6))}${keyStat('Rotacional projetado na normal',fmt(sign*R.curl[2],6))}${keyStat('Circulação / área',fmt(sign*R.local.circulation/R.local.measure,6))}</div>`,'Inverter a normal e a orientação positiva da fronteira altera o sinal de ambos os lados de Green/Stokes.');}return html;};

const V10_CURTAIN_EXAMPLES={circleOne:{curve:'circle',f:'1'},circleFour:{curve:'circle',f:'x^2+y^2'},lineSlope:{curve:'line',f:'x+y'},parabola:{curve:'parabola',f:'1+x^2'},signed:{curve:'circle',f:'x'},zigzag:{curve:'zigzag',f:'y'},ellipse:{curve:'ellipse',f:'1+y^2'},constantNeg:{curve:'circle',f:'-1'}};
function v10CurveList(){return Object.entries(CURVE_PRESETS).filter(([k,p])=>p.dim===2).map(([k,p])=>[k,p.name]);}
function v10UseCurtainExample(key){const p=V10_CURTAIN_EXAMPLES[key];if(!p)return;if(v9.curve.enabled){v9.curve.enabled=false;v9Sync();}applyCurve(p.curve);el('v10CurtainCurve').value=p.curve;el('v10CurtainExpr').value=p.f;el('scalarExpr').value=p.f;state.progress=.32;el('progressSlider').value=320;el('progressLabel').textContent='32,0%';state.zoom=.80;updateAll();}
function v10SurfaceExample(key){if(v9.surface.enabled){v9.surface.enabled=false;v9Sync();}const presets={plane:['custom',['u','v','0'],['-2','2','-2','2'],'1','radial3'],planeDensity:['custom',['u','v','0'],['-2','2','-2','2'],'1+x^2+y^2','radial3'],sphereArea:['sphere',null,null,'1','radial3'],sphereFlux:['sphere',null,null,'1','radial3'],cylinder:['cylinder',null,null,'1','radial3'],saddle:['saddle',null,null,'1+x^2+y^2','radial3'],paraboloid:['paraboloid',null,null,'1+z^2','radial3'],torus:['torus',null,null,'1','radial3']};let preset=presets[key];if(!preset)return;applySurface(preset[0]);if(preset[1])['surfaceX','surfaceY','surfaceZ'].forEach((id,i)=>el(id).value=preset[1][i]);if(preset[2])['uMin','uMax','vMin','vMax'].forEach((id,i)=>el(id).value=preset[2][i]);applyField(preset[4]);el('surfIntScalar').value=preset[3];el('surfaceIntPreset').value=preset[0];el('surfaceIntFieldPreset').value=preset[4];state.surfIntMode=key==='sphereFlux'?'reverse':'identity';el('surfaceIntReparam').value=state.surfIntMode;v10.lastSurfExample=key;updateAll();}
function v10LineExample(key){const cases={segments:{curve:'zigzag',field:'lesson',f:'y'},circleMass:{curve:'circle',field:'radial',f:'1'},circleDensity:{curve:'circle',field:'radial',f:'x^2+y^2'},circleWork:{curve:'circle',field:'rotor',f:'1'},lineScalar:{curve:'line',field:'radial',f:'x+y'},parabola:{curve:'parabola',field:'radial',f:'1+x^2'},gradient:{curve:'line',field:'gradRadial2',f:'1'},helix:{curve:'helix',field:'helix3',f:'1'}};const p=cases[key];if(!p)return;if(v9.curve.enabled){v9.curve.enabled=false;v9Sync();}applyCurve(p.curve);applyField(p.field);el('scalarExpr').value=p.f;state.integralMode='identity';el('integralReparam').value='identity';updateAll();}
function v10CalcCurtain(){const fn=compileExpr(el('v10CurtainExpr').value),q=curveFn; if(q.dim!==2)throw Error('A cortina de área exige uma curva plana γ(t)=(x(t),y(t),0). Selecione um exemplo 2D.');const n=720,dx=1/n,signValues=[],orig=[];let signed=0,geom=0,pos=0,neg=0,arc=0;for(let i=0;i<=n;i++){const t=i/n,p=curveParam(t,'identity'),height=fn({x:p.pos[0],y:p.pos[1],z:0}),vel=Math.hypot(p.velocity[0],p.velocity[1]);if(!Number.isFinite(height)||!Number.isFinite(vel))throw Error('A densidade f não é finita sobre a curva. Verifique a expressão e o domínio.');const g=height*vel,coeff=(i===0||i===n)?1:(i%2?4:2),w=coeff*dx/3;signed+=w*g;geom+=w*Math.abs(g);pos+=w*Math.max(0,g);neg+=w*Math.min(0,g);arc+=w*vel;signValues.push({t,f:height,g,point:p.pos});}const cum=[0];for(let i=1;i<=n;i++)cum[i]=cum[i-1]+.5*(signValues[i-1].g+signValues[i].g)*dx;const mode=el('v10CurtainReparam').value;let reparamSigned=0,reparamGeom=0;for(let i=0;i<=n;i++){const q=i/n,p=curveParam(q,mode),height=fn({x:p.pos[0],y:p.pos[1],z:0}),g=height*Math.hypot(p.velocity[0],p.velocity[1]),coeff=i===0||i===n?1:i%2?4:2,w=coeff*dx/3;reparamSigned+=w*g;reparamGeom+=w*Math.abs(g);}return {signed,geom,pos,neg,arc,samples:signValues,cum,fn,reparamSigned,reparamGeom};}
function v10CurtainInfo(){const R=v10.curtainData;if(!R)return'';const f=el('v10CurtainExpr').value,negative=R.neg<-.00001;const h=Math.abs(R.geom-R.signed);let html=card('A cortina vertical sobre γ',math('S(t,r)=(x(t), y(t), r f(γ(t))),  0≤r≤1')+math('‖Sₜ × Sᵣ‖ = |f(γ(t))| ‖γ′(t)‖')+math('f(x,y) = '+f),'Cada segmento vertical acima da curva plana forma um pequeno elemento da superfície. A curva superior é z=f(x,y).')+card('Integral escalar e área geométrica',kpi(R.signed,'∫γ f ds · com sinal')+`<div class="stat-grid">${keyStat('Área geométrica ∫|f| ds',fmt(R.geom,6))}${keyStat('Contribuição positiva',fmt(R.pos,6))}${keyStat('Contribuição negativa',fmt(R.neg,6))}${keyStat('Comprimento de γ',fmt(R.arc,6))}${keyStat('Área − integral',fmt(h,6))}${keyStat('Reparametrizada ∫ f ds',fmt(R.reparamSigned,6))}${keyStat('Reparametrizada ∫ |f| ds',fmt(R.reparamGeom,6))}</div>` ,negative?'Há trechos onde f é negativa: a cortina desce abaixo do plano z=0. A área geométrica é ∫|f| ds, e não ∫ f ds.':'Como f é não negativa na curva amostrada, a integral coincide numericamente com a área da cortina (contada por parametrização).');
 if(state.curveKey==='circle'&&!v9.curve.enabled){if(f.trim()==='1')html+=card('Exemplo exato',math('γ(t)=(2cos t,2sin t),  0≤t≤2π')+math('∫γ 1 ds = 4π ≈ '+fmt(4*Math.PI,6)));if(f.trim()==='x^2+y^2')html+=card('Exemplo exato',math('f(γ(t))=4,  ‖γ′(t)‖=2')+math('∫γ f ds = 16π ≈ '+fmt(16*Math.PI,6)));}
 if(state.curveKey==='line'&&f.trim()==='x+y')html+=card('Exemplo exato',math('γ(t)=(3t,2t),  0≤t≤1')+math('∫γ (x+y)ds = (5√13)/2 ≈ '+fmt(5*Math.sqrt(13)/2,6)));
 if(el('v10CurtainScale').value!=='100')html+=card('Escala visual','A cortina está ampliada/reduzida apenas na tela. A integral foi calculada com a função f original.');return html;}
function v10DrawCurtain(){if(!v10.curtainData)return;const R=v10.curtainData,samples=R.samples,k=Number(el('v10CurtainScale').value)/100,N=210,cells=[];drawGrid3D();for(let i=0;i<N;i++){const a=samples[Math.round(i*(samples.length-1)/N)],b=samples[Math.round((i+1)*(samples.length-1)/N)];const p0=[a.point[0],a.point[1],0],p1=[b.point[0],b.point[1],0],q0=[p0[0],p0[1],a.f*k],q1=[p1[0],p1[1],b.f*k];let col=(a.f+b.f)*.5>=0?'rgba(0,135,121,.58)':'rgba(173,87,46,.63)';cells.push({p0,p1,q0,q1,col,dep:project([(p0[0]+q1[0])*.5,(p0[1]+q1[1])*.5,(q0[2]+q1[2])*.25],3)[2]});}cells.sort((a,b)=>b.dep-a.dep);if(el('v10CurtainFill').checked)for(const c of cells){ctx.save();ctx.beginPath();[c.p0,c.p1,c.q1,c.q0].forEach((p,i)=>{const q=project(p,3);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]);});ctx.closePath();ctx.fillStyle=c.col;ctx.fill();ctx.restore();}
 if(el('v10CurtainTop').checked){worldPolyline(samples.map(p=>[p.point[0],p.point[1],0]),'#00756b',2.3,null,3);worldPolyline(samples.map(p=>[p.point[0],p.point[1],p.f*k]),'#564104',2.5,null,3);}
 if(el('v10CurtainColumns').checked)for(let i=0;i<=N;i+=Math.max(3,Math.floor(N/24))){const a=samples[Math.round(i*(samples.length-1)/N)],p=[a.point[0],a.point[1],0],q=[p[0],p[1],a.f*k];worldLine(p,q,a.f>=0?'#006c5bb5':'#94502ac2',1.2,[4,3],3);}
 const sample=samples[Math.min(samples.length-1,Math.round(state.progress*(samples.length-1)))],p=[sample.point[0],sample.point[1],0],q=[p[0],p[1],sample.f*k];worldLine(p,q,'#463a03',2.3,null,3);dotAt(q,'#5c4600',6,3);labelAt(q,'f(γ(t))','#3f330a',3);dotAt(p,'#00766e',3.6,3);}
function v10LineChart(id,ys,opts={}){const c=el(id);if(!c)return;const rect=c.getBoundingClientRect();if(rect.width<1)return;const w=rect.width,h=rect.height||160,ratio=Math.min(2,window.devicePixelRatio||1);c.width=Math.round(w*ratio);c.height=Math.round(h*ratio);const C=c.getContext('2d');C.setTransform(ratio,0,0,ratio,0,0);C.clearRect(0,0,w,h);const pad={l:36,r:9,t:12,b:22},min=Math.min(0,...ys),max=Math.max(0,...ys),lo=min===max?min-1:min-.08*(max-min),hi=min===max?max+1:max+.08*(max-min);const X=t=>pad.l+t*(w-pad.l-pad.r),Y=v=>pad.t+(hi-v)/(hi-lo)*(h-pad.t-pad.b),base=Y(0);C.strokeStyle='#d3d6d9';C.lineWidth=1;C.beginPath();C.moveTo(pad.l,base);C.lineTo(w-pad.r,base);C.stroke();C.font='10px system-ui';C.fillStyle='#56585a';C.fillText(fmt(hi,2),1,16);C.fillText(fmt(lo,2),1,h-20);C.fillText('0',pad.l-3,h-4);C.fillText('1',w-pad.r-4,h-4);
 for(let i=1;i<ys.length;i++){const a=ys[i-1],b=ys[i],xx=X((i-1)/(ys.length-1)),yy=X(i/(ys.length-1));C.beginPath();C.strokeStyle=(a+b)>=0?'#00796f':'#9f5521';C.lineWidth=2;C.moveTo(xx,Y(a));C.lineTo(yy,Y(b));C.stroke();}const t=state.progress,v=ys[Math.max(0,Math.min(ys.length-1,Math.round(t*(ys.length-1))))];C.fillStyle='#5c4209';C.beginPath();C.arc(X(t),Y(v),3.7,0,Math.PI*2);C.fill();}
function v10DrawCurtainCharts(){if(state.tab!=='scalarCurtain'||!v10.curtainData)return;const R=v10.curtainData;v10LineChart('v10CurtainHeightPlot',R.samples.filter((_,i)=>i%3===0).map(a=>a.f));v10LineChart('v10CurtainAccumPlot',R.cum.filter((_,i)=>i%3===0));}

// Parâmetros reais u,v e ponto selecionável diretamente na imagem da superfície.
function v10ParamActive(){return ['surfaces','surfaceIntegrals'].includes(state.tab);}
function v10ParamPair(){const m=state.tab==='surfaceIntegrals'?state.surfIntMode:state.surfaceMode,s=state.progress,t=Number(el('surfaceProbeV').value)/100;const[U,V]=surfaceUV(s,t,m);const b=surfaceFn.b;return{s,t,U,V,u:b[0]+(b[1]-b[0])*U,v:b[2]+(b[3]-b[2])*V,mode:m};}
function v10DrawParamDomain(){const c=el('v10ParamCanvas');if(!c||!v10ParamActive())return;const C=c.getContext('2d'),w=c.width,h=c.height,pad=16;C.clearRect(0,0,w,h);C.fillStyle='#fdfdfc';C.fillRect(0,0,w,h);for(let i=0;i<=4;i++){const x=pad+(w-2*pad)*i/4,y=pad+(h-2*pad)*i/4;C.strokeStyle='#d1d5d7';C.lineWidth=1;C.beginPath();C.moveTo(x,pad);C.lineTo(x,h-pad);C.moveTo(pad,y);C.lineTo(w-pad,y);C.stroke();}const p=v10ParamPair(),x=pad+(w-2*pad)*p.s,y=h-pad-(h-2*pad)*p.t;C.fillStyle='#765ea7';C.fillRect(x-4,pad,8,h-2*pad);C.fillStyle='#e0a400';C.beginPath();C.arc(x,y,6,0,Math.PI*2);C.fill();C.lineWidth=2;C.strokeStyle='#171717';C.stroke();C.fillStyle='#26282a';C.font='10px system-ui';C.fillText('t',5,pad);C.fillText('s',w-11,h-4);}
function v10ParamUpdate(){if(!v10ParamActive())return;const p=v10ParamPair(),point=surfaceParam(p.s,p.t,p.mode),N=normSurface(p.s,p.t,p.mode),u=el('v10ParamU'),v=el('v10ParamV');u.value=Math.round(p.s*1000);v.value=Math.round(p.t*1000);el('v10ParamUVal').textContent=fmt(p.u,2);el('v10ParamVVal').textContent=fmt(p.v,2);el('v10ParamReadout').textContent=`s=${fmt(p.s,2)}, t=${fmt(p.t,2)} · X=(${point.map(x=>fmt(x,2)).join('; ')}) · ‖Xs×Xt‖=${fmt(norm(N.n),3)}`;v10DrawParamDomain();}
function v10SetParam(s,t,live=false){s=clamp(s,0,1);t=clamp(t,0,1);state.progress=s;el('surfaceProbeV').value=Math.round(t*100);el('surfaceProbeVLabel').textContent=fmt(t,2);el('progressSlider').value=Math.round(s*1000);el('progressLabel').textContent=fmt(s*100,1)+'%';v10ParamUpdate();render();if(!live)updateInfo();}
function v10DrawSurfacePatch(){if(!v10ParamActive())return;const enabled=state.tab==='surfaceIntegrals'?el('v10SurfaceIntegralPatch').checked:el('v10SurfacePatch').checked;if(!enabled)return;const p=v10ParamPair(),s=p.s,t=p.t,h=.055,s0=clamp(s-h/2,0,1),s1=clamp(s+h/2,0,1),t0=clamp(t-h/2,0,1),t1=clamp(t+h/2,0,1),q=[surfaceParam(s0,t0,p.mode),surfaceParam(s1,t0,p.mode),surfaceParam(s1,t1,p.mode),surfaceParam(s0,t1,p.mode)];fillWorldPolygon(q,'rgba(113,87,0,.45)',3);worldPolyline([...q,q[0]],'#715400',2.4,null,3);const x=surfaceParam(s,t,p.mode),n=normSurface(s,t,p.mode),sx=norm(n.us),sy=norm(n.vs);if(sx>1e-7)arrowAt(x,add(x,mul(n.us,.53/sx)),'#a1561f',2.1,3);if(sy>1e-7)arrowAt(x,add(x,mul(n.vs,.53/sy)),'#007c57',2.1,3);}
function v10SurfaceHeat(){if(state.tab!=='surfaceIntegrals'||!el('v10SurfHeat').checked||!theorem.result||!theorem.scalarFn)return;const mode=state.surfIntMode,n=17,kind=el('v10SurfHeatMode').value,parts=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++){const s=(i+.5)/n,t=(j+.5)/n,p=surfaceParam(s,t,mode),nvec=normSurface(s,t,mode).n,g=theorem.scalarFn({x:p[0],y:p[1],z:p[2]}),f=theorem.surfaceFn(p),value=kind==='scalar'?g*norm(nvec):dot(f,nvec);if(!Number.isFinite(value))continue;const a=surfaceParam(i/n,j/n,mode),b=surfaceParam((i+1)/n,j/n,mode),c=surfaceParam((i+1)/n,(j+1)/n,mode),d=surfaceParam(i/n,(j+1)/n,mode);parts.push({pts:[a,b,c,d],dep:project(p,3)[2],value});}const amp=Math.max(1e-9,...parts.map(x=>Math.abs(x.value)));parts.sort((a,b)=>b.dep-a.dep);for(const x of parts){ctx.save();ctx.beginPath();x.pts.forEach((pt,i)=>{const q=project(pt,3);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]);});ctx.closePath();let alpha=.12+.33*Math.sqrt(Math.abs(x.value)/amp);ctx.fillStyle=x.value>=0?`rgba(83,226,182,${alpha})`:`rgba(254,160,133,${alpha})`;ctx.fill();ctx.restore();}}
const v10OldDrawSurface=drawSurface;
drawSurface=function(){v10OldDrawSurface();v10DrawSurfacePatch();};
const v10OldDrawSurfaceIntegral=drawSurfaceIntegral;
drawSurfaceIntegral=function(){v10OldDrawSurfaceIntegral();v10SurfaceHeat();};
const v10OldSurfaceInfo=surfaceInfo;
surfaceInfo=function(){let txt=v10OldSurfaceInfo();const p=v10ParamPair(),N=normSurface(p.s,p.t,p.mode);return txt+card('Janela de parâmetros u e v',math('u = '+fmt(p.u,5)+', v = '+fmt(p.v,5))+math('∂s X = ('+N.us.map(x=>fmt(x,3)).join('; ')+')')+math('∂t X = ('+N.vs.map(x=>fmt(x,3)).join('; ')+')'),'A janela é interativa: clique no domínio e arraste o ponto; o marcador é atualizado sobre a superfície. As derivadas são tomadas nos parâmetros atualmente exibidos.');};
const v10OldSurfaceIntegralInfo=surfaceIntegralInfo;
surfaceIntegralInfo=function(){let txt=v10OldSurfaceIntegralInfo();if(!theorem.result)return txt;const p=v10ParamPair(),point=surfaceParam(p.s,p.t,p.mode),n=normSurface(p.s,p.t,p.mode).n,scalar=theorem.scalarFn({x:point[0],y:point[1],z:point[2]}),F=theorem.surfaceFn(point);let exact=null,descr='';const key=v10.lastSurfExample; if(key==='plane')exact=16;else if(key==='planeDensity')exact=176/3;else if(key==='sphereArea')exact=16*Math.PI;else if(key==='cylinder')exact=12*Math.PI;else if(key==='sphereFlux'){exact=32*Math.PI;descr='Fluxo radial exterior (orientação invertida em relação à parametrização original da esfera).';} if(exact!==null)txt+=card('Conferência com valor exato',math('Valor de referência = '+fmt(exact,8))+`<div class="stat-grid">${keyStat('Erro · integral escalar',key==='sphereFlux'?'não aplicável':fmt(Math.abs(theorem.result.orig.scalar-exact),8))}${keyStat('Erro · fluxo exterior',key==='sphereFlux'?fmt(Math.abs(theorem.result.mode.flux-exact),8):'não aplicável')}</div>`,descr||'A referência utiliza integração analítica para este exemplo.');return txt+card('Sonda local sobre Σ',`<div class="stat-grid">${keyStat('u, v',fmt(p.u,3)+' ; '+fmt(p.v,3))}${keyStat('Densidade escalar g‖Xs×Xt‖',fmt(scalar*norm(n),5))}${keyStat('Fluxo F·(Xs×Xt)',fmt(dot(F,n),5))}${keyStat('Jacobiano de área',fmt(norm(n),5))}</div>`,'Os integrandos dependem da parametrização; a integral escalar e o fluxo orientado total são as quantidades geométricas.');};

const v10OldDraw=render;
render=function(){if(state.tab==='scalarCurtain'){if(!ctx||CW<=0)return;ctx.clearRect(0,0,CW,CH);try{v10DrawCurtain();}catch(e){setError('Cortina escalar: '+e.message);}return;}v10OldDraw();};
const v10OldDetectDim=detectDim;
detectDim=function(){return state.tab==='scalarCurtain'?3:v10OldDetectDim();};
const v10OldUpdateAll=updateAll;
updateAll=function(){if(state.tab==='scalarCurtain'){
 setError();try{compileField();compileCurve();compileSurface();v10.curtainData=v10CalcCurtain();el('mathContent').innerHTML=v10CurtainInfo();updateLegend();render();v10DrawCurtainCharts();}catch(e){v10.curtainData=null;el('mathContent').innerHTML='';setError(e.message);}return;
 }v10OldUpdateAll();if(v10ParamActive()){v10ParamUpdate();}if(state.tab==='fields'&&v10.grad)render();};
const v10OldAnimate=animate;
let v10CurtainClock=0;
animate=function(now){if(state.tab==='scalarCurtain'&&state.play){const delta=v10CurtainClock?clamp((now-v10CurtainClock)/1000,0,.08):0;state.progress=(state.progress+delta/10)%1;el('progressSlider').value=Math.round(state.progress*1000);el('progressLabel').textContent=fmt(state.progress*100,1)+'%';render();v10DrawCurtainCharts();}v10CurtainClock=now;v10OldAnimate(now);};
const v10OldSetTab=setTab;
setTab=function(tab){if(tab==='scalarCurtain'&&curveFn?.dim===3&&!v9.curve.enabled){applyCurve('circle');}v10OldSetTab(tab==='scalarCurtain'?'integrals':tab);if(tab==='scalarCurtain'){
 state.tab='scalarCurtain';state.play=false;document.querySelectorAll('.nav-btn').forEach(x=>x.classList.toggle('active',x.dataset.tab==='scalarCurtain'));el('panelIntegrals').classList.add('hide');el('integrandSection').classList.remove('show');
 el('controlsTitle').textContent='Cortina escalar · interpretação geométrica';el('controlsDesc').textContent='Construa uma superfície vertical sobre uma curva plana e compare área e integral escalar.';el('viewTitle').textContent='Área da cortina · ∫γ f ds';el('modeLabel').textContent='ℝ³ · Cortina sobre γ plana';el('panelScalarCurtain').classList.remove('hide');el('progressRow').classList.remove('hide');el('v10CurtainCharts').style.display='block';el('v10CurtainCurve').value=state.curveKey;updateAll();requestAnimationFrame(resizeCanvas);
 }else{el('v10CurtainCharts').style.display='none';el('panelScalarCurtain').classList.add('hide');}const overlay=v10ParamActive()&&el('v10SurfaceParamOverlay').checked;el('v10ParamPanel').classList.toggle('hide',!overlay);if(overlay)v10ParamUpdate();};
const v10OldProgressUpdate=resizeCanvas;
resizeCanvas=function(){v10OldProgressUpdate();if(state.tab==='scalarCurtain')v10DrawCurtainCharts();if(v10ParamActive())v10ParamUpdate();};
const v10OldUpdateLegend=updateLegend;
updateLegend=function(){if(state.tab==='scalarCurtain'){el('legend').innerHTML='<span><i style="background:#007a6d"></i>Base γ (z=0)</span><span><i style="background:#684d00"></i>Topo z=f(γ)</span><span><i style="background:#9e522e"></i>f&lt;0 · contribuição negativa</span>';return;}v10OldUpdateLegend();};
const v10OldDrawChart=renderCharts;
renderCharts=function(){v10OldDrawChart();if(state.tab==='scalarCurtain')v10DrawCurtainCharts();};
function v10NearestSurfacePointer(e){if(!v10ParamActive()||!el('v10SurfaceParamOverlay').checked)return;const start=v10.paramPointerStart;if(start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])>8)return;const rect=canvas.getBoundingClientRect(),px=e.clientX-rect.left,py=e.clientY-rect.top,mode=state.tab==='surfaceIntegrals'?state.surfIntMode:state.surfaceMode;let best=22,bq=null;for(let i=0;i<=44;i++)for(let j=0;j<=44;j++){const s=i/44,t=j/44,p=project(surfaceParam(s,t,mode),3),d=Math.hypot(p[0]-px,p[1]-py);if(d<best){best=d;bq=[s,t];}}if(bq)v10SetParam(bq[0],bq[1]);}
function v10Setup(){
 setSelectOptions('v10CurtainCurve',v10CurveList(),'circle');
 el('v10CurtainCharts').style.display='none';el('v10ParamPanel').classList.add('hide');
 document.querySelectorAll('[data-v10-grad]').forEach(b=>b.addEventListener('click',()=>{const p=V10_GRADS[b.dataset.v10Grad];applyField(p.key);setTab('fields');}));
 for(const id of ['v10UseGradient','v10Phi','v10GradientLevels'])el(id).addEventListener('input',()=>{updateAll();});
 document.querySelectorAll('[data-v10-line]').forEach(b=>b.addEventListener('click',()=>v10LineExample(b.dataset.v10Line)));
 el('v10GoCurtain').addEventListener('click',()=>{el('v10CurtainExpr').value=el('scalarExpr').value;setTab('scalarCurtain');});
 document.querySelectorAll('[data-v10-curtain]').forEach(b=>b.addEventListener('click',()=>v10UseCurtainExample(b.dataset.v10Curtain)));
 el('v10CurtainCurve').addEventListener('change',e=>{if(v9.curve.enabled){v9.curve.enabled=false;v9Sync();}applyCurve(e.target.value);updateAll();});
 for(const id of ['v10CurtainExpr','v10CurtainFill','v10CurtainColumns','v10CurtainTop','v10CurtainReparam'])el(id).addEventListener('input',()=>updateAll());
 // A reparametrização da cortina é independente da escolha do módulo 04.
 el('v10CurtainScale').addEventListener('input',e=>{el('v10CurtainScaleVal').textContent=e.target.value+'%';render();});
 document.querySelectorAll('[data-v10-surf]').forEach(b=>b.addEventListener('click',()=>v10SurfaceExample(b.dataset.v10Surf)));for(const id of ['surfaceIntPreset','surfIntScalar','surfaceIntReparam'])el(id).addEventListener('input',()=>{v10.lastSurfExample=null;});
 for(const id of ['v10SurfHeat','v10SurfHeatMode','v10SurfaceIntegralPatch','v10SurfacePatch'])el(id).addEventListener('input',()=>{render();updateInfo();});
 el('v10SurfaceParamOverlay').addEventListener('input',()=>{el('v10ParamPanel').classList.toggle('hide',!el('v10SurfaceParamOverlay').checked);v10ParamUpdate();});
 for(const id of ['v10FluxFaces','v10JacobianPatch','v10CurlTangent','v10CurlReverse','v10CurlJacobian'])el(id).addEventListener('input',()=>{updateInfo();render();});
 el('v10JacobianTime').addEventListener('input',e=>{el('v10JacTimeLabel').textContent=fmt(Number(e.target.value),2);render();});
 el('v10ParamU').addEventListener('input',e=>v10SetParam(Number(e.target.value)/1000,Number(el('v10ParamV').value)/1000));
 el('v10ParamV').addEventListener('input',e=>v10SetParam(Number(el('v10ParamU').value)/1000,Number(e.target.value)/1000));
 const cp=el('v10ParamCanvas');let dragging=false;
 function mapPoint(e){const rect=cp.getBoundingClientRect(),x=(e.clientX-rect.left)*cp.width/rect.width,y=(e.clientY-rect.top)*cp.height/rect.height,s=clamp((x-16)/(cp.width-32),0,1),t=clamp(1-(y-16)/(cp.height-32),0,1);v10SetParam(s,t,true);}
 cp.addEventListener('pointerdown',e=>{e.stopPropagation();dragging=true;cp.setPointerCapture(e.pointerId);mapPoint(e);});
 cp.addEventListener('pointermove',e=>{e.stopPropagation();if(dragging)mapPoint(e);});
 cp.addEventListener('pointerup',e=>{e.stopPropagation();dragging=false;mapPoint(e);updateInfo();});
 cp.addEventListener('pointercancel',()=>{dragging=false;});
 el('v10ParamPanel').addEventListener('pointerdown',e=>e.stopPropagation());
 el('v10ParamPanel').addEventListener('click',e=>e.stopPropagation());
 canvas.addEventListener('pointerdown',e=>{v10.paramPointerStart=[e.clientX,e.clientY];});
 canvas.addEventListener('click',v10NearestSurfacePointer);
 el('progressSlider').addEventListener('input',()=>{if(state.tab==='scalarCurtain'){render();v10DrawCurtainCharts();}if(v10ParamActive())v10ParamUpdate();});
 el('surfaceProbeV').addEventListener('input',()=>{if(v10ParamActive())v10ParamUpdate();});
 el('surfaceReparam').addEventListener('change',()=>{v10ParamUpdate();});
 el('surfaceIntReparam').addEventListener('change',()=>{v10ParamUpdate();});
 window.addEventListener('resize',()=>{if(v10ParamActive())v10ParamUpdate();if(state.tab==='scalarCurtain')v10DrawCurtainCharts();});
 v10UseCurtainExample('circleOne');setTab('fields');
}


// ================== Atlas Vetorial 11: eletrostática e rotacional ==================
// Campos eletrostáticos são cortes z=0 da lei tridimensional de Coulomb; k=1.
FIELD_PRESETS.electricPoint={name:'Eletrostático · carga + (corte 3D)',dim:2,c:['x/(x^2+y^2)^1.5','y/(x^2+y^2)^1.5','0'],gradPhi:'-1/sqrt(x^2+y^2)'};
FIELD_PRESETS.electricUniform={name:'Campo elétrico uniforme · E=(1,0)',dim:2,c:['1','0','0'],gradPhi:'x'};
FIELD_PRESETS.electricDipole={name:'Dipolo elétrico · duas cargas (corte 3D)',dim:2,c:['(x+1)/((x+1)^2+y^2)^1.5-(x-1)/((x-1)^2+y^2)^1.5','y/((x+1)^2+y^2)^1.5-y/((x-1)^2+y^2)^1.5','0'],gradPhi:'-1/sqrt((x+1)^2+y^2)+1/sqrt((x-1)^2+y^2)'};
ANALYSIS_PRESETS.electricPoint2={dim:2,name:'Eletrostático · carga +, F=E',f:['x/(x^2+y^2)^1.5','y/(x^2+y^2)^1.5','0'],phi:'-1/sqrt(x^2+y^2)',singular:true};
ANALYSIS_PRESETS.electricUniform2={dim:2,name:'Eletrostático · campo uniforme',f:['1','0','0'],phi:'x'};
ANALYSIS_PRESETS.electricDipole2={dim:2,name:'Eletrostático · dipolo',f:['(x+1)/((x+1)^2+y^2)^1.5-(x-1)/((x-1)^2+y^2)^1.5','y/((x+1)^2+y^2)^1.5-y/((x-1)^2+y^2)^1.5','0'],phi:'-1/sqrt((x+1)^2+y^2)+1/sqrt((x-1)^2+y^2)',singular:true};

const elec={
 scenario:'point',strength:1,separation:2,charge1:[0,0],charge2:[1,0],
 A:[-2.8,-1.2],B:[2.0,-1.3],C:[0,2.4],loop:[0,0],probe:[1.7,1.2],
 loopRadius:1.45,localRadius:.35,testCharge:1,step:0,phase:0,drag:null,
 result:null,contours:null,samples:null,err:'',lastDataVersion:0,dragged:false,down:null
};
const ELEC_LESSONS=[
 {scenario:'point',title:'1. Potencial → campo elétrico',body:'Parta de V=kq/r e calcule E=−∇V. Arraste a carga e veja as equipotenciais se moverem. O vetor E é perpendicular a cada curva de nível regular.'},
 {scenario:'dipole',title:'2. Mesmo trabalho em caminhos diferentes',body:'O trabalho por unidade de carga, ∫E·dr, depende apenas dos extremos: V(A)−V(B). Arraste A, B ou C e compare os valores dos dois percursos.'},
 {scenario:'rotation',title:'3. Laço fechado e rotacional',body:'Em F=(−ωy,ωx), dois caminhos podem dar trabalhos diferentes. Feche o trajeto: Γ=∮F·dr. Um disco pequeno fornece rot F≈Γ/área; neste caso rot F=2ω.'},
 {scenario:'vortex',title:'4. O papel do domínio',body:'No vórtice F=ω(−y,x)/(x²+y²), rot F=0 fora da origem, mas um laço que a rodeia tem circulação 2πω. É o exemplo de que a condição rot F=0 exige atenção à topologia.'}
];
/* Cargas digitadas: uma por linha, "q; x; y". Enquanto o texto tem erro, vale a última lista válida e o motivo aparece abaixo da caixa. */
const ELEC_CUSTOM={src:null,list:[{q:1,qs:'1',xy:[-1,0]},{q:-1,qs:'-1',xy:[1,0]},{q:.5,qs:'0.5',xy:[0,1.5]}],err:''};
function elecParseCustom(){const box=el('elecCustom');if(!box||box.value===ELEC_CUSTOM.src)return;ELEC_CUSTOM.src=box.value;
 try{const lines=box.value.split('\n').map(s=>s.trim()).filter(Boolean);if(!lines.length)throw Error('Escreva pelo menos uma carga.');if(lines.length>12)throw Error('No máximo 12 cargas.');
  const list=lines.map((line,i)=>{const parts=line.split(';');if(parts.length!==3)throw Error(`Linha ${i+1}: use o formato q; x; y.`);
   const[q,x,y]=parts.map(s=>{let v;try{v=compileExpr(s)({});}catch(e){throw Error(`Linha ${i+1}: ${e.message}`);}if(!Number.isFinite(v))throw Error(`Linha ${i+1}: os valores precisam ser números finitos.`);return v;});
   return{q,qs:parts[0].trim(),xy:[x,y]};});
  for(let i=0;i<list.length;i++)for(let j=0;j<i;j++)if(Math.hypot(list[i].xy[0]-list[j].xy[0],list[i].xy[1]-list[j].xy[1])<1e-9)throw Error(`As cargas das linhas ${j+1} e ${i+1} estão no mesmo ponto.`);
  ELEC_CUSTOM.list=list;ELEC_CUSTOM.err='';}catch(e){ELEC_CUSTOM.err=e.message;}
 el('elecCustomError').textContent=ELEC_CUSTOM.err;elec.contours=null;}
function elecWriteCustom(){const r=v=>String(Math.round(v*100)/100);el('elecCustom').value=ELEC_CUSTOM.list.map(c=>`${c.qs}; ${r(c.xy[0])}; ${r(c.xy[1])}`).join('\n');ELEC_CUSTOM.src=el('elecCustom').value;}
function elecCharges(){const a=elec.strength;switch(elec.scenario){
 case 'custom':return ELEC_CUSTOM.list.map(c=>({xy:c.xy,q:a*c.q}));
 case 'point':return[{xy:elec.charge1,q:a}];
 case 'negative':return[{xy:elec.charge1,q:-a}];
 case 'dipole':return[{xy:elec.charge1,q:a},{xy:elec.charge2,q:-a}];
 default:return[];
}}
function elecHasPotential(){return !['rotation','vortex'].includes(elec.scenario);}
function elecSingulars(){if(elec.scenario==='vortex')return[[0,0]];return elecCharges().map(q=>q.xy);}
function elecPotential(p){const [x,y]=p,a=elec.strength;if(elec.scenario==='uniform')return -a*x;if(!elecHasPotential())return null;let sum=0;for(const charge of elecCharges()){const dx=x-charge.xy[0],dy=y-charge.xy[1],r=Math.hypot(dx,dy);if(r<1e-8)return NaN;sum+=charge.q/r;}return sum;}
function elecField(p){const [x,y]=p,a=elec.strength;if(elec.scenario==='uniform')return[a,0];if(elec.scenario==='rotation')return[-a*y,a*x];if(elec.scenario==='vortex'){const d=x*x+y*y;return d<1e-12?[NaN,NaN]:[-a*y/d,a*x/d];}let u=0,v=0;for(const charge of elecCharges()){const dx=x-charge.xy[0],dy=y-charge.xy[1],r2=dx*dx+dy*dy;if(r2<1e-12)return[NaN,NaN];const fac=charge.q/Math.pow(r2,1.5);u+=fac*dx;v+=fac*dy;}return[u,v];}
function elecIsValidSegment(a,b,margin=.07){for(const q of elecSingulars()){const vx=b[0]-a[0],vy=b[1]-a[1],den=vx*vx+vy*vy,t=den>0?clamp(((q[0]-a[0])*vx+(q[1]-a[1])*vy)/den,0,1):0;if(Math.hypot(a[0]+t*vx-q[0],a[1]+t*vy-q[1])<margin)return false;}return true;}
function elecIntegralSegment(A,B,n=600){if(!elecIsValidSegment(A,B))return NaN;const vx=B[0]-A[0],vy=B[1]-A[1];let val=0;for(let i=0;i<n;i++){const t=(i+.5)/n,E=elecField([A[0]+vx*t,A[1]+vy*t]);if(!E.every(Number.isFinite))return NaN;val+=(E[0]*vx+E[1]*vy)/n;}return val;}
function elecCircleIntegral(c,r,n=960){if(elecSingulars().some(p=>Math.abs(Math.hypot(p[0]-c[0],p[1]-c[1])-r)<.045))return NaN;let s=0;for(let i=0;i<n;i++){const t=2*Math.PI*(i+.5)/n,p=[c[0]+r*Math.cos(t),c[1]+r*Math.sin(t)],E=elecField(p);if(!E.every(Number.isFinite))return NaN;s+=(-E[0]*r*Math.sin(t)+E[1]*r*Math.cos(t))*(2*Math.PI/n);}return s;}
function elecCurlAt(p){const h=.0002;if(elecSingulars().some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<.01))return NaN;const dx=(elecField([p[0]+h,p[1]])[1]-elecField([p[0]-h,p[1]])[1])/(2*h);const dy=(elecField([p[0],p[1]+h])[0]-elecField([p[0],p[1]-h])[0])/(2*h);return dx-dy;}
function elecRefreshCalculations(){const {A,B,C,loop,probe,loopRadius,localRadius}=elec;const w1=elecIntegralSegment(A,B),w2a=elecIntegralSegment(A,C),w2b=elecIntegralSegment(C,B),w2=w2a+w2b;const V_A=elecPotential(A),V_B=elecPotential(B),loopWork=elecCircleIntegral(loop,loopRadius),smallWork=elecCircleIntegral(probe,localRadius);const smallArea=Math.PI*localRadius*localRadius;
 elec.result={w1,w2,w2a,w2b,V_A,V_B,deltaV:(V_A!=null&&V_B!=null)?V_A-V_B:null,loopWork,smallWork,smallArea,smallRatio:smallWork/smallArea,curl:elecCurlAt(probe),largeArea:Math.PI*loopRadius*loopRadius};elec.samples=elecPathSamples();}
function elecPathSamples(){const series=[];for(const path of [[elec.A,elec.B],[elec.A,elec.C,elec.B]]){let points=[],running=0,segments=path.length-1,lengths=Array.from({length:segments},(_,j)=>Math.hypot(path[j+1][0]-path[j][0],path[j+1][1]-path[j][1])),total=lengths.reduce((a,b)=>a+b,0);let prev=null;for(let i=0;i<=200;i++){let remaining=i/200*total,seg=0;while(seg<segments-1&&remaining>lengths[seg]){remaining-=lengths[seg];seg++;}const f=lengths[seg]>0?clamp(remaining/lengths[seg],0,1):0,p=[path[seg][0]+f*(path[seg+1][0]-path[seg][0]),path[seg][1]+f*(path[seg+1][1]-path[seg][1])];const E=elecField(p);if(prev&&elecIsValidSegment(prev,p,.055)){const ep=elecField(prev);running+=.5*((E[0]+ep[0])*(p[0]-prev[0])+(E[1]+ep[1])*(p[1]-prev[1]));}else if(prev)running=NaN;points.push({p,v:elecPotential(p),w:running});prev=p;}series.push(points);}return series;}
function elecInvalidate(){elec.contours=null;elecRefreshCalculations();elecSyncLabels();updateAll();}
function elecGenerateContours(){if(!elecHasPotential())return[];const N=52,low=-4.1,step=8.2/N,values=[],finite=[];
 for(let i=0;i<=N;i++){const row=[];for(let j=0;j<=N;j++){const p=[low+i*step,low+j*step],min=Math.min(Infinity,...elecSingulars().map(q=>Math.hypot(q[0]-p[0],q[1]-p[1])));const v=min<.14?NaN:elecPotential(p);row.push(v);if(Number.isFinite(v))finite.push(v);}values.push(row);}
 if(!finite.length)return[];finite.sort((a,b)=>a-b);let lev=[];for(const x of [.08,.17,.28,.39,.5,.61,.72,.83,.92])lev.push(finite[Math.floor(x*(finite.length-1))]);lev=lev.filter((v,i,a)=>i===0||Math.abs(v-a[i-1])>1e-5);const lines=[];
 for(const level of lev)for(let i=0;i<N;i++)for(let j=0;j<N;j++){const vals=[values[i][j],values[i+1][j],values[i+1][j+1],values[i][j+1]],ps=[[low+i*step,low+j*step],[low+(i+1)*step,low+j*step],[low+(i+1)*step,low+(j+1)*step],[low+i*step,low+(j+1)*step]];if(!vals.every(Number.isFinite))continue;let crossings=[];for(let k=0;k<4;k++){const t=(k+1)%4,va=vals[k],vb=vals[t];if((va<level)!==(vb<level)){const w=(level-va)/(vb-va);crossings.push([ps[k][0]+w*(ps[t][0]-ps[k][0]),ps[k][1]+w*(ps[t][1]-ps[k][1])]);}}if(crossings.length===2)lines.push(crossings);else if(crossings.length===4){lines.push([crossings[0],crossings[1]],[crossings[2],crossings[3]]);}}
 return lines;}
function elecDrawCircle(center,r,col,width=2,dash=null){const points=[];for(let j=0;j<=100;j++){const t=2*Math.PI*j/100;points.push([center[0]+r*Math.cos(t),center[1]+r*Math.sin(t)]);}worldPolyline(points,col,width,dash,2);for(const ang of [.35,2.2,4.4]){const t=ang,p=[center[0]+r*Math.cos(t),center[1]+r*Math.sin(t)],e=[center[0]+r*Math.cos(t+.11),center[1]+r*Math.sin(t+.11)];arrowAt(p,e,col,1.5,2);}}
function elecDraw(){drawGrid2D();if(el('elecShowLevels').checked&&elecHasPotential()){if(!elec.contours)elec.contours=elecGenerateContours();for(const l of elec.contours)worldLine(l[0],l[1],'#6d6ed578',.9,null,2);}
 if(el('elecShowArrows').checked){for(let i=0;i<11;i++)for(let j=0;j<11;j++){const p=[-3.5+.7*i,-3.5+.7*j];if(elecSingulars().some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<.22))continue;const f=elecField(p),mag=Math.hypot(f[0],f[1]);if(!Number.isFinite(mag)||mag<.00001)continue;const length=.43*Math.tanh(mag/1.5);arrowAt(p,[p[0]+length*f[0]/mag,p[1]+length*f[1]/mag],colorForMagnitude(mag),1.4,2);}}
 if(el('elecShowPaths').checked){const pts1=[elec.A,elec.B],pts2=[elec.A,elec.C,elec.B];worldPolyline(pts1,'#007669',3.2,null,2);worldPolyline(pts2,'#8e5700',3.2,null,2);for(const [path,c] of [[pts1,'#007669'],[pts2,'#8e5700']])for(let k=0;k<path.length-1;k++){const p=path[k],q=path[k+1],a=[p[0]+.44*(q[0]-p[0]),p[1]+.44*(q[1]-p[1])],b=[p[0]+.5*(q[0]-p[0]),p[1]+.5*(q[1]-p[1])];arrowAt(a,b,c,2.2,2);}if(el('elecAnimate').checked){dotAt(elecPointPath(pts1,elec.phase),'#00544b',5,2);dotAt(elecPointPath(pts2,elec.phase),'#5f420f',5,2);}for(const [name,col] of [['A','#00544b'],['B','#1b1e1d'],['C','#7e5104']]){dotAt(elec[name],col,6,2);labelAt(elec[name],name,col,2);}}
 if(el('elecShowLoop').checked){elecDrawCircle(elec.loop,elec.loopRadius,'#a54d5f',2.5);dotAt(elec.loop,'#8c4854',3.3,2);labelAt(elec.loop,'Centro Γ','#8c4854',2);if(el('elecAnimate').checked){const t=elec.phase*2*Math.PI;dotAt([elec.loop[0]+elec.loopRadius*Math.cos(t),elec.loop[1]+elec.loopRadius*Math.sin(t)],'#5a343e',4.2,2);}}
 if(el('elecShowProbe').checked){elecDrawCircle(elec.probe,elec.localRadius,'#8456a7',2,[4,3]);dotAt(elec.probe,'#754e8a',5.3,2);labelAt(elec.probe,'p · rot F','#754e8a',2);}
 for(const c of elecCharges()){dotAt(c.xy,c.q>0?'#ad5138':'#2b76b2',8,2);labelAt(c.xy,c.q>0?`+${fmt(c.q,1)}`:fmt(c.q,1),c.q>0?'#613c24':'#22506b',2);}
 if(elec.scenario==='vortex'){dotAt([0,0],'#bc494d',7,2);labelAt([0,0],'origem excluída','#984c4e',2);}if(elec.scenario==='uniform')labelAt([-3.6,3.65],'E constante →','#664900',2);}
function elecPointPath(path,s){s=clamp(s,0,1);const lengths=[];let total=0;for(let j=0;j<path.length-1;j++){const l=Math.hypot(path[j+1][0]-path[j][0],path[j+1][1]-path[j][1]);lengths.push(l);total+=l;}let d=s*total;for(let j=0;j<lengths.length;j++){if(d<=lengths[j]||j===lengths.length-1){const f=lengths[j]>1e-10?clamp(d/lengths[j],0,1):0;return[path[j][0]+f*(path[j+1][0]-path[j][0]),path[j][1]+f*(path[j+1][1]-path[j][1])];}d-=lengths[j];}return path[path.length-1];}
function elecNumber(x,n=5){return x===null?'n/d':Number.isFinite(x)?fmt(x,n):'indefinido';}
function elecInfo(){const R=elec.result;if(!R)return'';const scenario=elec.scenario,a=elec.strength,charge=elecCharges(),V=elecHasPotential();let formulas='';if(['point','negative'].includes(scenario))formulas=math('V(x,y) = q/√((x−x₀)²+(y−y₀)²)')+math('E = −∇V = q(x−x₀,y−y₀)/r³');else if(scenario==='dipole')formulas=math('V(x,y)= q/r₊ − q/r₋')+math('E = −∇V = q(r−r₊)/|r−r₊|³ − q(r−r₋)/|r−r₋|³');else if(scenario==='uniform')formulas=math('V(x,y) = −E₀x')+math('E = (E₀,0) = −∇V');else if(scenario==='rotation')formulas=math('F(x,y)=(−ωy,ωx)')+math('rot F = ∂Q/∂x − ∂P/∂y = 2ω');else formulas=math('F(x,y)=ω(−y,x)/(x²+y²)')+math('rot F = 0, para (x,y) ≠ (0,0)');
 let h=card(V?'Do potencial elétrico ao campo E':'Campo de comparação',formulas+`<div class="elec-chips"><span>k = 1</span><span>intensidade ${elecNumber(a,2)}</span><span class="elec-contrast">${V?'E = −∇V':'sem potencial global no domínio estudado'}</span></div>`,V?'O potencial V é definido fora das cargas. As curvas de nível são ortogonais ao campo E nos pontos regulares. O plano mostra a restrição z=0 do campo 3D de Coulomb.':'A ausência de potencial é uma propriedade matemática, e não depende da aparência visual das linhas.');
 if(V){h+=card('Trabalho do campo elétrico e energia potencial',math('W₍A→B₎/q₀ = ∫ₐᵇ E·dr = V(A) − V(B)')+math('U=q₀V;  W₍A→B₎ = −ΔU')+`<div class="stat-grid">${keyStat('V(A)',elecNumber(R.V_A))}${keyStat('V(B)',elecNumber(R.V_B))}${keyStat('V(A)−V(B)',elecNumber(R.deltaV))}${keyStat('Trabalho da força elétrica',elecNumber(elec.testCharge*R.w1))}${keyStat('ΔU=q₀[V(B)−V(A)]',elecNumber(-elec.testCharge*R.deltaV))}${keyStat('Carga de prova q₀',elecNumber(elec.testCharge,2))}</div>`,'A diferença de potencial ΔV = V(B)−V(A) é negativa do trabalho do campo por unidade de carga. Uma carga de prova negativa inverte o sinal do trabalho da força.');}
 h+=card('Experiência: dois caminhos com os mesmos extremos',math('I₁ = ∫(A→B) F·dr')+math('I₂ = ∫(A→C→B) F·dr')+`<div class="stat-grid">${keyStat('I₁ · direto',elecNumber(R.w1))}${keyStat('I₂ · por C',elecNumber(R.w2))}${keyStat('I₁−I₂ · laço triangular',elecNumber(R.w1-R.w2))}${keyStat(V?'Erro do teorema fundamental':'Diferença absoluta',elecNumber(V?Math.abs(R.w1-R.deltaV):Math.abs(R.w1-R.w2),6))}</div>`,'Um campo conservativo tem trabalhos iguais em quaisquer caminhos admissíveis entre A e B. Um par de caminhos que dê trabalhos diferentes fornece um contraexemplo à conservatividade.');
 const largeRatio=R.loopWork/R.largeArea,smallContains=elecSingulars().some(p=>Math.hypot(p[0]-elec.probe[0],p[1]-elec.probe[1])<=elec.localRadius),bigContains=elecSingulars().some(p=>Math.hypot(p[0]-elec.loop[0],p[1]-elec.loop[1])<=elec.loopRadius);
 h+=card('Por que introduzir o rotacional?',math('Γ(∂D) = ∮∂D F·dr')+math('rot F(p) = lim(r→0) Γ(∂Bᵣ(p))/(πr²)')+`<div class="stat-grid">${keyStat('Γ · círculo maior',elecNumber(R.loopWork,6))}${keyStat('Γ/área · círculo maior',elecNumber(largeRatio,6))}${keyStat('Γ/área · círculo local',elecNumber(R.smallRatio,6))}${keyStat('rot F(p) · derivadas',elecNumber(R.curl,6))}${keyStat('Raio do disco local',elecNumber(elec.localRadius,2))}${keyStat('Centro p',`(${elecNumber(elec.probe[0],2)}; ${elecNumber(elec.probe[1],2)})`)}</div>`, 'Orientação positiva = anti-horária. Para o limite, os discos precisam ficar dentro do domínio de definição do campo, e o ponto p deve ser regular.');
 if(!Number.isFinite(R.w1)||!Number.isFinite(R.w2)||!Number.isFinite(R.loopWork)||!Number.isFinite(R.smallWork))h+=`<div class="elec-warning">Uma curva passa por uma singularidade ou se aproxima demais dela: sua integral pode não estar definida. Mova os pontos ou reduza o raio.</div>`;
 if(smallContains)h+=`<div class="elec-warning">O disco local contém uma singularidade. Não aplique Green/Stokes nesse disco sem excluir a singularidade; diminua o raio ou afaste o centro p.</div>`;
 if(scenario==='vortex'&&bigContains)h+=card('A surpresa topológica',math('∮ F·dr = 2πω · índice(Γ, origem)')+`<div class="stat-grid">${keyStat('Previsão para Γ anti-horário',elecNumber(2*Math.PI*a,6))}${keyStat('Circulação medida',elecNumber(R.loopWork,6))}</div>`,'Mesmo com rot F=0 fora da origem, um laço que envolve a origem pode apresentar circulação não nula. Portanto, rot F=0 não garante conservatividade global em domínios não simplesmente conexos.');
 else if(scenario==='rotation')h+=card('Verificação exata do rotacional',math('Γ(Cᵣ)=2ωπr²,   Γ(Cᵣ)/(πr²)=2ω')+`<div class="stat-grid">${keyStat('2ω',elecNumber(2*a))}${keyStat('Valor numérico',elecNumber(R.smallRatio))}</div>`,'O campo rotacional possui circulação não nula até em círculos arbitrariamente pequenos: não é conservativo nem localmente.');
 else if(V)h+=card('Conclusão: eletrostática e rotacional',math('E = −∇V ⇒ rot E = 0 (onde V é C²)')+math('∮ E·dr = 0 para qualquer curva fechada no domínio')+'<p class="explain">A noção de rotacional nasce ao medir a circulação em laços cada vez menores. Campos gradientes não têm circulação local. A volta de rotacional nulo para potencial global requer hipóteses adicionais sobre o domínio.</p>','Em eletrostática, ∇×E=0. Isso não descreve, em geral, campos elétricos induzidos por campos magnéticos variáveis no tempo (lei de Faraday).');
 return h;}
function elecPlotSeries(id,prop){const target=el(id),bounds=target.getBoundingClientRect();if(bounds.width<2)return;const D=Math.min(2,window.devicePixelRatio||1),w=bounds.width,h=bounds.height;target.width=w*D;target.height=h*D;const C=target.getContext('2d');C.setTransform(D,0,0,D,0,0);C.clearRect(0,0,w,h);const pad={l:42,r:12,t:12,b:22},data=elec.samples||[];if(!data.length)return;let values=data.flatMap(a=>a.map(p=>p[prop])).filter(Number.isFinite);if(!values.length){C.fillStyle='#606365';C.font='12px sans-serif';C.fillText('Sem potencial global',12,24);return;}let lo=Math.min(...values,0),hi=Math.max(...values,0);if(hi-lo<1e-7){lo-=1;hi+=1;}const X=t=>pad.l+t*(w-pad.l-pad.r),Y=v=>h-pad.b-(v-lo)/(hi-lo)*(h-pad.t-pad.b);for(let i=0;i<=4;i++){let value=lo+(hi-lo)*i/4;C.strokeStyle='#d8dbde';C.lineWidth=1;C.beginPath();C.moveTo(pad.l,Y(value));C.lineTo(w-pad.r,Y(value));C.stroke();C.fillStyle='#5d6062';C.font='10px sans-serif';C.fillText(elecNumber(value,1),3,Y(value)+3);}data.forEach((series,j)=>{C.strokeStyle=j?'#905412':'#00796d';C.lineWidth=2;C.beginPath();let started=false;series.forEach((p,i)=>{if(!Number.isFinite(p[prop])){started=false;return;}const x=X(i/(series.length-1)),y=Y(p[prop]);if(!started){C.moveTo(x,y);started=true;}else C.lineTo(x,y);});C.stroke();if(started){const q=series[Math.min(series.length-1,Math.round(elec.phase*(series.length-1)))];if(Number.isFinite(q[prop])){C.beginPath();C.arc(X(elec.phase),Y(q[prop]),3.5,0,2*Math.PI);C.fillStyle=C.strokeStyle;C.fill();}}});C.fillStyle='#6d7072';C.fillText('A',pad.l,h-4);C.fillText('B',w-pad.r-8,h-4);}
function elecDrawCharts(){if(state.tab!=='electric')return;elecPlotSeries('elecPotentialPlot','v');elecPlotSeries('elecWorkPlot','w');}
function elecSyncLabels(){for(const [id,val] of [['elecStrengthText',elec.strength],['elecSepText',elec.separation],['elecLoopRadiusText',elec.loopRadius],['elecLocalRadiusText',elec.localRadius],['elecTestChargeText',elec.testCharge]])el(id).textContent=fmt(val,2);el('elecScenario').value=elec.scenario;el('elecStrength').value=elec.strength;el('elecSep').value=elec.separation;el('elecLoopRadius').value=elec.loopRadius;el('elecLocalRadius').value=elec.localRadius;el('elecTestCharge').value=elec.testCharge;el('elecDipoleSection').classList.toggle('hide',elec.scenario!=='dipole');}
function elecSetScenario(value){elec.scenario=value;elec.contours=null;el('elecCustomRow')?.classList.toggle('hide',value!=='custom');if(value==='custom')elecParseCustom();if(value==='point'||value==='negative'){elec.charge1=[0,0];}if(value==='dipole'){elec.charge1=[-elec.separation/2,0];elec.charge2=[elec.separation/2,0];}elecSyncLabels();elecRefreshCalculations();updateAll();}
function elecSetStep(step){elec.step=clamp(step,0,ELEC_LESSONS.length-1);const lesson=ELEC_LESSONS[elec.step];el('elecLessonText').innerHTML=`<strong>${lesson.title}</strong>${lesson.body}`;el('elecLessonCounter').textContent=`Etapa ${elec.step+1} de ${ELEC_LESSONS.length}`;el('elecPrev').disabled=elec.step===0;el('elecNext').disabled=elec.step===ELEC_LESSONS.length-1;el('elecShowLevels').checked=!['rotation','vortex'].includes(lesson.scenario);el('elecShowPaths').checked=true;el('elecShowLoop').checked=true;el('elecShowProbe').checked=true;elecSetScenario(lesson.scenario);}
function elecResetPositions(){elec.A=[-2.8,-1.2];elec.B=[2,-1.3];elec.C=[0,2.4];elec.loop=[0,0];elec.probe=[1.7,1.2];elec.charge1=elec.scenario==='dipole'?[-elec.separation/2,0]:[0,0];elec.charge2=[elec.separation/2,0];elecInvalidate();}
const elecOldRender=render;
render=function(){if(state.tab==='electric'){if(!ctx||CW<=0)return;ctx.clearRect(0,0,CW,CH);try{elecDraw();}catch(e){setError('Visualização elétrica: '+e.message);}return;}elecOldRender();};
const elecOldUpdateInfo=updateInfo;
updateInfo=function(){if(state.tab==='electric'){el('mathContent').innerHTML=elecInfo();return;}elecOldUpdateInfo();};
const elecOldUpdateAll=updateAll;
updateAll=function(){if(state.tab==='electric'){setError();try{elecRefreshCalculations();updateInfo();updateLegend();render();elecDrawCharts();}catch(e){setError('Módulo eletrostático: '+e.message);el('mathContent').innerHTML='';}return;}elecOldUpdateAll();};
const elecOldLegend=updateLegend;
updateLegend=function(){if(state.tab==='electric'){el('legend').innerHTML='<span><i style="background:#6a73cb"></i>Equipotenciais V</span><span><i style="background:#00796d"></i>Direto A→B</span><span><i style="background:#905412"></i>Via C</span><span><i style="background:#a24e5f"></i>Laço Γ</span><span><i style="background:#8456a7"></i>Rotacional local</span>';el('modeLabel').textContent='ℝ² · Corte de eletrostática 3D / comparação rotacional';return;}elecOldLegend();};
const elecOldSetTab=setTab;
setTab=function(tab){el('panelElectric').classList.add('hide');el('elecCharts').classList.remove('show');if(tab==='electric'){
 elecOldSetTab('conservative');state.tab='electric';state.play=false;document.querySelectorAll('.nav-btn').forEach(b=>b.classList.toggle('active',b.dataset.tab==='electric'));el('panelConservative').classList.add('hide');el('panelAnalysisCommon').classList.add('hide');el('panelElectric').classList.remove('hide');el('progressRow').classList.add('hide');el('elecCharts').classList.add('show');el('controlsTitle').textContent='Campo elétrico · potencial e rotacional';el('controlsDesc').textContent='Investigação guiada: gradiente, trabalho independente do caminho, circulação e rotacional.';el('viewTitle').textContent='Potencial elétrico · trabalho e circulação';state.zoom=1;state.panx=0;state.pany=0;elecSyncLabels();updateAll();requestAnimationFrame(resizeCanvas);
 }else elecOldSetTab(tab);};
const elecOldResize=resizeCanvas;
resizeCanvas=function(){elecOldResize();if(state.tab==='electric')elecDrawCharts();};
const elecOldAnimate=animate;
let elecLastFrame=0;
animate=function(now){if(state.tab==='electric'&&el('elecAnimate').checked){const delta=elecLastFrame?clamp((now-elecLastFrame)/1000,0,.07):0;elec.phase=(elec.phase+delta*.14)%1;render();if(now%8<2)elecDrawCharts();}elecLastFrame=now;elecOldAnimate(now);};
function elecFindNearest(e){const bounds=canvas.getBoundingClientRect(),x=e.clientX-bounds.left,y=e.clientY-bounds.top;let near=null,dist=23;for(const name of ['A','B','C','loop','probe']){const q=project(elec[name],2),d=Math.hypot(q[0]-x,q[1]-y);if(d<dist){near={type:'point',name};dist=d;}}elecCharges().forEach((c,i)=>{const q=project(c.xy,2),d=Math.hypot(q[0]-x,q[1]-y);if(d<dist){near={type:'charge',index:i};dist=d;}});return near;}
function elecMoveHandle(handle,e){const rect=canvas.getBoundingClientRect(),p=inverseProject2D(e.clientX-rect.left,e.clientY-rect.top);p[0]=clamp(p[0],-3.9,3.9);p[1]=clamp(p[1],-3.9,3.9);if(handle.type==='point')elec[handle.name]=p.slice(0,2);else if(elec.scenario==='custom'){const c=ELEC_CUSTOM.list[handle.index];if(c){c.xy=p.slice(0,2);elecWriteCustom();}}else if(handle.index===0)elec.charge1=p.slice(0,2);else elec.charge2=p.slice(0,2);elec.contours=null;updateAll();}
function elecExportAnalysis(targetTab){
 // O mesmo campo, inclusive cargas e intensidades arrastadas, é transferido.
 const a=Number(elec.strength.toFixed(5)),scenario=elec.scenario;let P='',Q='',Phi='';
 if(scenario==='uniform'){P=String(a);Q='0';Phi=`${a}*x`;}
 else if(scenario==='rotation'){P=`-(${a})*y`;Q=`(${a})*x`;}
 else if(scenario==='vortex'){P=`-(${a})*y/(x^2+y^2)`;Q=`(${a})*x/(x^2+y^2)`;}
 else{const rows=elecCharges().map(c=>{const q=Number(c.q.toFixed(5)),x=Number(c.xy[0].toFixed(5)),y=Number(c.xy[1].toFixed(5)),sx=`(x-(${x}))`,sy=`(y-(${y}))`,den=`(${sx}^2+${sy}^2)`;return {px:`(${q})*${sx}/${den}^1.5`,qy:`(${q})*${sy}/${den}^1.5`,phi:`-(${q})/sqrt(${den})`};});P=rows.map(q=>q.px).join('+');Q=rows.map(q=>q.qy).join('+');Phi=rows.map(q=>q.phi).join('+');}
 v23AnalysisGradientUI(false);analysis.dim=2;analysis.key='custom2';analysisUpdateDim();
 el('analysisP').value=P;el('analysisQ').value=Q;el('analysisR').value='0';el('analysisPhi').value=Phi;
 el('analysisX').value=elec.probe[0];el('analysisY').value=elec.probe[1];el('analysisZ').value=0;
 for(const name of ['A','B','C']){el('path'+name+'x').value=elec[name][0];el('path'+name+'y').value=elec[name][1];el('path'+name+'z').value=0;}
 setTab(targetTab);
}
function elecSetup(){
 elecSyncLabels();elecSetStep(0);
 el('elecScenario').addEventListener('change',e=>elecSetScenario(e.target.value));el('elecCustom').addEventListener('input',()=>{elecParseCustom();elecRefreshCalculations();updateAll();});
 el('elecStrength').addEventListener('input',e=>{elec.strength=Number(e.target.value);elecInvalidate();});
 el('elecSep').addEventListener('input',e=>{elec.separation=Number(e.target.value);elec.charge1=[-elec.separation/2,0];elec.charge2=[elec.separation/2,0];elecInvalidate();});
 for(const [id,property] of [['elecLoopRadius','loopRadius'],['elecLocalRadius','localRadius'],['elecTestCharge','testCharge']])el(id).addEventListener('input',e=>{elec[property]=Number(e.target.value);elecInvalidate();});
 for(const id of ['elecShowArrows','elecShowLevels','elecShowPaths','elecShowLoop','elecShowProbe','elecAnimate'])el(id).addEventListener('change',()=>{render();});
 el('elecResetPoints').addEventListener('click',elecResetPositions);
 el('elecPrev').addEventListener('click',()=>elecSetStep(elec.step-1));el('elecNext').addEventListener('click',()=>elecSetStep(elec.step+1));
 el('elecGoConservative').addEventListener('click',()=>elecExportAnalysis('conservative'));
 el('elecGoCurl').addEventListener('click',()=>elecExportAnalysis('curl'));
 canvas.addEventListener('pointerdown',e=>{if(state.tab!=='electric')return;elec.down=[e.clientX,e.clientY];elec.dragged=false;const tool=el('elecClickTool').value;elec.drag=tool==='nearest'?elecFindNearest(e):null;if(elec.drag){canvas.setPointerCapture(e.pointerId);e.preventDefault();}});
 canvas.addEventListener('pointermove',e=>{if(state.tab!=='electric'||!elec.drag)return;elec.dragged=true;elecMoveHandle(elec.drag,e);e.preventDefault();});
 canvas.addEventListener('pointerup',e=>{if(state.tab!=='electric')return;if(elec.drag){elecMoveHandle(elec.drag,e);}elec.drag=null;});
 canvas.addEventListener('pointercancel',()=>{elec.drag=null;});
 canvas.addEventListener('click',e=>{if(state.tab!=='electric'||elec.dragged)return;const tool=el('elecClickTool').value;if(tool==='nearest')return;const rect=canvas.getBoundingClientRect(),p=inverseProject2D(e.clientX-rect.left,e.clientY-rect.top);elec[tool]=p.slice(0,2);elecInvalidate();});
}
// Animações e manipulações elétricas são geridas por ouvintes próprios. Não arrastar a câmera no módulo elétrico.
// ================================================================================


// ============================================================================
// Atlas Vetorial v12 · Experimentos de rotacional/divergente e teoremas animados
// ============================================================================
const v12={phase:0,lastFrame:0,sweepResult:null,sweepCache:null};
function v12SweepRate(){if(state.tab==='green')return Number(el('v12GreenSpeed').value)/100;
 if(state.tab==='stokes')return Number(el('v12StokesSpeed').value)/100;return 1;}
function v12LocalT(){const v=clamp(Number(el('v12LocalTime').value)/1000,0,1);
 return el('v12AnimateLocal').checked?(1-Math.cos(v12.phase*2*Math.PI))*.5:v;}
function v12MatrixMap(A,t){ // matrix exponential exp(t A), via RK4 on both basis vectors
 const M=[[1,0],[0,1]],h=t/24;
 for(let k=0;k<24;k++)for(let col=0;col<2;col++){
   const v=[M[0][col],M[1][col]];
   const mult=x=>[A[0][0]*x[0]+A[0][1]*x[1],A[1][0]*x[0]+A[1][1]*x[1]];
   const k1=mult(v),k2=mult([v[0]+h*k1[0]/2,v[1]+h*k1[1]/2]),k3=mult([v[0]+h*k2[0]/2,v[1]+h*k2[1]/2]),k4=mult([v[0]+h*k3[0],v[1]+h*k3[1]]);
   M[0][col]+=h*(k1[0]+2*k2[0]+2*k3[0]+k4[0])/6;
   M[1][col]+=h*(k1[1]+2*k2[1]+2*k3[1]+k4[1])/6;
 }
 return M;
}
function v12CanvasInfo(lines){ctx.save();ctx.font='12px system-ui, sans-serif';const widths=lines.map(l=>ctx.measureText(l).width),w=Math.max(195,...widths)+25,h=lines.length*20+13;
 const x=Math.max(12,CW-w-12),y=12;ctx.fillStyle='rgba(231,234,237,.90)';ctx.strokeStyle='#00827799';ctx.lineWidth=1;ctx.beginPath();ctx.roundRect(x,y,w,h,9);ctx.fill();ctx.stroke();
 lines.forEach((line,i)=>{ctx.fillStyle=i===0?'#4e4100':'#282c2c';ctx.fillText(line,x+12,y+24+i*20);});ctx.restore();}
function v12DrawLocalMaterial(p,mode){const R=analysis.result;if(!R||R.dim!==2)return;
 const A=R.J.map(a=>a.slice(0,2)),t=v12LocalT()*.85,M=v12MatrixMap(A,t),div=A[0][0]+A[1][1],det=M[0][0]*M[1][1]-M[0][1]*M[1][0],radius=Math.min(.42,Math.max(.15, mode==='divergence'?analysis.radius*.6:analysis.curlRadius*.5));
 if(!Number.isFinite(det))return;
 const originals=[],deformed=[];for(let k=0;k<=48;k++){
  const theta=2*Math.PI*k/48,a=radius*Math.cos(theta),b=radius*Math.sin(theta);
  originals.push([p[0]+a,p[1]+b,0]);deformed.push([p[0]+M[0][0]*a+M[0][1]*b,p[1]+M[1][0]*a+M[1][1]*b,0]);
 }
 worldPolyline(originals,'#1c1e2088',1.2,[4,4],2);
 fillWorldPolygon(deformed,'rgba(144,94,0,.18)',2);worldPolyline(deformed,mode==='curl'?'#75477d':'#634900',2.8,null,2);
 for(let k=0;k<8;k++){const i=k*6,q=deformed[i];dotAt(q,mode==='curl'?'#68477a':'#654a00',3.2,2);}
 const e1=add(p,[M[0][0]*radius,M[1][0]*radius,0]),e2=add(p,[M[0][1]*radius,M[1][1]*radius,0]);
 arrowAt(p,e1,'#00685f',2,2);arrowAt(p,e2,'#875396',2,2);
 const angular=R.curl[2]/2;
 if(mode==='divergence')v12CanvasInfo(['Deformação local (referencial comóvel)',`t = ${fmt(t,2)}   div F(p) = ${fmt(div,3)}`,`Área(t)/Área(0) ≈ det e^(tDF) = ${fmt(det,3)}`,`exp(t · div F(p)) = ${fmt(Math.exp(t*div),3)}`]);
 else {
  const angle=angular*t,ray=Math.max(.11,radius*.62),base=[Math.cos(angle)*ray,Math.sin(angle)*ray,0];
  arrowAt(p,add(p,base),'#514100',3,2);
  v12CanvasInfo(['Rotação local × deformação material',`ω = rot F(p)/2 = ${fmt(angular,3)}`,`Giro do rotor rígido = ωt = ${fmt(angle,3)} rad`,`Deformação: exp(tDF); cisalhamento pode coexistir`]);
 }
}
const v12OldDivergenceDidactic=analysisDrawDivergenceDidactic;
analysisDrawDivergenceDidactic=function(p){if(!el('divergenceDidactic').checked)return;
 if(analysis.dim===2)v12DrawLocalMaterial(p,'divergence');else v12OldDivergenceDidactic(p);};
const v12OldCurlDidactic=analysisDrawCurlDidactic;
analysisDrawCurlDidactic=function(p){if(!el('curlDidactic').checked)return;
 if(analysis.dim===2)v12DrawLocalMaterial(p,'curl');else v12OldCurlDidactic(p);};

function v12ProgressSamples(func,n){const vals=[],cum=[0],step=1/n;
 for(let i=0;i<=n;i++){let v=func(i/n);vals.push(Number.isFinite(v)?v:0);
   if(i>0)cum.push(cum[i-1]+.5*(vals[i-1]+vals[i])*step);
 }
 return {vals,cum,total:cum[n]};}
function v12Partial(seq,q,target){if(!seq)return 0;
 const x=clamp(q,0,1)*(seq.cum.length-1),i=Math.min(seq.cum.length-2,Math.floor(x)),v=seq.cum[i]+(seq.cum[i+1]-seq.cum[i])*(x-i);
 return Math.abs(seq.total)>1e-9?v*target/seq.total:v;
}
function v12CreateSweep(){const R=theorem.result;if(!R||!['green','stokes'].includes(state.tab))return null;
 if(v12.sweepResult===R&&v12.sweepCache)return v12.sweepCache;
 const ori=R.ori,g=R.g,tab=state.tab;
 if(tab==='green'){
  const f=theorem.greenFn,boundary=v12ProgressSamples(u=>{const q=ori===1?u:1-u,d=greenEdge(g,q*(g.kind==='rectangle'?4:1));
    return dot(f(d.p),mul(d.dp,ori*(g.kind==='rectangle'?4:1)));},240);
  const region=v12ProgressSamples(u=>{const L=28;let sum=0;
   if(g.kind==='graphs'){const x=g.xa+(g.xb-g.xa)*u,y1=g.g1(x),y2=g.g2(x);for(let k=0;k<L;k++)sum+=rot2(f,[x,y1+(y2-y1)*(k+.5)/L,0]);return ori*sum/L*(y2-y1)*(g.xb-g.xa);}
   if(g.kind==='rectangle'){const x=-g.a+2*g.a*u;for(let k=0;k<L;k++){const y=-g.b+2*g.b*(k+.5)/L;sum+=rot2(f,[x,y,0]);}return ori*sum/L*(2*g.a)*(2*g.b);}
   const theta=ori*TAU*u;for(let k=0;k<L;k++){const rho=(k+.5)/L,p=[g.a*rho*Math.cos(theta),g.b*rho*Math.sin(theta),0];sum+=rot2(f,p)*rho;}
   return ori*sum/L*g.a*g.b*TAU;
  },120);
  v12.sweepResult=R;v12.sweepCache={boundary,region};return v12.sweepCache;
 }
 const f=theorem.stokesFn,boundary=v12ProgressSamples(u=>{const tt=ori===1?u:1-u,p=stokesAt(g,1,tt),h=1e-4,
    d=mul(sub(stokesAt(g,1,tt+h),stokesAt(g,1,tt-h)),ori/(2*h));return dot(f(p),d);},240);
 const region=v12ProgressSamples(u=>{const L=25;let sum=0,tt=ori===1?u:1-u;for(let j=0;j<L;j++){
   const r=(j+.5)/L,p=stokesAt(g,r,tt),N=stokesTangents(g,r,tt).n;
   sum+=dot(curl3(f,p),N)*ori;
 }return sum/L;
 },120);
 v12.sweepResult=R;v12.sweepCache={boundary,region};return v12.sweepCache;
}
function v12SweepStats(){const C=v12CreateSweep(),R=theorem.result;if(!C||!R)return null;
 return {b:v12Partial(C.boundary,state.progress,R.boundary),area:v12Partial(C.region,state.progress,state.tab==='green'?R.area:R.flux)};}
function v12SweepInfo(){const S=v12SweepStats(),R=theorem.result;if(!S||!R)return'';
 const fullArea=state.tab==='green'?R.area:R.flux,q=clamp(state.progress,0,1);
 return card('Varredura dinâmica · partes independentes',`<div class="stat-grid">${keyStat('Progresso',fmt(100*q,1)+'%')}${keyStat('Integral no arco percorrido',fmt(S.b,5))}${keyStat(state.tab==='green'?'Integral no setor/faixa':'Fluxo no setor de Σ',fmt(S.area,5))}${keyStat('Circulação completa',fmt(R.boundary,5))}${keyStat('Integral interior completa',fmt(fullArea,5))}${keyStat('Erro |completas|',fmt(Math.abs(R.boundary-fullArea),6))}</div>`,'As duas acumulações parciais usam famílias diferentes de subconjuntos. Em geral NÃO são iguais antes de 100%. No fim, a igualdade completa decorre das hipóteses de Green/Stokes.');
}
function v12TheoremGeometry(){const R=theorem.result;if(!R)return;const g=R.g,q=clamp(state.progress,0,1),ori=R.ori;
 if(state.tab==='green'){
  if(el('v12ShowGreenSweep').checked){
   if(g.kind==='graphs'){const x=g.xa+(g.xb-g.xa)*q,M=40,patch=[];for(let i=0;i<=M;i++){const xx=g.xa+(x-g.xa)*i/M;patch.push([xx,g.g1(xx),0]);}for(let i=M;i>=0;i--){const xx=g.xa+(x-g.xa)*i/M;patch.push([xx,g.g2(xx),0]);}
    if(q>.0001)fillWorldPolygon(patch,'rgba(0,118,91,.23)',2);worldLine([x,g.g1(x),0],[x,g.g2(x),0],'#1a5b31',2.2,[6,3],2);
   }else if(g.kind==='rectangle'){
    const x=-g.a+2*g.a*q,patch=[[-g.a,-g.b,0],[x,-g.b,0],[x,g.b,0],[-g.a,g.b,0]];
    if(q>.0001)fillWorldPolygon(patch,'rgba(0,118,91,.23)',2);
    worldLine([x,-g.b,0],[x,g.b,0],'#1a5b31',2.2,[6,3],2);
   }else{
    const sector=[[0,0,0]];for(let i=0;i<=Math.max(1,Math.floor(100*q));i++){
      const t=q*i/Math.max(1,Math.floor(100*q)),a=ori*TAU*t;
      sector.push([g.a*Math.cos(a),g.b*Math.sin(a),0]);
    }
    if(q>.0001)fillWorldPolygon(sector,'rgba(0,118,91,.23)',2);
    const a=ori*TAU*q;worldLine([0,0,0],[g.a*Math.cos(a),g.b*Math.sin(a),0],'#005342',2.1,[6,3],2);
   }
   const N=85,bd=[];for(let i=0;i<=N;i++){const fraction=q*i/N;bd.push(greenPathPoint(g,fraction,ori));}
   worldPolyline(bd,'#5c5000',3.1,null,2);
  }
  if(el('v12GreenGlyphs').checked){
   const pts=[];if(g.kind==='graphs'){for(const fx of[.2,.5,.8]){const x=g.xa+(g.xb-g.xa)*fx,y1=g.g1(x),y2=g.g2(x);for(const fy of[.2,.5,.8])pts.push([x,y1+(y2-y1)*fy]);}}else for(let x=-g.a*.6;x<=g.a*.601;x+=g.a*.6)for(let y=-g.b*.6;y<=g.b*.601;y+=g.b*.6)pts.push([x,y]);
   for(const[x,y]of pts){
    if(!greenInside(g,x,y)&&g.kind!=='graphs')continue;
    const w=rot2(theorem.greenFn,[x,y,0])/2,ang=w*(state.progress*6),r=Math.min(g.a,g.b)*.095;
    if(!Number.isFinite(w)||Math.abs(w)<1e-5)continue;
    const p=[x,y,0],a=add(p,[r*Math.cos(ang),r*Math.sin(ang),0]);
    arrowAt(p,a,w>0?'#804c85':'#824f16',1.5,2);
   }
  }
 }else if(state.tab==='stokes'){
  if(el('v12ShowStokesSweep').checked){
   const faces=[],nr=17,nt=Math.max(1,Math.round(34*q));
   for(let i=0;i<nr;i++)for(let j=0;j<nt;j++){
    const r0=i/nr,r1=(i+1)/nr,u0=q*j/nt,u1=q*(j+1)/nt;
    const p0=stokesAt(g,r0,ori===1?u0:1-u0),p1=stokesAt(g,r1,ori===1?u0:1-u0),p2=stokesAt(g,r1,ori===1?u1:1-u1),p3=stokesAt(g,r0,ori===1?u1:1-u1);
    faces.push({p:[p0,p1,p2,p3],z:project([(p0[0]+p2[0])/2,(p0[1]+p2[1])/2,(p0[2]+p2[2])/2],3)[2]});
   }
   faces.sort((a,b)=>b.z-a.z);for(const face of faces){ctx.save();ctx.beginPath();face.p.forEach((pt,i)=>{const x=project(pt,3);if(i)ctx.lineTo(x[0],x[1]);else ctx.moveTo(x[0],x[1]);});ctx.closePath();ctx.fillStyle='rgba(0,118,94,.27)';ctx.fill();ctx.restore();}
   const radial=[];for(let i=0;i<=35;i++)radial.push(stokesAt(g,i/35,ori===1?q:1-q));worldPolyline(radial,'#244d24',2.2,[6,3],3);
   const border=[];for(let i=0;i<=90;i++)border.push(stokesAt(g,1,ori===1?q*i/90:1-q*i/90));worldPolyline(border,'#5c5000',3,null,3);
  }
  if(el('v12StokesGlyphs').checked){
   for(const rr of [.42,.78])for(const tt of [.12,.36,.61,.86]){
    const p=stokesAt(g,rr,tt),n=stokesTangents(g,rr,tt).n,m=norm(n);if(m<1e-8)continue;
    const c=curl3(theorem.stokesFn,p),cNormal=dot(c,mul(n,ori/m));if(!Number.isFinite(cNormal)||Math.abs(cNormal)<1e-5)continue;
    const unit=mul(n,ori/m),z=Math.sign(cNormal)*Math.min(.37,.16+.085*Math.abs(cNormal));
    arrowAt(p,add(p,mul(unit,z)),cNormal>0?'#01573a':'#814e8f',2,3);
   }
  }
 }
}
const v12OldGreenDraw=drawGreen;
drawGreen=function(){v12OldGreenDraw();v12TheoremGeometry();};
const v12OldStokesDraw=drawStokes;
drawStokes=function(){v12OldStokesDraw();v12TheoremGeometry();};
const v12OldTheoremInfo=theoremInfo;
theoremInfo=function(){let out=v12OldTheoremInfo();if(['green','stokes'].includes(state.tab)&&el('v12'+(state.tab==='green'?'Green':'Stokes')+'Partial').checked)out+=v12SweepInfo();return out;};

// Exact and numerical breakdown of the polygonal example. Do not confuse f ds and F·dr.
function v12Segments(fstring){const f=compileExpr(fstring),evalAt=(x,y)=>f({x,y,z:0});
 const first=integrateSimpson1(u=>2*evalAt(2*u,0),0,1,320);
 const second=integrateSimpson1(u=>Math.sqrt(5)*evalAt(2+u,2*u),0,1,320);
 return {first,second,total:first+second};}
function v12SegmentsCard(fstring){const A=v12Segments(fstring),special=fstring.replace(/\s/g,'')==='y';
 return card('Curva por trechos · decomposição obrigatória',math('γ₁(t)=(2t,0),    γ₂(u)=(2+u,2u),    0≤t,u≤1')+
 math('‖γ₁′‖=2,    ‖γ₂′‖=√5')+`<div class="stat-grid">${keyStat('∫γ₁ f ds',fmt(A.first,6))}${keyStat('∫γ₂ f ds',fmt(A.second,6))}${keyStat('Soma das integrais',fmt(A.total,6))}</div>`+
 (special?math('f=y:  ∫γ₁ y ds=0,    ∫γ₂ y ds=√5≈'+fmt(Math.sqrt(5),6)):'')+
 `<p class="explain">${special?'No primeiro segmento, y=0 em todos os pontos: a cortina tem altura zero e área zero. Só o segmento inclinado produz área.':'Os dois trechos são integrados separadamente com suas respectivas parametrizações e elementos de comprimento.'}</p>`);
}
const v12OldCurtainInfo=v10CurtainInfo;
v10CurtainInfo=function(){let out=v12OldCurtainInfo();if(state.curveKey==='zigzag'&&!v9.curve.enabled)out+=v12SegmentsCard(el('v10CurtainExpr').value);return out;};
const v12OldIntegralInfo=integralInfo;
integralInfo=function(){let out=v12OldIntegralInfo();if(state.curveKey==='zigzag'&&!v9.curve.enabled)out+=v12SegmentsCard(el('scalarExpr').value);return out;};
const v12OldDrawCurtain=v10DrawCurtain;
v10DrawCurtain=function(){v12OldDrawCurtain();if(state.curveKey!=='zigzag'||v9.curve.enabled)return;
 const p0=[0,0,0],p1=[2,0,0],p2=[3,2,0];worldLine(p0,p1,'#006567',4,null,3);worldLine(p1,p2,'#6b4f05',3.5,null,3);
 const f=el('v10CurtainExpr').value.replace(/\s/g,'');if(f==='y'){
  labelAt([.8,0,.1],'Trecho 1: f=y=0, área=0','#033230',3);
  labelAt([2.42,.9,1],'Trecho 2: área=√5','#4d3e02',3);
 }
};

const v12OldSetTab=setTab;
setTab=function(tab){v12OldSetTab(tab);
 el('v12LocalControls').classList.toggle('hide',!['divergence','curl'].includes(tab));
 if(['green','stokes'].includes(tab))v12.sweepResult=null;
};
const v12OldAnimate=animate;
animate=function(now){const delta=v12.lastFrame?clamp((now-v12.lastFrame)/1000,0,.08):0;v12.lastFrame=now;
 if(['divergence','curl'].includes(state.tab)&&el('v12AnimateLocal').checked){v12.phase=(v12.phase+delta*.20*Number(el('v12LocalSpeed').value)/100)%1;v12.redraw=true;}
 v12OldAnimate(now);
 // A fase avança a cada quadro; sem redesenhar, o círculo só mudava de tamanho quando algo (como arrastar) chamava render().
 if(v12.redraw){v12.redraw=false;render();}
};
function v12Setup(){
 const sync=()=>{el('v12LocalSpeedLabel').textContent=el('v12LocalSpeed').value+'%';el('v12LocalTimeLabel').textContent=fmt(Number(el('v12LocalTime').value)/1000,2);el('v12LocalPlayPause').textContent=el('v12AnimateLocal').checked?'❚❚ Pausar':'▶ Reproduzir';render();};
 for(const id of ['v12AnimateLocal','v12LocalSpeed','v12LocalTime'])el(id).addEventListener('input',sync);
 el('v12LocalPlayPause').addEventListener('click',()=>{el('v12AnimateLocal').checked=!el('v12AnimateLocal').checked;sync();});
 el('v12ResetLocal').addEventListener('click',()=>{v12.phase=0;el('v12LocalTime').value=0;el('v12AnimateLocal').checked=false;sync();});
 for(const tab of ['Green','Stokes']){
  const speed=el('v12'+tab+'Speed');speed.addEventListener('input',()=>{el('v12'+tab+'SpeedLabel').textContent=speed.value+'%';});
  for(const prop of ['Sweep','Glyphs','Partial'])el('v12'+(prop==='Sweep'?'Show':'')+tab+prop).addEventListener('input',()=>{render();if(prop==='Partial')updateInfo();});
  el('v12'+tab+'Restart').addEventListener('click',()=>{state.progress=0;state.play=true;el('progressSlider').value=0;el('progressLabel').textContent='0%';el('animateBtn').textContent='❚❚ Pausar animação';render();updateInfo();});
  el('v12'+tab+'Finish').addEventListener('click',()=>{state.progress=1;state.play=false;el('progressSlider').value=1000;el('progressLabel').textContent='100%';el('animateBtn').textContent='▶ Animar varredura';render();updateInfo();});
 }
}
// ============================================================================


// ============================================================================
// Atlas Vetorial 15.0 — Cancelamentos de fronteiras por soma de células.
// Arestas/ faces comuns são INTEGRADAS UMA VEZ e entram com sinais opostos.
// Isso torna a anulação algébrica independente do erro de quadratura.
// Os domínios canônicos da experiência são independentes do gráfico principal.
// ============================================================================
const v13={playing:null,last:0,cache:{},chosen:{Green:-1,Stokes:-1,Gauss:-1},points:{Green:[],Stokes:[]}};
const V13_TYPES=['Green','Stokes','Gauss'];
function v13Type(){return state.tab==='green'?'Green':state.tab==='stokes'?'Stokes':state.tab==='gauss'?'Gauss':null;}
function v13IsBig(t){return !!(el('v13'+t+'Big')?.checked);}
function v13Config(t){const n=+el('v13'+t+'N').value,mod=t==='Green'?el('v13GreenMode').value:'circulation';
  const expressions=t==='Green'?['greenP','greenQ']:t==='Stokes'?['stokesP','stokesQ','stokesS']:['gaussP','gaussQ','gaussS'];
  const k=t==='Stokes'?[el('stokesA').value,el('stokesB').value,el('stokesH').value]:[];
  return{t,n,mod,expressions,shape:k,key:[t,n,mod,...expressions.map(i=>el(i).value),...k,el('greenOrientation').value,el('stokesOrientation').value,el('gaussOrientation').value].join('|')};}
function v13Pos2(i,j,n){return[-1+2*i/n,-1+2*j/n,0];}
function v13SurfacePos(p,conf){if(conf.t!=='Stokes')return p;const a=+conf.shape[0],b=+conf.shape[1],h=+conf.shape[2];return[p[0],p[1],h+a*p[0]+b*p[1]];}
function v13Orient(conf){return conf.t==='Green'&&conf.mod==='circulation'&&el('greenOrientation').value==='negative'?-1:conf.t==='Stokes'&&el('stokesOrientation').value==='negative'?-1:conf.t==='Gauss'&&el('gaussOrientation').value==='inward'?-1:1;}
function v13Prepare(conf){if(v13.cache[conf.t]?.key===conf.key)return v13.cache[conf.t];
 const {n,t,mod}=conf,f=vectorExpr(conf.expressions),ori=v13Orient(conf),cells=[],faceIntegrals=new Map();
 const gl=[.5-.5/Math.sqrt(3),.5+.5/Math.sqrt(3)];
 function evalSegment(start,end){const p0=v13SurfacePos(start,conf),p1=v13SurfacePos(end,conf),dp=sub(p1,p0);let value=0;
  for(const r of gl){const p=add(p0,mul(dp,r)),F=f(p);const term=t==='Green'&&mod==='flux'?F[0]*dp[1]-F[1]*dp[0]:dot(F,dp);if(!Number.isFinite(term))throw Error('Campo não definido numa aresta do diagrama.');value+=term/2;}
  return value;}
 if(t!=='Gauss'){
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
   const ids=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]],edges=[];
   for(let k=0;k<4;k++){
    let a=ids[k],b=ids[(k+1)%4];if(ori<0){const q=a;a=b;b=q;}
    const ka=a.join(','),kb=b.join(','),key=ka<kb?ka+'|'+kb:kb+'|'+ka,s=ka<kb?1:-1;
    if(!faceIntegrals.has(key)){
     const ca=ka<kb?a:b,cb=ka<kb?b:a;
     faceIntegrals.set(key,{value:evalSegment(v13Pos2(...ca,n),v13Pos2(...cb,n)),a:v13Pos2(...ca,n),b:v13Pos2(...cb,n),key});
    }
    const edge=faceIntegrals.get(key);let sign=s;
    // Fluxo exterior usa sempre a orientação induzida pela normal exterior,
    // sem depender da orientação escolhida para circulação.
    edges.push({key,sign,value:sign*edge.value,a:v13Pos2(...a,n),b:v13Pos2(...b,n)});
   }
   const mid=v13Pos2(i+.5,j+.5,n),h=4/(n*n);
   const density=t==='Stokes'?ori*dot(curl3(f,v13SurfacePos(mid,conf)),[-(+conf.shape[0]),-(+conf.shape[1]),1]):mod==='flux'?dPartial(f,mid,0,0)+dPartial(f,mid,1,1):rot2(f,mid)*ori;
   if(!Number.isFinite(density))throw Error('Derivadas não definidas no interior do diagrama.');
   cells.push({i,j,k:0,edges,density: density*h});
  }
 }else{
  // Cubo [-1,1]^3, subdividido em n³ voxels. Cada face recebe uma
  // quadratura única com normal de referência +e_axis.
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)for(let k=0;k<n;k++){
   const entries=[];
   for(let axis=0;axis<3;axis++)for(const side of [-1,1]){
    const idx=[i,j,k],plane=idx[axis]+(side===1?1:0),others=[0,1,2].filter(a=>a!==axis),key=axis+':'+plane+':'+idx[others[0]]+':'+idx[others[1]];
    if(!faceIntegrals.has(key)){
     const pos=[0,0,0];pos[axis]=-1+2*plane/n;let sum=0;
     for(const s of gl)for(const r of gl){pos[others[0]]=-1+(idx[others[0]]+s)*2/n;pos[others[1]]=-1+(idx[others[1]]+r)*2/n;const F=f(pos);if(!Number.isFinite(F[axis]))throw Error('Campo não definido em uma face do cubo.');sum+=F[axis]/4;}
     faceIntegrals.set(key,{key,value:sum*4/(n*n),axis,plane,others,loc:idx.slice(),normalAxis:axis});
    }
    const face=faceIntegrals.get(key);entries.push({key,sign:side*ori,value:side*ori*face.value,axis,plane,side,cell:[i,j,k]});
   }
   const p=[-1+2*(i+.5)/n,-1+2*(j+.5)/n,-1+2*(k+.5)/n],density=ori*divergence3(f,p)*8/(n*n*n);
   if(!Number.isFinite(density))throw Error('Divergente não finito no cubo didático.');
   cells.push({i,j,k,edges:entries,density});
  }
 }
 const cache={key:conf.key,conf,n,cells,total:cells.length,faceIntegrals};v13.cache[t]=cache;v13.chosen[t]=-1;return cache;
}
function v13ActiveData(cache,count){const groups=new Map();let rhs=0,pos=0,neg=0;
 for(let i=0;i<count;i++){
  const cell=cache.cells[i];rhs+=cell.density;
  for(const edge of cell.edges){if(!groups.has(edge.key))groups.set(edge.key,[]);groups.get(edge.key).push({...edge,cellIdx:i});if(edge.value>0)pos+=edge.value;else neg+=edge.value;}
 }
 const boundary=[],paired=[];for(const [key,entries] of groups){if(entries.length===1)boundary.push({key,entry:entries[0]});else if(entries.length===2)paired.push({key,entries,amplitude:Math.abs(entries[0].value)});}
 const flux=boundary.reduce((sum,e)=>sum+e.entry.value,0);
 paired.sort((a,b)=>b.amplitude-a.amplitude);return{groups,boundary,paired,flux,rhs,pos,neg,count};
}
function v13Total(t){const n=+el('v13'+t+'N').value;return n**(t==='Gauss'?3:2);}
function v13Count(t){return Math.max(0,Math.min(v13Total(t),Math.round(v13Total(t)*(+el('v13'+t+'Progress').value)/1000)));}
function v13Metric(label,value){return '<div class="v13-metric"><strong>'+value+'</strong><small>'+label+'</small></div>';}
function v13Update(t){if(!el('v13'+t+'Canvas'))return;
 try{
  const conf=v13Config(t),cache=v13Prepare(conf),d=v13ActiveData(cache,v13Count(t)),count=d.count,full=count===cache.total;
  el('v13'+t+'NLabel').textContent=conf.n+' × '+conf.n+(t==='Gauss'?' × '+conf.n:'');
  el('v13'+t+'ProgressLabel').textContent=count+' / '+cache.total+' células';
  const prefix=t==='Gauss'?'faces':'arestas';
  el('v13'+t+'Metrics').innerHTML=v13Metric('Células incluídas',count+' / '+cache.total)+v13Metric('Pares internos cancelados',d.paired.length)+v13Metric(prefix[0].toUpperCase()+prefix.slice(1)+' da fronteira atual',d.boundary.length)+v13Metric('Soma das contribuições da fronteira',fmt(d.flux,5));
  const pair=d.paired[(Math.max(0,v13.chosen[t])%Math.max(1,d.paired.length))];
  const pairtext=pair?'Par escolhido: ('+fmt(pair.entries[0].value,5)+') + ('+fmt(pair.entries[1].value,5)+') = 0.':'Selecione pelo menos duas células vizinhas para mostrar um par oposto.';
  const lbound=t==='Gauss'?(el('gaussOrientation').value==='inward'?'fluxo interior na fronteira atual':'fluxo exterior na fronteira atual'):conf.mod==='flux'?'fluxo exterior na fronteira atual':'circulação da fronteira atual';
  const lrhs=t==='Gauss'?'∑ (div F) ΔV':t==='Green'&&conf.mod==='flux'?'∑ (div F) ΔA':t==='Green'?'∑ rot F ΔA':'∑ (rot F) · N ΔuΔv';
  el('v13'+t+'Equation').innerHTML='<strong>'+pairtext+'</strong><div style="margin-top:6px">Soma dos termos positivos '+fmt(d.pos,4)+' e negativos '+fmt(d.neg,4)+' = <b>'+fmt(d.flux,5)+'</b></div><div style="margin-top:5px">'+lbound+': <b>'+fmt(d.flux,5)+'</b><div>'+lrhs+': <b>'+fmt(d.rhs,5)+'</b> <small>(aproximação por células)</small></div></div>';
  const separate=t==='Green'&&conf.mod==='flux'?'Fluxo: em uma aresta comum, as duas normais externas são opostas.':t==='Gauss'?'Fluxo: a face comum é compartilhada por duas caixas com normais opostas. Para normal interior, o termo volumétrico troca de sinal.':'Circulação: a aresta comum é percorrida duas vezes, em sentidos opostos.';
  el('v13'+t+'Note').textContent=(full?'Toda a região foi incluída. As únicas contribuições não canceladas pertencem à sua fronteira externa.':'As fronteiras entre células ativas e ainda não incluídas continuam contribuindo até a região inteira ser construída. ')+' '+separate+' A quadratura numérica do operador diferencial melhora ao refinar a malha; o cancelamento das partes internas é exato na soma orientada.';
  v13Draw(t,cache,d);
  if(v13Type()===t){el('modeLabel').style.display=v13IsBig(t)?'none':'';v13RightSummary(t,cache,d);if(v13IsBig(t))v13RenderMain(t,cache,d);}
 }catch(err){const target=el('v13'+t+'Equation');if(target)target.textContent='Não foi possível calcular o diagrama: '+err.message;}
}
function v13Text(c,x,y,text,size=12,color='#2a2c2e',weight='normal',align='left'){c.font=weight+' '+size+'px system-ui';c.fillStyle=color;c.textAlign=align;c.fillText(text,x,y);}
function v13Arrow(c,x1,y1,x2,y2,col='#905606',w=2){const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy);if(L<1)return;c.strokeStyle=col;c.fillStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();const ux=dx/L,uy=dy/L,s=Math.max(3.5,Math.min(8,L*.26));c.beginPath();c.moveTo(x2,y2);c.lineTo(x2-ux*s-uy*s*.55,y2-uy*s+ux*s*.55);c.lineTo(x2-ux*s+uy*s*.55,y2-uy*s-ux*s*.55);c.closePath();c.fill();}
function v13Draw2D(t,c,w,h,cache,d,big){const n=cache.n,conf=cache.conf,stokes=t==='Stokes',ori=v13Orient(conf);const gridW=Math.min((stokes?.63:.69)*h, (big?.48:.66)*w),scale=gridW/2,cx=big?w*.28:w*.50,cy=big?h*.54:h*.56;
 const projected=p=>{const x=p[0],y=p[1],z=stokes?+conf.shape[0]*x+(+conf.shape[1])*y:0;return[cx+scale*(x+(stokes?.27*y:0)),cy-scale*(stokes?.65*y+.22*x+.22*z:y)];};
 const drawPath=(a,b,col,width=1)=>{const p=projected(a),q=projected(b);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.stroke();};
 c.fillStyle='#fdfdfc';c.fillRect(0,0,w,h);
 v13Text(c,12,big?47:21,stokes?'Stokes · retalhos na superfície':'Green · pequenas regiões',big?17:12,'#17453f','600');
 if(stokes)v13Text(c,12,big?64:38,'Quadrado inclinado (modelo de cancelamento)',big?12:9,'#5f6264');
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
  const ps=[v13Pos2(i,j,n),v13Pos2(i+1,j,n),v13Pos2(i+1,j+1,n),v13Pos2(i,j+1,n)].map(projected);
  c.beginPath();ps.forEach((p,k)=>k?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fillStyle=(i*n+j<d.count?'rgba(0,132,129,.26)':'rgba(222,225,228,.15)');c.fill();c.strokeStyle='#9dbfd7';c.lineWidth=.8;c.stroke();
 }
 const hits=[];
 for(const part of d.boundary){const a=part.entry.a,b=part.entry.b;drawPath(a,b,'#905700',big?3.2:2.6);
  const pa=projected(a),pb=projected(b);
  if(conf.t==='Green'&&conf.mod==='flux'){const dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy)||1,ox=dy/m,oy=-dx/m;const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2],outside=[mid[0]+ox*.23,mid[1]+oy*.23];const q=projected(outside),p=projected(mid);v13Arrow(c,p[0],p[1],q[0],q[1],'#5e4307',big?2.2:1.5);}
  else v13Arrow(c,pa[0]*.66+pb[0]*.34,pa[1]*.66+pb[1]*.34,pa[0]*.34+pb[0]*.66,pa[1]*.34+pb[1]*.66,'#5e4307',big?2.2:1.4);
 }
 let pair=d.paired[Math.max(0,v13.chosen[t])%Math.max(1,d.paired.length)];
 if(!pair&&d.paired.length)pair=d.paired[0];
 if(pair){const e1=pair.entries[0],e2=pair.entries[1],p=projected(e1.a),q=projected(e1.b),vx=q[0]-p[0],vy=q[1]-p[1],m=Math.hypot(vx,vy)||1,ux=-vy/m*6,uy=vx/m*6;
  drawPath(e1.a,e1.b,'#8456a5',big?5:4);
  // Os dois desenhos são levemente separados apenas para permitir enxergar ambos os sentidos.
  for(const [e,delta,col] of [[e1,1,'#014d5b'],[e2,-1,'#7b4921']]){
   const a=projected(e.a),b=projected(e.b);v13Arrow(c,.72*a[0]+.28*b[0]+delta*ux,.72*a[1]+.28*b[1]+delta*uy,.28*a[0]+.72*b[0]+delta*ux,.28*a[1]+.72*b[1]+delta*uy,col,big?3:2);
  }
  const mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2;v13Text(c,mx,my-13,'+a / −a',big?14:11,'#51395c','600','center');
 }
 if(big){
  const bx=w*.60,by=h*.26;v13Text(c,bx,by,'Por que se cancela?',16,'#1d2020','600');
  const lines=conf.mod==='flux'?['1. Cada célula tem normal externa.','2. Há duas normais na face interna.','3. As normais são opostas.','4. Resta o fluxo exterior.']:['1. Cada célula tem sua borda.','2. A aresta comum entra duas vezes.','3. Os sentidos são contrários.','4. Só resta a borda externa.'];
  lines.forEach((line,i)=>v13Text(c,bx,by+30+i*32,line,12,'#383a3c'));
  v13Text(c,bx,by+190,'Pares cancelados: '+d.paired.length,15,'#78579d','600');
  v13Text(c,bx,by+220,'Fronteira: '+fmt(d.flux,5),15,'#68431a','600');
 }
 return hits;
}
function v13Iso(p,cx,cy,s){return[cx+s*(.98*p[0]-.58*p[1]),cy+s*(.40*p[0]+.33*p[1]-.9*p[2])];}
function v13DrawCube(c,cx,cy,s,axis,side,col){const local=(i,j,k)=>[i,j,k];
 // Dois cubos unitários adjacentes ao longo de um dos eixos.
 const cubeVerts=(shift)=>{const out=[];for(const x of [0,1])for(const y of [0,1])for(const z of [0,1]){const p=[x-.5,y-.5,z-.5];p[axis]+=shift;out.push(v13Iso(p,cx,cy,s));}return out;};
 const verts=cubeVerts(side);const faces=[[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]];
 for(let f=0;f<faces.length;f++){
  const arr=faces[f].map(i=>verts[i]);c.beginPath();arr.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fillStyle=col;c.fill();c.strokeStyle='#7b9cbbaa';c.lineWidth=1;c.stroke();
 }
}
function v13Draw3D(c,w,h,cache,d,big){c.fillStyle='#fdfdfc';c.fillRect(0,0,w,h);const pairs=d.paired;let pair=pairs[Math.max(0,v13.chosen.Gauss)%Math.max(1,pairs.length)];if(!pair&&pairs.length)pair=pairs[0];const axis=pair?pair.entries[0].axis:2,cx=big?w*.36:w*.52,cy=big?h*.56:h*.56,s=Math.min(h*.33,w*.20);
 v13Text(c,12,big?47:22,'Gauss · duas caixas vizinhas',big?17:12,'#003f39','600');
 v13DrawCube(c,cx,cy,s,axis,-1,'rgba(0,128,123,.18)');v13DrawCube(c,cx,cy,s,axis,0,'rgba(151,87,38,.18)');
 const face=[0,0,0];face[axis]=.5;const shift=axis===0?[-.5,0,0]:axis===1?[0,-.5,0]:[0,0,-.5];const normal=[0,0,0];normal[axis]=1;const m=v13Iso(shift,cx,cy,s),a=v13Iso([shift[0]-.30*normal[0],shift[1]-.30*normal[1],shift[2]-.30*normal[2]],cx,cy,s),b=v13Iso([shift[0]+.30*normal[0],shift[1]+.30*normal[1],shift[2]+.30*normal[2]],cx,cy,s);
 v13Arrow(c,m[0],m[1],b[0],b[1],'#00534e',big?3.2:2.5);v13Arrow(c,m[0]+4,m[1]-4,a[0]+4,a[1]-4,'#844b2c',big?3.2:2.5);
 v13Text(c,cx,cy+h*.29,'normais opostas',big?15:11,'#353437','600','center');
 if(pair){v13Text(c,cx,cy+h*.29+18,fmt(pair.entries[0].value,4)+' + '+fmt(pair.entries[1].value,4)+' = 0',big?13:10,'#48314d','600','center');}
 else v13Text(c,cx,cy+h*.29+18,'Incluir duas caixas para revelar o par',big?12:10,'#414043','normal','center');
 if(big){const bx=w*.69,by=h*.29;v13Text(c,bx,by,'Face compartilhada',16,'#1d2020','600');['Normal externa do 1º voxel.','A face pertence aos dois.','Normais externas opostas.','Fluxos se anulam na soma.'].forEach((line,i)=>v13Text(c,bx,by+30+i*30,line,12,'#383a3c'));
  v13Text(c,bx,by+172,'Pares internos: '+d.paired.length,16,'#78579d','600');v13Text(c,bx,by+200,'Fluxo externo: '+fmt(d.flux,4),16,'#68431a','600');
 }
}
function v13Diagram(t,c,w,h,cache,d,big){c.save();c.clearRect(0,0,w,h);if(t==='Gauss')v13Draw3D(c,w,h,cache,d,big);else v13Draw2D(t,c,w,h,cache,d,big);c.restore();}
function v13Draw(t,cache,d){const canvas=el('v13'+t+'Canvas'),b=canvas.getBoundingClientRect(),w=b.width,h=b.height;if(!w||!h)return;const dpi=Math.min(2,window.devicePixelRatio||1);canvas.width=Math.round(w*dpi);canvas.height=Math.round(h*dpi);const c=canvas.getContext('2d');c.setTransform(dpi,0,0,dpi,0,0);v13Diagram(t,c,w,h,cache,d,false);}
function v13RenderMain(t,cache,d){if(!ctx||CW<=0)return;ctx.clearRect(0,0,CW,CH);v13Diagram(t,ctx,CW,CH,cache,d,true);}
function v13RightSummary(t,cache,d){const host=el('mathContent');let old=el('v13MainStats');if(old)old.remove();if(!v13IsBig(t))return;
 const type=t==='Gauss'?'fluxo':cache.conf.mod==='flux'?'fluxo':'circulação';
 const shape=t==='Gauss'?'cubo de lado 2':t==='Stokes'?'quadrado inclinado de lado paramétrico 2':'quadrado [-1,1]²';
 const name=t==='Gauss'?'Gauss: fluxo':t==='Stokes'?'Stokes: circulação':cache.conf.mod==='flux'?'Green: forma de fluxo':'Green: circulação';
 const box=document.createElement('div');box.id='v13MainStats';box.innerHTML='<div class="v13-summary-card"><strong>MODELO DIDÁTICO DE CANCELAMENTO · '+name+'</strong><div style="margin-top:5px">Domínio: '+shape+' <b>≠</b> região do experimento principal abaixo.</div><div style="margin-top:7px">Células: <b>'+d.count+'</b> · pares cancelados: <b>'+d.paired.length+'</b></div><div style="margin-top:6px">'+type+' da fronteira atual: <strong>'+fmt(d.flux,5)+'</strong></div><div>Integração da densidade sobre células: <strong>'+fmt(d.rhs,5)+'</strong></div><div>Diferença numérica: <b>'+fmt(Math.abs(d.flux-d.rhs),6)+'</b></div><small>Este quadro usa o mesmo campo editável, mas uma geometria canônica diferente para mostrar a anulação. Os cartões abaixo continuam descrevendo a região original do módulo.</small></div>';host.prepend(box);}
function v13UpdateCurrent(){const t=v13Type();if(t)v13Update(t);else {const box=el('v13MainStats');if(box)box.remove();el('modeLabel').style.display='';}}
function v13ApplyStep(t,step){const total=v13Total(t),active=step==='one'?1:step==='two'?Math.min(2,total):step==='half'?Math.ceil(total/2):total;el('v13'+t+'Progress').value=Math.round(1000*active/total);v13.playing=null;el('v13'+t+'Play').textContent='▶ Construir passo a passo';v13Update(t);}
function v13Animate(now){const t=v13Type();if(!t||v13.playing!==t){v13.last=now;return;}const dt=v13.last?Math.min(.06,(now-v13.last)/1000):0;v13.last=now;const slider=el('v13'+t+'Progress');slider.value=Math.min(1000,(+slider.value)+dt*(1000/11));v13Update(t);if(+slider.value>=1000){v13.playing=null;el('v13'+t+'Play').textContent='▶ Construir passo a passo';}}
const v13PreviousRender=render;
render=function(){const t=v13Type();if(t&&v13IsBig(t)){try{const cache=v13Prepare(v13Config(t)),data=v13ActiveData(cache,v13Count(t));v13RenderMain(t,cache,data);}catch(err){v13PreviousRender();}return;}return v13PreviousRender();};
const v13PreviousUpdateAll=updateAll;
updateAll=function(){v13PreviousUpdateAll();v13UpdateCurrent();};
const v13PreviousAnimate=animate;
animate=function(now){v13Animate(now);v13PreviousAnimate(now);};
function v13Setup(){for(const t of V13_TYPES){
  el('v13'+t+'N').addEventListener('input',()=>{const total=v13Total(t);el('v13'+t+'Progress').value=Math.round(1000*2/total);v13.cache[t]=null;v13Update(t);});
  el('v13'+t+'Progress').addEventListener('input',()=>{v13.playing=null;el('v13'+t+'Play').textContent='▶ Construir passo a passo';v13Update(t);});
  el('v13'+t+'Big').addEventListener('change',()=>{v13Update(t);render();});
  el('v13'+t+'Play').addEventListener('click',()=>{if(v13.playing===t){v13.playing=null;el('v13'+t+'Play').textContent='▶ Continuar';return;}if(+el('v13'+t+'Progress').value>=1000)el('v13'+t+'Progress').value=0;v13.playing=t;el('v13'+t+'Play').textContent='❚❚ Pausar construção';v13.last=0;v13Update(t);});
  el('v13'+t+'NextPair').addEventListener('click',()=>{v13.chosen[t]=(v13.chosen[t]+1);v13Update(t);});
  document.querySelectorAll('[data-v13="'+t+'"][data-v13-step]').forEach(b=>b.addEventListener('click',()=>v13ApplyStep(t,b.dataset.v13Step)));
  el('v13'+t+'Canvas').addEventListener('click',()=>{v13.chosen[t]++;v13Update(t);});
  // A seção pode começar recolhida (canvas com largura 0): redesenha quando ela abre.
  if(typeof ResizeObserver==='function')new ResizeObserver(()=>{const r=el('v13'+t+'Canvas').getBoundingClientRect();if(r.width&&r.height)v13Update(t);}).observe(el('v13'+t+'Canvas'));
 }
 el('v13GreenMode').addEventListener('change',()=>{v13.cache.Green=null;v13Update('Green');});
 el('v13GreenExampleCurl').addEventListener('click',()=>{el('greenP').value='-y/2';el('greenQ').value='x/2';el('greenPreset').value='rotation';el('v13GreenMode').value='circulation';el('greenOrientation').value='positive';v13.cache.Green=null;updateAll();});
 el('v13GreenExampleFlux').addEventListener('click',()=>{el('greenP').value='x/2';el('greenQ').value='y/2';el('greenPreset').value='custom';el('v13GreenMode').value='flux';el('greenOrientation').value='positive';v13.cache.Green=null;updateAll();});
 for(const t of V13_TYPES)v13Update(t);
}
// ============================================================================

setup();setupV8();setupV9();v10Setup();elecSetup();v12Setup();v13Setup();
