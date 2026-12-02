
(()=>{
const examples=[
 ['Gaussian2','Montanha gaussiana','exp(-(x^2+y^2))',['-2*x*exp(-(x^2+y^2))','-2*y*exp(-(x^2+y^2))','0'],2],
 ['Wave2','Ondas','sin(x)*cos(y)',['cos(x)*cos(y)','-sin(x)*sin(y)','0'],2],
 ['CubicHarm2','Cúbico harmônico','(x^3-3*x*y^2)/3',['x^2-y^2','-2*x*y','0'],2],
 ['Aniso2','Quadrático anisotrópico','(x^2+4*y^2)/2',['x','4*y','0'],2],
 ['Gaussian3','Montanha gaussiana 3D','exp(-(x^2+y^2+z^2))',['-2*x*exp(-(x^2+y^2+z^2))','-2*y*exp(-(x^2+y^2+z^2))','-2*z*exp(-(x^2+y^2+z^2))'],3],
 ['Harm3','Harmônico 3D','x^2+y^2-2*z^2',['2*x','2*y','-4*z'],3],
 ['Quad3','Quadrático anisotrópico 3D','(x^2+2*y^2+3*z^2)/2',['x','2*y','3*z'],3]
];for(const [id,name,phi,c,dim] of examples){FIELD_PRESETS['v23'+id]={name:'Gradiente · '+name,dim,c,gradPhi:phi};ANALYSIS_PRESETS['v23'+id]={name:'Gradiente · '+name,dim,f:c,phi};let b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=()=>{applyField('v23'+id);setTab('fields')};el('v10GradientExamples').append(b)}
const more={constant23:{name:'Uniforme · (1,0)',dim:2,f:['1','0','0'],phi:'x'},nonlinear23:{name:'Não linear · (x²−y²,xy)',dim:2,f:['x^2-y^2','x*y','0'],phi:''},spinX23:{name:'Rotação em torno de x · (0,−z,y)',dim:3,f:['0','-z','y'],phi:''},spinY23:{name:'Rotação em torno de y · (z,0,−x)',dim:3,f:['z','0','-x'],phi:''},mix23:{name:'Expansão e rotação 3D',dim:3,f:['x-y','x+y','z'],phi:''}};for(const [k,e] of Object.entries(more)){ANALYSIS_PRESETS[k]=e;FIELD_PRESETS[k]={name:e.name,dim:e.dim,c:e.f}}
refreshFieldOptions();analysisUpdateDim();
const search=document.getElementById('v23Search'), nav=document.getElementById('mainNav'), buttons=[...nav.querySelectorAll('.nav-btn')], normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();const aliases={fields:'gradiente potencial divergente rotacional vetores',curl:'circulação discos rotor',divergence:'fluxo fonte sumidouro',conservative:'potencial trabalho caminhos',integrals:'circulação escalar vetorial trabalho',scalarCurtain:'cortina área',material:'edo jacobiano',surfaces:'parametrização',surfaceIntegrals:'fluxo área',green:'circulação fluxo',gauss:'fluxo divergente',stokes:'circulação rotacional'};function filter(){let q=normalize(search.value.trim()),count=0;for(let btn of buttons){let ok=!q||normalize(btn.textContent+' '+(aliases[btn.dataset.tab]||'')).includes(q);btn.style.display=ok?'':'none';if(ok)count++;}for(let group of nav.querySelectorAll('.v17-navgroup')){let n=group.nextElementSibling,any=false;while(n&&!n.classList.contains('v17-navgroup')){if(n.classList.contains('nav-btn')&&n.style.display!=='none')any=true;n=n.nextElementSibling;}group.style.display=any?'':'none'}document.getElementById('v23SearchCount').textContent=count+' de '+buttons.length+' módulos';}search.oninput=filter;document.getElementById('v23ClearSearch').onclick=()=>{search.value='';filter();search.focus()};search.onkeydown=e=>{if(e.key==='Enter'){let v=buttons.find(x=>x.style.display!=='none');if(v)v.click()}else if(e.key==='Escape'){search.value='';filter()}};filter();
// Make all legacy plain buttons explicit non-submit controls. Existing handlers remain intact.
for(const button of document.querySelectorAll('button:not([type])'))button.type='button';
})();
