// Le son de l'aéroport : prises de son réelles, voix enregistrées, réverbération du hall, sources placées autour de la caméra.
const at=f=>new URL('./audio/'+f,import.meta.url).href;
const key=t=>t.toLowerCase().replace(/[^a-z0-9àâäéèêëîïôöùûüç]+/g,' ').trim();
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const STEREO={market:1,market2:1,terrace:1,showers:1};
export const miss=new Set();
class Son{
  constructor(){this.on=true;this.b={};this.wait={};this.loops={};this.ear={x:0,y:0,z:0,yaw:0};this.mode='home';this.next=0}
  start(){
    if(this.c){if(this.c.state!=='running'&&this.on)this.c.resume().catch(()=>{});return}
    const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
    const c=this.c=new C(),g=(v,to)=>{const q=c.createGain();q.gain.value=v;q.connect(to);return q},f=(type,fr,to,Q=.7)=>{const q=c.createBiquadFilter();q.type=type;q.frequency.value=fr;q.Q.value=Q;q.connect(to);return q};this.g=g;this.f=f;
    const lim=c.createDynamicsCompressor();lim.threshold.value=-14;lim.ratio.value=4;lim.attack.value=.004;lim.release.value=.2;lim.connect(c.destination);
    this.out=g(this.on?1:0,lim);this.duck=g(1,this.out);this.world=g(1,this.duck);
    // réponse d'un grand hall : premières réflexions puis traînée qui s'assombrit
    const n=c.sampleRate*2.4|0,ir=c.createBuffer(2,n,c.sampleRate);for(let k=0;k<2;k++){const d=ir.getChannelData(k);let q=0;for(let i=0;i<n;i++){const t=i/c.sampleRate;q+=((Math.random()*2-1)-q)*(.62*Math.exp(-t*1.1)+.05);d[i]=q*Math.exp(-t*2.9)*Math.min(1,t/.03)}for(const[t,a]of[[.017,.5],[.029,.42],[.041,.36],[.058,.3],[.083,.22]])d[(t+k*.0037)*c.sampleRate|0]+=a}
    const cv=c.createConvolver();cv.buffer=ir;this.wet=g(.5,this.duck);cv.connect(this.wet);this.hall=g(1,cv);
    this.near=g(1,this.out);this.near.connect(g(.05,cv));
    // haut-parleurs du terminal
    const paOut=g(.62,this.out),pl=f('lowpass',4300,paOut),ph=f('highpass',330,pl);ph.connect(g(.9,cv));const pd=c.createDelay(.2);pd.delayTime.value=.061;ph.connect(pd);pd.connect(g(.32,this.out));this.pa=ph;
    // radio de la tour
    const sh=c.createWaveShaper(),cu=new Float32Array(257);for(let i=0;i<257;i++){const x=i/128-1;cu[i]=Math.tanh(x*3.2)/1.15}sh.curve=cu;const ro=g(.38,this.out);const rl=f('lowpass',2900,ro);sh.connect(f('peaking',1500,rl,.8));this.radio=f('highpass',420,g(1.5,sh),.8);
    this.ready=Promise.all([this.load('fx'),fetch(at('fx.json')).then(r=>r.json()).then(j=>this.fxi=j),fetch(at('voix.json')).then(r=>r.json()).then(j=>this.vi=j),fetch(at('voix.mp3')).then(r=>r.arrayBuffer()).then(b=>this.vb=b)]).catch(()=>{});
    this.enter(this.mode);
  }
  mute(m){this.on=!m;if(!this.c)return;if(!m)this.c.resume().catch(()=>{});this.out.gain.setTargetAtTime(m?0:1,this.c.currentTime,.06)}
  sleep(s){if(this.c)(s?this.c.suspend():this.on?this.c.resume():Promise.resolve()).catch(()=>{})}
  load(n){return this.wait[n]||=(async()=>{try{const r=await fetch(at(n+'.mp3'));if(!r.ok)throw r.status;const b=await r.arrayBuffer();let d=this.c;try{d=new OfflineAudioContext(1,1,/voices|neigh|shops|friends/.test(n)?22050:STEREO[n]?32000:44100)}catch(e){}return this.b[n]=await d.decodeAudioData(b)}catch(e){console.warn('son absent',n);return null}})()}
  enter(mode){this.mode=mode;if(!this.c)return;const want={term:['foley','market','street','escalator','showers','voices','neighbours','shops','friends','board','vent','jet'],fly:['jet','whine','vent','cabine'],tower:['jet','cabine'],home:[]}[mode]||[];
    (async()=>{for(const n of want)await this.load(n)})();
    for(const k in this.loops)this.set(k,0,1,0,.25);this.wet.gain.setTargetAtTime(mode==='term'?.5:mode==='tower'?.10:.02,this.c.currentTime,.2)}
  // boucle continue : volume, vitesse, panoramique ; créée à la première demande
  set(n,vol,rate=1,pan=0,k=.12,cut=16000,send=0){const c=this.c;if(!c)return;let l=this.loops[n];const src=n.replace(/\d$/,'')in STEREO||this.b[n]?n:n.replace(/_.*/,'');
    if(!l){if(vol<=0||!this.b[src])return;const s=c.createBufferSource();s.buffer=this.b[src];s.loop=true;if(/market|terrace|showers/.test(src)){s.loopStart=.3;s.loopEnd=s.buffer.duration-.35}const g=this.g(0,this.world),p=c.createStereoPanner(),f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=cut;const e=this.g(0,this.hall);s.connect(f);f.connect(p);p.connect(g);p.connect(e);s.start(0,Math.random()*s.buffer.duration*.8);l=this.loops[n]={s,g,p,f,e}}
    const t=c.currentTime;l.g.gain.setTargetAtTime(vol,t,k);l.e.gain.setTargetAtTime(vol*send,t,k);l.s.playbackRate.setTargetAtTime(rate,t,k);l.p.pan.setTargetAtTime(clamp(pan,-1,1),t,k);l.f.frequency.setTargetAtTime(cut,t,k)}
  place(x,z,y){const dx=x-this.ear.x,dz=z-this.ear.z,dy=(y??this.ear.y)-this.ear.y,d=Math.hypot(dx,dz,dy*1.6);return{d,pan:clamp((dx*Math.cos(this.ear.yaw)+dz*Math.sin(this.ear.yaw))/Math.max(1.6,d),-1,1)*.85}}
  play(n,start,dur,{vol=.5,x,z,y,rate=1,to,send=.25,far=14,actor,when=0}={}){const c=this.c,b=this.b[n];if(!c||!b||c.state!=='running')return null;let pan=0,lp=17000;if(x!==undefined){const q=this.place(x,z,y);if(q.d>far)return null;pan=q.pan;vol*=1/(1+.22*q.d)*(1-q.d/far);lp=17000/(1+q.d*.22)}
    const s=c.createBufferSource();s.buffer=b;s.playbackRate.value=rate;const e=c.createGain(),p=c.createStereoPanner(),f=c.createBiquadFilter();f.frequency.value=lp;p.pan.value=pan;s.connect(f);f.connect(e);e.connect(p);p.connect(to||this.world);const w=this.g(send,this.hall);p.connect(w);
    const t=c.currentTime+when,end=t+dur/rate;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(vol,t+.006);e.gain.setValueAtTime(vol,Math.max(t+.007,end-.03));e.gain.linearRampToValueAtTime(0,end);if(actor){const m=mouth(b,start,dur,c,t);actor.mouth=m;s.onended=()=>{if(actor.mouth===m)actor.mouth=null;p.disconnect();w.disconnect()}}else s.onended=()=>{p.disconnect();w.disconnect()};s.start(t,start,dur);return{s,e,end}}
  fx(n,o={}){const q=this.fxi?.[n];return q&&this.play('fx',q[0],q[1],{vol:.5,send:.2,...o})}
  step(run,o={}){const i=Math.floor(Math.random()*7);this.play('foley',i*.42,.40,{vol:run?.7:.5,rate:(run?1.12:1.02)+Math.random()*.1,send:.35,...o})}
  /** Une phrase, ou plusieurs à la suite, avec la voix enregistrée. */
  async say(text,bus='coach',kind='g'){
    if(!this.c||!this.on)return;await this.ready;if(!this.vi||!this.vb)return;const turn=this.turn=(this.turn||0)+1;
    const parts=(Array.isArray(text)?text:text.split(/(?<=[.!?…])\s+/)).map(t=>[t,this.vi[kind+':'+key(t)]||this.vi['g:'+key(t)]]);for(const[t,q]of parts)if(!q&&/[a-zà-ÿ]{2}/i.test(t))miss.add(t);
    const list=parts.map(p=>p[1]).filter(Boolean);if(!list.length)return;
    if(this.line){const t=this.c.currentTime;for(const l of this.line){l.e.gain.cancelScheduledValues(t);l.e.gain.setTargetAtTime(0,t,.03);try{l.s.stop(t+.15)}catch(e){}}this.line=null}
    const bufs=await Promise.all(list.map(([o,l])=>this.c.decodeAudioData(this.vb.slice(o,o+l)).catch(()=>null)));if(turn!==this.turn)return;
    let t=this.c.currentTime+.05;const line=[];if(bus==='radio'){this.fx('squelch',{vol:.35,to:this.out,send:0});t+=.12}
    for(const b of bufs){if(!b)continue;const s=this.c.createBufferSource();s.buffer=b;const e=this.g(bus==='pa'?.85:bus==='radio'?.8:.95,bus==='pa'?this.pa:bus==='radio'?this.radio:this.near);s.connect(e);s.start(t);line.push({s,e});t+=b.duration+(bus==='radio'?-.02:bus==='pa'?.18:.02)}
    this.line=line;this.until=t;if(bus==='radio')this.fx('squelch',{vol:.28,to:this.out,send:0,when:t-this.c.currentTime});
    const n=this.c.currentTime;this.duck.gain.cancelScheduledValues(n);this.duck.gain.setTargetAtTime(.45,n,.08);this.duck.gain.setTargetAtTime(1,t,.35)}
  busy(){return this.c&&this.c.currentTime<(this.until||0)}
  announce(list){if(!this.c||!this.on||this.busy())return;this.fx('chime',{vol:.34,to:this.pa,send:0});const k=this.turn;setTimeout(()=>{if(this.turn===k&&this.mode==='term')this.say(list,'pa','a')},2100)}
}
// ouverture de la mâchoire et largeur des lèvres, tirées de l'enregistrement (repris de Casablanca by bicycle)
function mouth(buffer,start,duration,clock,when){const hz=50,src=buffer.getChannelData(0),rate=buffer.sampleRate,first=Math.round(start*rate),end=Math.min(src.length,first+Math.round(duration*rate)),n=Math.ceil(duration*hz),jaw=new Float32Array(n+3),lips=new Float32Array(n+3),a=1-Math.exp(-2*Math.PI*510/rate),b=1-Math.exp(-2*Math.PI*1900/rate);let peak=.015,low=0,mid=0;
  for(let i=1;i<=n;i++){const from=first+Math.round((i-1)*rate/hz),to=Math.min(end,first+Math.round(i*rate/hz));let p=0,l=0,h=0;for(let j=from;j<to;j++){const x=src[j];low+=a*(x-low);mid+=b*(x-mid);p+=x*x;l+=low*low;h+=(x-mid)*(x-mid)}const br=h/(p+1e-8);lips[i]=clamp(1.42-2.36*l/(p+1e-8)+br,-1,1);jaw[i]=Math.sqrt(p/Math.max(1,to-from))*(1-Math.min(.83,br*1.95));peak=Math.max(peak,jaw[i])}
  for(let i=1;i<=n;i++){const o=Math.sqrt(clamp((jaw[i]/peak-.042)*1.6,0,1));lips[i]*=Math.min(1,o*2);jaw[i]=o}
  const get=(v,lead)=>{const g=clock.currentTime-when;if(g<0||g>=duration)return 0;const f=g*hz+.5+lead,i=Math.floor(f),t=f-i;return((v[i-1]||0)*(1-t)+v[i]*(2-t)+v[i+1]*(1+t)+(v[i+2]||0)*t)*.25},m=()=>get(jaw,0);m.width=()=>get(lips,.45);return m}
export const SON=new Son();
