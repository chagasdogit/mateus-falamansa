const $=id=>document.getElementById(id);
const estado={preso:false,assombrado:false,fonte:null,bytes:null};
// vogais: formantes F1,F2,F3, abertura e largura da boca
const V={a:[800,1200,2500,1,1],A:[650,1250,2500,.7,.9],é:[550,1800,2500,.7,1.2],e:[400,2100,2700,.45,1.3],i:[280,2300,3000,.25,1.4],ó:[550,900,2400,.8,.7],o:[420,780,2400,.55,.55],u:[310,700,2300,.3,.4]};
let ac,saida,fila=[],fim=0;

function fonemas(texto,cantando){
  const s=texto.toLowerCase(),out=[];
  const acento={á:'a',à:'a',â:'A',ã:'A',é:'é',ê:'e',í:'i',ó:'ó',ô:'o',õ:'o',ú:'u'};
  for(let i=0;i<s.length;i++){
    let c=s[i];const n=s[i+1]||'',p=s[i-1]||'';
    const final=!/[a-zà-ú]/.test(n)||(n==='s'&&!/[a-zà-ú]/.test(s[i+2]||''));
    if(acento[c]) out.push(acento[c]);
    else if('aeiou'.includes(c)){
      if(!cantando&&final&&/[a-zà-ú]/.test(p)){if(c==='o')c='u';else if(c==='e')c='i';}
      out.push(c);
    }
    else if((c==='c'||c==='s'||c==='l'||c==='n')&&n==='h'){out.push({c:'x',s:'x',l:'l',n:'n'}[c]);i++;}
    else if((c==='q'||c==='g')&&n==='u'&&'eiéêí'.includes(s[i+2]||'_')){out.push(c==='q'?'k':'g');i++;}
    else if(c==='c') out.push('eiéêí'.includes(n||'_')?'s':'k');
    else if(c==='ç') out.push('s');
    else if(c==='g') out.push('eiéêí'.includes(n||'_')?'j':'g');
    else if(c==='q') out.push('k');
    else if(c==='w') out.push('u');
    else if(c==='y') out.push('i');
    else if(c==='s'&&n==='s') continue;
    else if(c==='ħ') out.push('ħ');
    else if(c!=='h'&&/[bdfjklmnprstvxz]/.test(c)) out.push(c);
    else if(/[0-9]/.test(c)) out.push(' ',...fonemas(['zero','um','dois','três','quatro','cinco','seis','sete','oito','nove'][c]),' ');
    else if(c!=='h') out.push(/[.,!?]/.test(c)?'.':' ');
  }
  return out;
}

function iniciar(){
  if(window.speechSynthesis) speechSynthesis.cancel();
  if(!ac) ac=new (window.AudioContext||window.webkitAudioContext)();
  ac.resume();
  if(saida) saida.disconnect();
  saida=ac.createGain();saida.gain.value=.5;saida.connect(ac.destination);
  fila=[];
  return ac.currentTime+.05;
}
function envelope(t,d,vol){
  const g=ac.createGain();
  g.gain.setValueAtTime(0,t);
  g.gain.linearRampToValueAtTime(vol,t+Math.min(.03,d/3));
  g.gain.setValueAtTime(vol,t+Math.max(.015,d-.025));
  g.gain.linearRampToValueAtTime(0,t+d);
  g.connect(saida);return g;
}
function filtro(src,tipo,freq,q,ganho,destino){
  const f=ac.createBiquadFilter(),g=ac.createGain();
  f.type=tipo;f.frequency.value=freq;f.Q.value=q;g.gain.value=ganho;
  src.connect(f);f.connect(g);g.connect(destino);
}
function voz(t,d,hz,form,vol){
  d+=.035;
  const o=ac.createOscillator(),env=envelope(t,d,vol);
  o.type='sawtooth';o.frequency.value=hz;
  form.slice(0,3).forEach((f,i)=>filtro(o,'bandpass',f,f/(80+i*30),[2.4,1.6,.8][i],env));
  o.start(t);o.stop(t+d);
}
function ruido(t,d,freq,q,vol){
  const b=ac.createBuffer(1,Math.ceil(ac.sampleRate*d),ac.sampleRate),x=b.getChannelData(0);
  for(let i=0;i<x.length;i++) x[i]=Math.random()*2-1;
  const s=ac.createBufferSource();s.buffer=b;
  filtro(s,'bandpass',freq,q,1,envelope(t,d,vol));
  s.start(t);
}
// visemas: [abertura, largura, bico, lábio nos dentes, língua]
const VIS={a:[1,1,0,0,0],A:[.6,.95,0,0,0],é:[.65,1.18,0,0,.2],e:[.42,1.25,0,0,.3],i:[.2,1.32,0,0,.4],
ó:[.85,.72,.55,0,0],o:[.55,.6,.8,0,0],u:[.25,.42,1,0,0],p:[0,.95,.1,0,0],f:[.12,1,0,1,0],
s:[.1,1.15,0,0,.3],x:[.22,.65,.85,0,.3],t:[.25,1,0,0,1],l:[.42,1,0,0,1],k:[.4,1,0,0,0],'':[0,1,0,0,0]};
const grupo={b:'p',m:'p',v:'f',z:'s',j:'x',d:'t',n:'t',r:'l',g:'k','ħ':'k'};
const boca=(t,a,l,letra)=>fila.push({t,v:VIS[grupo[letra]||letra]||VIS[''],letra});

function som(t,f,hz,d,v){
  if(V[f]){boca(t,0,0,f);voz(t,d,hz,V[f],.8);}
  else if(f===' '||f==='.'){d=(f==='.'?.3:.12)/v;boca(t,0,0,'');}
  else if('mn'.includes(f)){boca(t,0,0,f);voz(t,d,hz,[250,1100,2200],.5);}
  else if('lr'.includes(f)){d=.06/v;boca(t,0,0,f);voz(t,d,hz,f==='l'?[360,1300,2600]:[450,1400,1700],.55);}
  else if('sfxzvj'.includes(f)){
    d=.11/v;boca(t,0,0,f);
    ruido(t,d,...('sz'.includes(f)?[6000,3,.5]:'xj'.includes(f)?[2800,3,.5]:[4500,.5,.2]));
    if('zvj'.includes(f)) voz(t,d,hz,[250,1200,2200],.3);
  } else {
    boca(t,0,0,f);
    ruido(t+d*.6,.03,{p:700,b:500,t:4000,d:3000,k:1800,g:1400}[f]||1500,1.5,.6);
    if('bdg'.includes(f)) voz(t,d*.6,hz,[220,900,2200],.3);
  }
  return t+d;
}
function falar(texto,nota,semReducao){
  let t=iniciar();
  const v=+$('vel').value,hz=nota||+$('tom').value;
  for(const f of fonemas(texto,semReducao)) t=som(t,f,hz,V[f]?(nota?.7:.17)/v:.08/v,v);
  boca(t,0,0,'');fim=t;
}
function silaba(t,texto,hz,total){
  const fs=fonemas(texto,true),longa=fs.findIndex(f=>V[f]),fim=t+total;
  const resto=(fs.length-1)*.08;
  fs.forEach((f,i)=>t=som(t,f,hz,i===longa?Math.max(.12,total-resto):.07,1));
  return Math.max(t,fim);
}
