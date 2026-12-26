// cabeça tosca
try{
const cena=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,1,.1,50),r=new THREE.WebGLRenderer({alpha:true});
cam.position.set(0,-.12,5.8);r.setPixelRatio(.6);$('cena').appendChild(r.domElement);
r.domElement.style.imageRendering='pixelated';
const ajustar=()=>{const w=$('cena').clientWidth;r.setSize(w,340);cam.aspect=w/340;cam.updateProjectionMatrix();};
ajustar();addEventListener('resize',ajustar);
cena.add(new THREE.AmbientLight(0xffffff,.55));
const luz=new THREE.DirectionalLight(0xffffff,.7);luz.position.set(2,3,4);cena.add(luz);
const cabeca=new THREE.Group();cena.add(cabeca);
const peca=(geo,cor,x,y,z,pai=cabeca)=>{
  const m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:cor}));
  m.material.flatShading=true;m.position.set(x,y,z);pai.add(m);return m;
};
const torto=(geo,q)=>{
  const p=geo.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),h=k=>Math.sin(x*12.9+y*78.2+z*37.7+k)*q;
    p.setXYZ(i,x+h(1),y+h(2),z+h(3));
  }
  geo.computeVertexNormals();return geo;
};
const pele=0xbd8565,bola=(s,d=1)=>new THREE.IcosahedronGeometry(s,d),caixa=(a,b,c)=>new THREE.BoxGeometry(a,b,c);
peca(torto(bola(1.25),.07),pele,0,.25,-.15).scale.set(.98,1.1,.85);
const preto=0x0e0b0a,calota=(r,f0,f1,t1)=>torto(new THREE.SphereGeometry(r,11,6,f0,f1,0,t1),.05);
// cabelo tigela torto, curto atrás
peca(calota(1.37,0,Math.PI*2,Math.PI*.36),preto,0,.38,-.15).scale.set(1,1.12,.93);
peca(calota(1.33,Math.PI*.93,Math.PI*1.14,Math.PI*.6),preto,0,.36,-.17).scale.set(1,1.1,.9);
for(let i=0;i<11;i++){ // franja em mechas desiguais
  const x=-.85+i*.17,m=peca(new THREE.ConeGeometry(.17,.42+Math.sin(i*5)*.09,4),preto,x,1.04+Math.sin(i*3)*.04,1.0-x*x*.38);
  m.rotation.set(Math.PI-.12,0,Math.sin(i*7)*.2);m.scale.z=.45;
}
const olhos=[[-.43,.36,.24],[.44,.39,.215]].map(([x,y,s])=>{
  peca(bola(s*1.2),0x6e4234,x,y,.82).scale.set(1.1,.85,.45);
  const g=new THREE.Group();g.position.set(x,y,.91);cabeca.add(g);
  peca(bola(s,2),0xe9e0d2,0,0,0,g);
  peca(bola(.09,1),0x24130c,0,0,s-.03,g);
  peca(bola(.045,1),0x040404,0,0,s+.045,g);
  const palpebra=peca(new THREE.SphereGeometry(s*1.07,10,6,0,Math.PI*2,0,Math.PI/2),pele,0,0,0,g);
  return {g,palpebra,pisca:0};
});
const sobrancelhas=[-1,1].map(l=>{ // sobrancelhas grossas
  const m=peca(caixa(.58,.13,.14),preto,l*.43,.7+(l>0?.04:0),1.05);
  m.rotation.set(0,l*.2,-l*.1);return [m,l];
});
peca(new THREE.CylinderGeometry(.09,.2,.56,5),0xae7354,.02,.14,1.08).rotation.set(-.32,0,.06);
peca(torto(bola(.17),.02),0xae7354,.03,-.1,1.12).scale.set(1.4,.8,.9);
[-1,1].forEach(l=>peca(torto(bola(.3,0),.05),pele,l*1.26,.15+l*.05,-.15).scale.set(.7,1.15,.7));
peca(new THREE.CylinderGeometry(.43,.5,.9,7),pele,0,-1.35,-.3);
// moletom escuro com cordões
const pano=0x29242b;
peca(torto(new THREE.CylinderGeometry(.85,1.9,.9,9),.06),pano,0,-2.02,-.3).scale.z=.65;
peca(new THREE.TorusGeometry(.6,.17,5,11),0x342e37,0,-1.55,-.22).rotation.x=Math.PI/2-.15;
[-1,1].forEach(l=>peca(new THREE.CylinderGeometry(.035,.035,.75,5),0xa89d98,l*.4,-1.95,.7).rotation.set(-.35,0,l*.12));
const N=20;
const malha=(linhas,cor)=>{
  const g=new THREE.BufferGeometry(),idx=[];
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array((N+1)*linhas*3),3));
  for(let j=0;j<linhas-1;j++)for(let i=0;i<N;i++){
    const a=j*(N+1)+i,b=a+N+1;idx.push(a,a+1,b,a+1,b+1,b);
  }
  g.setIndex(idx);
  const m=peca(g,cor,0,0,0);m.material.side=THREE.DoubleSide;m.frustumCulled=false;return m;
};
const cima=malha(3,0x96504a),baixo=malha(3,0x8a453f),fundo=malha(2,0x260308);
const dentes=peca(caixa(1,1,.04),0xf4efc8,0,0,1.19),dentesB=peca(caixa(1,1,.04),0xd9d2a6,0,0,1.18);
const lingua=peca(bola(.2),0xd4606e,0,0,1.13);
const queixo=peca(torto(bola(.62),.07),pele,0,-.82,.5);queixo.scale.set(1.3,.5,1);
function moldar(m,linhas,ponto){
  const p=m.geometry.attributes.position;
  for(let j=0;j<linhas;j++)for(let i=0;i<=N;i++){
    const u=i/N*2-1;p.setXYZ(j*(N+1)+i,...ponto(u,j));
  }
  p.needsUpdate=true;m.geometry.computeVertexNormals();
}
function desenharBoca([abre,larg,bico,fv,ling]){
  const W=.48*larg,meio=-.46-abre*.14;
  const curva=u=>Math.pow(Math.max(0,1-u*u),.8-bico*.35);
  const riso=u=>Math.max(0,larg-1.25)*u*u*.7-(estado.bravo?u*u*.14:0); // bravo: cantos caem // cantos sobem
  const topo=u=>meio+riso(u)+curva(u)*abre*.17;
  const base=u=>meio+riso(u)-curva(u)*(abre*.36*(1-fv*.8));
  const z=u=>1.22+bico*.2-u*u*.14;
  moldar(cima,3,(u,j)=>{
    const arco=1-.3*Math.exp(-u*u*40); // arco do cupido
    const alt=[0,.07,.13][j]*(.25+.75*curva(u))*arco*(1+bico*.35);
    return [u*W*(1+j*.02),topo(u)+alt,z(u)+[0,.09,-.03][j]];
  });
  moldar(baixo,3,(u,j)=>{
    const alt=[0,.09,.17][j]*(.2+.8*curva(u))*(1+bico*.3);
    return [u*W*(1-j*.03),base(u)-alt,z(u)+[0,.1,-.04][j]-fv*.07];
  });
  moldar(fundo,2,(u,j)=>[u*W,j?base(u):topo(u),1.15-u*u*.14]);
  const vao=topo(0)-base(0),h=Math.min(.11,vao*.6)+fv*.05;
  dentes.scale.set(W*1.25,h+.001,1);dentes.position.y=topo(0)-h/2;dentes.visible=h>.015;
  const hb=Math.min(.07,vao*.25);
  dentesB.scale.set(W*1.05,hb+.001,1);dentesB.position.y=base(0)+hb/2;dentesB.visible=hb>.02;
  lingua.visible=vao>.07;
  lingua.scale.set(W*2,Math.min(.6,vao*1.3),.25);
  lingua.position.y=base(0)+.05+ling*vao*.55;
  lingua.position.z=1.16+ling*.03;
  queixo.position.y=-.93-abre*.36;
}
const atual=[0,1,0,0,0];
let antes=0,tique=0;
const mira={x:0,y:0};
addEventListener('pointermove',e=>{mira.x=e.clientX/innerWidth*2-1;mira.y=e.clientY/innerHeight*2-1;});
(function quadro(ms){
  requestAnimationFrame(quadro);
  const agora=ac?ac.currentTime:0,dt=Math.min(.05,((ms||0)-antes)/1000);antes=ms||0;
  let e=null,prox=null;
  for(const x of fila){ if(x.t<=agora+.03) e=x; else {prox=x;break;} }
  const mudo=!e||agora>=fim;
  const alvo=mudo?estado.bravo?[0,1.1,0,0,0]:(estado.assombrado?[0,1,0,0,0]:[.16,1.5,0,0,0]):e.v;
  // fecha rápido nos sons de lábio, o resto desliza
  const k=1-Math.exp(-dt*(alvo[0]<.05||alvo[3]?45:24));
  atual.forEach((a,i)=>atual[i]=a+(alvo[i]-a)*k);
  desenharBoca(atual);
  if(e){const t=agora>=fim?'…':e.letra.toUpperCase();if($('legenda').textContent!==t)$('legenda').textContent=t;}
  const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
  // olhar fixo que segue o ponteiro com atraso; piscadas fora de sincronia
  olhos.forEach((o,i)=>{
    o.g.rotation.y+=(mira.x*.45-o.g.rotation.y)*(i?.015:.08);
    o.g.rotation.x+=(mira.y*.3-o.g.rotation.x)*(i?.015:.08);
    if(estado.assombrado){o.g.lookAt(cam.position);o.pisca=0;}
    else if(!calmo&&Math.random()<.003) o.pisca=ms+(i?420:130);
    o.palpebra.rotation.x=ms<o.pisca?1.35:-1.05;
  });
  if(!calmo&&mudo&&Math.random()<.004) tique=ms+90;
  cabeca.rotation.y+=(mira.x*.25-cabeca.rotation.y)*.01;
  cabeca.rotation.z=ms<tique?.22:(calmo?0:Math.sin((ms||0)/5000)*.13);
  if(estado.assombrado) cabeca.rotation.set(0,0,0);
  // cara de bravo: sobrancelhas em V, olhos cerrados, queixo baixo e luz avermelhada
  sobrancelhas.forEach(([m,l])=>{
    m.rotation.z=estado.bravo?l*.45:-l*.1;
    m.position.y=estado.bravo?.62:.7+(l>0?.04:0);
  });
  luz.color.set(estado.bravo?0xff6a50:0xffffff);
  if(estado.bravo){
    cabeca.rotation.set(.14,0,0);
    olhos.forEach(o=>{o.g.lookAt(cam.position);o.palpebra.rotation.x=-.3;});
  }
  r.render(cena,cam);
})(0);
}catch(e){$('cena').textContent='Não consegui desenhar o 3D neste navegador, mas a voz funciona.';$('cena').style.color='#fff';}
