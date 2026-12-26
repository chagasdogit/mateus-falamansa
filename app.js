function cantar(nome,hz){
  // canta o nome da nota, então a boca faz a sílaba inteira
  falar(nome==='Sol'?'sól':nome.replace('²',''),hz);
}
const notas=[['Dó',261.63],['Ré',293.66],['Mi',329.63],['Fá',349.23],['Sol',392],['Lá',440],['Si',493.88],['Dó²',523.25]];
notas.forEach(([n,hz],i)=>{
  const b=document.createElement('button');b.type='button';b.textContent=n;b.onclick=()=>cantar(n,hz);
  b.title='Tecla '+(i+1);$('notas').appendChild(b);
});
// sílaba, nota (semitons a partir do dó), tempos
const la=(notas,s)=>notas.split(' ').map(x=>{const [n,d]=x.split(':');return [s,+n,+d||1];});
const gato='a.7 ti.5 rei.4 o.2 pau.4 no.5 ga.7 to.7 to.7 mas.9 o.7 ga.5 to.5 to.5 não.7 mor.5 reu.4 reu.4 reu.4'.split(' ').map(x=>{const [a,n]=x.split('.');return [a,+n,1];});
const musicas={
  'Atirei o pau no gato':[.42,gato],
  'Frère Jacques':[.4,la('0 2 4 0 0 2 4 0 4 5 7:2 4 5 7:2','lá')],
  'Noite Feliz':[.6,la('7:1.5 9:.5 7 4:3 7:1.5 9:.5 7 4:3 14:2 14 11:3 12:2 12 7:3','lu')],
  'Ode à Alegria':[.4,la('4 4 5 7 7 5 4 2 0 0 2 4 4:1.5 2:.5 2:2','lá')]
};
function musica(nome){
  const [tempo,partitura]=musicas[nome],v=+$('vel').value;
  let t=iniciar();
  for(const [sil,semi,dur] of partitura){
    const total=tempo*dur/v,hz=130.8*Math.pow(2,semi/12)*$('tom').value/110;
    t=silaba(t,sil,hz,total);
  }
  boca(t,0,1,'');fim=t;
}
Object.keys(musicas).forEach(n=>{
  const b=document.createElement('button');b.type='button';b.textContent='♪ '+n;b.onclick=()=>musica(n);$('musicas').appendChild(b);
});
const parar=document.createElement('button');parar.type='button';parar.textContent='Parar';
parar.onclick=()=>{iniciar();fim=0;$('legenda').textContent='…';};$('musicas').appendChild(parar);
addEventListener('keydown',e=>{
  if(e.target.id!=='txt'&&notas[e.key-1]) cantar(...notas[e.key-1]);
});
const NOMES={pt:'Português',en:'Inglês',es:'Espanhol',fr:'Francês'};
const PISTAS={
  pt:'o a os as um uma e é eu você voce não nao sim oi olá ola de do da em que com para por meu minha sou está esta tudo bem bom dia obrigado robô robo como vai',
  en:'the a an and is are am i you he she it we they my your of to in on for with hello hi what how good morning thank thanks robot yes this that love',
  es:'el la los las un una y es yo tú tu usted no sí de en que con para por mi soy estoy estás hola buenos días gracias cómo como muy bien pero',
  fr:'le la les un une et est je tu il elle nous vous de des en que qui avec pour mon ma suis bonjour salut merci oui non comment ça va très bien'
};
function detectar(t){
  const palavras=t.toLowerCase().match(/\p{L}+/gu)||[],p={pt:0,en:0,es:0,fr:0};
  for(const l in p){const d=PISTAS[l].split(' ');p[l]=palavras.filter(w=>d.includes(w)).length*2;}
  const marca=(l,re,n)=>{p[l]+=(t.toLowerCase().match(re)||[]).length*n;};
  marca('pt',/[ãõ]|lh|nh|ç[ãõ]/g,3);marca('es',/[ñ¿¡]|ll|ción/g,3);
  marca('fr',/[èùëïœ]|eau|oux|[cjdl]'/g,3);marca('en',/th|sh|wh|ee|ck|ing\b|[kwy]/g,1);
  return Object.keys(p).reduce((a,b)=>p[b]>p[a]?b:a,'pt');
}
const EN={the:'da',a:'a',i:'ái',you:'iú',hello:'ħelôu',hi:'ħái',how:'ħáu',are:'ar',is:'iz',am:'ém',my:'mái',your:'iór',we:'uí',what:'uót',this:'dis',that:'dét',good:'gud',morning:'mórnin',love:'lâv',one:'uân',to:'tu',of:'óv',yes:'iés',no:'nôu',robot:'rôubót',friend:'frénd',world:'uârld',name:'nêim',night:'náit'};
const trocas=(w,regras)=>regras.reduce((x,[a,b])=>x.replace(a,b),w);
const REGRAS={
  es:[[/ll/g,'i'],[/ñ/g,'nh'],[/j|g(?=[eiéí])/g,'r'],[/ch/g,'tx'],[/z|c(?=[eiéí])/g,'s'],[/^h/,''],[/v/g,'b']],
  en:[[/tion/g,'xân'],[/igh/g,'ái'],[/th/g,'f'],[/sh/g,'x'],[/ch/g,'tx'],[/ph/g,'f'],[/ck/g,'k'],[/wh/g,'u'],[/ee|ea/g,'i'],[/oo/g,'u'],[/ou|ow/g,'áu'],[/ay|ai/g,'êi'],[/^h/,'ħ'],[/j|g(?=[ei])/g,'dj'],[/c(?=[eiy])/g,'s'],[/c/g,'k'],[/g(?=[ei])/g,'gu'],[/([^aeiou])y$/,'$1i'],[/^y/,'i'],[/a([^aeiou])e$/,'êi$1'],[/i([^aeiou])e$/,'ái$1'],[/o([^aeiou])e$/,'ôu$1'],[/([^aeiou]{1,2})e$/,'$1']],
  fr:[[/eaux?|aux?/g,'ô'],[/oi/g,'uá'],[/ou/g,'@'],[/u/g,'i'],[/@/g,'u'],[/ch/g,'x'],[/(an|en|am|em)(?![aeiouyn])/g,'ã'],[/on(?![aeiouyn])/g,'õ'],[/(in|ain)(?![aeiouyn])/g,'é'],[/er$|ez$/,'ê'],[/ai|ei/g,'é'],[/eu/g,'ô'],[/ç|c(?=[eiy])/g,'s'],[/c/g,'k'],[/^h/,''],[/(..)e?[stdxpz]$/,'$1'],[/(..)es?$/,'$1']]
};
function adaptar(t,l){
  if(l==='pt') return t;
  return t.toLowerCase().replace(/\p{L}+/gu,w=>l==='en'&&EN[w]?EN[w]:trocas(w,REGRAS[l]));
}

// no disco (file://) o fetch falha e entra o <audio>
const DURACAO=10000; // vale para todos os sustos (milissegundos)
const SUSTOS={
  dudu:{img:'susto.jpg',som:'susto.mp3'},
  tavares:{img:'sustotavares.jpg',som:'sustotavares.mp3'}
};
for(const x of Object.values(SUSTOS)){
  new Image().src=x.img;
  fetch(x.som).then(r=>r.ok?r.arrayBuffer():null).then(b=>x.bytes=b).catch(()=>{});
}
function reserva(){
  if(!estado.preso) return;
  $('grito').currentTime=0;
  $('grito').play().catch(()=>{
    $('susto').classList.add('tremer');
    for(let i=0;i<30;i++) voz(ac.currentTime+i*.5,.45,i%2?466:440,V.a,1);
  });
}
function musicaDeTerror(){
  iniciar();saida.gain.value=1;
  const destino=saida;
  if(!estado.bytes) return reserva();
  new Promise((ok,erro)=>ac.decodeAudioData(estado.bytes.slice(0),ok,erro)).then(buf=>{
    if(!estado.preso||destino!==saida) return;
    estado.fonte=ac.createBufferSource();estado.fonte.buffer=buf;estado.fonte.loop=true;
    estado.fonte.connect(destino);estado.fonte.start();
  }).catch(reserva);
}
let relogio;
function liberar(){
  clearTimeout(relogio);iniciar();
  if(estado.fonte){estado.fonte.stop();estado.fonte=null;}
  $('grito').pause();
  $('susto').hidden=true;$('susto').classList.remove('tremer');document.body.style.overflow='';
  estado.preso=false;estado.bravo=estado.ultimo==='tavares';estado.assombrado=!estado.bravo;
  $('txt').value='';$('contador').textContent='0/120';$('detectado').textContent='';$('legenda').textContent='…';
}
function assustar(nome){
  const x=SUSTOS[nome];estado.bytes=x.bytes;estado.ultimo=nome;
  $('grito').src=x.som;$('susto').querySelector('img').src=x.img;
  estado.preso=true;document.activeElement.blur();
  musicaDeTerror();fim=0;
  $('susto').hidden=false;document.body.style.overflow='hidden';
  relogio=setTimeout(liberar,DURACAO);
}
addEventListener('keydown',e=>{if(estado.preso){e.preventDefault();e.stopImmediatePropagation();if(e.key==='Escape')liberar();}},true);
// voz do aparelho (mais clara); a boca acompanha por estimativa
let vez=0;
function dizer(texto,l){
  const robo=()=>falar(adaptar(texto,l),0,l!=='pt');
  if($('voz').value==='robo'||!window.speechSynthesis) return robo();
  iniciar();
  const id=++vez,v=+$('vel').value,u=new SpeechSynthesisUtterance(texto);
  u.lang={pt:'pt-BR',en:'en-US',es:'es-ES',fr:'fr-FR'}[l];
  const vozes=speechSynthesis.getVoices().filter(x=>x.lang.replace('_','-').startsWith(l));
  const nota=x=>(x.lang.replace('_','-')===u.lang?2:0)+(/natural|google|online|enhanced|premium/i.test(x.name)?1:0);
  if(vozes.length) u.voice=vozes.sort((a,b)=>nota(b)-nota(a))[0];
  u.rate=v*.95;u.pitch=Math.min(2,+$('tom').value/130);
  const boquear=trecho=>{
    let t=ac.currentTime;fila=[];
    for(const f of fonemas(adaptar(trecho,l),l!=='pt')){boca(t,0,0,f);t+=(V[f]?.1:.065)/v;}
    boca(t,0,0,'');fim=t;
  };
  u.onstart=()=>{if(id===vez)boquear(texto);};
  u.onboundary=e=>{if(id===vez&&e.name==='word')boquear(texto.slice(e.charIndex).split(/\s/)[0]);};
  u.onend=()=>{if(id===vez){fila=[];fim=0;}};
  u.onerror=()=>{if(id===vez)robo();};
  speechSynthesis.speak(u);
}
$('f').onsubmit=e=>{
  e.preventDefault();
  if(estado.preso) return;
  const limpo=$('txt').value.normalize('NFD').toLowerCase().replace(/[^a-z]/g,'');
  if(limpo.includes('tavares')) return assustar('tavares');
  if(/d+u+d+u+/.test(limpo)) return assustar('dudu');
  const t=$('txt').value.trim()||$('txt').placeholder,escolha=$('lingua').value;
  const l=escolha==='auto'?detectar(t):escolha;
  $('detectado').textContent=(escolha==='auto'?'Detectado: ':'Falando em: ')+NOMES[l];
  dizer(t,l);
};
$('txt').oninput=()=>{$('contador').textContent=$('txt').value.length+'/120';};
$('limpar').onclick=()=>{$('contador').textContent='0/120';$('txt').value='';$('detectado').textContent='';$('txt').focus();};

