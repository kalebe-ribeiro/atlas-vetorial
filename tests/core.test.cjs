// Testes de regressão da infraestrutura existente; não são gabaritos das atividades.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const context = {window:{},Math};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../src/js/01-core.js'),'utf8'),context);
const C=context.window.atlasCore;
const close=(a,b,tol=1e-10)=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<=tol,`${a} != ${b}`);
const vector=(a,b)=>{assert.equal(a.length,b.length);b.forEach((v,i)=>close(a[i],v))};
const tests=[
 ['soma e subtração',()=>{vector(C.add([1,2,3],[4,-1,0]),[5,1,3]);vector(C.sub([5,1,3],[4,-1,0]),[1,2,3])}],
 ['produto escalar e norma',()=>{close(C.dot([1,2,3],[2,-1,0]),0);close(C.norm([3,4]),5)}],
 ['produto vetorial orientado',()=>{vector(C.cross([1,0,0],[0,1,0]),[0,0,1]);vector(C.cross([0,1,0],[1,0,0]),[0,0,-1])}],
 ['RK4 campo constante',()=>vector(C.rk4(()=>[2,-1,0],[1,1,1],.5),[2,.5,1])],
 ['RK4 campo nulo',()=>vector(C.advect(()=>[0,0],[2,-3],1),[2,-3])],
 ['projeção ortográfica',()=>vector(C.linearProject([2,3,4],10,20,2,[1,0,0],[0,1,0]),[14,14,4])],
 ['produto matriz-vetor',()=>vector(C.matrixVec([[1,2],[3,4]],[2,-1]),[0,2])]
];
for(const [name,run] of tests){run();console.log('OK:',name)}
console.log(`${tests.length}/${tests.length} testes de infraestrutura passaram. Acrescente testes das suas experiências.`);
