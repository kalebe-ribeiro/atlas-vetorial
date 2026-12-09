/* 17-capa.js: Figura 1 da página inicial.
   Desenha o campo da atividade 1, F(x, y) = (0,2x - y, x + 0,2y), e três trajetórias
   integradas por Runge-Kutta de quarta ordem. Estático: redesenha só quando o tamanho muda. */
(()=>{
  const cv=document.getElementById('heroField');
  if(!cv)return;
  const A=0.2,F=(x,y)=>[A*x-y,x+A*y];
  const XR=3.2;
  const rk4=(p,h)=>{
    const k1=F(p[0],p[1]),k2=F(p[0]+h/2*k1[0],p[1]+h/2*k1[1]),
          k3=F(p[0]+h/2*k2[0],p[1]+h/2*k2[1]),k4=F(p[0]+h*k3[0],p[1]+h*k3[1]);
    return [p[0]+h/6*(k1[0]+2*k2[0]+2*k3[0]+k4[0]),p[1]+h/6*(k1[1]+2*k2[1]+2*k3[1]+k4[1])];
  };
  const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  function draw(){
    const r=cv.getBoundingClientRect();
    if(r.width<2)return;
    const d=Math.min(2,window.devicePixelRatio||1),w=r.width,h=r.height;
    cv.width=Math.round(w*d);cv.height=Math.round(h*d);
    const g=cv.getContext('2d');g.setTransform(d,0,0,d,0,0);
    const s=w/(2*XR),YR=h/2/s,X=x=>w/2+x*s,Y=y=>h/2-y*s;
    const tinta=css('--ink')||'#17191d',regua=css('--rule')||'#d9dbd5',destaque=css('--accent')||'#0b6a61',cinza=css('--muted')||'#5d636b';
    g.clearRect(0,0,w,h);
    // Quadriculado de meia unidade, eixos e marcas inteiras.
    g.lineWidth=1;g.strokeStyle=regua;g.beginPath();
    for(let x=-Math.floor(XR*2)/2;x<=XR;x+=.5){g.moveTo(Math.round(X(x))+.5,0);g.lineTo(Math.round(X(x))+.5,h)}
    for(let y=-Math.floor(YR*2)/2;y<=YR;y+=.5){g.moveTo(0,Math.round(Y(y))+.5);g.lineTo(w,Math.round(Y(y))+.5)}
    g.stroke();
    g.strokeStyle=tinta;g.globalAlpha=.55;g.beginPath();
    g.moveTo(0,Math.round(Y(0))+.5);g.lineTo(w,Math.round(Y(0))+.5);g.moveTo(Math.round(X(0))+.5,0);g.lineTo(Math.round(X(0))+.5,h);g.stroke();
    g.globalAlpha=1;g.fillStyle=cinza;g.font='12px '+(css('--serif')||'serif');g.textAlign='center';
    for(let x=-3;x<=3;x++)if(x)g.fillText(String(x).replace('-','−'),X(x),Y(0)+15);
    g.textAlign='right';
    for(let y=-Math.floor(YR);y<=Math.floor(YR);y++)if(y)g.fillText(String(y).replace('-','−'),X(0)-6,Y(y)+4);
    // Setas: direção do campo, comprimento proporcional a |F| com teto.
    const passo=.5,max=passo*s*.42;
    g.strokeStyle=cinza;g.fillStyle=cinza;g.lineWidth=1.1;
    for(let x=-Math.floor(XR/passo)*passo;x<=XR;x+=passo)for(let y=-Math.floor(YR/passo)*passo;y<=YR;y+=passo){
      if(Math.abs(x)<1e-9&&Math.abs(y)<1e-9)continue;
      const [u,v]=F(x,y),m=Math.hypot(u,v),L=Math.min(max,6+m*7),ux=u/m,uy=-v/m;
      const x0=X(x)-ux*L/2,y0=Y(y)-uy*L/2,x1=X(x)+ux*L/2,y1=Y(y)+uy*L/2;
      g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();
      g.beginPath();g.moveTo(x1,y1);g.lineTo(x1-ux*4.5-uy*2.6,y1-uy*4.5+ux*2.6);g.lineTo(x1-ux*4.5+uy*2.6,y1-uy*4.5-ux*2.6);g.closePath();g.fill();
    }
    // Trajetórias a partir de r = 0,7, defasadas de 120 graus (cerca de uma volta e meia até a borda).
    g.strokeStyle=destaque;g.fillStyle=destaque;g.lineWidth=2.2;g.lineJoin='round';
    for(let k=0;k<3;k++){
      let p=[.7*Math.cos(2*Math.PI*k/3),.7*Math.sin(2*Math.PI*k/3)];
      g.beginPath();g.arc(X(p[0]),Y(p[1]),3,0,2*Math.PI);g.fill();
      g.beginPath();g.moveTo(X(p[0]),Y(p[1]));
      for(let i=0;i<2400;i++){p=rk4(p,.006);g.lineTo(X(p[0]),Y(p[1]));if(Math.abs(p[0])>XR+.2||Math.abs(p[1])>YR+.2)break}
      g.stroke();
    }
  }
  new ResizeObserver(draw).observe(cv);
  draw();
})();
