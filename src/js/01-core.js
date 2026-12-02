/* Atlas 30: núcleo compartilhado, sem dependências externas. */
window.atlasCore=(()=>{const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,k)=>a.map(x=>x*k),dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0),norm=a=>Math.hypot(...a),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function rk4(f,p,h){const a=f(p),b=f(add(p,mul(a,h/2))),c=f(add(p,mul(b,h/2))),d=f(add(p,mul(c,h)));return add(p,mul(add(add(a,mul(b,2)),add(mul(c,2),d)),h/6))}
function linearProject(p,cx,cy,s,right,up,depth=[0,0,1]){let q=[p[0],p[1]??0,p[2]??0];return[cx+s*dot(q,right),cy-s*dot(q,up),dot(q,depth)]}
function oblique(p,cx,cy,s,a,h,z){return linearProject(p,cx,cy,s,[Math.cos(a),-Math.sin(a),0],[h*Math.sin(a),h*Math.cos(a),z])}
function matrixVec(A,p){return A.map(r=>dot(r,p))}function decompose(A){let n=A.length,d=A.reduce((s,r,i)=>s+r[i],0),lambda=d/n,I=A.map((r,i)=>r.map((_,j)=>i===j?lambda:0)),W=A.map((r,i)=>r.map((v,j)=>(v-A[j][i])/2)),S=A.map((r,i)=>r.map((v,j)=>(v+A[j][i])/2-I[i][j]));return{d,lambda,I,W,S,curl:n===3?[A[2][1]-A[1][2],A[0][2]-A[2][0],A[1][0]-A[0][1]]:[0,0,A[1][0]-A[0][1]]}}
function advect(f,p,t){let n=Math.max(1,Math.ceil(Math.abs(t)/.025)),h=t/n;for(let i=0;i<n;i++)p=rk4(f,p,h);return p}
return{add,sub,mul,dot,norm,cross,rk4,linearProject,oblique,matrixVec,decompose,advect};})();