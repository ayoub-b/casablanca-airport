import * as THREE from './vendor/three.module.js';
import {loadPerson,Crowd} from './people/people.js';
import {child} from './people/child.js';
import {SON,miss} from './son.js';


const CASTN={karim:26,youssef:26,driss:26,hassan:16,nadia:26,salma:20,khadija:16,imane:24};
async function loadCast(){const crowds={},todo=[...Object.keys(CASTN),'amine','lina'];let n=0;const note=document.getElementById('note');
  const one=async k=>{try{let p;if(k==='amine')p=child(await loadPerson('karim'),{name:'amine'});else if(k==='lina')p=child(await loadPerson('nadia'),{name:'lina',tall:.98});else{p=await loadPerson(k);p.pull=[.30,.76*p.height/1.8,.27]}crowds[k]=new Crowd(p,CASTN[k]||6)}catch(e){console.error('personnage',k,e)}note.textContent='Les voyageurs arrivent… '+(++n)+' sur '+todo.length};
  const q=todo.slice();await Promise.all([0,1,2].map(async()=>{while(q.length)await one(q.shift())}));if(!crowds.amine)throw new Error('personnage principal absent');window.CAST={crowds}}
{

const $=i=>document.getElementById(i), T=THREE;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, D=Math.PI/180, TAU=Math.PI*2;
const damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
const wrap=a=>{a=(a+Math.PI)%TAU;return (a<0?a+TAU:a)-Math.PI};
let seed=7;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const pick=a=>a[Math.floor(rnd()*a.length)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const store={get(k,d){try{return JSON.parse(localStorage.getItem('cmn-'+k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem('cmn-'+k,JSON.stringify(v))}catch(e){}}};

/* ───────── Repère du monde ─────────
   Mètres. L'axe -z suit la piste vers Casablanca (cap 344°), +x part vers le terminal.
   Pistes, distance et direction de la ville : calculées sur les coordonnées GPS publiées.
   Terminal, parkings et tour : simplifiés pour le jeu. */
const RW={A:{x:0,n:'35 droite',k:'#e0532f'},B:{x:-379,n:'35 gauche',k:'#2f7de0'}}, HALF=1858;
const HALL={x0:520,x1:572,z0:-66,z1:66,h:13};
const TOWER={x:612,z:-150,eye:42};
const MOSQUE={x:3365,z:-26806};
const coast=x=>-26750-.12*(x-3365)+230*Math.sin(x*.0011)+110*Math.sin(x*.0031+1)-330*Math.exp(-(((x-3365)/420)**2));

/* ───────── Son et voix ───────── */
let snd=store.get('son',true);SON.on=snd;
const audio=()=>SON.start(),speak=t=>SON.say(t);
const good=()=>SON.fx('good',{vol:.34}),bad=()=>SON.fx('bad',{vol:.4}),click=()=>SON.fx('tick',{vol:.4,send:0}),screech=()=>SON.fx('touch',{vol:.8,send:0});
let sayTxt='',sayUntil=0;
function tell(t,cls='',hold=0,voice=true){
  if(t===sayTxt)return;
  if(!hold&&(performance.now()<sayUntil||SON.busy()&&sayTxt&&cls!=='no'))return;
  sayTxt=t;sayUntil=hold?performance.now()+hold*1000:0;
  $('say').textContent=t;$('say').className=cls;if(voice)speak(t);
}

/* ───────── Passeport ───────── */
const STAMPS=[['valise','Valise envoyée','#b91f2e'],['securite','Contrôle passé','#0f8f8c'],['tableau','Tableau lu','#6a3fa0'],['the','Thé à la menthe','#2c7a3f'],['chat','Chat trouvé','#c46a12'],['cigogne','Cigogne saluée','#2566b0'],['tour','6 avions sans erreur','#b91f2e'],['mosquee','Mosquée survolée','#0f8f8c'],['pose','Premier atterrissage','#6a3fa0'],['jouet','Jouet choisi','#c46a12'],['parfum','Parfum essayé','#a33a78'],['escalator','Escalator pris','#2566b0'],['burger','Burger dévoré','#2c7a3f'],['glace','Glace à deux boules','#a33a78'],['toboggan','Toboggan !','#c46a12'],['voiturette','Tour en voiturette','#2566b0']];
const got=new Set(store.get('tampons',[]));
function drawPass(){
  $('nPass').textContent=got.size+'/'+STAMPS.length;
  $('passTxt').textContent=got.size===STAMPS.length?'Bravo, tous les tampons sont là !':'Il reste '+(STAMPS.length-got.size)+' tampon'+(got.size===STAMPS.length-1?'':'s')+' à gagner.';
  $('stamps').innerHTML=STAMPS.map(([id,n,k],i)=>`<li class="${got.has(id)?'on':''}" style="--k:${k};--r:${(i*37%23)-11}deg">${n}</li>`).join('');
}
function stamp(id){if(got.has(id))return false;got.add(id);store.set('tampons',[...got]);drawPass();good();return true}
drawPass();

/* ───────── Peinture ───────── */
const COLS=['#b91f2e','#e8622a','#f2b61c','#1f8a4c','#0f8f8c','#2566b0','#6a3fa0','#d6408a','#201b2b'];
const EMB={
  cigogne(c){c.beginPath();c.moveTo(-.42,.1);c.quadraticCurveTo(-.1,-.02,.05,-.02);c.quadraticCurveTo(-.02,-.36,-.3,-.44);c.quadraticCurveTo(.18,-.46,.24,-.04);c.quadraticCurveTo(.34,-.1,.36,-.2);c.quadraticCurveTo(.4,-.29,.48,-.22);c.lineTo(.62,-.16);c.lineTo(.47,-.14);c.quadraticCurveTo(.44,.14,.12,.17);c.lineTo(-.12,.17);c.lineTo(-.5,.38);c.lineTo(-.46,.32);c.lineTo(-.24,.16);c.closePath();c.fill()},
  etoile(c){c.beginPath();for(let i=0;i<10;i++){const r=i%2?.2:.48,a=i*Math.PI/5-Math.PI/2;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.fill()},
  soleil(c){c.beginPath();c.arc(0,0,.24,0,TAU);c.fill();c.lineWidth=.07;for(let i=0;i<12;i++){const a=i*TAU/12;c.beginPath();c.moveTo(Math.cos(a)*.31,Math.sin(a)*.31);c.lineTo(Math.cos(a)*.46,Math.sin(a)*.46);c.stroke()}},
  montagne(c){c.beginPath();c.moveTo(-.5,.34);c.lineTo(-.14,-.34);c.lineTo(.08,.04);c.lineTo(.2,-.12);c.lineTo(.5,.34);c.closePath();c.fill()},
  vague(c){c.lineWidth=.11;c.lineCap='round';for(let j=-1;j<2;j++){c.beginPath();for(let i=0;i<=24;i++){const x=-.44+i*.88/24;c.lineTo(x,j*.24+Math.sin(i*TAU/12)*.075)}c.stroke()}},
  chat(c){c.beginPath();c.moveTo(-.36,-.42);c.lineTo(-.12,-.24);c.lineTo(.12,-.24);c.lineTo(.36,-.42);c.lineTo(.36,.06);c.quadraticCurveTo(.3,.36,0,.38);c.quadraticCurveTo(-.3,.36,-.36,.06);c.closePath();c.fill();c.globalCompositeOperation='destination-out';for(const s of[-1,1]){c.beginPath();c.ellipse(s*.15,.02,.045,.08,0,0,TAU);c.fill()}c.globalCompositeOperation='source-over'}
};
function emblem(ctx,name,x,y,s,col='#fff'){
  const o=document.createElement('canvas');o.width=o.height=Math.ceil(s*1.3);const c=o.getContext('2d');
  c.translate(o.width/2,o.height/2);c.scale(s,s);c.fillStyle=c.strokeStyle=col;(EMB[name]||EMB.etoile)(c);ctx.drawImage(o,x-o.width/2,y-o.height/2);
}
let my=Object.assign({name:'Air Cigogne',tail:'#b91f2e',band:'#0f8f8c',em:'cigogne'},store.get('livree',{}));
const FLEET=[['Fennec','#e8622a','#f2b61c','soleil'],['Dauphin','#2566b0','#0f8f8c','vague'],['Argane','#1f8a4c','#f2b61c','etoile'],['Sirocco','#6a3fa0','#d6408a','montagne']].map(a=>({name:a[0],tail:a[1],band:a[2],em:a[3]}));

if(!T){$('note').textContent="La 3D n'a pas pu se charger. Vérifie la connexion, puis recharge la page."}
else{
/* ───────── Rendu ───────── */
let R;
try{R=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'})}catch(e){$('note').textContent="Ce navigateur n'arrive pas à démarrer la 3D. Essaie avec un autre navigateur ou un autre appareil."}
if(R)loadCast().then(()=>(document.fonts&&document.fonts.load?Promise.race([Promise.all([document.fonts.load('700 40px "Barlow Semi Condensed"'),document.fonts.load('700 40px Cairo','مطار')]),new Promise(r=>setTimeout(r,2500))]).catch(()=>{}):Promise.resolve()).then(()=>setTimeout(()=>{try{main()}catch(e){console.error(e);$('note').textContent="Le jeu n'a pas pu démarrer sur cet appareil. Recharge la page."}},30)));

function main(){
let PR=Math.min(devicePixelRatio||1,2);R.setPixelRatio(PR);
R.toneMapping=T.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
const S=new T.Scene(),cam=new T.PerspectiveCamera(55,1,.5,70000);cam.rotation.order='YXZ';S.add(cam);
const hemi=new T.HemisphereLight(),sun=new T.DirectionalLight();S.add(hemi,sun,sun.target);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.06;
S.fog=new T.Fog(0xffffff,2500,33000);
const U={night:{value:0},time:{value:0}};
const col=h=>new T.Color(h);

/* ciel */
const skyU={top:{value:col('#3f86c9')},hor:{value:col('#dfeaf0')},glow:{value:col('#fff0cc')},sun:{value:new T.Vector3(0,1,0)},night:U.night};
const sky=new T.Mesh(new T.SphereGeometry(1000,32,20),new T.ShaderMaterial({side:T.BackSide,depthTest:false,depthWrite:false,uniforms:skyU,
 vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform vec3 top,hor,glow,sun;uniform float night;varying vec3 v;
 float h(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.71)))*43758.54);}
 void main(){vec3 d=normalize(v);float y=max(d.y,0.);vec3 c=mix(hor,top,1.-exp(-y*4.2));
 float s=max(dot(d,sun),0.);c+=glow*(pow(s,9.)*.28+pow(s,90.)*.35)+glow*smoothstep(.9993,.9997,s)*3.*(1.-night*.75);
 vec3 g=floor(d*380.);float st=step(.9988,h(g))*smoothstep(.02,.3,d.y);c+=st*smoothstep(.4,1.,night)*h(g+3.);
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}));
sky.renderOrder=-20;sky.frustumCulled=false;S.add(sky);

/* géométrie fusionnée : un seul dessin par lot */
class Batch{
  constructor(){this.p=[];this.n=[];this.c=[];this.m=new T.Matrix4();this.q=new T.Quaternion()}
  add(g,x,y,z,color,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){
    const m=this.m.compose(new T.Vector3(x,y,z),this.q.setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(sx,sy,sz));
    const h=(g.index?g.toNonIndexed():g.clone()).applyMatrix4(m),k=col(color),a=h.attributes;
    for(let i=0;i<a.position.count;i++){this.p.push(a.position.getX(i),a.position.getY(i),a.position.getZ(i));this.n.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i));this.c.push(k.r,k.g,k.b)}
    return this}
  box(x,y,z,w,h,d,c,ry=0,rx=0,rz=0){return this.add(BOX,x,y+h/2,z,c,rx,ry,rz,w,h,d)}
  cyl(x,y,z,r1,r2,h,c,seg=12,rx=0,rz=0,ry=0){return this.add(new T.CylinderGeometry(r1,r2,h,seg),x,y+h/2,z,c,rx,ry,rz)}
  ball(x,y,z,r,c,sx=1,sy=1,sz=1,w=12){return this.add(new T.SphereGeometry(r,w,Math.ceil(w*.7)),x,y,z,c,0,0,0,sx,sy,sz)}
  quad(x0,z0,x1,z1,c){const k=col(c);for(const[x,z]of[[x0,z0],[x0,z1],[x1,z1],[x0,z0],[x1,z1],[x1,z0]]){this.p.push(x,0,z);this.n.push(0,1,0);this.c.push(k.r,k.g,k.b)}return this}
  poly(pts,c){const k=col(c);for(let i=1;i<pts.length-1;i++)for(const q of[pts[0],pts[i+1],pts[i]]){this.p.push(q[0],0,q[1]);this.n.push(0,1,0);this.c.push(k.r,k.g,k.b)}return this}
  path(pts,w,c){for(let i=0;i<pts.length-1;i++){const[a,b]=[pts[i],pts[i+1]],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=-dz/l*w/2,nz=dx/l*w/2;
    this.p.push(a[0]+nx,0,a[1]+nz,a[0]-nx,0,a[1]-nz,b[0]-nx,0,b[1]-nz,a[0]+nx,0,a[1]+nz,b[0]-nx,0,b[1]-nz,b[0]+nx,0,b[1]+nz);const k=col(c);for(let j=0;j<6;j++){this.n.push(0,1,0);this.c.push(k.r,k.g,k.b)}}return this}
  geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));return g}
  mesh(mat=VC,cast=true){const m=new T.Mesh(this.geo(),mat);m.castShadow=cast;m.receiveShadow=true;return m}
}
const BOX=new T.BoxGeometry(1,1,1),VC=new T.MeshLambertMaterial({vertexColors:true});
const GN=`float h2(vec2 p){p=fract(p*vec2(.1031,.1173));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.55+ns(p*2.1+7.)*.28+ns(p*4.3+3.)*.17;}`;
const FLAT=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,depthTest:false,depthWrite:false});
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const tex=(c,rep)=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep[0],rep[1])}return t};
const F='"Barlow Semi Condensed","Arial Narrow",Arial,sans-serif',FA='Cairo,Tahoma,sans-serif';

FLAT.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=(modelMatrix*vec4(position,1.)).xz;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vP;'+GN).replace('#include <color_fragment>','#include <color_fragment>\nfloat px=max(length(dFdx(vP)),length(dFdy(vP)));diffuseColor.rgb*=.8+.3*fb(vP*.09)+.12*fb(vP*vec2(.9,.07));diffuseColor.rgb*=1.+(ns(vP*9.)-.5)*.3*(1.-smoothstep(.03,.16,px));')};
/* sol, champs, ville et océan dans un seul matériau */
const groundMat=new T.MeshLambertMaterial({depthTest:false,depthWrite:false});
groundMat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{uN:U.night,uT:U.time});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=(modelMatrix*vec4(position,1.)).xz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
  varying vec2 vP;uniform float uN,uT;
  float h2(vec2 p){p=fract(p*vec2(.1031,.1173));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}
  float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
  float cst(float x){float e=(x-3365.)/420.;return -26750.-.12*(x-3365.)+230.*sin(x*.0011)+110.*sin(x*.0031+1.)-330.*exp(-e*e);}`)
  .replace('#include <color_fragment>',`
  vec2 p=vP;float px=max(length(dFdx(p)),length(dFdy(p)));
  vec2 r=mat2(.94,.34,-.34,.94)*p;vec2 sz=vec2(330.,190.);float row=floor(r.y/sz.y);r.x+=h2(vec2(row,3.))*330.;
  vec2 id=vec2(floor(r.x/sz.x),row);vec2 f=fract(r/sz)*sz;float h=h2(id+17.);
  vec3 c=h<.3?vec3(.47,.36,.15):h<.55?vec3(.33,.34,.11):h<.75?vec3(.55,.42,.2):h<.88?vec3(.2,.28,.08):vec3(.38,.23,.12);
  c*=.86+.28*h2(id+5.);
  float rw=sin((h>.5?f.x:f.y)*1.3)*.5+.5;c*=1.-.16*rw*(1.-smoothstep(.6,2.6,px));
  float ed=min(min(f.x,sz.x-f.x),min(f.y,sz.y-f.y));c=mix(c*.72,c,smoothstep(2.,5.+px,ed));
  c*=.9+.2*ns(p*.004);
  float ap=smoothstep(60.,0.,max(abs(p.x-90.)-930.,abs(p.y)-2650.));
  vec3 gr=mix(vec3(.30,.31,.115),vec3(.43,.36,.16),ns(p*.011))*(.88+.2*ns(p*.13)*(1.-smoothstep(1.,8.,px)));
  c=mix(c,gr,ap);
  float sh=cst(p.x)-p.y;
  float town=smoothstep(7600.,5200.,length(vec2((p.x-4000.)*.72,(p.y+25200.)*1.15)));
  vec2 g=fract(p/vec2(96.,84.))*vec2(96.,84.);float st=1.-smoothstep(6.,8.+px,min(g.x,g.y));
  vec3 tc=mix(vec3(.52,.47,.40),vec3(.2,.2,.21),st*(1.-smoothstep(20.,90.,px)));
  c=mix(c,tc,town);
  c=mix(c,vec3(.72,.58,.38),smoothstep(-70.,-30.,sh));
  float w=ns(p*.02+uT*.25)*.5+ns(p*.07-uT*.35)*.5*(1.-smoothstep(6.,30.,px));
  vec3 sea=mix(vec3(.02,.17,.22),vec3(.008,.07,.14),smoothstep(0.,2600.,sh))*(.8+.45*w);
  float fo=smoothstep(12.,0.,abs(sh-18.-14.*sin(uT*.5+p.x*.01)))+.7*smoothstep(9.,0.,abs(sh-70.-10.*sin(uT*.4+p.x*.014)));
  sea=mix(sea,vec3(.85),clamp(fo,0.,1.)*.85);
  c=mix(c,sea,step(0.,sh));
  diffuseColor.rgb=c;
  float lit=town*step(sh,0.)*uN;`)
  .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.62,.28)*lit*(.05+.22*st);');
};
const ground=new T.Mesh(new T.PlaneGeometry(150000,150000,1,1).rotateX(-Math.PI/2),groundMat);
ground.renderOrder=-10;ground.receiveShadow=true;ground.frustumCulled=false;S.add(ground);

/* pistes, voies, parking : peints dans l'ordre, sans conflit de profondeur */
const TX='#5b5a5e',fl=new Batch();
fl.path([[640,900],[760,300],[760,-900],[1500,-4200],[2600,-14000],[3300,-21000],[3700,-25300]],22,'#4c4b50').path([[640,900],[760,300],[760,-900],[1500,-4200],[2600,-14000],[3300,-21000],[3700,-25300]],1,'#d9c98d');
fl.quad(572,-280,700,280,'#77747a');
fl.quad(245,-300,522,300,'#8b8987');
for(let z=-300;z<300;z+=30)fl.quad(245,z,522,z+.35,'#7a7877');for(let x=275;x<520;x+=30)fl.quad(x,-300,x+.35,300,'#7a7877');
const roads=[[[180,-2250],[180,2300]],[[-190,-2250],[-190,2300]],[[-190,-2250],[180,-2250]],[[-190,2300],[180,2300]],[[0,-650],[180,-650]],[[-379,-650],[-190,-650]],[[0,-1840],[180,-1840]],[[0,1800],[180,1800]],[[-379,1800],[-190,1800]],[[-379,-1840],[-190,-1840]],[[180,-420],[300,-300]],[[300,300],[180,480]],[[180,0],[300,0]],[[0,560],[180,560]],[[-379,560],[-190,560]]];
for(const r of roads)fl.path(r,24,TX);
for(const r of roads)fl.path(r,.7,'#e2b62f');
fl.path([[300,-300],[300,300]],.7,'#e2b62f');
for(const k in RW){const x=RW[k].x;
  fl.quad(x-30,-HALF-60,x+30,HALF+60,'#4a494d');fl.quad(x-22.5,-HALF,x+22.5,HALF,'#38373b');
  fl.quad(x-9,700,x+9,1650,'#2f2e31');fl.quad(x-9,-1650,x+9,-900,'#2f2e31');
  for(const s of[-1,1]){fl.quad(x+s*21.5-.45,-HALF,x+s*21.5+.45,HALF,'#eee');
    const e=s*HALF;for(let i=0;i<12;i++){const a=x-20+i*3.6+(i>5?1.8:0);fl.quad(a,Math.min(e-s*6,e-s*36),a+1.8,Math.max(e-s*6,e-s*36),'#f2f2f2')}
    for(const q of[-1,1]){fl.quad(x+q*8-3,Math.min(e-s*400,e-s*460),x+q*8+3,Math.max(e-s*400,e-s*460),'#f2f2f2');for(const dd of[150,300,600])fl.quad(x+q*10-2,Math.min(e-s*dd,e-s*(dd+22)),x+q*10+2,Math.max(e-s*dd,e-s*(dd+22)),'#dedede')}}
  for(let z=-HALF+130;z<HALF-130;z+=50)fl.quad(x-.45,z,x+.45,z+30,'#eee');
}
for(const x of[105,-290])for(const z of[1800])for(let i=0;i<4;i++)fl.quad(x+i*1.1,z-12,x+i*1.1+.4,z+12,'#e2b62f');
const STANDS=[-225,-170,-115,-60,0,60,115,170,225];
for(const z of STANDS){fl.quad(300,z-.35,505,z+.35,'#e2b62f');fl.quad(462,z-20,463,z+20,'#c8392f');fl.quad(462,z-20,515,z-19.4,'#c8392f');fl.quad(462,z+19.4,515,z+20,'#c8392f')}
const flats=fl.mesh(FLAT,false);flats.renderOrder=-9;flats.frustumCulled=false;S.add(flats);
function paintNum(t,x,z,ry){const m=new T.Mesh(new T.PlaneGeometry(18,18).rotateX(-Math.PI/2),new T.MeshLambertMaterial({alphaTest:.5,depthTest:false,depthWrite:false,map:tex(canvas(256,256,(c,w,h)=>{c.fillStyle='#f2f2f2';c.textAlign='center';c.font='700 150px '+F;c.fillText(t.slice(0,2),w/2,118);c.fillText(t[2],w/2,244)}))}));m.position.set(x,0,z);m.rotation.y=ry;m.renderOrder=-8;S.add(m)}
paintNum('35R',0,HALF-54,0);paintNum('35L',-379,HALF-54,0);paintNum('17L',0,-HALF+54,Math.PI);paintNum('17R',-379,-HALF+54,Math.PI);

/* lumières */
const lp=[],lc=[];const lamp=(x,y,z,c,s=1)=>{lp.push(x,y,z);const k=col(c);lc.push(k.r*s,k.g*s,k.b*s)};
for(const k in RW){const x=RW[k].x;for(let z=-HALF;z<=HALF;z+=60)for(const s of[-1,1])lamp(x+s*25,.6,z,'#fff2cf');
  for(let i=0;i<=8;i++){lamp(x-22+i*5.5,.6,HALF+3,'#3dff7a',1.3);lamp(x-22+i*5.5,.6,-HALF-3,'#3dff7a',1.3)}
  for(const s of[-1,1])for(let d=60;d<=780;d+=60){lamp(x,1.5,s*(HALF+d),'#fff',1.3);if(d===300)for(let i=-3;i<4;i++)lamp(x+i*4,1.5,s*(HALF+d),'#fff')}}
for(let z=-2200;z<2300;z+=70)for(const x of[166,194])lamp(x,.5,z,'#3d7bff',.9);
for(let i=0;i<700;i++){const x=4000+(rnd()+rnd()-1)*7500,z=coast(x)+80+rnd()*rnd()*6500;lamp(x,9,z,'#ffb765',.8)}
for(const z of STANDS)lamp(519,17,z+27,'#ffe2b0',2.2);
const papi=[];for(const s of[1,-1])for(let i=0;i<4;i++){papi.push([lp.length/3,s,i]);lamp(-s*(30+i*9),1,s*(HALF-320),'#fff',1.8)}
const lampG=new T.BufferGeometry();lampG.setAttribute('position',new T.Float32BufferAttribute(lp,3));lampG.setAttribute('color',new T.Float32BufferAttribute(lc,3));
const lampU={k:{value:1},pr:{value:PR}};
const lamps=new T.Points(lampG,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:lampU,vertexColors:true,
 vertexShader:'uniform float pr;varying vec3 vC;varying float vF;void main(){vC=color;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(1500./-m.z,1.6,15.)*pr;vF=exp(m.z*.00009);gl_Position=projectionMatrix*m;}',
 fragmentShader:'uniform float k;varying vec3 vC;varying float vF;void main(){float d=length(gl_PointCoord-.5)*2.;float a=max(0.,1.-d);gl_FragColor=vec4(vC*(a*a*1.6+step(d,.35)*.6)*k*vF,1.);}'}));
lamps.frustumCulled=false;S.add(lamps);
function setPapi(px,py,pz){for(const[i,s,j]of papi){const d=(pz-s*(HALF-320))*s,a=d>50?Math.atan2(py,d)/D:3,w=a>3.5-j*.33;lampG.attributes.color.setXYZ(i,w?1.8:2.2,w?1.8:.1,w?1.7:.08)}lampG.attributes.color.needsUpdate=true}

const far=[],trees=[];
/* matériau à fenêtres pour la ville */
const cityMat=new T.MeshLambertMaterial();
cityMat.onBeforeCompile=s=>{s.uniforms.uN=U.night;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW,vM;').replace('#include <begin_vertex>','#include <begin_vertex>\nvec4 wp=vec4(position,1.);\n#ifdef USE_INSTANCING\nwp=instanceMatrix*wp;\n#endif\nvW=(modelMatrix*wp).xyz;vM=normal;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW,vM;uniform float uN;float hh(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}')
  .replace('#include <color_fragment>',`#include <color_fragment>
  float sd=step(abs(vM.y),.5);vec2 q=vec2(abs(vM.x)>.5?vW.z:vW.x,vW.y)/vec2(4.4,3.5);vec2 f=fract(q);float fw=max(fwidth(q.x),fwidth(q.y));float fd=1.-smoothstep(.3,1.,fw);
  float wn=step(.24,f.x)*step(f.x,.76)*step(.28,f.y)*step(f.y,.82)*sd*fd;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.1,.16,.2),wn*.72);diffuseColor.rgb*=mix(1.,.86,sd*(1.-fd));`)
  .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.66,.3)*uN*(wn*step(.5,hh(floor(q)))*.9+sd*(1.-fd)*.2);')};
{
  const N=9000,im=new T.InstancedMesh(new T.BoxGeometry(1,1,1).translate(0,.5,0),cityMat,N),m=new T.Matrix4();let n=0;
  const pal=['#f7f3ea','#f1e9da','#fbf8f2','#e9dcc6','#f4e4d2','#e4e6e4'].map(col);
  const put=(x,z,w,d,h)=>{if(n>=N||z<coast(x)+75||Math.hypot(x-MOSQUE.x,z-MOSQUE.z)<330||Math.abs(x-3700)<70&&z>-25400||Math.hypot(x-4550,z+24650)<110)return;m.makeScale(w,h,d);m.setPosition(x,0,z);im.setMatrixAt(n,m);im.setColorAt(n,pick(pal));n++};
  const bl=[];for(let i=-60;i<130;i++)for(let j=-325;j<-215;j++){const x=i*96,z=j*84,q=Math.hypot((x-4300)*.8,(z+25100)*1.1);if(q<6000&&z>coast(x)-60)bl.push([q+rnd()*900,x,z])}
  bl.sort((a,b)=>a[0]-b[0]);
  for(const[q,x,z]of bl){if(rnd()<clamp((q-1800)/9000,0,.5))continue;const near=Math.exp(-q/1300);
    if(q<2300)for(let a=0;a<3;a++)for(let b=0;b<2;b++)put(x+22+a*28,z+26+b*38,24,30+rnd()*5,12+rnd()*13+near*rnd()*rnd()*85);
    else for(let b=0;b<2;b++)put(x+50+(rnd()-.5)*14,z+26+b*38,44+rnd()*30,24+rnd()*8,9+rnd()*rnd()*24)}
  im.count=n;im.frustumCulled=false;S.add(im);
  const v=new T.InstancedMesh(im.geometry,cityMat,320);
  for(let i=0;i<320;i++){const t=pick([[2100,900],[1500,2900],[-1900,-3500],[2700,-6500],[-2600,3400],[800,-11500],[3400,-15500]]);m.makeScale(9+rnd()*9,5+rnd()*8,9+rnd()*9);m.setPosition(t[0]+(rnd()+rnd()-1)*520,0,t[1]+(rnd()+rnd()-1)*420);v.setMatrixAt(i,m);v.setColorAt(i,pick(pal))}
  v.frustumCulled=false;S.add(v);far.push(im,v);
  const b=new Batch(),W='#efe3cd',G='#2f8f74',G2='#1d6d59',mx=MOSQUE.x,mz=MOSQUE.z;
  b.box(mx,0,mz+20,250,6,330,'#d9ccb4').box(mx,6,mz+40,100,42,200,W).box(mx,48,mz+40,104,3,204,G);
  b.add(new T.CylinderGeometry(0,46,16,4),mx,59,mz+40,G2,0,Math.PI/4,0,1.05,1,2.1);
  for(let i=-4;i<5;i++)for(const s of[-1,1])b.box(mx+s*50.5,8,mz+40+i*21,1.5,28,11,'#c9b591').box(mx+s*51,10,mz+40+i*21,1.5,22,7,G);
  b.box(mx,6,mz-82,30,162,30,W);for(const[y,h]of[[60,10],[100,16],[132,30]])b.box(mx,y,mz-82,30.8,h,30.8,G).box(mx,y+h*.25,mz-82,31.2,h*.5,31.2,W);
  b.box(mx,168,mz-82,33,4,33,G2).box(mx,172,mz-82,16,24,16,W).box(mx,178,mz-82,16.6,12,16.600,G).add(new T.CylinderGeometry(0,12,12,4),mx,202,mz-82,G2,0,Math.PI/4);
  b.ball(mx,211,mz-82,3.4,'#e3b341').ball(mx,217,mz-82,2.4,'#e3b341').ball(mx,221.5,mz-82,1.6,'#e3b341');
  for(const s of[-1,1])b.box(4550+s*48,0,-24650,34,112,34,'#e6eef0').box(4550+s*48,112,-24650,20,6,20,'#c4d2d6');
  const q=b.mesh();q.frustumCulled=false;S.add(q);far.push(q);
}

/* arbres et palmiers */
function scatter(geo,pts,smin,smax){const im=new T.InstancedMesh(geo,VC,pts.length),o=new T.Object3D();pts.forEach((p,i)=>{o.position.set(p[0],0,p[1]);o.rotation.y=rnd()*TAU;o.scale.setScalar(smin+rnd()*(smax-smin));o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.castShadow=true;im.receiveShadow=true;im.frustumCulled=false;S.add(im);trees.push(im);return im}
const treeG=new Batch().cyl(0,0,0,.25,.4,2.6,'#6b4a30',6).ball(0,4,0,2.300,'#5d7a35',1,.85,1,8).ball(1.2,3.4,.6,1.6,'#6c8a3e',1,.8,1,7).ball(-1.1,3.3,-.7,1.5,'#4f6c2e',1,.8,1,7).geo();
const pb=new Batch();for(let i=0;i<7;i++)pb.cyl(Math.sin(i*.28)*.5,i*1.15,0,.26,.33,1.2,i%2?'#8a6543':'#7b5838',7);
for(let i=0;i<11;i++){const a=i*TAU/11,l=2.600;for(let j=0;j<3;j++){const r=.7+j*1.25,dr=[.1,-.25,-1][j];pb.add(BOX,.5+Math.cos(a)*r,8.300+dr,Math.sin(a)*r,j?'#4f7d33':'#5d8f3b',0,-a,[.25,-.4,-.85][j],1.4,.07,[.7,.62,.34][j])}}
const palmG=pb.geo();
{const t=[];while(t.length<650){const x=-1800+rnd()*4600,z=-4200+rnd()*8400;if(x>-760&&x<900&&Math.abs(z)<2720)continue;if(Math.abs(x)<420&&Math.abs(z)<6000&&Math.abs(x+190)<330)continue;t.push([x,z])}scatter(treeG,t,.9,1.9);
 const p=[];for(let z=-270;z<=270;z+=18)p.push([582,z+6],[694,z]);for(let i=0;i<60;i++){const x=1500+i*110;p.push([x,coast(x)+48])}scatter(palmG,p.filter(q=>Math.hypot(q[0]-TOWER.x,q[1]-TOWER.z)>14&&!(q[0]<600&&Math.abs(q[1])<9)),.9,1.25)}

/* nuages : images douces tournées vers la caméra */
const cloU={tex:{value:null},lit:{value:col('#fff')},shd:{value:col('#9fb0c4')},fogC:{value:S.fog.color}};
{cloU.tex.value=tex(canvas(1024,512,c=>{for(let k=0;k<2;k++)for(let i=0;i<230;i++){const a=rnd()*TAU,q=Math.pow(rnd(),.7),px=k*512+256+Math.cos(a)*q*185,u=1-Math.abs(px-k*512-256)/215,py=330-rnd()*u*190*(.5+.5*Math.sin(px*.021+k*2)),r=(22+rnd()*46)*(.45+.55*u),l=Math.round(255-clamp((py-190)/170,0,1)*150),g=c.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,`rgba(${l},${l},${l},.34)`);g.addColorStop(1,`rgba(${l},${l},${l},0)`);c.fillStyle=g;c.fillRect(px-r,py-r,2*r,2*r)}}));cloU.tex.value.colorSpace=T.NoColorSpace;
 const n=90,g=new T.PlaneGeometry(1,1),im=new T.InstancedMesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:cloU,
  vertexShader:'varying vec2 vU;varying float vD;void main(){vec4 c=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);float w=length(instanceMatrix[0].xyz),h=length(instanceMatrix[1].xyz);vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);vec3 f=normalize(-c.xyz);vec3 r=normalize(cross(up,f));c.xyz+=r*position.x*w+cross(f,r)*position.y*h;vU=vec2(uv.x*.5+(instanceMatrix[2].x>0.?.5:0.),uv.y);vD=-c.z;gl_Position=projectionMatrix*c;}',
  fragmentShader:'uniform sampler2D tex;uniform vec3 lit,shd,fogC;varying vec2 vU;varying float vD;void main(){vec4 t=texture2D(tex,vU);if(t.a<.01)discard;vec3 c=mix(shd,lit,smoothstep(.3,.95,t.r));c=mix(c,fogC,smoothstep(6000.,34000.,vD)*.85);gl_FragColor=vec4(c,smoothstep(.02,.75,t.a)*smoothstep(80.,700.,vD)*.96);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}),n),m=new T.Matrix4();
 for(let i=0;i<n;i++){const w=1100+rnd()*2100;m.makeScale(w,w*.5,1);m.elements[8]=rnd()<.5?1e-4:-1e-4;m.setPosition((rnd()-.5)*46000,1500+rnd()*1300,14000-rnd()*60000);im.setMatrixAt(i,m)}im.frustumCulled=false;im.renderOrder=3;S.add(im)}

/* ───────── Avions ───────── */
const SEC=[[0,.05,-.45],[.35,.55,-.4],[1.1,1.02,-.29],[2.3,1.45,-.15],[3.8,1.75,-.04],[5.6,1.9,0],[12,1.9,0],[26,1.9,0],[29,1.74,.17],[32,1.38,.48],[35,.92,.84],[38,.43,1.15],[39.5,.1,1.3]],LEN=39.5,FY=3.300;
const fusG=(()=>{const p=[],n=[],uv=[],ix=[],K=14;for(const side of[-1,1]){const b=p.length/3;SEC.forEach(([s,r,y],i)=>{const a=SEC[Math.max(i-1,0)],c=SEC[Math.min(i+1,SEC.length-1)],dr=(c[1]-a[1])/(c[0]-a[0]);for(let k=0;k<=K;k++){const t=k/K*Math.PI;p.push(side*Math.sin(t)*r,FY+y+Math.cos(t)*r,s-19);const l=Math.hypot(1,dr);n.push(side*Math.sin(t)/l,Math.cos(t)/l,-dr/l);const u=s/LEN;uv.push(side<0?u:1-u,(side<0?.5:0)+.5*(1-k/K))}});
  for(let i=0;i<SEC.length-1;i++)for(let k=0;k<K;k++){const a=b+i*(K+1)+k,c=a+K+1;side>0?ix.push(a,c,a+1,a+1,c,c+1):ix.push(a,a+1,c,a+1,c+1,c)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);return g})();
function foil(a,b,vert){ // a,b : [écart, hauteur, bord d'attaque z, corde, épaisseur]
  const sec=q=>{const t=q[4];return[[0,0],[.28,t],[1,0],[.28,-t]].map(([u,h])=>vert?[h,q[1],q[2]+u*q[3]]:[q[0],q[1]+h,q[2]+u*q[3]])},A=sec(a),B=sec(b),p=[],uv=[];
  const tri=(...v)=>v.forEach(q=>{p.push(...q);uv.push((q[2]-11)/9.5,(q[1]-4.6)/7.2)});
  for(let i=0;i<4;i++){const j=(i+1)%4;tri(A[i],B[i],A[j]);tri(A[j],B[i],B[j])}tri(B[0],B[3],B[1]);tri(B[1],B[3],B[2]);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g}
const finG=foil([0,4.700,10.6,8,.3],[0,11.4,17.2,2.900,.12],true);
const wb=new Batch(),WG='#dfe3e8';
for(const s of[-1,1]){
  wb.add(foil([s*1.1,2.25,-5.6,8.600,.52],[s*6,2.6,-2.200,5,.34]),0,0,0,WG).add(foil([s*6,2.6,-2.2,5,.34],[s*17,3.500,4,1.700,.12]),0,0,0,WG).add(foil([s*17,3.5,4,1.7,.12],[s*17.7,6,6,.8,.06]),0,0,0,WG);
  wb.add(foil([s*.4,4.1,14.6,4.2,.22],[s*6.800,4.700,18.2,1.6,.08]),0,0,0,WG);
  const e=[[1,-6.900],[1.17,-6.700],[1.24,-5.8],[1.18,-4],[.85,-2.300],[.55,-1.4]].map(q=>new T.Vector2(q[0],q[1]));
  wb.add(new T.LatheGeometry(e,20).rotateX(Math.PI/2),s*5.4,1.55,0,'#f4f5f7').add(new T.CircleGeometry(1.03,20).rotateY(Math.PI),s*5.4,1.55,-6.6,'#23232a').add(new T.ConeGeometry(.34,.8,10).rotateX(-Math.PI/2),s*5.4,1.55,-6.8,'#eee').add(new T.ConeGeometry(.5,1.4,12).rotateX(Math.PI/2),s*5.4,1.55,-1.1,'#55555c');
  wb.box(s*5.4,2.2,-4.3,.3,.8,4.4,'#cfd4da');
}
for(const s of[-1,1]){
  for(const[x,y,z]of[[3.400,2.050,1.400],[8.300,2.480,2.500],[12.300,2.900,3.900]])wb.add(new T.SphereGeometry(1,10,8).scale(.2,.24,1.5),s*x,y,z,'#eceff2');
  for(let i=0;i<20;i++){const a=i*TAU/20;wb.add(BOX,s*5.4+Math.cos(a)*.66,1.55+Math.sin(a)*.66,-6.480,'#7d838b',0,0,a,.72,.1,.05)}
  wb.add(new T.TorusGeometry(1.080,.09,8,26),s*5.4,1.55,-6.850,'#d9dde2');
  for(const x of[7.500,11,14])wb.add(BOX,s*x,2.72+(x-7.5)*.11,lerp(-.6,3.400,(x-6)/11)+lerp(3.900,1.400,(x-6)/11),'#aeb5bd',0,s*-.32,s*.09,2.700,.015,.045);
  wb.add(new T.SphereGeometry(1,8,6).scale(.16,.12,.5),s*1.900,2.600,-5,'#fff7dd')}
wb.box(0,5.1,-4,.05,.45,.5,'#dfe3e8').box(0,5.15,3,.05,.4,.45,'#dfe3e8').add(new T.SphereGeometry(1,12,8).scale(1.250,.62,5.500),0,1.680,-1,'#d5d9de');
const wingG=wb.geo();
const gb=new Batch();for(const[x,z,r]of[[-2.700,2.2,.56],[2.7,2.2,.56],[0,-13.6,.38]]){gb.cyl(x,r,z,.13,.13,2.100,'#b9bec5',8);for(const s of[-1,1])gb.cyl(x+s*.34,r-.14,z,r,r,.28,'#232327',14,0,Math.PI/2)}
const gearG=gb.geo();
const lG=new T.SphereGeometry(.17,6,5),mRed=new T.MeshBasicMaterial({color:'#ff3322'}),mGrn=new T.MeshBasicMaterial({color:'#22ff66'}),mWht=new T.MeshBasicMaterial({color:'#ffffff'});
const wingM=new T.MeshStandardMaterial({vertexColors:true,roughness:.3,metalness:.12,side:T.DoubleSide}),gearM=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
const winGlow=(()=>tex(canvas(1024,256,(c,w,h)=>{c.fillStyle='#000';c.fillRect(0,0,w,h);c.fillStyle='#ffd9a0';for(const o of[0,128])for(let i=0;i<48;i++){const x=(6.4+i*.55)/LEN*w;c.fillRect(o?w-x-6:x,o+50,6,10)}})))();
function liveryMats(L){
  const W=2048,H=640;
  const side=(c,mir)=>{const X=s=>s/LEN*W,h=H/2;c.fillStyle='#fbfbf9';c.fillRect(0,0,W,h);
    c.save();if(mir){c.translate(W,0);c.scale(-1,1)}
    c.fillStyle='#d5d9de';c.fillRect(0,h*.76,W,h*.24);
    c.fillStyle=L.band;c.beginPath();c.moveTo(X(1.6),h*.6);c.bezierCurveTo(X(9),h*.57,X(20),h*.66,X(39.5),h*.2);c.lineTo(X(39.5),h*.62);c.bezierCurveTo(X(24),h*.77,X(9),h*.68,X(1.6),h*.66);c.fill();
    c.fillStyle=L.tail;c.beginPath();c.moveTo(X(25),0);c.quadraticCurveTo(X(31),h*.05,X(33.5),h);c.lineTo(W,h);c.lineTo(W,0);c.fill();
    c.fillStyle='#20303c';for(let i=0;i<48;i++){const x=X(6.4+i*.55);if(x>X(31))break;c.beginPath();c.roundRect?c.roundRect(x,h*.4,13,24,6):c.rect(x,h*.4,13,24);c.fill()}
    c.strokeStyle='#9aa3ad';c.lineWidth=3;for(const s of[4.700,28.6])c.strokeRect(X(s),h*.32,48,h*.36);
    c.fillStyle='#17222c';c.beginPath();c.moveTo(X(1.55),h*.33);c.lineTo(X(2.75),h*.12);c.lineTo(X(3.7),h*.16);c.lineTo(X(3.6),h*.36);c.lineTo(X(1.7),h*.42);c.fill();
    c.strokeStyle='#fbfbf9';c.lineWidth=5;c.beginPath();c.moveTo(X(2.7),h*.08);c.lineTo(X(2.65),h*.45);c.stroke();
    c.restore();
    c.fillStyle=L.tail;c.font='700 86px '+F;c.textBaseline='alphabetic';c.textAlign=mir?'right':'left';c.fillText(L.name,mir?W-X(7):X(7),h*.345,X(17))};
  const cv=canvas(W,H,c=>{side(c,false);c.save();c.translate(0,H/2);side(c,true);c.restore()});
  const fin=canvas(256,256,(c,w,h)=>{c.fillStyle=L.tail;c.fillRect(0,0,w,h);c.fillStyle=L.band;c.beginPath();c.moveTo(0,h);c.lineTo(w*.2,h*.8);c.lineTo(w,h*.86);c.lineTo(w,h);c.fill();emblem(c,L.em,w*.63,h*.56,104)});
  return{f:new T.MeshStandardMaterial({map:tex(cv),roughness:.3,metalness:0,emissive:'#ffffff',emissiveMap:winGlow,emissiveIntensity:0}),t:new T.MeshStandardMaterial({map:tex(fin),roughness:.35,side:T.DoubleSide})}
}
const mats=FLEET.map(liveryMats);let myMats=liveryMats(my);
function makePlane(m){const g=new T.Group();g.rotation.order='YXZ';const add=(ge,ma)=>{const q=new T.Mesh(ge,ma);q.castShadow=q.receiveShadow=true;g.add(q);return q};
  g.userData={f:add(fusG,m.f),t:add(finG,m.t),w:add(wingG,wingM),gear:add(gearG,gearM)};
  for(const[x,y,z,ma]of[[-17.6,6,6.3,mRed],[17.6,6,6.3,mGrn],[0,5.3,-2,mRed]]){const q=new T.Mesh(lG,ma);q.position.set(x,y,z);g.add(q);g.userData.bc=q}
  S.add(g);return g}
const ME=makePlane(myMats);
function repaint(){for(const k of['f','t']){myMats[k].map.dispose();myMats[k].dispose()}myMats=liveryMats(my);ME.userData.f.material=myMats.f;ME.userData.t.material=myMats.t;myMats.f.emissiveIntensity=U.night.value*.9;store.set('livree',my)}
function parkMe(){ME.position.set(486,0,0);ME.rotation.set(0,-Math.PI/2,0);ME.visible=true;ME.userData.gear.visible=true}

/* ───────── Bâtiments ───────── */
const LIT=new T.MeshStandardMaterial({color:'#ffffff',map:tex(canvas(256,256,(c,w,h)=>{c.fillStyle='#f3ebdc';c.fillRect(0,0,w,h);for(let i=0;i<2;i++){const x=i*128+64;c.fillStyle='#d9c9ab';arch(c,x,232,52,190);c.fillStyle='#3c7186';arch(c,x,232,44,178);c.fillStyle='#5d97aa';c.fillRect(x-44,150,88,5);c.fillRect(x-2.500,70,5,162)}c.fillStyle='#0f8f8c';c.fillRect(0,8,w,14);c.fillStyle='#fff';for(let i=0;i<16;i++){c.save();c.translate(i*16+8,15);c.rotate(Math.PI/4);c.fillRect(-3.5,-3.5,7,7);c.restore()}}),[1,1]),roughness:.6,emissive:'#ffb765',emissiveIntensity:0});
function arch(c,x,y,r,h){c.beginPath();c.moveTo(x-r,y);c.lineTo(x-r,y-h+r*1.1);c.quadraticCurveTo(x-r,y-h+r*.15,x,y-h);c.quadraticCurveTo(x+r,y-h+r*.15,x+r,y-h+r*1.1);c.lineTo(x+r,y);c.closePath();c.fill()}
function facade(x,z,w,d,h){const g=new T.BoxGeometry(w,h,d).translate(x,h/2,z),uv=g.attributes.uv,n=g.attributes.normal;for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*Math.round((Math.abs(n.getX(i))>.5?d:w)/14));for(let i=0;i<uv.count;i++)if(Math.abs(n.getY(i))>.5)uv.setXY(i,.01,.99);const m=new T.Mesh(g,LIT);m.castShadow=m.receiveShadow=true;S.add(m);return m}
facade(546,-163.500,52,194,HALL.h);facade(546,163.500,52,194,HALL.h);
const out=new Batch();
for(const s of[-1,1])out.box(546,HALL.h,s*163.500,56,1,194,'#f7f2e8').box(546,HALL.h+1,s*163.500,30,2.4,176,'#ddd2be');
for(const z of STANDS){ // passerelles
  out.box(511,3.100,z-13,20,3,3.2,'#e7e9ec').box(501.500,3.1,z-8,3.400,3,11,'#e7e9ec').box(501.5,3.9,z-8,3.500,1.1,9,'#48758a').box(511,3.9,z-13,16,1.1,3.3,'#48758a').box(501.500,0,z-12,1,3.2,1,'#8d9298').box(518,0,z-13,1.6,3.2,1.6,'#8d9298');
  out.cyl(519,0,z+27,.25,.4,17,'#c9ccd0',8).box(518,16.600,z+27,3,.5,1.6,'#e7e9ec');
}
const truck=(x,z,c,l,ry)=>{const a=Math.cos(ry),b=-Math.sin(ry);out.box(x,.6,z,l,2.1,2.3,c,ry).box(x+a*(l/2+1),.6,z+b*(l/2+1),1.9,1.7,2.2,'#f4f4f4',ry).box(x+a*(l/2+1.4),1.4,z+b*(l/2+1.4),1.3,.8,2.300,'#2d4350',ry);for(const s of[-.32,.45])for(const q of[-1,1])out.cyl(x+a*l*s-b*q*1,.1,z+b*l*s+a*q*1,.5,.5,.4,'#222',10,Math.PI/2,0,0)};
truck(480,24,'#f2b61c',6,0);truck(450,-33,'#0f8f8c',8,Math.PI/2);truck(478,86,'#e8622a',6,0);truck(470,-140,'#f2b61c',6,0);truck(440,142,'#2566b0',7,1.500);
for(let i=0;i<4;i++){out.box(492-i*4,.7,22,3.2,.3,1.7,'#55585e').cyl(492-i*4,.2,22,.3,.3,1.6,'#222',8,Math.PI/2);for(let j=0;j<3;j++)out.box(491-i*4+j,1,21.8+(j%2)*.4,.8,.8+.3*(j%2),1.1,pick(COLS))}
for(let i=0;i<70;i++)if(i%9!==4)out.box(626+(i%14)*4.6,.35,44+Math.floor(i/14)*34,2,1,4.300,pick(['#fff','#d9dce0','#b91f2e','#2566b0','#33333a','#e3c26b'])).box(626+(i%14)*4.6,1.3,44+Math.floor(i/14)*34+.2,1.8,.7,2.400,'#26343d');
{const x=TOWER.x,z=TOWER.z;out.cyl(x,0,z,3.700,5.200,36,'#f3ebdc',10);for(const y of[8,15,22,29])out.cyl(x,y,z,4.62-y*.024,4.66-y*.024,1.5,'#0f8f8c',10);out.cyl(x,34.6,z,8,4,3.4,'#e4d8c2',10)}
for(let i=0;i<3;i++)out.box(640-i*2,0,-420-i*95,90,20,80,'#e9e4da').add(new T.CylinderGeometry(40,40,90,20,1,false,0,Math.PI).rotateZ(Math.PI/2),640-i*2,20,-420-i*95,'#b9c4c9',-Math.PI/2+Math.PI/2,0,0,1,.3,1).box(594-i*2,0,-420-i*95,1,16,64,'#7d929c');
S.add(out.mesh());
const cabX=new T.Group();{const b=new Batch(),x=TOWER.x,z=TOWER.z;b.cyl(x,44.2,z,8.8,8.800,1.2,'#f7f2e8',10).cyl(x,45.4,z,4,6,1.6,'#e4d8c2',10).cyl(x,47,z,.12,.2,9,'#c8392f',6).ball(x+1.5,48.4,z,1.200,'#fff');cabX.add(b.mesh());
  const g=new T.Mesh(new T.CylinderGeometry(8.4,7.6,6.2,10,1,true),new T.MeshStandardMaterial({color:'#3f7f92',roughness:.08,metalness:.4}));g.position.set(x,41.1,z);cabX.add(g);S.add(cabX)}
/* cabine vue de l'intérieur */
const cabIn=new T.Group();{const b=new Batch(),x=TOWER.x,z=TOWER.z;for(let i=0;i<10;i++){const a=(i+.5)*TAU/10;b.box(x+Math.cos(a)*7,39,z+Math.sin(a)*7,.22,7,.22,'#e8e2d6',-a)}
  for(let i=0;i<20;i++){const a=i*TAU/20;b.box(x+Math.cos(a)*6.4,38.3,z+Math.sin(a)*6.4,1.5,.35,2.2,'#d8c7a6',-a).box(x+Math.cos(a)*7.1,45.6,z+Math.sin(a)*7.1,1,.7,2.300,'#f1ebdf',-a);if(i%2)b.box(x+Math.cos(a)*6.2,38.65,z+Math.sin(a)*6.2,.12,.62,1.1,'#26343d',-a).box(x+Math.cos(a)*6.12,38.72,z+Math.sin(a)*6.12,.05,.48,.95,'#3fd0a8',-a)}cabIn.add(b.mesh(VC,false));cabIn.visible=false;S.add(cabIn)}
/* cigogne sur son mât */
{const b=new Batch(),x=513,z=33;b.cyl(x,0,z,.16,.24,7.2,'#c9ccd0',8).cyl(x,7.1,z,1.2,.7,.7,'#7d5b38',10).cyl(x,7.6,z,1.3,1.200,.25,'#94703f',10);
 for(const s of[-.13,.13])b.cyl(x,7.8,z+s,.035,.035,1,'#d8452b',5);b.ball(x,9.2,z,.52,'#fff',1.35,.85,.8).ball(x-.62,9.15,z,.36,'#25222b',1.3,.55,.8).cyl(x+.62,9.35,z,.1,.17,.95,'#fff',7,0,-.35).ball(x+.8,10.300,z,.2,'#fff').cyl(x+1.2,10.24,z,.0,.055,.75,'#d8452b',6,0,-1.65);S.add(b.mesh())}

/* ───────── Matières réalistes ───────── */

/* une seule matière : rugosité, métal, lumière propre et grain (1 bois, 2 pierre, 3 tissu, 4 métal brossé, 5 petits carreaux) par sommet */
const UB=new T.MeshStandardMaterial({vertexColors:true});
UB.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 pb;varying vec4 vB;varying vec3 vQ,vO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvB=pb;vQ=(modelMatrix*vec4(position,1.)).xyz;vO=normal;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vB;varying vec3 vQ,vO;'+GN).replace('#include <color_fragment>',`#include <color_fragment>
  float kd=floor(vB.w+.5);vec3 ao=abs(vO);vec2 uu=ao.y>.6?vQ.xz:ao.x>.6?vQ.zy:vQ.xy;float px=max(length(dFdx(uu)),length(dFdy(uu)));float dt=1.-smoothstep(.01,.06,px),rg=0.;
  if(kd==1.){float a=ns(vec2(uu.x*1.1,uu.y*17.))*.6+ns(vec2(uu.x*4.,uu.y*60.))*.4*dt+.2*(1.-dt);diffuseColor.rgb*=.74+.5*a;rg=.14*a;float pl=fract(uu.y/.3);diffuseColor.rgb*=1.-.4*dt*smoothstep(.03,.0,min(pl,1.-pl));}
  else if(kd==2.){float n=fb(uu*1.3);float v=abs(sin((uu.x*.8+uu.y)*1.6+n*8.));diffuseColor.rgb*=mix(.86,1.02,smoothstep(0.,.3,v))*(.94+.1*n);}
  else if(kd==3.){diffuseColor.rgb*=.84+.26*mix(.5,ns(uu*190.),dt)+.08*ns(uu*9.);}
  else if(kd==4.){float a=ns(vec2(uu.x*3.,uu.y*210.));diffuseColor.rgb*=.9+.18*mix(.5,a,dt);rg=.16*a;}
  else if(kd==5.){vec2 q=uu/.13,i=floor(q),f=fract(q);float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y));float g=smoothstep(.03,.03+px*7.7+.03,e);diffuseColor.rgb=mix(diffuseColor.rgb*(.82+.36*mix(.5,h2(i),1.-smoothstep(.04,.14,px))),vec3(.72,.68,.6),(1.-g)*(1.-smoothstep(.02,.09,px)));}`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(vB.x+rg,.04,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=vB.y;')
  .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vB.z;')};
const RB=new T.BoxGeometry(1,1,1,3,3,3);
class Mb extends Batch{
  constructor(){super();this.b=[];this.M=[.6,0,0,0]}
  set(r,m=0,g=0,k=0){this.M=[r,m,g,k];return this}
  add(g,...a){const n0=this.p.length/3;super.add(g,...a);const n=this.p.length/3;for(let i=n0;i<n;i++)this.b.push(...this.M);return this}
  /* boîte aux arêtes arrondies */
  rb(x,y,z,w,h,d,c,r=.04,ry=0,rx=0,rz=0){const g=RB.clone(),p=g.attributes.position,n=g.attributes.normal,H=[w/2,h/2,d/2];r=Math.min(r,...H)*.999;const v=new T.Vector3();
    for(let i=0;i<p.count;i++){const q=[p.getX(i),p.getY(i),p.getZ(i)].map((t,k)=>Math.abs(t)>.4?Math.sign(t)*H[k]:Math.sign(t)*(H[k]-r)),c0=q.map((t,k)=>clamp(t,-H[k]+r,H[k]-r));v.set(q[0]-c0[0],q[1]-c0[1],q[2]-c0[2]);if(v.lengthSq()<1e-9)v.set(n.getX(i),n.getY(i),n.getZ(i));v.normalize();n.setXYZ(i,v.x,v.y,v.z);p.setXYZ(i,c0[0]+v.x*r,c0[1]+v.y*r,c0[2]+v.z*r)}
    return this.add(g,x,y+h/2,z,c,rx,ry,rz)}
  lathe(x,y,z,pts,c,seg=18,s=1){return this.add(new T.LatheGeometry(pts.map(q=>new T.Vector2(q[0]*s,q[1]*s)),seg),x,y,z,c)}
  bar(a,b2,r,c,seg=6){const A=new T.Vector3(...a),B=new T.Vector3(...b2),l=A.distanceTo(B),g=new T.CylinderGeometry(r,r,l,seg);const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),B.clone().sub(A).normalize());g.applyQuaternion(q);A.add(B).multiplyScalar(.5);return this.add(g,A.x,A.y,A.z,c)}
  geo(){const g=super.geo();g.setAttribute('pb',new T.Float32BufferAttribute(this.b,4));return g}
  mesh(mat=UB,cast=true){return super.mesh(mat,cast)}
}
/* toutes les images (enseignes, écrans, affiches) dans une seule texture */
const AT={W:2048,H:4096,y:0,sh:[],p:[],uv:[],c:null};AT.c=canvas(AT.W,AT.H,()=>{});
function pic(pw,ph,draw,x,y,z,w,h,ry=0,rx=0){
  let q=AT.sh.filter(s=>s.h>=ph&&s.h<=ph*1.5+20&&s.x+pw<=AT.W).sort((a,b)=>a.h-b.h)[0];if(!q){q={x:0,y:AT.y,h:ph};AT.sh.push(q);AT.y+=ph+4}AT.x=q.x;AT.Y=q.y;q.x+=pw+4;const c=AT.c.getContext('2d');c.save();c.beginPath();c.rect(AT.x,AT.Y,pw,ph);c.clip();c.translate(AT.x,AT.Y);c.textBaseline='middle';draw(c,pw,ph);c.restore();
  const u0=(AT.x+.5)/AT.W,u1=(AT.x+pw-.5)/AT.W,v1=1-(AT.Y+.5)/AT.H,v0=1-(AT.Y+ph-.5)/AT.H;
  const R0={u0,u1,v0,v1};put(R0,x,y,z,w,h,ry,rx);return R0}
function put(r,x,y,z,w,h,ry=0,rx=0){const e=new T.Euler(rx,ry,0,'YXZ'),q=[[-w/2,h/2,r.u0,r.v1],[-w/2,-h/2,r.u0,r.v0],[w/2,-h/2,r.u1,r.v0],[-w/2,h/2,r.u0,r.v1],[w/2,-h/2,r.u1,r.v0],[w/2,h/2,r.u1,r.v1]];for(const[a,b,u,v]of q){const t=new T.Vector3(a,b,0).applyEuler(e);AT.p.push(t.x+x,t.y+y,t.z+z);AT.uv.push(u,v)}}
const txt=(c,t,x,y,f,k='#fff',al='center',mw)=>{c.fillStyle=k;c.font=f;c.textAlign=al;c.direction=/[\u0600-\u06ff]/.test(t)?'rtl':'ltr';mw?c.fillText(t,x,y,mw):c.fillText(t,x,y)};

const hall=new T.Group();S.add(hall);
/* ───────── Personnages : corps réels de « Casablanca by bicycle » ───────── */
const CROWD=window.CAST.crowds,FR=new T.Frustum(),FM=new T.Matrix4(),FS=new T.Sphere(new T.Vector3(),1.3);
const CLOTH=['#cfc7b4','#6d2f24','#2f4a70','#b08a34','#4c6446','#26282e','#8c4656','#e2dccf','#59487a','#9a5530','#7f97a8','#38605c','#efece4','#a5382c','#d2a679','#31543a'].map(col);
const WOMEN=['khadija','nadia','salma','imane'];
const actors=[];const mat4=new T.Matrix4(),QY=new T.Quaternion(),VY=new T.Vector3(0,1,0),V1=new T.Vector3(),V2=new T.Vector3();
let faceN=0;
function actor(b,o={}){faceN++;const q={b,x:0,y:0,z:0,h:0,size:.95+rnd()*.08,ph:rnd(),still:0,pose:0,color:pick(CLOTH),face:1+(faceN*7)%24,who:faceN,look:0,gaze:0,mouth:null,wake:rnd(),f:WOMEN.includes(b)||b==='lina',...o};actors.push(q);return q}
for(const k in CROWD)hall.add(...CROWD[k].meshes);
/* position d'une main (ou d'un autre os) dans l'animation en cours */
const bm=new T.Matrix4(),b2=new T.Matrix4();
function boneRow(C,row,i,m){const o=(row*C.B+i)*12,d=C.data;return m.set(d[o],d[o+1],d[o+2],d[o+3],d[o+4],d[o+5],d[o+6],d[o+7],d[o+8],d[o+9],d[o+10],d[o+11],0,0,0,1)}
function boneOf(q,name,off=0){const C=CROWD[q.b],p=C.p,i=p.bones.indexOf(name),N=p.frames,f=(q.ph%1)*N,a=Math.floor(f),t=f-a;boneRow(C,off+a,i,bm);boneRow(C,off+(a+1)%N,i,b2);for(let k=0;k<16;k++)bm.elements[k]=lerp(bm.elements[k],b2.elements[k],t);if(q.still>0){boneRow(C,off+N+Math.round(q.pose),i,b2);for(let k=0;k<16;k++)bm.elements[k]=lerp(bm.elements[k],b2.elements[k],q.still)}return bm}
function handOf(q,off,out,reach=.05){const C=CROWD[q.b],p=C.p,n=C.handSide>0?'handR':'handR',J=p.joints[p.bones.indexOf(n)],E=p.joints[p.bones.indexOf('farmR')];V1.set(J[0]-E[0],J[1]-E[1],J[2]-E[2]).normalize().multiplyScalar(reach);out.set(J[0]+V1.x,J[1]+V1.y,J[2]+V1.z).applyMatrix4(boneOf(q,n,off)).multiplyScalar(q.size);return out}
const matOf=q=>mat4.compose(V2.set(q.x,q.y,q.z),QY.setFromAxisAngle(VY,-q.h),V1.set(q.size,q.size,q.size));
/* valises à roulettes, tirées par la main */
const bagG=new Mb().set(.35,.05,0,0).rb(0,.07,0,.4,.6,.24,'#fff',.05).set(.4,.3).box(-.1,.12,-.121,.02,.5,.01,'#999').box(0,.12,-.121,.02,.5,.01,'#999').box(.1,.12,-.121,.02,.5,.01,'#999').set(.25,.9).cyl(-.11,.66,.05,.009,.009,.38,'#cfd3d8',6).cyl(.11,.66,.05,.009,.009,.38,'#cfd3d8',6).set(.5).rb(0,1.02,.05,.27,.035,.035,'#333',.015).cyl(-.15,0,.07,.04,.04,.03,'#222',10,0,Math.PI/2).cyl(.15,0,.07,.04,.04,.03,'#222',10,0,Math.PI/2).geo();
const bags=new T.InstancedMesh(bagG,UB,40);bags.frustumCulled=false;bags.castShadow=bags.receiveShadow=true;bags.count=0;hall.add(bags);
const BC=['#2d3a4d','#8c3b4a','#3d5a4c','#c9a227','#6b6f78','#b5562f'].map(col),EU=new T.Euler(0,0,0,'YXZ');
function bagAt(q,k=1,floor=null){const C=CROWD[q.b],off=(q.run&&C.rigOffset?C.rigOffset:0)+C.rainOffset;handOf(q,off,V2,.03);const s=Math.sin(q.h),c=Math.cos(q.h),hx=q.x+V2.x*c-V2.z*s,hz=q.z+V2.x*s+V2.z*c,hy=q.y+V2.y,fy=floor??q.y,L=1.03*k,a=Math.acos(clamp((hy-fy)/L,.25,1));
  const d=Math.sin(a)*L,bx=hx-s*d,bz=hz+c*d;EU.set(-a,-q.h,0);mat4.compose(V1.set(bx,fy,bz),QY.setFromEuler(EU),V2.set(k,k,k));return mat4}
function drawCast(){for(const k in CROWD)CROWD[k].begin();let nb=0;const cx=cam.position.x,cy=cam.position.y,cz=cam.position.z,inn=mode==='term';
  for(const q of actors){if(q.hide)continue;const d=Math.hypot(q.x-cx,q.z-cz,(q.y-cy)*.6);if(inn){FS.center.set(q.x,q.y+.9,q.z);if(d>8&&(d>80||!FR.intersectsSphere(FS)))continue}
    const lod=q.lod??(d<6.5?0:d<15?1:d<34?2:3),C=CROWD[q.b];if(!C)continue;C.add(lod,matOf(q),q.ph,q.still,q.color,q.pose,!!q.bag,q,U.time.value);
    if(q.bag&&q!==ME2&&nb<40&&d<45){bags.setMatrixAt(nb,bagAt(q,.98));bags.setColorAt(nb,q.bagC);nb++}}
  if(ME2&&!ME2.hide&&H.bag&&H.ride!=='slide'&&H.ride!=='cart'){bags.setMatrixAt(nb,bagAt(ME2,.74,H.ride==='up'||H.ride==='dn'?Math.max(0,escY(H.x-Math.sin(H.h)*.5)):null));bags.setColorAt(nb,col('#b91f2e'));nb++}
  for(const k in CROWD)CROWD[k].end();bags.count=nb;bags.instanceMatrix.needsUpdate=true;if(bags.instanceColor)bags.instanceColor.needsUpdate=true}
let ME2=null;


/* ───────── Hall : deux niveaux ───────── */
const LV=6,MX=541,solids=[[],[]],tall=[[],[]];
const solid=(x,z,w,d,t,l=0)=>{const a=[x-w/2,x+w/2,z-d/2,z+d/2];solids[l].push(a);if(t)tall[l].push(a)};
const seats=[],stand=[],anim=[];
const roofY=x=>13+2.8*Math.sin(Math.PI*(x-520)/52);
const escY=x=>clamp((x-530.4)*Math.tan(30*D),0,LV);
const WOOD='#b98350',WOOD2='#8a5a34',STEEL='#c9cdd2',WHITE='#f3f0ea',DARK='#24232b',GOLD='#d2a24c';
const b=new Mb(),gl=new Mb();
const X0=HALL.x0,X1=HALL.x1,ZW=HALL.z1;
/* vitrage : tout le verre dans un lot transparent */
const pane=(x,y,z,w,h,d,c='#cfe8ec')=>gl.box(x,y,z,w,h,d,c);
const lampS=(x,y,z,w,h,d,c='#fff3dc',g=2.2)=>b.set(.5,0,g,0).box(x,y,z,w,h,d,c);
{ /* structure */
  b.set(.55,0,0,1);
  for(let z=-ZW+1.5;z<ZW;z+=3)for(let i=0;i<16;i++){const x0=X0+i*52/16,x1=x0+52/16,y0=roofY(x0),y1=roofY(x1);b.box((x0+x1)/2,(y0+y1)/2-.75,z,Math.hypot(x1-x0,y1-y0)+.03,.75,.16,WOOD,0,0,Math.atan2(y1-y0,x1-x0))}
  for(let i=0;i<16;i++){const x0=X0+i*52/16,x1=x0+52/16,y0=roofY(x0),y1=roofY(x1),a=Math.atan2(y1-y0,x1-x0),l=Math.hypot(x1-x0,y1-y0)+.03;b.set(.9,0,.1,0).box((x0+x1)/2,(y0+y1)/2+.02,0,l,.3,ZW*2,'#efe6d6',0,0,a);if(i%3===1)lampS((x0+x1)/2,(y0+y1)/2-.03,0,.35,.05,ZW*2-4,'#fff0d2',1.7)}
  /* mur-rideau ouest et est */
  for(const[x,s]of[[X0,1],[X1,-1]]){
    for(let z=-ZW;z<=ZW;z+=3){if(x===X1&&Math.abs(z)<4)continue;b.set(.35,.7,0,4).box(x+s*.12,0,z,.22,roofY(x)+.1,.07,'#e4e6e8')}
    for(const y of[.0,3.3,6.6,9.9])b.box(x+s*.12,y,0,.2,.1,ZW*2,'#dcdfe2');
    for(let z=-60;z<=60;z+=12){if(Math.abs(z)<2)continue;b.set(.4,.1,0,0).bar([x+s*1.2,0,z],[x+s*.5,roofY(x+s*.5)-.5,z],.17,WHITE,12).bar([x+s*1.2,.1,z],[x+s*5.5,roofY(x+s*5.500)-.7,z],.1,WHITE,10).bar([x+s*1.08,4,z],[x+s*.2,4,z],.05,STEEL,6);solid(x+s*1.2,z,.5,.5)}
    pane(x+s*.02,0,x===X1?-ZW/2-2:0,.03,roofY(x),x===X1?ZW-4:ZW*2);if(x===X1){pane(x-.02,0,ZW/2+2,.03,roofY(x),ZW-4);pane(x-.02,3.300,0,.03,9.700,8);pane(x-.05,0,-3,.03,3.200,2);pane(x-.05,0,3,.03,3.2,2);b.set(.3,.8,0,4).box(x-.1,3.2,0,.5,.35,8,'#8f959b')}}
  /* murs nord et sud : bois, zellige, affiches */
  for(const s of[-1,1]){const z=s*ZW;b.set(.6,0,0,1).box(546,2.2,z,52,14,.5,'#c79560').set(.22,0,.03,5).box(546,0,z-s*.05,52,2.2,.5,s<0?'#19637d':'#1b7a62').set(.35,.8,0,4).box(546,2.2,z-s*.12,52,.08,.5,GOLD);
    for(let x=523;x<572;x+=3.2)b.set(.6,0,0,1).box(x,2.3,z-s*.3,.12,12,.12,WOOD2)}
  /* cloison pierre entre le public et la salle d'embarquement */
  for(const s of[-1,1]){b.set(.5,0,.02,2).box(555.500,0,s*(ZW+7)/2,.5,12.500,ZW-7,'#e6dcc8');solid(555.5,s*(ZW+7)/2,.6,ZW-7,1);solid(555.5,s*(ZW+7)/2,.6,ZW-7,1,1);b.set(.22,0,.03,5).box(555.78,0,s*(ZW+7)/2,.06,1.2,ZW-7,'#19637d');b.set(.3,.85,0,4).box(555.8,1.2,s*(ZW+7)/2,.06,.05,ZW-7,GOLD);
    b.set(.35,.6,0,4).box(555.5,0,s*7.1,.8,4.300,.5,STEEL)}
  b.set(.5,0,.02,2).box(555.5,4.200,0,.5,8.300,14,'#e6dcc8');
  /* mezzanine */
  b.set(.7,0,.05,0).box(548.100,LV-.65,0,14.200,.6,100,'#f1ece2');for(let z=-48;z<=48;z+=4)for(const x of[543,545])b.set(.4,0,2.4,0).cyl(x,LV-.69,z,.11,.11,.04,'#fff1d6',12);
  for(const z of[-47,-27,-8,8,27,47]){b.set(.3,.05,0,2).cyl(542.3,0,z,.34,.34,LV-.6,'#efe7d8',20).set(.28,.9,0,4).cyl(542.3,0,z,.38,.38,.18,GOLD,20).cyl(542.3,LV-.8,z,.38,.38,.16,GOLD,20);solid(542.3,z,.8,.8)}
  /* garde-corps */
  const rail=(z0,z1)=>{const m=(z0+z1)/2,l=z1-z0;pane(MX+.15,LV,m,.03,1.08,l,'#d5eef0');b.set(.25,.9,0,4).box(MX+.15,LV+1.08,m,.08,.05,l,STEEL).box(MX+.15,LV-.05,m,.1,.12,l,STEEL)};
  rail(-50,-25.500);rail(-22.5,-15);rail(-13,12.300);rail(15.7,50);for(const s of[-1,1]){pane(548,LV,s*50,14,1.08,.03);b.set(.25,.9,0,4).box(548,LV+1.08,s*50,14,.05,.08,STEEL)}
}
/* bandeau lumineux défilant */
const ledT=tex(canvas(4096,64,(c,w,h)=>{c.fillStyle='#0d1a2b';c.fillRect(0,0,w,h);c.textBaseline='middle';const a=['Bienvenue à Casablanca','مرحبا بكم في الدار البيضاء','Bon voyage','سفر سعيد','Welcome'];let x=20;for(let j=0;j<2;j++)for(const t of a){const ar=/[\u0600-\u06ff]/.test(t);c.direction=ar?'rtl':'ltr';c.textAlign=ar?'right':'left';c.font='700 42px '+(ar?FA:F);const l=c.measureText(t).width;c.fillStyle=ar?'#ffd27a':'#7ff0e0';c.fillText(t,ar?x+l:x,32);x+=l+60;c.fillStyle='#ff6f59';c.save();c.translate(x-30,32);c.rotate(Math.PI/4);c.fillRect(-7,-7,14,14);c.restore();x+=20;if(x>w-520)break}}),[2.2,1]);
{const m=new T.Mesh(new T.PlaneGeometry(100,.56),new T.MeshBasicMaterial({map:ledT,toneMapped:false}));m.position.set(MX-.03,LV-.34,0);m.rotation.y=-Math.PI/2;hall.add(m);anim.push(dt=>{ledT.offset.x=(ledT.offset.x+dt*.012)%1})}

/* coques de boutiques, ouvertes vers -x */
function shell(z0,z1,l,xf,wall,floor,name,ar,bg,fg,open=5,opt={}){const y=l*LV+(l?.02:0),h=l?4.300:4.5,xb=555.2,cx=(xf+xb)/2,cz=(z0+z1)/2,w=xb-xf,d=z1-z0;
  for(const z of[z0,z1]){b.set(.6,0,.12,0).box(cx,y,z,w,h,.22,wall);solid(cx,z,w,.3,1,l)}
  b.set(...(opt.wm||[.6,0,.22,0])).box(xb-.05,y,cz,.12,h,d,wall);b.set(...floor[1]).box(cx,y,cz,w,.015,d,floor[0]);b.set(.8,0,.35,0).box(cx,y+h-.12,cz,w,.14,d,'#fbf7ef');
  for(let z=z0+1.5;z<z1;z+=2.6)for(let x=xf+1.3;x<xb;x+=2.8)b.set(.4,0,3,0).box(x,y+h-.15,z,1.1,.05,.18,'#fff4e0');
  b.set(.35,.2,0,0).rb(xf-.05,y+h-1.05,cz,.34,1.05,d,bg,.05);
  const sw=Math.min(d-1,8.500),sh=.82;pic(1000,Math.round(1000*sh/sw),(c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);txt(c,name,ar?40:W/2,H*.54,'700 '+Math.round(H*.72)+'px '+F,fg,ar?'left':'center',W*(ar?.64:.9));if(ar)txt(c,ar,W-40,H*.5,'700 '+Math.round(H*.6)+'px '+FA,fg,'right',W*.3)},xf-.235,y+h-.52,cz,sw,sh,-Math.PI/2);
  const g=(d-open)/2;for(const s of[-1,1]){const z=cz+s*(open/2+g/2);if(!opt.noglass){pane(xf,y,z,.03,h-1,g-.1);solid(xf,z,.2,g,0,l)}b.set(.3,.85,0,4).box(xf,y,cz+s*open/2,.09,h-1,.09,opt.trim||STEEL)}
  return{y,h,xb,cx,cz}}
const shelf=(x,y,z,w,h,d,c,n)=>{for(let i=0;i<=n;i++)b.rb(x,y+i*h/n,z,w,.05,d,c,.015)};
const stool=(x,y,z,c)=>{b.set(.3,.9,0,4).cyl(x,y,z,.03,.03,.66,STEEL,8).cyl(x,y,z,.2,.22,.03,STEEL,16).set(.6,0,0,3).cyl(x,y+.66,z,.19,.17,.08,c,16)};
const chair=(x,y,z,ry,c)=>{const s=Math.sin(ry),k=Math.cos(ry);b.set(.55,0,0,1).rb(x,y+.44,z,.44,.05,.44,c,.02,ry).rb(x+s*.2,y+.5,z+k*.2,.42,.46,.04,c,.02,ry);b.set(.3,.8,0,4);for(const[a,e]of[[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]])b.cyl(x+a*k+e*s,y,z-a*s+e*k,.015,.015,.45,'#3a3a40',6)};
const table=(x,y,z,c,r=.42,l=0)=>{b.set(.3,.8,0,4).cyl(x,y,z,.035,.035,.72,'#3a3a40',8).cyl(x,y,z,.24,.26,.025,'#3a3a40',16).set(.28,0,0,2).cyl(x,y+.72,z,r,r,.035,c,24);solid(x,z,r*1.7,r*1.7,0,l)};
const mug=(x,y,z,c='#fff')=>{b.set(.25).cyl(x,y,z,.075,.08,.012,c,14).cyl(x,y+.012,z,.045,.032,.07,c,14).set(.4).cyl(x,y+.074,z,.039,.039,.004,'#5b351c',12)};
const pendant=(x,y,z,c,top)=>{b.set(.4,.2,0,0).cyl(x,y+.3,z,.008,.008,top-y-.3,'#333',5).lathe(x,y,z,[[.2,0],[.19,.08],[.1,.22],[.03,.3],[0,.31]],c,20).set(.4,0,3.2,0).ball(x,y+.06,z,.075,'#ffdf9e')};

/* parfumerie */
{const s=shell(9,25,0,546.500,'#4a3340',['#2c2229',[.1,.1,.02,2]],"Fleur d'Oranger",'زهر البرتقال','#2a2028','#f0d49a',5.500,{trim:GOLD,wm:[.45,.1,.1,1]}),bot=['#f0b35a','#f3a7b6','#a9cfe6','#e8d7a0','#c9a7e0','#9fd8c2','#f7e3d0','#d96a5a'];
  const flask=(x,y,z,c,k=1)=>{const t=Math.floor(rnd()*3),w=(.085+rnd()*.045)*k,h=(.15+rnd()*.09)*k;b.set(.05,.05,.3,0);t===0?b.box(x,y,z,w,h,w*1.2,c):t===1?b.cyl(x,y,z,w*.6,w*.65,h,c,10):b.ball(x,y+h*.5,z,h*.5,c,.7,1,.9,8);b.set(.2,.95,.05,0).cyl(x,y+h*.98,z,.014*k,.014*k,.04*k,pick([GOLD,'#e6e6ea','#222']),8)};
  for(let i=0;i<5;i++){b.set(.2,.9,.1,4).box(554.85,.62+i*.52,17,.42,.035,15,GOLD);b.set(.4,0,2.4,0).box(555.05,.6+i*.52,17,.02,.02,15,'#ffe9c0');for(let z=9.700;z<24.300;z+=.22+rnd()*.06)flask(554.8+rnd()*.06,.655+i*.52,z,bot[(i*2+Math.floor(z/2.4))%8])}
  b.set(.25,.05,0,0).rb(554.8,0,17,.5,.6,15.200,'#33252d',.03);solid(554.8,17,.8,15.5,0);
  for(const z of[12,22]){b.set(.18,.05,.05,0).rb(550.300,0,z,1.4,.92,2.8,'#f3e9dd',.08).set(.2,.95,0,4).rb(550.3,.92,z,1.46,.03,2.86,GOLD,.012);solid(550.3,z,1.5,2.9);for(let i=0;i<34;i++)flask(549.8+(i%4)*.33,.95,z-1.2+Math.floor(i/4)*.3,pick(bot),1.25);b.set(.05,.95,.1,0).cyl(550.3,.95,z,.02,.02,.4,GOLD,8).add(new T.CylinderGeometry(.22,.22,.02,24).rotateZ(Math.PI/2),550.3,1.5,z,'#dfe9ee')}
  b.set(.2,.9,0,4).cyl(550.3,0,17,.9,1,.3,GOLD,32).set(.05,.05,.35,0).rb(550.3,.3,17,.5,1.35,1.05,'#f2a94e',.12).set(.05,.1,.12,0).rb(550.3,.42,17,.56,1.3,1.12,'#fbe6c4',.12).set(.18,.95,0,4).rb(550.3,1.72,17,.3,.35,.4,GOLD,.05).rb(550.3,1.63,17,.2,.12,.26,GOLD,.02);solid(550.3,17,1.9,1.9);
  pic(420,280,(c,w,h)=>{c.fillStyle='#fff7ea';c.fillRect(0,0,w,h);c.fillStyle='#d58a2a';txt(c,"Fleur",w/2,h*.4,'600 96px '+F,'#9c5c14');txt(c,"d'Oranger",w/2,h*.72,'600 72px '+F,'#9c5c14')},550.01,1.02,17,.8,.5,-Math.PI/2);
  for(const[z,k]of[[11,'#f3a7b6'],[23.300,'#8fb9e8']])pic(400,560,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#fff');g.addColorStop(1,k);c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='rgba(255,255,255,.65)';for(let i=0;i<26;i++){c.beginPath();c.arc(rnd()*w,rnd()*h*.6,rnd()*26,0,TAU);c.fill()}c.fillStyle=k;c.beginPath();c.roundRect(120,240,160,210,26);c.fill();c.strokeStyle='#fff';c.lineWidth=8;c.stroke();c.fillStyle='#c79a3e';c.fillRect(165,178,70,60);txt(c,z<15?'Rose Atlas':'Brise',w/2,508,'600 54px '+F,'#4a3540')},546.46,2.1,z,1.500,2.100,-Math.PI/2);
}
/* magasin de jouets */
const train=new T.Group();
{const s=shell(27,46,0,546.5,'#fff3cf',['#7fd0c9',[.25,0,.1,0]],'Le Coffre à Jouets','ألعاب','#e8452f','#fff',6.500,{trim:'#ffc93c'}),CC=['#e8452f','#ffc93c','#2f8fd8','#36b37e','#8a5cd1','#ff7fb0','#ff8a3c'];
  for(let i=0;i<4;i++){b.set(.5,0,.25,1).box(554.75,.35+i*.78,36.5,.6,.05,18.5,'#e9c48c');for(let z=27.7;z<45.3;){const w=.24+rnd()*.42,h=.24+rnd()*.38,c=pick(CC);b.set(.35,0,.28,0).rb(554.65,.4+i*.78,z+w/2,.36,h,w,c,.02).set(.4,0,.35,0).box(554.462,.4+i*.78+h*.28,z+w/2,.004,h*.45,w*.62,pick(['#fff','#fff6d8',...CC]));if(rnd()<.35)b.ball(554.44,.4+i*.78+h*.5,z+w/2,h*.13,pick(CC),.4,1,1,8);z+=w+.05}}
  solid(554.7,36.5,.9,18.5);
  for(const z of[31,42]){b.set(.5,0,.05,1).rb(550.4,0,z,1.5,.8,3,'#f0cf98',.05);solid(550.4,z,1.6,3.1);for(let i=0;i<22;i++){const x=549.9+rnd()*1,q=z-1.300+rnd()*2.600,c=pick(CC),t=i%4;b.set(.35,0,.15,0);if(t===0)b.ball(x,.9,q,.1,c);else if(t===1)b.rb(x,.8,q,.16,.16,.16,c,.02,rnd());else if(t===2)b.rb(x,.86,q,.14,.08,.3,c,.03).cyl(x-.08,.86,q-.09,.04,.04,.02,'#222',10,0,Math.PI/2).cyl(x+.08,.86,q+.09,.04,.04,.02,'#222',10,0,Math.PI/2).rb(x,.93,q+.02,.11,.07,.14,'#bfe4f2',.02);else b.cyl(x,.8,q,.06,.09,.16,c,12).ball(x,1.02,q,.075,'#f2c79b').cyl(x,1.07,q,.0,.07,.1,c,10)}}
  /* ours géant */
  const bx=548.600,bz=36.5,TB='#b9804c',TL='#e6c39a';b.set(.95,0,.04,3).ball(bx,.95,bz,.78,TB,.92,1.05,.95,24).ball(bx-.25,.9,bz,.6,TL,.9,.95,.8,20).ball(bx-.05,2.05,bz,.58,TB,1,.95,1.05,24).ball(bx-.5,1.93,bz,.24,TL,1,.8,1,16);for(const q of[-1,1])b.ball(bx+.05,2.5,bz+q*.42,.21,TB,.6,1,1,14).ball(bx-.06,2.5,bz+q*.42,.13,TL,.5,1,1,12).ball(bx-.35,1.25,bz+q*.72,.27,TB,1.300,.85,.8,16).ball(bx-.75,.34,bz+q*.52,.34,TB,1.350,.95,.95,18).ball(bx-1.18,.36,bz+q*.52,.2,TL,.35,1,1,14).set(.15,0,.05,0).ball(bx-.56,2.17,bz+q*.2,.06,'#1c1412').set(.95,0,.04,3);b.set(.2,0,.05,0).ball(bx-.72,2,bz,.085,'#2a1712',.8,.7,1.200).set(.6,0,.1,3).ball(bx-.42,1.52,bz-.2,.17,'#e8452f',.6,.75,1.2).ball(bx-.42,1.52,bz+.2,.17,'#e8452f',.6,.75,1.2).ball(bx-.48,1.52,bz,.08,'#c1301f');solid(bx-.2,bz,2,1.900);
  /* château de cubes, robot, cerfs-volants */
  for(let i=0;i<5;i++)for(let j=0;j<5;j++)if(j<3||i%2===0)b.set(.35,0,.15,0).rb(547.8,j*.32,28.2+i*.33,.31,.31,.31,CC[(i+j)%7],.025);b.cyl(547.8,1.6,28.2,.0,.22,.36,'#e8452f',12).cyl(547.8,1.6,29.52,0,.22,.36,'#2f8fd8',12);solid(547.8,28.9,.5,1.800);
  b.set(.3,.5,.05,0).rb(547.900,.5,44.6,.5,.7,.6,'#5bb6e6',.07).rb(547.9,1.26,44.6,.42,.4,.46,'#d9dde2',.06).rb(547.9,0,44.42,.26,.5,.18,'#d9dde2',.04).rb(547.9,0,44.78,.26,.5,.18,'#d9dde2',.04).cyl(547.9,1.66,44.6,.015,.015,.2,'#888',6).set(.3,0,2,0).ball(547.9,1.9,44.6,.05,'#ff4a3a').ball(547.68,1.48,44.5,.05,'#7ff0ff').ball(547.68,1.48,44.7,.05,'#7ff0ff');solid(547.9,44.6,.7,.8);
  for(let i=0;i<6;i++){const z=29+i*3,x=549+(i%2)*2.500;b.set(.5,0,.35,0).add(new T.OctahedronGeometry(.42),x,3.4,z,CC[i],.3,.6,0,1,1.3,.08).set(.3,0,0,0).cyl(x,3.7,z,.004,.004,.7,'#fff',4)}
  /* petit train suspendu */
  const pts=[];for(let i=0;i<40;i++){const a=i*TAU/40;pts.push([551+Math.cos(a)*2.900,3,36.5+Math.sin(a)*7.600])}for(let i=0;i<40;i++){const p=pts[i],q=pts[(i+1)%40];b.set(.4,0,.05,1).bar(p,q,.05,'#a9713c',5);if(i%5===0)b.set(.3,.8).bar(p,[p[0],4.3,p[2]],.012,STEEL,4)}
  [['#e8452f',1],['#ffc93c'],['#2f8fd8'],['#36b37e']].forEach(([c,e],i)=>{const t=new Mb();t.set(.3,.1,.15,0).rb(0,.1,0,.3,.24,.56,c,.04);if(e)t.cyl(0,.34,-.17,.05,.04,.14,'#222',10).rb(0,.32,.12,.28,.24,.26,c,.03).set(.25,.9).ball(0,.36,-.02,.06,GOLD).cyl(0,.16,-.33,.11,.11,.1,'#222',14,Math.PI/2);else for(let j=0;j<3;j++)t.ball((j%2-.5)*.1,.37,-.15+j*.15,.08,pick(CC));for(const s of[-1,1])for(const q of[-.17,.17])t.set(.4).cyl(s*.15,.05,q,.07,.07,.03,'#222',12,0,Math.PI/2);const m=t.mesh(UB,false);m.userData.o=i*.085;train.add(m)});hall.add(train);
  anim.push(()=>{for(const m of train.children){const a=U.time.value*.32-m.userData.o,x=551+Math.cos(a)*2.9,z=36.5+Math.sin(a)*7.6;m.position.set(x,3.04,z);m.rotation.y=Math.atan2(2.9*Math.sin(a),-7.6*Math.cos(a))}});
}
/* café */
{const s=shell(-25,-9,0,546.5,'#31594c',['#a9754a',[.4,0,0,1]],'Café Atlas','مقهى أطلس','#1f3a34','#f3e2c0',9,{noglass:1,wm:[.55,0,.06,5],trim:GOLD});
  b.set(.5,0,.04,1).rb(551.600,0,-17,.9,1.08,11,'#8a5a34',.03).set(.2,0,.05,2).rb(551.6,1.08,-17,1.1,.06,11.200,'#f1ece4',.02);solid(551.6,-17,1.2,11.3);
  /* vitrine à gâteaux */
  for(const y of[1.14,1.42])b.set(.3,.2,.2,0).box(551.4,y,-20.3,.55,.02,3.2,'#eee');pane(551.12,1.14,-20.3,.02,.62,3.300);pane(551.4,1.76,-20.3,.58,.02,3.3);
  for(let i=0;i<32;i++){const y=i%2?1.45:1.17,z=-21.8+(i>>1)*.195,x=551.25+(i%4>1?.25:0),t=(i>>1)%5;b.set(.6,0,.15,0);t<2?b.add(new T.TorusGeometry(.055,.03,7,12,4.2),x,y+.02,z,'#d2934a',Math.PI/2,rnd()*3,0):t===2?b.cyl(x,y,z,.06,.05,.05,'#f5d9e0',12).ball(x,y+.07,z,.025,'#c22f3a'):t===3?b.rb(x,y,z,.13,.05,.09,'#5a3320',.01):b.ball(x,y+.035,z,.055,'#f0dca8',1,.7,1)}
  /* machine à expresso, moulin, tasses */
  b.set(.16,.95,0,4).rb(551.65,1.14,-15,.62,.52,1.300,'#dfe3e6',.06).rb(551.65,1.72,-15,.56,.04,1.240,'#c4c9ce',.02).set(.4).box(551.32,1.52,-15,.02,.08,1,'#22242a');for(const q of[-.35,0,.35])b.set(.2,.9).cyl(551.28,1.34,-15+q,.045,.045,.07,'#b9bec4',12).set(.5).rb(551.13,1.36,-15+q,.18,.03,.04,'#20160f',.01);for(let i=0;i<14;i++)b.set(.25).cyl(551.5+(i%2)*.14,1.76+(i%3===0?.07:0),-15.5+(i>>1)*.16,.04,.03,.065,'#fff',12);
  b.set(.3,.4).cyl(551.7,1.14,-13.9,.1,.13,.32,'#1f1f25',14).set(.1,0,.1).cyl(551.7,1.46,-13.9,.14,.07,.22,'#6b4024',14);
  for(let i=0;i<3;i++){b.set(.5,0,.1,1).box(554.8,1.4+i*.62,-17,.35,.05,14,'#b98350');for(let z=-23.5;z<-10.500;z+=.24){const t=rnd();b.set(.3,0,.12,0);t<.4?b.cyl(554.75,1.45+i*.62,z,.06,.06,.2,pick(['#1f3a34','#b9472f','#d9a441','#efe6d2']),12):t<.7?b.cyl(554.75,1.45+i*.62,z,.05,.055,.28,pick(['#7a4a22','#c98a3a','#a63a2a']),10):b.lathe(554.75,1.45+i*.62,z,[[.07,0],[.09,.06],[.05,.14],[.02,.17]],pick(['#dfe3e6','#d2a24c']),12)}}
  for(let i=0;i<3;i++)pic(480,300,(c,w,h)=>{c.fillStyle='#1b211f';c.fillRect(0,0,w,h);txt(c,['Boissons chaudes','Pâtisseries','Jus frais'][i],w/2,42,'700 42px '+F,'#ffd98a');[['Thé à la menthe','18'],['Café noir','15'],['Nous-nous','17'],['Chocolat','22']].map((q,j)=>[[q,['Corne de gazelle','12'],['Croissant','14']][i]||q,j]);const L=[[['Thé à la menthe','18'],['Expresso','15'],['Nous-nous','17'],['Chocolat','22']],[['Corne de gazelle','12'],['Chebakia','10'],['Croissant','14'],['Msemen','16']],[['Orange','20'],['Avocat','25'],['Citron','18'],['Fraise','24']]][i];L.forEach(([a,p],j)=>{txt(c,a,30,104+j*52,'500 36px '+F,'#f4efe4','left');txt(c,p+' DH',w-30,104+j*52,'600 36px '+F,'#9fe0cf','right')})},554.9,3.62,-21.5+i*4.5,3.500,1.300,-Math.PI/2);
  for(const z of[-22,-19,-16,-13,-11])pendant(551.4,2.6,z,'#1f3a34',4.4);
  for(const[x,z]of[[548,-23],[548.2,-20.300],[548,-13],[548.2,-10.800],[544.2,-22],[544.2,-12.500]]){table(x,.015,z,'#efe9df');mug(x+.12,.77,z+.1);mug(x-.14,.77,z-.1);chair(x,.015,z+.72,0,'#a9713c');chair(x,.015,z-.72,Math.PI,'#a9713c');seats.push([x,z+.68,0,0,.02],[x,z-.68,Math.PI,0,.02])}
  b.set(.12,.95,0,4).lathe(551.5,1.14,-12.3,[[0,0],[.13,0],[.17,.08],[.15,.2],[.07,.27],[.07,.3],[.09,.31],[.02,.4],[.02,.43],[0,.44]],'#dfe3e6',20,1.2).cyl(551.26,1.26,-12.3,.015,.03,.22,'#dfe3e6',8,0,.8);
  stand.push([553.300,-15,-1,'#1f3a34'],[553.3,-19.500,-1,'#1f3a34']);
}
/* souk */
const RUG=[];
{const s=shell(-46,-27,0,546.5,'#a8492f',['#b5562f',[.8,0,0,5]],'Le Souk','السوق','#7d2c1c','#ffdf9e',8,{noglass:1,wm:[.9,0,.06,3],trim:GOLD});
  const RC=[['#9d2323','#f2d9a4','#1d3557'],['#1f4e5f','#f0c987','#a43820'],['#c46a1b','#fff1cf','#5a1f3d'],['#2f5d3a','#f4d58d','#8d2b21']];
  RC.forEach((k,i)=>{const r=pic(240,400,(c,w,h)=>{c.fillStyle=k[0];c.fillRect(0,0,w,h);c.strokeStyle=k[1];c.lineWidth=8;c.strokeRect(14,14,w-28,h-28);c.lineWidth=3;c.strokeRect(28,28,w-56,h-56);for(let j=0;j<4;j++){const y=72+j*86;for(const[q,t]of[[42,k[1]],[30,k[2]],[17,k[1]],[7,k[0]]]){c.fillStyle=t;c.beginPath();c.moveTo(w/2,y-q);c.lineTo(w/2+q*1.7,y);c.lineTo(w/2,y+q);c.lineTo(w/2-q*1.7,y);c.fill()}for(const s of[-1,1]){c.fillStyle=k[2];c.beginPath();c.moveTo(w/2+s*80,y-14);c.lineTo(w/2+s*88,y);c.lineTo(w/2+s*80,y+14);c.fill()}}c.fillStyle='rgba(0,0,0,.1)';for(let y=0;y<h;y+=4)c.fillRect(0,y,w,1)},555.03,2.2,-43.5+i*4.6,1.9,3.1,-Math.PI/2);RUG.push(r)});
  /* lanternes */
  for(let i=0;i<13;i++){const x=547.6+(i*37%7)*.95,z=-44.6+i*1.35,y=2.6+((i*53)%10)/10,c=['#ff9a3c','#ff5a4a','#3fc7b5','#ffd257','#5a8fff'][i%5],k=.8+((i*31)%6)/10;b.set(.3,.9,.05,4).cyl(x,y+.42*k,z,.006,.006,4.4-y-.42*k,'#5a4320',4).lathe(x,y,z,[[0,.3],[.03,.3],[.13,.22],[.15,.2]],'#b98a35',12,k*1.4).lathe(x,y,z,[[.0,-.2],[.05,-.18],[.13,-.03],[.12,-.02]],'#b98a35',12,k*1.4).set(.4,0,1.7,0).lathe(x,y,z,[[.12,-.03],[.16,.08],[.145,.2]],c,10,k*1.4)}
  for(const z of[-42.500,-37,-31.500]){b.set(.6,0,0,1).rb(550.6,0,z,1.700,.75,3,'#7a4a28',.04);solid(550.6,z,1.8,3.1)}
  for(let i=0;i<10;i++){const x=550.15+(i%2)*.85,z=-43.7+(i>>1)*.6;b.set(.7,0,0,3).cyl(x,.75,z,.26,.2,.2,'#d9b77a',16).set(.95).cyl(x,.93,z,.01,.24,.26,['#d98320','#b3261e','#e2b21f','#7a8f2f','#8f4a22'][i%5],18)}
  for(let i=0;i<8;i++){const x=550.2+(i%2)*.8,z=-38.1+(i>>1)*.72,c=['#c25a2c','#2f6f9f','#1f7a63','#e3b341'][i%4];b.set(.25,0,.02,0).cyl(x,.75,z,.24,.18,.09,c,20).lathe(x,.84,z,[[.23,0],[.2,.05],[.07,.24],[.03,.3],[.05,.34],[.04,.38],[0,.39]],c,20)}
  for(let i=0;i<14;i++){const x=550+(i%2)*.7,z=-32.8+(i>>1)*.42,c=['#e3b341','#b3261e','#2f6f9f','#fff','#1f7a63'][(i>>1)%5];for(const q of[-.06,.06])b.set(.6,0,.02,3).ball(x,.79,z+q,.05,c,2.600,.7,.95,10)}
  for(const[x,z,c]of[[547.6,-29,'#a65a2a'],[547.7,-44.500,'#7d2c1c'],[548.6,-28.6,'#e3cfa4']]){b.set(.7,0,0,3).ball(x,.24,z,.42,c,1,.6,1,20);solid(x,z,.8,.8)}
  stand.push([552.8,-37,-1,'#e8dcc0','robe']);
}
/* burger, à l'étage */
{const s=shell(18,40,1,549,'#f5e3c5',['#4a4e57',[.35,0,0,2]],'Casa Burger','برغر','#1f5b45','#ffe1a6',16,{noglass:1,wm:[.3,0,.12,5]}),y=s.y;
  b.set(.35,0,.06,1).rb(552,y,29,.8,1.05,13,'#c9713a',.03).set(.2,.2,.05,4).rb(552,y+1.05,29,1,.05,13.2,'#e9ebee',.02);solid(552,29,1.1,13.3,0,1);
  const burger=(c,x,y0,r)=>{const L=(k,dy,h,w=1)=>{c.fillStyle=k;c.beginPath();c.roundRect(x-r*w,y0+dy*r,2*r*w,h*r,h*r*.45);c.fill()};c.fillStyle='#d98d3c';c.beginPath();c.ellipse(x,y0-.1*r,r,.78*r,0,Math.PI,0);c.fill();c.fillStyle='#fff0cd';for(let i=0;i<9;i++){c.beginPath();c.ellipse(x-r*.6+i*r*.15,y0-r*(.34+.2*((i*7)%3)/2),r*.045,r*.028,.6,0,TAU);c.fill()}L('#5fae3c',-.1,.16,1.06);L('#e4412f',.04,.14,.96);L('#ffc93c',.16,.12,1.04);L('#6b3a20',.26,.26,1);L('#d98d3c',.52,.3,.97)};
  [['Le Casa','45',0],['Double Atlas','62',1],['Menu enfant','39',2],['Frites maison','19',3]].forEach(([n,p,t],i)=>pic(500,300,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#173f31');g.addColorStop(1,'#0e2a20');c.fillStyle=g;c.fillRect(0,0,w,h);if(t===3){c.fillStyle='#ffd257';for(let j=0;j<12;j++){c.save();c.translate(90+j*11,150);c.rotate((j-6)*.05);c.fillRect(-4,-70-(j*37%30),9,120);c.restore()}c.fillStyle='#c9713a';c.beginPath();c.moveTo(78,150);c.lineTo(234,150);c.lineTo(214,262);c.lineTo(98,262);c.fill()}else{burger(c,150,150,t===1?84:78);if(t===2){c.fillStyle='#ff6f59';c.fillRect(232,176,46,80);c.fillStyle='#fff';c.fillRect(226,168,58,12);c.fillRect(256,126,7,44)}}txt(c,n,w-24,86,'700 50px '+F,'#ffe1a6','right',230);txt(c,p+' DH',w-24,220,'700 64px '+F,'#fff','right')},553.9,y+2.95,21.6+i*4.950,4.500,1.350,-Math.PI/2,-.12));
  b.set(.2,.9,0,4).rb(554.300,y+.0,29,1.2,.95,14,'#cfd4d9',.03).rb(554.4,y+1.700,29,1.1,.4,8,'#c4c9ce',.05).set(.5,0,.6,0).box(553.7,y+.96,27,.02,.02,2,'#ffb35a');for(let i=0;i<9;i++){const z=24.5+i*1.1;b.set(.7,0,.06).ball(554,y+1.06,z,.09,'#d98d3c',1,.7,1).cyl(554,y+.99,z,.1,.1,.03,'#5fae3c',12).cyl(554,y+.95,z,.09,.09,.04,'#6b3a20',12)}
  for(let i=0;i<4;i++){b.set(.3,.2).rb(551.75,y+1.1,24+i*3.2,.32,.26,.36,'#26272e',.03)}
  for(const z of[21,37]){b.set(.3,.1).rb(550.100,y,z,.35,1.9,.75,'#22252c',.06);solid(550.1,z,.5,.8,0,1);pic(150,260,(c,w,h)=>{c.fillStyle='#fff7e6';c.fillRect(0,0,w,h);c.fillStyle='#1f5b45';c.fillRect(0,0,w,46);txt(c,'Commande ici',w/2,24,'700 23px '+F,'#ffe1a6');burger(c,w/2,125,44);c.fillStyle='#c9713a';c.beginPath();c.roundRect(18,200,w-36,42,12);c.fill();txt(c,'Choisir',w/2,221,'700 26px '+F)},549.92,y+1.3,z,.6,1.04,-Math.PI/2)}
  /* burger géant sur l'enseigne */
  const gx=548.700,gy=y+4.4,gz=29;b.set(.45,0,.08,0).cyl(gx,gy,gz,1.050,1,.28,'#d98d3c',32).set(.8,0,.03,3).cyl(gx,gy+.28,gz,1.1,1.1,.24,'#6b3a20',32).set(.35,0,.12).box(gx,gy+.52,gz,1.75,.06,1.75,'#ffc93c',.5).set(.3,0,.1).cyl(gx,gy+.57,gz,.98,.98,.12,'#e4412f',32).set(.6,0,.1);for(let i=0;i<20;i++){const a=i*TAU/20;b.ball(gx+Math.cos(a)*.98,gy+.75,gz+Math.sin(a)*.98,.2,i%2?'#5fae3c':'#74c24a',1,.35,1,8)}b.set(.4,0,.08).add(new T.SphereGeometry(1.080,32,14,0,TAU,0,Math.PI/2),gx,gy+.78,gz,'#dd9040',0,0,0,1,.75,1);for(let i=0;i<46;i++){const a=i*2.4,e=.25+Math.sqrt(i/46)*.95;b.set(.6,0,.1).ball(gx+Math.cos(a)*Math.sin(e)*1.08,gy+.78+Math.cos(e)*.815,gz+Math.sin(a)*Math.sin(e)*1.08,.035,'#fff0cd',1,.6,1.500,6)}
  for(const z of[20,24,28.500,33,37.500]){const x=545.7;table(x,LV,z,'#f0e4cf',.42,1);chair(x,LV,z+.74,0,'#c9713a');chair(x,LV,z-.74,Math.PI,'#1f5b45');seats.push([x,z+.7,0,1,LV],[x,z-.7,Math.PI,1,LV]);b.set(.5).rb(x,LV+.76,z,.42,.02,.3,'#7a3d22',.01).ball(x+.08,LV+.82,z,.06,'#d98d3c',1,.8,1).set(.4).cyl(x-.12,LV+.78,z+.04,.035,.028,.12,'#e4412f',12)}
  stand.push([553,26,-1,'#1f5b45','cap',1],[553,31.500,-1,'#1f5b45','cap',1]);
}
/* glacier */
{const s=shell(-13,8,1,549,'#fbe4ea',['#fff6f2',[.15,0,.08,2]],'Glacier Ifrane','مثلجات','#e36a92','#fff',14,{noglass:1,wm:[.25,0,.15,5]}),y=s.y;
  b.set(.3,0,.1,0).rb(551.6,y,-2.5,1,1,9,'#fff',.1).set(.25,0,.15,5).box(551.08,y+.12,-2.5,.02,.75,8.600,'#f3a7bf').set(.2,.8,0,4).rb(551.6,y+1,-2.5,1.060,.04,9.060,STEEL,.02);solid(551.6,-2.5,1.2,9.1,0,1);
  const IC=['#f7d9e3','#6b3f28','#fff4d6','#9fd8a8','#f59ab0','#ffb35a','#b9d8f2','#c9a2dd','#e8c48f','#ff7a6a','#f7f1e6','#8fcfc0'];for(let i=0;i<24;i++){const x=551.35+(i%2)*.48,z=-6.6+(i>>1)*.72,c=IC[i%12];b.set(.25,.8).box(x,y+1.02,z,.42,.06,.62,'#cfd4d9').set(.85,0,.18).ball(x,y+1.08,z-.13,.17,c,1.05,.62,1).ball(x+.03,y+1.09,z+.13,.17,c,1,.68,1.050).ball(x-.06,y+1.13,z,.12,c)}pane(551,y+1.02,-2.5,.02,.5,9);
  for(const z of[-10.500,6]){b.set(.6,0,.06,0).lathe(550,y+.25,z,[[0,0],[.06,.02],[.42,1.200],[.45,1.28],[.4,1.3]],'#d99a52',24);b.set(.8,0,.12).ball(550,y+1.75,z,.5,z<0?'#f59ab0':'#9fd8a8',1,.95,1,24).ball(550,y+2.42,z,.42,'#fff4d6',1,.95,1,24).ball(550,y+2.95,z,.3,'#6b3f28',1,.95,1,20).set(.2,0,.1).ball(550,y+3.3,z,.12,'#d9263a').set(.3,.8).cyl(550,y,z,.4,.45,.28,STEEL,24);solid(550,z,1,1,0,1)}
  pic(700,240,(c,w,h)=>{c.fillStyle='#fff6f8';c.fillRect(0,0,w,h);['Fraise','Pistache','Vanille','Amlou'].forEach((n,i)=>{const x=95+i*170;c.fillStyle='#d99a52';c.beginPath();c.moveTo(x-34,104);c.lineTo(x+34,104);c.lineTo(x,184);c.fill();c.fillStyle=['#f59ab0','#9fd8a8','#ffe9b0','#b5793f'][i];c.beginPath();c.arc(x,84,42,0,TAU);c.fill();txt(c,n,x,212,'600 34px '+F,'#a33a60')})},554.95,y+2.5,-2.5,6,2.050,-Math.PI/2);
  for(const z of[-9,-4.500,0,4.500]){const x=545.5;table(x,LV,z,'#fff',.4,1);chair(x,LV,z+.72,0,'#e9b7c6');chair(x,LV,z-.72,Math.PI,'#e9b7c6');seats.push([x,z+.68,0,1,LV],[x,z-.68,Math.PI,1,LV])}
  stand.push([552.700,-2.500,-1,'#e36a92','cap',1]);
}
/* salle de jeux et simulateur */
const simPod=new T.Group();
{const s=shell(-48,-28,1,548.500,'#1c1f3a',['#2a2d52',[.3,0,.05,0]],'Zone Simulateur','محاكاة','#151833','#7ff0e0',14,{noglass:1,wm:[.6,0,.1,0],trim:'#7ff0e0'}),y=s.y;
  for(const z of[-47.7,-28.3])for(const q of[.3,1.500,2.700])lampS(551.8,y+q,z,6,.05,.05,q>1&&q<2?'#ff5aa5':'#45e0ff',2.6);lampS(555,y+3.6,-38,.05,.06,19,'#ff5aa5',2.6);
  for(let i=0;i<4;i++){const z=-45.6+i*1.5,x=554.1,c=['#ff4d6a','#ffb02e','#35c2ff','#7dd957'][i];b.set(.4,.1,.12).rb(x,y,z,.8,1,.85,c,.04).rb(x+.15,y+1,z,.5,.95,.85,c,.04).set(.4).rb(x-.35,y+.95,z,.35,.08,.8,'#22242e',.03).set(.3,0,.3).ball(x-.4,y+1.12,z-.18,.05,'#ff3b30').cyl(x-.4,y+1.02,z-.18,.012,.012,.09,'#ccc',6).cyl(x-.42,y+1.03,z+.1,.03,.03,.02,'#ffe14d',10).cyl(x-.36,y+1.03,z+.22,.03,.03,.02,'#4dff9a',10);solid(x-.1,z,1.1,1,0,1);
    pic(180,150,(g,w,h)=>{g.fillStyle='#0a0b1c';g.fillRect(0,0,w,h);if(i%2){g.fillStyle=c;for(let r=0;r<4;r++)for(let k=0;k<8;k++)g.fillRect(12+k*20,14+r*14,16,9);g.fillStyle='#fff';g.fillRect(70,126,40,6);g.beginPath();g.arc(96,98,5,0,TAU);g.fill()}else{g.fillStyle='#fff';for(let k=0;k<22;k++)g.fillRect((k*53)%w,(k*37)%h,2,2);g.fillStyle=c;g.beginPath();g.moveTo(90,100);g.lineTo(108,132);g.lineTo(72,132);g.fill();for(let k=0;k<5;k++){g.beginPath();g.arc(24+k*32,34+(k%2)*18,10,0,TAU);g.fill()}}},x-.11,y+1.5,z,.68,.57,-Math.PI/2,-.1)}
  /* capsule sur vérins */
  const t=new Mb();t.set(.25,.1,.05).rb(0,-.75,0,3,1.75,1.900,'#f4f6f8',.45).set(.1,.3,0).rb(-1.1,.0,0,.9,.75,1.6,'#16212c',.28).set(.3,.1,.1).rb(.1,-.3,0,2.300,.16,1.93,'#e8452f',.04).set(.3,0,2.4).box(-1.45,-.52,.6,.08,.08,.3,'#fff').box(-1.45,-.52,-.6,.08,.08,.3,'#fff');simPod.add(t.mesh());simPod.position.set(551.3,LV+1.75,-34);hall.add(simPod);
  b.set(.35,.6,0,4).rb(551.3,LV,-34,2.800,.18,2.200,'#5a606a',.05);for(const[q,e]of[[-1,-.7],[-1,.7],[1,-.7],[1,.7]])b.set(.2,.9).bar([551.3+q,LV+.15,-34+e],[551.3+q*.5,LV+1.25,-34-e*.4],.05,'#d5dadf',8).set(.4,.5).bar([551.3+q,LV+.15,-34+e],[551.3+q*.75,LV+.7,-34+e*.3],.085,'#e8b02e',8);solid(551.3,-34,3.200,2.500,0,1);
  anim.push(()=>{const q=U.time.value;simPod.rotation.set(Math.sin(q*.9)*.09,Math.sin(q*.4)*.04,Math.sin(q*.63)*.12);simPod.position.y=LV+1.75+Math.sin(q*1.1)*.08});
}
/* escalators : marches qui avancent */
const ESC={up:13,dn:15,w:1.05};
const escN=64,escI=new T.InstancedMesh(new Mb().set(.45,.7,0,4).box(0,-.21,0,.41,.2,ESC.w,'#6d7278').set(.5,0,.2,0).box(-.19,-.012,0,.02,.014,ESC.w,'#f2c230').box(.0,-.012,ESC.w/2-.02,.41,.014,.03,'#f2c230').box(0,-.012,-ESC.w/2+.02,.41,.014,.03,'#f2c230').geo(),UB,escN);
{escI.frustumCulled=false;escI.castShadow=false;escI.receiveShadow=true;hall.add(escI);
  const a=30*D,L=12;for(const z of[12.300,14,15.7]){b.set(.3,.75,0,4).bar([530.2,.1,z],[540.900,6.2,z],.09,'#cfd4d8',4).box(529.8,0,z,1.400,.32,.16,'#cfd4d8').box(541.1,LV,z,1.4,.3,.16,'#cfd4d8');
    /* verre incliné */const q=(x0,y0,x1,y1)=>{const n=6;for(let i=0;i<n;i++){const xa=lerp(x0,x1,i/n),xb=lerp(x0,x1,(i+1)/n),ya=lerp(y0,y1,(i+.5)/n);gl.box((xa+xb)/2,ya,z,Math.abs(xb-xa),.86,.025,'#d5eef0')}};gl.add(BOX,535.6,3.550,z,'#d5eef0',0,0,a,12.3,.8,.025);gl.box(529.8,.25,z,1.2,.72,.025,'#d5eef0').box(541.2,LV+.25,z,1.1,.72,.025,'#d5eef0');
    b.set(.5,0,0,0).bar([529.4,1,z],[530.3,1,z],.04,'#17171b',8).bar([530.3,1,z],[540.700,7,z],.04,'#17171b',8).bar([540.7,7,z],[541.8,7,z],.04,'#17171b',8);for(const[x,y]of[[529.4,.6],[541.8,6.6]])b.add(new T.TorusGeometry(.4,.04,6,12,Math.PI),x,y,z,'#17171b',0,0,x<535?Math.PI/2:-Math.PI/2)}
  b.set(.35,.1,0,0).add(BOX,535.7,2.45,14,WHITE,0,0,a,12.200,.7,3.5).box(541,LV-.6,14,1.4,.55,3.5,WHITE);b.set(.4,.8,0,4).box(529.5,.001,14,1.2,.02,3.2,'#9aa0a6').box(541.6,LV,14,1,.025,3.2,'#9aa0a6');
  solid(533.6,14,6.2,3.6);solid(530,12.200,1.400,.2);solid(530,14,1.4,.3);solid(530,15.8,1.4,.2);
  const o=new T.Object3D();anim.push(()=>{const sp=.4,n=escN/2;for(let k=0;k<2;k++)for(let i=0;i<n;i++){let u=((i*sp+(k?-1:1)*U.time.value*.85)%(n*sp)+n*sp)%(n*sp);const x=529.5+u*(12.4/(n*sp)),y=escY(x);o.position.set(x,y+.012,k?ESC.dn:ESC.up);o.updateMatrix();escI.setMatrixAt(k*n+i,o.matrix)}escI.instanceMatrix.needsUpdate=true});
  pic(260,120,(c,w,h)=>{c.fillStyle='#1d4f91';c.fillRect(0,0,w,h);txt(c,'Restaurants ↑',w/2,42,'700 40px '+F);txt(c,'مطاعم',w/2,88,'700 34px '+FA)},529.300,2.550,14,2.6,1.200,-Math.PI/2);b.set(.3,.8).bar([529.35,0,12.2],[529.35,3.15,12.2],.035,STEEL).bar([529.35,0,15.8],[529.35,3.15,15.8],.035,STEEL).bar([529.35,3.15,12.2],[529.35,3.15,15.8],.035,STEEL)}
/* toboggan */
const SL=new T.CatmullRomCurve3([[542,6.75,-14],[540,6.62,-14],[537.6,6.1,-12.6],[534.9,5.35,-12.1],[533,4.6,-14.300],[534.4,3.85,-16.9],[537.300,3.1,-16.4],[538,2.35,-13.800],[535.7,1.65,-11.900],[533,1.05,-13.4],[532.2,.75,-16.5],[532.2,.7,-19.4]].map(q=>new T.Vector3(...q)));
const slideM=new T.MeshPhysicalMaterial?new T.MeshStandardMaterial({color:'#ff7a2e',transparent:true,opacity:.56,roughness:.08,metalness:.05,side:T.DoubleSide,depthWrite:false}):null;
{const m=new T.Mesh(new T.TubeGeometry(SL,140,.72,18),slideM);m.castShadow=true;hall.add(m);b.set(.2,.9,0,4);for(let i=0;i<=18;i++){const t=i/18,p=SL.getPointAt(t),d=SL.getTangentAt(t),g=new T.TorusGeometry(.74,.03,6,24);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),d));b.add(g,p.x,p.y,p.z,'#e6eaed')}
  for(const[x,z,y]of[[533.600,-12.8,4.300],[537.8,-15.900,2.200],[535.700,-14.300,5.6]])b.set(.35,.5,0,4).cyl(x,0,z,.11,.13,y,'#e6eaed',14);for(const[x,z,y]of[[533.1,-14.300,3.900],[536.6,-16.7,2.500],[535.7,-12,.95],[537.6,-12.6,5.400]])b.bar([535.7,y+.3,-14.3],[x,y,z],.05,'#e6eaed',8);
  solid(535.6,-14.3,6.4,5.600);b.set(.8,0,.02,3).rb(532.2,0,-21.3,2.400,.14,2.600,'#2f8fd8',.05);
  pic(260,120,(c,w,h)=>{c.fillStyle='#ff7a2e';c.fillRect(0,0,w,h);txt(c,'Toboggan',w/2,62,'700 58px '+F)},541.6,LV+2.4,-14,2,.92,Math.PI/2);b.set(.3,.8).bar([541.5,LV,-15],[541.5,LV+2.9,-15],.035,STEEL).bar([541.5,LV,-13],[541.5,LV+2.9,-13],.035,STEEL)}
/* ascenseur vitré */
const EL={x:539,z:-24,y:0,t:0,dir:0};const cab=new T.Group();
{gl.add(new T.CylinderGeometry(1.45,1.45,10.5,28,1,true),EL.x,5.25,EL.z,'#cfe8ec');b.set(.25,.9,0,4);for(const y of[0,5.4,10.4])b.add(new T.TorusGeometry(1.46,.07,8,32).rotateX(Math.PI/2),EL.x,y+.08,EL.z,STEEL);for(let i=0;i<4;i++){const a=i*Math.PI/2+.78;b.cyl(EL.x+Math.cos(a)*1.46,0,EL.z+Math.sin(a)*1.46,.05,.05,10.5,STEEL,8)}
  b.set(.4,.6,0,4).box(541.1,LV-.06,EL.z,1.8,.07,1.7,'#9aa0a6');solid(EL.x,EL.z,2.700,2.7);
  const t=new Mb();t.set(.25,.5,0,1).cyl(0,-.02,0,1.3,1.3,.08,WOOD,28).set(.3,.8,0,4).cyl(0,2.4,0,1.3,1.3,.14,STEEL,28).set(.4,0,2.5).cyl(0,2.38,0,.9,.9,.03,'#fff3dc',24).set(.25,.9);for(let i=0;i<6;i++){const a=i*TAU/6;t.cyl(Math.cos(a)*1.25,0,Math.sin(a)*1.25,.025,.025,2.400,GOLD,6)}cab.add(t.mesh());hall.add(cab);cab.position.set(EL.x,0,EL.z);
  anim.push(dt=>{if(!H||H.ride!=='lift'){EL.t+=dt;const q=(EL.t%22)/22;const g=q<.35?0:q<.5?(q-.35)/.15:q<.85?1:1-(q-.85)/.15;EL.y=LV*g*g*(3-2*g)}cab.position.y=EL.y})}
/* tapis roulants */
const beltT=tex(canvas(32,64,(c)=>{c.fillStyle='#2b2c31';c.fillRect(0,0,32,64);c.fillStyle='#45474e';for(let i=0;i<32;i+=4)c.fillRect(i,0,2,64);c.fillStyle='#1b1b1f';c.fillRect(0,0,32,3)}),[3,40]);
for(const[x,s]of[[533,1],[535,-1]]){const t=beltT.clone();t.needsUpdate=true;const m=new T.Mesh(new T.PlaneGeometry(1.5,26).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:t,roughness:.6,metalness:.3}));m.position.set(x,.03,37);m.receiveShadow=true;hall.add(m);anim.push(dt=>{t.offset.y=(t.offset.y+s*dt*1.5*40/26)%1});b.set(.4,.8,0,4);for(const z of[24.3,49.7])b.box(x,.001,z,1.6,.035,.9,'#b4babf')}
for(const x of[532.100,534,535.9]){pane(x,.1,37,.025,.8,26);b.set(.3,.8,0,4).box(x,0,37,.2,.14,26.5,'#cfd4d8').set(.5).rb(x,.92,37,.08,.07,27,'#17171b',.03);solid(x,37,.24,26.6)}
pic(420,110,(c,w,h)=>{c.fillStyle='#1d4f91';c.fillRect(0,0,w,h);txt(c,'Portes 5 à 9',30,56,'700 56px '+F,'#fff','left');txt(c,'→',w-46,52,'700 60px '+F)},534,3,24.200,3,.79,Math.PI);b.set(.3,.8).bar([532.3,0,24.25],[532.3,3.4,24.25],.035,STEEL).bar([535.7,0,24.25],[535.7,3.4,24.25],.035,STEEL).bar([532.3,3.4,24.25],[535.7,3.4,24.25],.035,STEEL);

/* enregistrement et sécurité */
for(const s of[-1,1]){for(let i=0;i<6;i++){const z=s*(11+i*4.4);b.set(.4,0,0,1).rb(560,0,z,.8,1.05,2,'#a9713c',.04).set(.18,0,.04,2).rb(560,1.05,z,1,.05,2.200,'#f4f1ea',.02).set(.4,.2).rb(559.8,1.1,z-.5,.05,.42,.62,'#1f2229',.02).rb(559.8,1.1,z-.5,.2,.02,.25,'#1f2229',.01);b.set(.35,.6,0,4).rb(560,0,z+s*1.9,2.600,.36,1.05,'#8b9096',.04).set(.7).box(560,.36,z+s*1.9,2.5,.02,.8,'#1c1d22');solid(560,z+s*.7,1.3,3.600);
    if(i<5)stand.push([558.8,z,1,'#19637d',i%2?'vest':'']);
    pic(330,120,(c,w,h)=>{const o=(i+(s>0?3:0))%4;c.fillStyle='#fbfaf7';c.fillRect(0,0,w,h);c.fillStyle=FLEET[o].tail;c.fillRect(0,0,110,h);emblem(c,FLEET[o].em,55,60,82);txt(c,FLEET[o].name,220,42,'700 46px '+F,'#24232b');txt(c,'Comptoir '+(s<0?i+1:i+7),220,88,'500 30px '+F,'#6b6673')},559.75,3,z,2.500,.9,Math.PI/2);b.set(.4,.6).box(559.68,2.5,z,.06,1,2.6,'#2a2c33').bar([559.68,3.5,z],[559.68,4.5,z],.03,STEEL)}
  b.set(.4,.6,0,4).box(559.68,4.5,s*22,.12,.12,26,STEEL);
  for(let i=0;i<4;i++)for(const x of[563.2,565.2]){const z=s*(12+i*6);b.set(.3,.85).cyl(x,0,z,.03,.03,.98,'#b9bec4',8).cyl(x,0,z,.17,.18,.03,'#8b9096',16);if(i<3)b.set(.7,0,0,3).box(x,.86,z+s*3,.015,.07,6,'#19637d')}
  for(const z of[s*9,s*38,s*41,s*44]){b.set(.3,.2).rb(566.5,0,z,.5,1.15,.6,'#f4f1ea',.08);solid(566.5,z,.7,.7);pic(110,130,(c,w,h)=>{c.fillStyle='#19637d';c.fillRect(0,0,w,h);txt(c,'Carte',w/2,40,'700 34px '+F);txt(c,"d'accès",w/2,76,'600 28px '+F);c.fillStyle='#ffd23f';c.fillRect(18,98,w-36,18)},566.64,1.35,z,.46,.55,Math.PI/2,-.35)}}
for(const z of[-4.400,0,4.4]){b.set(.3,.35,0,0);for(const s of[-1,1])b.rb(553,0,z+s*.62,.7,2.250,.16,'#dfe3e6',.04);b.rb(553,2.200,z,.7,.28,1.4,'#19637d',.05).set(.3,0,2.4).box(553.36,2.3,z,.01,.07,.5,'#5dff9a');solid(553,z-.7,.8,.22);solid(553,z+.7,.8,.22)}
for(const z of[-2.200,2.2]){b.set(.35,.5,0,4).rb(552.8,0,z,6,.72,.95,'#a7adb3',.04).set(.7).box(552.8,.72,z,5.900,.015,.72,'#1c1d22').set(.3,.15).rb(552.8,.74,z,2,1.05,1.150,'#eef0f2',.12);solid(552.8,z,6.200,1.350);for(const q of[-2.300,2.100])b.set(.5).rb(552.8+q,.74,z,.55,.14,.4,'#5b6470',.03).set(.6,0,0,3).rb(552.8+q,.8,z,.3,.2,.22,pick(COLS),.05)}
for(const s of[-1,1]){pane(553,0,s*6.1,.03,1.6,1.900);solid(553,s*6.1,.2,1.9)}
pic(560,120,(c,w,h)=>{c.fillStyle='#19637d';c.fillRect(0,0,w,h);txt(c,'Embarquement',34,62,'700 64px '+F,'#fff','left',310);txt(c,'الصعود إلى الطائرة',w-24,56,'700 38px '+FA,'#fff','right',190)},555.82,3.95,0,6,1.280,Math.PI/2);
/* porte d'embarquement */
b.set(.35,.6,0,4).box(X0+.3,0,-1.4,.5,3.300,.2,'#dfe3e6').box(X0+.3,0,1.4,.5,3.3,.2,'#dfe3e6').box(X0+.3,3.1,0,.5,.3,3,'#dfe3e6').set(.7,0,.25,0).box(X0+.1,0,0,.1,3.1,2.700,'#d9d6cf').set(.35,0,.03,1).rb(524,0,4.2,.7,1.05,2.200,'#a9713c',.05).set(.2,0,.04,2).rb(524,1.05,4.2,.9,.05,2.400,'#f4f1ea',.02).set(.35,.3).rb(521.500,1.9,4.2,.08,1.150,2,'#22242b',.03).bar([521.5,0,4.2],[521.5,2,4.2],.04,STEEL);solid(524,4.2,1.1,2.600);
pic(360,200,(c,w,h)=>{c.fillStyle='#14161d';c.fillRect(0,0,w,h);txt(c,'Porte 7',24,48,'700 58px '+F,'#ffd23f','left');txt(c,'Casablanca vue du ciel',24,112,'600 32px '+F,'#fff','left');txt(c,'Embarquement',24,162,'600 38px '+F,'#7fe3c4','left')},521.56,2.500,4.2,1.900,1.050,Math.PI/2);
pic(420,130,(c,w,h)=>{c.fillStyle='#ffd23f';c.fillRect(0,0,w,h);txt(c,'7',60,68,'700 110px '+F,'#1d1b22');txt(c,'Porte',240,42,'700 52px '+F,'#1d1b22');txt(c,'بوابة',240,94,'700 44px '+FA,'#1d1b22')},X0+.62,3.950,0,3.200,1,Math.PI/2);
stand.push([523,4.2,1,'#b91f2e','cap']);
/* sièges */
const seatRow=(z0,z1,x)=>{for(let z=z0;z<=z1;z+=.64){b.set(.45,0,0,3).rb(x,.4,z,.52,.08,.56,'#2a2e38',.035).rb(x+.27,.46,z,.09,.56,.56,'#2a2e38',.035,0,0,-.16);if((z*100|0)%3===0)b.set(.25,.85).rb(x,.56,z+.32,.42,.035,.04,STEEL,.012);seats.push([x-.02,z,Math.PI/2,0,-.02])}b.set(.25,.85,0,4).box(x+.03,.3,(z0+z1)/2,.09,.07,z1-z0+.6,STEEL);for(let z=z0;z<=z1+.1;z+=(z1-z0)/3)b.box(x+.03,0,z,.5,.04,.07,STEEL).box(x+.03,0,z,.06,.32,.06,STEEL);solid(x+.05,(z0+z1)/2,.8,z1-z0+.7)};
for(const[a,c]of[[-46,-38],[-34,-26],[-22,-14],[14,22],[37,45]]){seatRow(a,c,523.2);seatRow(a+.3,c-.3,525.400)}
for(const z of[-24,-12.200,24]){b.set(.4,.2).rb(524.300,0,z,.6,1.05,.6,'#f4f1ea',.08).set(.3,0,2).box(524.3,1.05,z,.4,.012,.4,'#45e0a0');solid(524.3,z,.7,.7)}
/* pots et plantes */
const leaf=(x,z,k=1,y=0)=>{b.set(.35,0,0,2).lathe(x,y,z,[[0,0],[.34,0],[.46,.55],[.48,.6],[.42,.6],[.4,.5],[0,.5]],'#f1ece2',24,k);for(let i=0;i<16;i++){const a=i*2.4,l=(.8+((i*37)%10)/14)*k,t=.35+((i*53)%10)/13;b.set(.5,0,.03,0);let px=x,py=y+.5*k,pz=z;for(let j=0;j<4;j++){const e=t+j*.28,dx=Math.cos(a)*Math.sin(e)*l*.36,dy=Math.cos(e)*l*.42,dz=Math.sin(a)*Math.sin(e)*l*.36;b.add(BOX,px+dx/2,py+dy/2,pz+dz/2,j%2?'#3d7a3a':'#4c8f45',0,-a,-Math.PI/2+Math.atan2(dy,Math.hypot(dx,dz))+Math.PI/2,Math.hypot(dx,dy,dz)*1.08,.012,(.13-.028*j)*k);px+=dx;py+=dy;pz+=dz}}};
for(const[x,z]of[[569.500,-7],[569.5,7],[546,7.700],[546,-7.7],[527,-52],[527,51],[540,49]]){leaf(x,z,1.25);solid(x,z,1.2,1.200)}for(const z of[-26.700,10,16.900,43])leaf(542.2,z,.8,LV);
/* fontaine de zellige */
{const x=533,z=58;b.set(.2,0,.03,5).cyl(x,0,z,2.700,2.800,.62,'#1b7a8a',8).set(.25,0,.03,2).cyl(x,.62,z,2.800,2.800,.08,'#f4efe4',8).set(.05,.1,.12).cyl(x,.66,z,2.45,2.45,.06,'#3aa7b5',8).set(.25,0,.03,2).cyl(x,.6,z,.22,.3,1,'#f4efe4',16).lathe(x,1.5,z,[[0,0],[.2,0],[.75,.2],[.95,.34],[.9,.36],[0,.3]],'#f4efe4',28).cyl(x,1.8,z,.09,.12,.5,'#f4efe4',14).lathe(x,2.25,z,[[0,0],[.1,0],[.38,.12],[.46,.2],[.42,.21],[0,.17]],'#f4efe4',24);solid(x,z,5.200,5.200);
  for(let i=0;i<8;i++){const a=(i+.5)*TAU/8;b.set(.2,0,.04,5).box(x+Math.cos(a)*2.58,.08,z+Math.sin(a)*2.58,.05,.45,1.3,i%2?'#d9a441':'#1f5b45',-a)}
  for(const s of[-1,1]){b.set(.45,0,0,1).rb(x+s*5.500,.4,z,.6,.09,4,'#a9713c',.03).set(.3,.8).box(x+s*5.5,0,z-1.6,.5,.4,.07,'#3a3a40').box(x+s*5.5,0,z+1.6,.5,.4,.07,'#3a3a40');solid(x+s*5.5,z,.7,4.1);for(const q of[-1,0,1])seats.push([x+s*5.5,z+q*1.2,s>0?Math.PI/2:-Math.PI/2,0,-.02])}
  const n=420,g=new T.BufferGeometry(),p=new Float32Array(n*3),r=[];for(let i=0;i<n;i++)r.push([Math.floor(rnd()*8)*TAU/8+.39,rnd(),rnd()]);g.setAttribute('position',new T.BufferAttribute(p,3));const m=new T.Points(g,new T.PointsMaterial({color:'#e8fbff',size:.055,transparent:true,opacity:.75,depthWrite:false}));m.frustumCulled=false;hall.add(m);anim.push(()=>{if(mode==='term'&&H.z<20)return;for(let i=0;i<n;i++){const q=r[i],t=(U.time.value*.9+q[1])%1,k=i%3;let d,y;if(k){d=2.200-1.3*t;y=.75+5.200*t*(1-t)*(1)}else{d=.45+.5*t;y=2.45-1.65*t*t}p[i*3]=x+Math.cos(q[0])*d+(q[2]-.5)*.05;p[i*3+1]=y;p[i*3+2]=z+Math.sin(q[0])*d+(q[2]-.5)*.05}g.attributes.position.needsUpdate=true})}
const pal2=new T.Mesh(palmG,VC);for(const[x,z]of[[523.500,53.500],[523.5,63],[543.500,63],[543.5,53.5]]){const p=pal2.clone();p.position.set(x,.4,z);p.scale.setScalar(.82);p.rotation.y=x*z;p.castShadow=true;hall.add(p);b.set(.3,0,.02,5).cyl(x,0,z,.85,.95,.55,'#1b7a8a',8);solid(x,z,1.700,1.7)}
/* porte de l'ascenseur de la tour */
b.set(.35,.7,0,4).box(535,0,-ZW+.4,3.600,3.300,.3,'#c4c9ce').box(534.250,.03,-ZW+.58,1.440,2.900,.05,'#e6eaed').box(535.750,.03,-ZW+.58,1.44,2.9,.05,'#dde1e5').set(.3,0,2).box(537.2,1.2,-ZW+.4,.2,.35,.12,'#ffd23f');
pic(620,110,(c,w,h)=>{c.fillStyle='#1d4f91';c.fillRect(0,0,w,h);txt(c,'Tour de contrôle',28,56,'700 62px '+F,'#fff','left',360);txt(c,'برج المراقبة',w-24,52,'700 46px '+FA,'#fff','right',200)},535,3.850,-ZW+.62,5.200,.92,0);
/* grandes affiches */
[['#e88a4a','#7c2f4a','Marrakech','مراكش'],['#7fc4d8','#1d5f7a','Essaouira','الصويرة'],['#f2c46b','#a8452a','Merzouga','مرزوكة']].forEach(([k,k2,n,ar],i)=>pic(480,680,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,k);g.addColorStop(.62,'#ffe9c4');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#fff6dc';c.beginPath();c.arc(w*.68,190,58,0,TAU);c.fill();c.fillStyle=k2;if(i===2){for(const[y,a,q]of[[430,'#d98a45',60],[500,'#c2632f',-50],[580,'#8d3a22',40]]){c.fillStyle=a;c.beginPath();c.moveTo(0,y+q);c.bezierCurveTo(w*.3,y-90,w*.5,y+90,w,y-q);c.lineTo(w,h);c.lineTo(0,h);c.fill()}}else if(i===1){c.fillRect(0,430,w,250);c.fillStyle='#f4efe4';c.fillRect(40,350,170,100);c.fillRect(70,290,46,80);for(let j=0;j<6;j++)c.fillRect(40+j*30,338,16,14);c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=5;for(let j=0;j<5;j++){c.beginPath();c.moveTo(0,480+j*36);c.bezierCurveTo(140,460+j*36,300,510+j*36,w,480+j*36);c.stroke()}}else{c.fillStyle='rgba(124,47,74,.35)';c.beginPath();c.moveTo(0,430);c.lineTo(120,330);c.lineTo(210,390);c.lineTo(330,300);c.lineTo(w,410);c.lineTo(w,h);c.lineTo(0,h);c.fill();c.fillStyle=k2;c.fillRect(150,250,86,260);c.fillRect(170,205,46,50);c.fillRect(0,480,w,200);for(let j=0;j<3;j++){c.fillStyle='#ffd9a0';arch(c,193,350+j*62,13,34)}}txt(c,n,w/2,h-82,'700 78px '+F);txt(c,ar,w/2,h-30,'700 36px '+FA)},549+i*5.200,6.400,ZW-.62,3.900,5.500,Math.PI));

/* tableau des départs */
const DEST=[['Paris','باريس'],['Marrakech','مراكش'],['Dakar','داكار'],['Montréal','مونتريال'],['Agadir','أكادير'],['Istanbul','إسطنبول'],['Le Caire','القاهرة'],['Lisbonne','لشبونة'],['Fès','فاس'],['New York','نيويورك']];
const brdC=canvas(1536,768,()=>{}),brdT=tex(brdC);let brdN=0;
function board(){const c=brdC.getContext('2d'),W=1536;c.fillStyle='#12141a';c.fillRect(0,0,W,768);c.textBaseline='middle';txt(c,'Départs',44,62,'700 74px '+F,'#ffd23f','left');txt(c,'المغادرة',W-44,56,'700 66px '+FA,'#ffd23f','right');
  const t=new Date();for(let i=0;i<7;i++){const k=(i+brdN)%DEST.length,y=158+i*90,q=new Date(+t+(12+i*17)*6e4);c.fillStyle=i%2?'#1c1f28':'#232732';c.fillRect(24,y-42,W-48,84);txt(c,String(q.getHours()).padStart(2,'0')+':'+String(q.getMinutes()).padStart(2,'0'),50,y,'600 56px '+F,'#fff','left');txt(c,DEST[k][0],230,y,'600 56px '+F,'#fff','left');txt(c,DEST[k][1],830,y-4,'700 48px '+FA,'#c9ced8','right');txt(c,'Porte '+(k*3%9+1),880,y,'600 56px '+F,'#fff','left');txt(c,i<1?'Dernier appel':i<3?'Embarquement':"À l'heure",1130,y,'600 56px '+F,i<1?'#ffd23f':i<3?'#7fe3c4':'#c9ced8','left',360)}brdT.needsUpdate=true}
board();for(const[x,y,z,w,ry]of[[555.95,7,0,9.200,Math.PI/2],[528.5,3.300,-30,3,Math.PI/2],[528.5,3.3,30,3,Math.PI/2]]){const m=new T.Mesh(new T.PlaneGeometry(w,w/2),new T.MeshBasicMaterial({map:brdT,toneMapped:false}));m.position.set(x,y,z);m.rotation.y=ry;hall.add(m);const q=m.clone();if(w<5){q.rotation.y=-ry;q.position.x-=.16;hall.add(q);b.set(.4,.4).rb(x-.08,y-w/4-.08,z,.13,w/2+.16,w+.16,'#22242b',.03).bar([x-.08,0,z-1.2],[x-.08,2.500,z-1.2],.04,STEEL).bar([x-.08,0,z+1.2],[x-.08,2.5,z+1.2],.04,STEEL);solid(x-.08,z,.3,2.800)}else b.set(.4,.4).rb(x-.13,y-w/4-.12,z,.2,w/2+.24,w+.24,'#22242b',.04)}

/* cigognes suspendues et biplan */
const flock=new T.Group();{const q=new Mb();q.set(.5,0,.12,0);for(let i=0;i<26;i++){const a=i*.62,r=2+i*.11,y=7+i*.18,x=Math.cos(a)*r,z=Math.sin(a)*r,h=-a+Math.PI,s=Math.sin(h),c=Math.cos(h),f=.25+.5*Math.sin(i*1.7),at=(u,v)=>[x+u*c+v*s,z-u*s+v*c];
  q.ball(x,y,z,.1,'#fff',1,1,1,8);let p=at(0,-.14);q.add(new T.SphereGeometry(.09,8,6).scale(1,.9,2.600),x,y,z,'#fff',0,h,0);p=at(0,-.42);q.bar([...[at(0,-.18)[0],y+.02,at(0,-.18)[1]]],[p[0],y+.06,p[1]],.028,'#fff',6);const e=at(0,-.62);q.bar([p[0],y+.06,p[1]],[e[0],y+.05,e[1]],.012,'#e2552f',5);const l=at(0,.55);q.bar([at(0,.2)[0],y,at(0,.2)[1]],[l[0],y-.02,l[1]],.01,'#e2552f',4);
  for(const w of[-1,1]){const m1=at(w*.3,0);q.add(BOX,m1[0],y+Math.sin(f)*.28,m1[1],'#fff',0,h,w*f,.56,.018,.26);const m2=at(w*(.28*2*Math.cos(f)+.2),.03);q.add(BOX,m2[0],y+Math.sin(f)*.56+Math.sin(f*.4)*.2,m2[1],'#26242c',0,h,w*f*.4,.44,.016,.2)}
  q.bar([x,y,z],[x,14.500,z],.003,'#ccc',3)}flock.add(q.mesh(UB,false));flock.position.set(534.5,0,0);hall.add(flock);if(!calm)anim.push(dt=>{flock.rotation.y+=dt*.07})}
{const q=new Mb(),R1='#c8321f',CR='#f4e6c6';q.set(.35,.05,.03,0).rb(0,0,-.3,.95,1,4.400,R1,.32).add(new T.ConeGeometry(.5,3.200,14).rotateX(Math.PI/2),0,.5,3.200,R1).set(.25,.7).cyl(0,.5,-2.75,.52,.5,.6,'#b9bec4',20,Math.PI/2).set(.6,0,0,1).add(BOX,0,.8,-3.120,'#6b4024',0,0,.5,.18,2.6,.06).ball(0,.8,-3.15,.13,GOLD);
  q.set(.7,0,.05,3).rb(0,-.05,-.9,8.200,.09,1.450,CR,.03).rb(0,1.750,-1.1,8.800,.09,1.450,CR,.03).rb(0,.6,4.500,2.800,.06,.8,CR,.02).rb(0,.6,4.600,.06,1.150,.85,R1,.02);for(const s of[-1,1]){for(const x of[1.2,3.300])for(const z of[-1.5,-.5])q.set(.5,0,0,1).bar([s*x,0,z],[s*x*1.02,1.8,z-.2],.03,WOOD2,6);q.set(.3,.8).bar([s*1.2,0,-1],[s*3.3,1.8,-1.2],.006,'#999',3).bar([s*3.3,0,-1],[s*1.2,1.8,-1.2],.006,'#999',3).bar([s*.35,0,-1.300],[s*.75,-.75,-1.400],.035,'#333',6).set(.7).cyl(s*.8,-.98,-1.4,.34,.34,.1,'#222',20,0,Math.PI/2);q.set(.5,0,.05).add(new T.CylinderGeometry(.36,.36,.011,24),s*3.300,1.85,-1.1,R1).add(new T.CylinderGeometry(.36,.36,.011,24),s*3.3,-.06,-.9,R1);q.set(.3,.6).bar([s*1.5,1.8,-1],[s*1.5,6,-1],.008,'#888',3)}
  q.set(.1,.2).rb(0,1.02,.2,.6,.3,.05,'#cfe8ec',.02,0,-.5).set(.8).ball(0,1.15,.7,.17,'#5b3a22').ball(0,1.12,.7,.15,'#d99c6c');const m=q.mesh();m.position.set(532,8.400,-40);m.rotation.set(.12,2.500,.2,'YXZ');hall.add(m)}

/* voiturette électrique */
const cart=new T.Group();{const q=new Mb();q.set(.3,.1,.03).rb(0,.25,0,1.200,.3,3,'#f4f6f8',.1).rb(0,.4,-1.300,1.150,.5,.4,'#f4f6f8',.12).set(.35,0,.05).box(0,.42,.05,1.22,.06,2.800,'#19637d').set(.5,0,0,3);for(const z of[-.35,.75])q.rb(0,.6,z,1.05,.12,.48,'#2a2e38',.04).rb(0,.7,z+.26,1.05,.42,.1,'#2a2e38',.04,0,.12);q.set(.3,.3).rb(0,1.950,.15,1.250,.07,2.700,'#f4f6f8',.03);for(const s of[-1,1])for(const z of[-1.100,1.350])q.bar([s*.56,.5,z],[s*.56,1.950,z],.022,STEEL);q.set(.6);for(const s of[-1,1])for(const z of[-.95,1])q.cyl(s*.55,.06,z,.21,.21,.14,'#1d1d22',18,0,Math.PI/2);q.set(.5).add(new T.TorusGeometry(.17,.02,6,18),-.27,1.050,-.85,'#222',-.9).set(.3,0,3).cyl(0,2.020,.15,.06,.08,.12,'#ff9d1f',12).box(-.4,.62,-1.51,.2,.1,.02,'#fff').box(.4,.62,-1.51,.2,.1,.02,'#fff');cart.add(q.mesh());hall.add(cart)}
const CA={u:0,z:-46,x:528.100,h:Math.PI,v:0};

/* chat et valise */
const cat=new T.Group();{const q=new Mb(),O='#d07f36';q.set(.95,0,0,3).ball(0,.2,.02,.13,O,.95,1,1.900,16).ball(0,.33,-.24,.095,O,1,.95,1,16).ball(0,.3,-.325,.042,'#f7e6cf',1.1,.8,.8).ball(0,.16,0,.1,'#f7e6cf',.9,.9,1.900).set(.2).ball(-.036,.35,-.315,.017,'#6fae4a').ball(.036,.35,-.315,.017,'#6fae4a').ball(-.036,.35,-.329,.007,'#111',.6,1.3,1).ball(.036,.35,-.329,.007,'#111',.6,1.3,1).ball(0,.315,-.36,.011,'#c4607a').set(.95,0,0,3);for(const s of[-1,1]){q.cyl(s*.055,.4,-.22,0,.036,.085,O,4);for(const z of[-.17,.17])q.cyl(s*.065,.03,z,.03,.026,.16,O,8).ball(s*.065,.03,z-.02,.032,'#f7e6cf',1,.7,1.200)}for(let i=0;i<4;i++)q.add(new T.TorusGeometry(.128,.008,5,18,Math.PI),0,.2,-.12+i*.09,'#a35a1e',0,0,0,1,1.02,1);cat.add(q.mesh());const t=new Mb().set(.95,0,0,3).cyl(0,0,0,.016,.026,.4,O,8).mesh();t.position.set(0,.24,.24);t.rotation.x=.6;cat.add(t);cat.userData.t=t;cat.position.set(524.900,0,61);cat.rotation.y=-2.2;hall.add(cat)}

/* objets tenus en main */
const HOLD={};{const mk=(n,f)=>{const q=new Mb();f(q);const g=q.mesh();g.visible=false;hall.add(g);HOLD[n]=g};
  mk('ballon',q=>q.set(.15,0,.12).ball(0,1.150,0,.2,'#e8452f',1,1.15,1,20).cyl(0,.0,0,.003,.003,.95,'#fff',4));
  mk('avion',q=>q.set(.3,0,.1).rb(0,-.02,0,.08,.08,.36,'#fff',.035).rb(0,0,-.02,.42,.015,.09,'#2f8fd8',.006).rb(0,.02,.15,.15,.012,.05,'#2f8fd8',.005).rb(0,.03,.15,.012,.1,.06,'#e8452f',.005));
  mk('ours',q=>q.set(.95,0,.04,3).ball(0,0,0,.09,'#b9804c').ball(0,.13,0,.075,'#b9804c').ball(-.055,.19,0,.027,'#b9804c').ball(.055,.19,0,.027,'#b9804c').ball(0,.115,-.06,.032,'#e6c39a').ball(-.08,.02,-.03,.032,'#b9804c').ball(.08,.02,-.03,.032,'#b9804c'));
  mk('burger',q=>q.set(.5,0,.06).cyl(0,-.02,0,.075,.07,.03,'#d98d3c',16).cyl(0,.01,0,.08,.08,.025,'#6b3a20',16).cyl(0,.035,0,.085,.085,.012,'#5fae3c',10).ball(0,.045,0,.078,'#dd9040',1,.7,1,14));
  mk('glace',q=>q.set(.6,0,.05).cyl(0,-.1,0,.045,.008,.14,'#d99a52',12).set(.85,0,.12).ball(0,.07,0,.055,'#f59ab0').ball(0,.14,0,.045,'#9fd8a8'));
  mk('the',q=>q.set(.1,0,.12).cyl(0,-.03,0,.032,.027,.1,'#c9d98a',14).set(.4).ball(0,.075,0,.022,'#3f8a3a'))}
const TOYS=['ballon','avion','ours'];

{const g=b.geo(),A=g.attributes,ks=['position','normal','color','pb'],bk={};for(let i=0;i<A.position.count;i+=3){const z=(A.position.getZ(i)+A.position.getZ(i+1)+A.position.getZ(i+2))/3,y=A.position.getY(i),big=Math.abs(A.position.getZ(i)-A.position.getZ(i+1))+Math.abs(A.position.getZ(i)-A.position.getZ(i+2))>24,k=big?'g':Math.floor((z+66)/16.5)+(y>10.500?'t':y>5.9?'h':'b');(bk[k]=bk[k]||[]).push(i)}
 for(const k in bk){const L=bk[k],h=new T.BufferGeometry();for(const n of ks){const s=A[n].itemSize,a=A[n].array,o=new Float32Array(L.length*3*s);L.forEach((i,j)=>o.set(a.subarray(i*s,(i+3)*s),j*3*s));h.setAttribute(n,new T.BufferAttribute(o,s))}const m=new T.Mesh(h,UB);m.castShadow=m.receiveShadow=true;hall.add(m)}}
const glM=new T.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.17,roughness:.03,metalness:.1,envMapIntensity:1.6,depthWrite:false,side:T.DoubleSide});{const g=gl.geo();g.deleteAttribute('pb');const m=new T.Mesh(g,glM);m.renderOrder=5;hall.add(m)}
{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(AT.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(AT.uv,2));if(AT.y>AT.H)console.error('atlas plein',AT.y);hall.userData.at=AT.y;const t=tex(AT.c);t.anisotropy=8;hall.add(new T.Mesh(g,new T.MeshBasicMaterial({map:t,color:'#f2f2f2',toneMapped:false})))}

/* sol poli avec vrai reflet */
const mir={on:true,rt:new T.WebGLRenderTarget(512,512,{type:T.HalfFloatType}),cam:new T.PerspectiveCamera(),M:{value:new T.Matrix4()}};
const zelT=tex(canvas(256,256,(c,w)=>{const star=(x,y,r)=>{for(let i=0;i<2;i++){c.save();c.translate(x,y);c.rotate(i*Math.PI/4);c.fillRect(-r,-r,2*r,2*r);c.restore()}};c.fillStyle='#efe6d2';c.fillRect(0,0,w,w);for(let gx=0;gx<3;gx++)for(let gy=0;gy<3;gy++){const x=gx*128,y=gy*128,o=(gx+gy)%2;c.fillStyle='#17323a';star(x,y,46);c.fillStyle='#efe6d2';star(x,y,42);c.fillStyle=o?'#19637d':'#1b7a62';star(x,y,37);c.fillStyle='#efe6d2';star(x,y,25);c.fillStyle=o?'#b5562f':'#d9a441';star(x,y,21);c.fillStyle='#17323a';star(x,y,9);if(gx<2&&gy<2){c.fillStyle='#17323a';c.save();c.translate(x+64,y+64);c.rotate(Math.PI/4);c.fillRect(-20,-20,40,40);c.fillStyle='#d9a441';c.fillRect(-15,-15,30,30);c.fillStyle='#19637d';c.fillRect(-7,-7,14,14);c.restore()}}}));zelT.wrapS=zelT.wrapT=T.RepeatWrapping;
function shadeMap(l){const k=8,W=52*k,Hh=ZW*2*k;return new T.CanvasTexture(canvas(W,Hh,c=>{c.fillStyle=l?'#c6c4c2':'#c2bfbb';c.fillRect(0,0,W,Hh);const X=x=>(x-X0)*k,Z=z=>(z+ZW)*k;
  if(!l){const g=c.createLinearGradient(0,0,W,0);g.addColorStop(0,'rgba(255,255,255,.5)');g.addColorStop(.35,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,W,Hh);c.shadowColor='rgba(30,20,10,.45)';c.shadowBlur=26;c.fillStyle='rgba(40,30,20,.24)';c.fillRect(X(541.500),Z(-50),X(555.5)-X(541.5),Z(50)-Z(-50));c.shadowBlur=0}
  for(const[z,r]of l?[[29,14],[-2.500,12]]:[[17,10],[36.500,11],[-17,10],[-36.5,11]]){const x=X(l?548.500:546.5),g=c.createRadialGradient(x,Z(z),4,x,Z(z),r*k*.8);g.addColorStop(0,'rgba(255,226,170,.6)');g.addColorStop(1,'rgba(255,226,170,0)');c.fillStyle=g;c.fillRect(0,0,W,Hh)}
  c.shadowColor='rgba(20,12,5,.85)';c.shadowBlur=11;c.shadowOffsetX=5000;c.fillStyle='#000';for(const s of solids[l])c.fillRect(X(s[0])-5000,Z(s[2]),(s[1]-s[0])*k,(s[3]-s[2])*k);c.shadowOffsetX=0;c.shadowBlur=0}))}
function floorMat(l){const t=shadeMap(l);t.colorSpace=T.SRGBColorSpace;t.flipY=false;const m=new T.MeshStandardMaterial({roughness:.2,envMapIntensity:l?.8:.25,depthTest:!!l,depthWrite:!!l});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{tR:{value:l?zelT:mir.rt.texture},uM:mir.M,uOn:l?{value:0}:mir.u,tL:{value:t},tZ:{value:zelT}});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vQ;').replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vQ;uniform sampler2D tR,tL,tZ;uniform mat4 uM;uniform float uOn;'+GN).replace('#include <color_fragment>',`vec2 p=vQ.xz;float px=max(length(dFdx(p)),length(dFdy(p)));vec2 q=p/vec2(1.5,.9);q.x+=step(1.,mod(floor(q.y),2.))*.5;vec2 id=floor(q),f=fract(q);float e=min(min(f.x,1.-f.x)*1.5,min(f.y,1.-f.y)*.9);float hh=h2(id+4.);
  vec2 w=p+hh*17.;float n=fb(w*.8);float v=abs(sin((w.x*.7+w.y)*1.1+n*9.));vec3 c=mix(vec3(.80,.75,.665),vec3(.70,.635,.54),fb(w*2.3));c=mix(c,vec3(.52,.44,.34),(1.-smoothstep(0.,.16,v))*.32);c*=.94+.1*hh;c=mix(c*.6,c,smoothstep(.001,.004+px*.8,e)*.9+.1);
  float az=abs(p.y),bd=0.;${l?'':'if(p.x<556.)bd=step(5.2,az)*step(az,6.2)*step(541.,p.x);bd=max(bd,step(abs(p.x-540.2),.5)*step(az,50.));bd=max(bd,step(abs(p.x-568.),.5));bd=max(bd,step(55.5,p.x)*step(p.x,567.5)*step(abs(az-5.7),.5));float rd=length(p-vec2(533.,58.));bd=max(bd,step(3.6,rd)*step(rd,4.6));float ro=length(p-vec2(534.5,0.));bd=max(bd,step(3.4,ro)*step(ro,4.4));'}
  c=mix(c,pow(texture2D(tZ,p*.5).rgb,vec3(1.))*.9,bd);
  c*=texture2D(tL,(p-vec2(520.,-66.))/vec2(52.,132.)).rgb*1.38;diffuseColor.rgb=c;`)
  .replace('#include <opaque_fragment>',`if(uOn>.5){vec4 r=uM*vec4(vQ,1.);vec2 u=r.xy/r.w;vec3 k=vec3(0.);float bl=.0022;for(int i=-3;i<=3;i++){float fi=float(i);k+=min(texture2D(tR,u+vec2(bl*.6*fi,bl*2.2*fi)).rgb,vec3(4.))/7.;}
   float fr=.09+.62*pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.6);outgoingLight=mix(outgoingLight,k*mix(vec3(1.),diffuseColor.rgb*1.3,.35),fr);}
  #include <opaque_fragment>`)};return m}
mir.u={value:1};
const flr=new T.Mesh(new T.PlaneGeometry(52,ZW*2).rotateX(-Math.PI/2),floorMat(0));flr.position.set(546,0,0);flr.renderOrder=-7;flr.receiveShadow=true;hall.add(flr);
const flr1=new T.Mesh(new T.PlaneGeometry(14.200,100).rotateX(-Math.PI/2),floorMat(1));flr1.position.set(548.1,LV,0);flr1.receiveShadow=true;hall.add(flr1);
function mirror(){if(!mir.on||mode!=='term'){mir.u.value=0;return}mir.u.value=1;const w=Math.round(innerWidth*PR*.5),h=Math.round(innerHeight*PR*.5);if(mir.rt.width!==w||mir.rt.height!==h)mir.rt.setSize(w,h);
  const c=mir.cam,d=new T.Vector3(0,0,-1).applyQuaternion(cam.quaternion),u=new T.Vector3(0,1,0).applyQuaternion(cam.quaternion);c.position.set(cam.position.x,-cam.position.y,cam.position.z);c.lookAt(c.position.x+d.x,c.position.y-d.y,c.position.z+d.z);c.projectionMatrix.copy(cam.projectionMatrix);c.projectionMatrixInverse.copy(cam.projectionMatrixInverse);c.updateMatrixWorld();
  mir.M.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
  const hid=[flr,ground,flats,...trees];hid.forEach(o=>o.visible=false);const au=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;R.setRenderTarget(mir.rt);R.clear();R.render(S,c);R.setRenderTarget(null);R.shadowMap.autoUpdate=au;hid.forEach(o=>o.visible=true)}

/* façade vue de loin, quand l'intérieur est masqué */
const hallX=new T.Group();{const g=new Mb();g.set(.08,.3).box(546,0,0,51.8,13,ZW*2,'#5d97aa').set(.4,.3);for(let z=-ZW;z<=ZW;z+=6)g.box(519.900,0,z,.4,13,.3,'#f4f1ea');g.set(.5).box(546,13,0,53,2.200,ZW*2,'#efe6d6');hallX.add(g.mesh());hallX.visible=false;S.add(hallX)}
{const r=new Batch();r.box(546,16.2,0,55,.5,ZW*2+1,'#f7f2e8');for(let i=0;i<8;i++){const x=523+i*6.6;r.box(x,roofY(x)+.35,0,6.7,16.2-roofY(x)-.3,ZW*2,'#ddd2be')}S.add(r.mesh())}

/* ───────── Foule ───────── */
const folk=[];const walker=(b,L,v,o={})=>{const k=Math.floor(rnd()*L.length),k2=(k+1)%L.length,t=rnd(),q=actor(b,{L,k:k2,v,off:rnd()*1.2-.6,x:lerp(L[k][0],L[k2][0],t),y:lerp(L[k][2]||0,L[k2][2]||0,t),z:lerp(L[k][1],L[k2][1],t),...o});if(o.bag)q.bagC=pick(BC);folk.push(q);return q};
const PA={land:[[568.500,-40],[568.5,40]],
  in:[[570,1],[562,3],[557.500,4.400],[548,4.4],[544,3],[538.700,6],[538.7,10.500],[543.800,10.5],[543.8,47.500],[538,48],[537.500,20],[539.300,9],[538,-6],[528.500,-8],[528.900,8],[540,1.500],[548,4.4],[557.500,4.4],[563,2]],
  esc:[[528.300,9],[528.700,13],[530.400,13],[540.800,13,LV],[543.300,13,LV],[543.500,43,LV],[543.500,16.900,LV],[543.200,15,LV],[540.8,15,LV],[530.4,15,0],[528.400,15],[528.4,20],[530.600,22],[530.600,10]],
  up2:[[543.300,-26,LV],[543.4,10,LV]],north:[[543.800,-8],[543.8,-48],[530,-49],[529.600,-23],[529,-6]],
  south:[[538,22],[538,50],[541,56],[539.600,63],[529,63.5],[529,52],[529.800,46],[530.6,24],[534,20]],end:[[524.500,-55],[543,-55],[543,-51],[526,-50]]};
const S1={bag:1};
for(const[b,p,v,o]of[['karim','in',1.3,S1],['nadia','in',1.2,S1],['youssef','in',1.35],['salma','in',1.1],['driss','in',1.2,S1],['imane','in',1.2],['amine','in',1.15,{color:col('#c0392b'),face:4}],['khadija','in',.95],['karim','esc',1.1],['nadia','esc',1.1],['hassan','esc',1],['youssef','esc',1.1,S1],['imane','esc',1.1],['lina','esc',1.05,{face:4,color:col('#c86a8a')}],['nadia','up2',1],['hassan','up2',.95],['youssef','up2',1.2],['amine','up2',1.15,{color:col('#3f7d5a'),face:6}],['driss','up2',1.05],['nadia','north',1.15,S1],['karim','north',1.3],['hassan','north',1],['salma','north',1.05],['driss','north',1.2,S1],['imane','north',1.1,S1],['khadija','south',.95],['karim','south',1.25,S1],['lina','south',1.1,{face:6,color:col('#7a5fb0')}],['hassan','south',1],['nadia','south',1.15],['youssef','south',1.3,S1],['youssef','end',1.1],['salma','end',1],['karim','land',1.25,S1],['nadia','land',1.2,S1],['salma','land',1.05],['hassan','land',.95],['amine','land',1.15,{color:col('#2f6fa8'),face:3}],['driss','land',1.2,S1],['imane','land',1.15,S1],['youssef','land',1.3]])if(CROWD[b])walker(b,PA[p],v,o);
/* assis, au travail, dans la file, en conversation */
const still=[];const idle=(b,x,y,z,h,pose,o={})=>{if(!CROWD[b])return null;const q=actor(b,{x,y,z,h,h0:h,pose,still:1,lodMin:1,...o});still.push(q);return q};
const ALL=['karim','nadia','youssef','salma','driss','imane','hassan','khadija'].filter(k=>CROWD[k]);
seats.sort(()=>rnd()-.5);let sn=0;for(const[x,z,ry,l,y]of seats){if(sn>=24)break;if(actors.some(q=>q.still&&Math.hypot(q.x-x,q.z-z)<.55))continue;const caf=x>542;idle(ALL[sn%8],x,l?LV+.02:.01,z,-ry,caf&&sn%2?7:6);sn++}
const STAFF={};stand.forEach(([x,z,d,c,t,l],i)=>{const q=idle(['driss','nadia','karim','imane','youssef','salma'][i%6],x,l?LV+.02:.015,z,d<0?-Math.PI/2:Math.PI/2,0,{color:col(c)});if(!q)return;if(x>550&&!l)STAFF[z<-26?'souk':'cafe']=q;if(l&&z>10)STAFF.burger=q;if(l&&z<10)STAFF.glace=q});
STAFF.jouets=idle('karim',552.600,.015,33.5,-Math.PI/2,0,{color:col('#e8452f')});STAFF.parfum=idle('nadia',551.900,.015,14.200,-Math.PI/2,0,{color:col('#26202c')});
for(let i=0;i<8;i++)idle(ALL[(i*3)%8],564.2,0,(i%2?1:-1)*(12.500+i*1.700),-Math.PI/2+(rnd()-.5)*.6,i%3?0:8,i%2?{bag:1,bagC:pick(BC)}:{});
/* personnes qui discutent vraiment, avec les voix en darija */
const PAIRS=[[540.300,21,.95,1.2,0,'karim','driss','neighbours',[[6.0125,1.4173],[7.4297,1.4714],[8.9012,1.342]]],[537.200,-33.500,.9,.3,0,'salma','khadija','neighbours',[[0,1.1187],[1.1187,2.9339],[4.0526,1.9598]]],[543.900,-20.600,.9,2.2,1,'youssef','karim','neighbours',[[13.3253,1.5517],[14.877,1.0942],[15.9712,.977]]],[566.200,5.600,.95,1.900,0,'youssef','driss','friends',[[11.96,2.38],[14.34,.97]]],[530.800,51.300,.9,.6,0,'imane','nadia','friends',[[0,2.25],[2.25,2.85],[5.1,1.86]]],[549.900,-13.400,.9,1.500,0,'hassan','driss','shops',[[16.8761,1.2462],[18.1224,1.616]]]].map(([x,z,d,a,l,A,B,bank,cues])=>{const y=l?LV:0,m=[[A,1],[B,-1]].map(([b,s])=>{const px=x+Math.cos(a)*d/2*s,pz=z+Math.sin(a)*d/2*s;return idle(b,px,y,pz,Math.atan2(x-px,-(z-pz)),3,{talk:0})});solid(x,z,Math.abs(Math.cos(a))*d+.5,Math.abs(Math.sin(a))*d+.5,0,l);return{x,z,y,m,bank,cues,i:0,next:0}}).filter(p=>p.m[0]&&p.m[1]);
/* le héros */
ME2=actor('amine',{size:1.02,face:3,color:col('#efb51f'),lod:0,run:0,notice:9});ME2.hide=true;
const packM=new Mb().set(.75,0,0,3).rb(0,0,0,.235,.30,.12,'#13807d',.045).rb(0,-.03,.068,.17,.15,.05,'#0f6b69',.025).set(.3,.8).box(0,.045,.094,.10,.006,.006,'#c9cdd2').set(.75,0,0,3).rb(0,.12,.062,.12,.07,.02,'#f2c230',.01);for(const s of[-1,1]){const w=[[.072,.135,-.045],[.076,.178,-.105],[.077,.165,-.185],[.077,.115,-.238],[.079,.04,-.262],[.082,-.045,-.252],[.098,-.10,-.19],[.112,-.12,-.10],[.098,-.12,-.03]];for(let i=0;i<w.length-1;i++)packM.bar([s*w[i][0],w[i][1],w[i][2]],[s*w[i+1][0],w[i+1][1],w[i+1][2]],i<5?.013:.008,'#0f5f5d',6)}
const pack=packM.mesh();pack.matrixAutoUpdate=false;hall.add(pack);const packL=new T.Matrix4();
function placeHero(){const q=ME2,C=CROWD.amine,p=C.p,J=p.joints[p.bones.indexOf('chest')],off=q.run&&C.rigOffset?C.rigOffset:0;pack.visible=!q.hide;if(q.hide)return;packL.makeTranslation(0,J[1]+.045,J[2]+.135);pack.matrix.copy(matOf(q)).multiply(boneOf(q,'chest',off)).multiply(packL);pack.matrixWorldNeedsUpdate=true}

/* anneaux de vol */
const ringG=new T.TorusGeometry(1,.055,10,48),ringM=[new T.MeshBasicMaterial({color:'#ffd23f',fog:false}),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.55,fog:false}),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.28,fog:false})];
const ringO=ringM.map(m=>{const r=new T.Mesh(ringG,m);r.visible=false;S.add(r);return r});

/* poste de pilotage */
const pit=new T.Group();const pfdC=canvas(512,384,()=>{}),pfdT=tex(pfdC);{const b=new Batch();b.box(0,-1.12,-1.35,3.4,.5,.6,'#34313f',0,.12).box(0,-.66,-1.3,3.5,.06,.5,'#1c1a23').box(0,-1.5,-.9,3.400,.6,.3,'#3a3745');for(const s of[-1,1])b.box(s*.98,-.75,-1.35,.075,1.9,.09,'#3a3745',0,.0,s*-.22).box(s*1.7,-.6,-.7,.1,1.9,.1,'#3a3745',0,.1,s*-.12);b.box(0,.72,-1.2,3.4,.3,.3,'#3a3745');const m=b.mesh(VC,false);m.receiveShadow=false;pit.add(m);
  const s=new T.Mesh(new T.PlaneGeometry(.5,.375),new T.MeshBasicMaterial({map:pfdT,toneMapped:false,fog:false}));s.position.set(0,-.667,-.78);s.rotation.x=-.2;s.scale.setScalar(.8);pit.add(s);const fr=new T.Mesh(new T.BoxGeometry(.45,.35,.03),new T.MeshBasicMaterial({color:'#17151d',fog:false}));fr.position.set(0,-.672,-.8);fr.rotation.x=-.2;pit.add(fr);pit.visible=false;pit.scale.setScalar(.9);cam.add(pit)}
function pfd(){const c=pfdC.getContext('2d'),w=512,h=384;c.save();c.fillStyle='#2f86d0';c.fillRect(0,0,w,h);c.translate(w/2,h/2);c.rotate(-P.rl);c.translate(0,P.pt/D*9);c.fillStyle='#8a5a2c';c.fillRect(-600,0,1200,900);c.fillStyle='#fff';c.fillRect(-600,-2,1200,4);for(let i=-3;i<4;i++)if(i)c.fillRect(-46,-i*90-1.5,92,3);c.restore();
  c.fillStyle='#ffd23f';c.fillRect(w/2-96,h/2-4,58,8);c.fillRect(w/2+38,h/2-4,58,8);c.fillRect(w/2-5,h/2-5,10,10);c.fillStyle='rgba(20,20,28,.82)';c.fillRect(0,0,112,h);c.fillRect(w-112,0,112,h);c.fillStyle='#fff';c.font='700 46px '+F;c.textAlign='center';c.textBaseline='middle';c.fillText(Math.round(P.v*3.6),56,h/2);c.fillText(Math.round(P.y),w-56,h/2);c.font='600 24px '+F;c.fillText('km/h',56,h/2+42);c.fillText('m',w-56,h/2+42);c.fillText(hdg()+'°',w/2,h-24);pfdT.needsUpdate=true}

/* ───────── Heure du jour ───────── */
const TIMES=[
 {n:'Matin',top:'#2f78c4',hor:'#cfe2ec',glow:'#fff3d6',dir:[-.62,.62,.42],sc:'#fff1d8',si:3.300,hs:'#cfe4f5',hg:'#a89468',hi:1.7,ex:1,l:.35,night:0},
 {n:'Coucher de soleil',top:'#4a5fa8',hor:'#f6a56a',glow:'#ffb15c',dir:[-.9,.23,-.32],sc:'#ffb070',si:3.6,hs:'#c9a6c4',hg:'#9a6b4c',hi:1.45,ex:1.02,l:.9,night:.35},
 {n:'Nuit',top:'#0a1030',hor:'#26315c',glow:'#aebfff',dir:[-.55,.6,-.5],sc:'#9fb4ff',si:.75,hs:'#5a6aa8',hg:'#2c2a3c',hi:.95,ex:1.12,l:1.25,night:1}];
let tod=clamp(store.get('heure',0),0,2),env=null;const pm=new T.PMREMGenerator(R),envS=new T.Scene();
function setTime(i){tod=i;const t=TIMES[i];store.set('heure',i);skyU.top.value.set(t.top);skyU.hor.value.set(t.hor);skyU.glow.value.set(t.glow);skyU.sun.value.set(...t.dir).normalize();
  sun.color.set(t.sc);sun.intensity=t.si;hemi.color.set(t.hs);hemi.groundColor.set(t.hg);S.fog.color.set(t.hor);R.toneMappingExposure=t.ex;U.night.value=t.night;lampU.k.value=t.l;
  LIT.emissiveIntensity=t.night*.16;for(const m of[...mats,myMats])m.f.emissiveIntensity=t.night*.9;cloU.lit.value.set(['#ffffff','#ffd2ab','#4a5686'][i]);cloU.shd.value.set(['#9db0c6','#a8707c','#1a2347'][i]);
  sky.position.set(0,0,0);sky.scale.setScalar(.05);S.remove(sky);envS.add(sky);const e=pm.fromScene(envS,0,.1,100);if(env)env.dispose();env=e;S.environment=e.texture;envS.remove(sky);sky.scale.setScalar(1);S.add(sky);
  $('bTime').textContent='Heure : '+t.n.toLowerCase();setHemi()}
const inEnv=[];function setHemi(){const t=TIMES[tod],i=mode==='term';hemi.intensity=i?[.78,.75,.62][tod]:t.hi;R.toneMappingExposure=t.ex*(i?[.86,.9,.95][tod]:1);hemi.color.set(i?['#fff3e2','#ffe3cd','#ffdcb0'][tod]:t.hs);hemi.groundColor.set(i?['#c2ab87','#b58d6a','#8a7050'][tod]:t.hg);S.environment=env.texture;
  if(i){if(!inEnv[tod]){const c=new T.WebGLCubeRenderTarget(128,{type:T.HalfFloatType}),k=new T.CubeCamera(.3,400,c);k.position.set(538,4.200,2);const h0=hemi.intensity;hemi.intensity=[2.300,2.200,1.900][tod];mir.u.value=0;crowd(.001);focus(538,0,0,60);sky.position.copy(k.position);const tm=R.toneMapping;k.update(R,S);R.toneMapping=tm;hemi.intensity=h0;inEnv[tod]=pm.fromCubemap(c.texture);c.dispose()}S.environment=inEnv[tod].texture}}

/* ───────── Trafic ───────── */
function route(pts,r=38){const p=[];const V=pts.map(q=>new T.Vector2(q[0],q[1]));p.push(V[0]);for(let i=1;i<V.length-1;i++){const a=V[i-1],b=V[i],c=V[i+1],k=Math.min(r,a.distanceTo(b)/2,b.distanceTo(c)/2),s=b.clone().lerp(a,k/a.distanceTo(b)),e=b.clone().lerp(c,k/b.distanceTo(c));for(let j=0;j<=10;j++){const t=j/10;p.push(s.clone().multiplyScalar((1-t)**2).addScaledVector(b,2*t*(1-t)).addScaledVector(e,t*t))}}p.push(V[V.length-1]);
  const d=[0];for(let i=1;i<p.length;i++)d.push(d[i-1]+p[i].distanceTo(p[i-1]));return{len:d[d.length-1],at(s){s=clamp(s,0,this.len);let i=1;while(i<d.length-1&&d[i]<s)i++;const a=p[i-1],b=p[i],t=(s-d[i-1])/((d[i]-d[i-1])||1);return[lerp(a.x,b.x,t),lerp(a.y,b.y,t),Math.atan2(b.x-a.x,-(b.y-a.y))]}}}
const NAMES=FLEET.map(f=>f.name);
const fleet=[];for(let i=0;i<7;i++){const k=i%4;fleet.push({g:makePlane(mats[k]),k,cs:'',st:'park',x:0,y:0,z:0,h:0,pt:0,v:0,rw:'A',ok:false,occ:null,stand:null,t:0,d:0,r:null})}
const NUMS=[120,240,310,450,580,630,740,960];const newName=f=>{let t,n=0;do t=NAMES[f.k]+' '+pick(NUMS);while(n++<30&&fleet.some(o=>o!==f&&o.cs===t));f.cs=t};
const busy=(rw,me)=>fleet.some(f=>f!==me&&f.occ===rw)||(mode==='fly'&&rw==='A');
let TM=1,score=0,streak=0,best=0;
const freeStand=()=>{const a=STANDS.filter(z=>z!==0&&!fleet.some(f=>f.stand===z));return a[Math.floor(rnd()*a.length)]};
const AUTO=()=>mode!=='tower';
const rwPick=()=>mode==='fly'?'B':rnd()<.5?'A':'B';
function final(f,z){const o=fleet.filter(q=>q!==f&&q.st==='final').sort((a,b)=>b.z-a.z)[0];newName(f);f.st='final';f.z=z;f.rw=mode==='fly'?'B':o?(o.rw==='A'?'B':'A'):rwPick();f.x=RW[f.rw].x;f.h=0;f.v=78;f.ok=false;f.pt=3*D;f.occ=null;f.stand=null}
function parked(f,t){newName(f);f.st='park';f.stand=freeStand();f.x=486;f.z=f.stand;f.y=0;f.h=Math.PI/2;f.v=0;f.pt=0;f.t=t;f.occ=null;f.ok=false}
function trafficReset(){score=streak=0;TM=mode==='tower'?1.8:1;for(const f of fleet){f.stand=null;f.st='x';f.occ=null}
  parked(fleet[0],4);parked(fleet[1],30);parked(fleet[2],55);parked(fleet[3],85);final(fleet[4],mode==='tower'?7600:5200);final(fleet[5],12500);
  const h=fleet[6];newName(h);h.rw=mode==='fly'?'B':'A';toHold(h);h.d=h.r.len;h.st='hold';h.stand=null;place(h);for(const e of Object.values(rows))e.remove();rows={};showScore()}
function toHold(f){f.st='taxi';f.d=0;const a=f.rw==='A',z=f.z;f.r=route(a?[[300,z],[300,300],[180,480],[180,1800],[108,1800]]:[[300,z],[300,300],[180,480],[180,2300],[-190,2300],[-190,1800],[-287,1800]])}
function toStand(f){f.stand=freeStand();f.st='in';f.d=0;const z=f.stand,x=RW[f.rw].x;f.r=route(f.rw==='A'?[[x,-480],[x,-650],[180,-650],[180,-420],[300,-300],[300,z],[486,z]]:[[x,-480],[x,-650],[-190,-650],[-190,-2250],[180,-2250],[180,-420],[300,-300],[300,z],[486,z]])}
function place(f){if(f.r&&(f.st==='taxi'||f.st==='in'||f.st==='hold'||f.st==='line')){const q=f.r.at(f.d);f.x=q[0];f.z=q[1];f.h=q[2]}}
function blocked(f){const fx=Math.sin(f.h),fz=-Math.cos(f.h);return fleet.some(o=>{if(o===f||o.y>5||o.st==='park')return false;const dx=o.x-f.x,dz=o.z-f.z,d=Math.hypot(dx,dz);return d<78&&(dx*fx+dz*fz)>d*.72&&!(Math.abs(wrap(o.h-f.h))>2.2)})}
function guided(f){if(mode!=='tower')return;score++;streak++;if(streak>best)best=streak;TM=Math.min(2.7,1.8+score*.05);showScore();if(streak===6&&stamp('tour'))tell('Six avions sans erreur : tampon gagné !','ok',4);else good()}
function around(f,why){f.st='go';f.occ=null;f.ok=false;if(mode==='tower'&&why){streak=0;showScore();bad();tell(why,'no',4,false);SON.say(/occup/.test(why)?'Piste occupée ! Il refait un tour.':'Il refait un tour.')}}
function traffic(dt0){const dt=dt0*TM;
  for(const f of fleet){
    if(f.st==='final'){
      f.z-=f.v*dt;const tx=RW[f.rw].x;f.x+=clamp(tx-f.x,-26*dt,26*dt);f.y=Math.max(0,(f.z-1500)*.0524);f.h=clamp((tx-f.x)*.01,-.22,.22);f.pt=damp(f.pt,(f.y<25?4.5:2.5)*D,1,dt);
      if(!f.occ&&f.z<2750){if(AUTO())f.ok=!busy(f.rw,f);if(!f.ok)around(f,f.cs+" n'avait pas d'autorisation : il refait un tour.");else if(busy(f.rw,f))around(f,'Piste occupée ! '+f.cs+' refait un tour.');else f.occ=f.rw}
      if(f.st==='final'&&f.z<1500){f.st='roll';f.y=0}
    }else if(f.st==='roll'){f.v=Math.sqrt(Math.max(324,6084-2.9*(1500-f.z)));f.z-=f.v*dt;f.pt=damp(f.pt,0,1.2,dt);if(f.z<=-480)toStand(f)}
    else if(f.st==='in'){const v=blocked(f)?0:f.d<70?17:f.r.len-f.d<60?6:18;f.v=damp(f.v,v,2,dt);f.d+=f.v*dt;place(f);if(f.occ&&Math.abs(f.x-RW[f.occ].x)>60){f.occ=null;guided(f)}if(f.d>=f.r.len-.2){f.st='park';f.v=0;f.t=22+rnd()*30;f.occ=null}}
    else if(f.st==='park'){f.t-=dt;if(f.t<0&&fleet.filter(o=>o.st==='taxi'||o.st==='hold'||o.st==='push').length<3){f.st='push';f.d=0;f.rw=rwPick();newName(f);f.ok=false}}
    else if(f.st==='push'){f.d+=5*dt;const L=186,s=Math.min(f.d,L),t=clamp((s-130)/56,0,1);f.x=486-s;f.h=lerp(Math.PI/2,Math.PI,t*t*(3-2*t));if(f.d>=L+15){f.x=300;f.stand=null;toHold(f)}}
    else if(f.st==='taxi'){f.v=damp(f.v,blocked(f)?0:f.r.len-f.d<30?7:18,2,dt);f.d+=f.v*dt;place(f);if(f.d>=f.r.len-.3){f.st='hold';f.v=0;f.t=0}}
    else if(f.st==='hold'){f.t+=dt;if(AUTO()&&f.t>6&&!busy(f.rw,f)&&!fleet.some(o=>o.st==='final'&&o.rw===f.rw&&o.z<6500))f.ok=true;if(f.ok&&!busy(f.rw,f)){f.st='line';f.occ=f.rw;const x=RW[f.rw].x;f.r=route([[f.x,1800],[x,1800],[x,1650]],45);f.d=0}}
    else if(f.st==='line'){f.v=damp(f.v,17,2,dt);f.d+=f.v*dt;place(f);if(f.d>=f.r.len-1){f.st='off';f.h=0;f.x=RW[f.rw].x}}
    else if(f.st==='off'||f.st==='go'){f.v=Math.min(110,f.v+2.9*dt);if(f.v>76||f.st==='go'){f.pt=damp(f.pt,11*D,.9,dt);if(f.pt>5*D)f.y+=f.v*Math.sin(f.pt-3*D)*dt}f.z-=f.v*Math.cos(f.pt)*dt;f.h=0;
      if(f.occ&&f.y>25){f.occ=null;guided(f)}if(f.z<-9500){f.st='away';f.t=3+rnd()*8}}
    else if(f.st==='away'){f.t-=dt;f.y=9000;if(f.t<0){const m=Math.max(0,...fleet.filter(o=>o.st==='final').map(o=>o.z));final(f,Math.max(10500,m+(mode==='fly'?8000:4200)))}}
    const g=f.g;g.position.set(f.x,f.y,f.z);g.rotation.set(f.pt,-f.h,0);g.visible=f.st!=='away';g.userData.gear.visible=f.y<420;g.userData.bc.visible=(U.time.value+f.k*.3)%1.2<.15;
  }}

/* ───────── Commandes ───────── */
const key={},joy={x:0,y:0};let look={dx:0,dy:0};
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;key[e.code]=1;if(/Arrow|Space/.test(e.code)&&mode!=='home')e.preventDefault();if(e.repeat||mode==='home')return;
  if(e.code==='Escape')home();if(mode==='term'&&(e.code==='KeyE'||e.code==='Space'||e.code==='Enter')&&!$('act').hidden&&document.activeElement!==$('act'))$('act').click();
  if(mode==='fly'){if(e.code==='KeyG')$('bGear').click();if(e.code==='KeyC')$('bView').click();if(e.code==='KeyT')$('bTurbo').click()}});
addEventListener('keyup',e=>key[e.code]=0);addEventListener('blur',()=>{for(const k in key)key[k]=0;joy.x=joy.y=0;knob()});
const kx=()=>(key.ArrowRight||key.KeyD?1:0)-(key.ArrowLeft||key.KeyA?1:0),ky=()=>(key.ArrowUp||key.KeyW?1:0)-(key.ArrowDown||key.KeyS?1:0);
const stick=$('stick'),knob=()=>stick.firstElementChild.style.transform=`translate(${joy.x*36}px,${-joy.y*36}px)`;
let sid=null;const sm=e=>{const r=stick.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/50,y=-(e.clientY-r.top-r.height/2)/50;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy.x=x;joy.y=y;knob()};
stick.addEventListener('pointerdown',e=>{sid=e.pointerId;stick.setPointerCapture(sid);sm(e);audio()});stick.addEventListener('pointermove',e=>{if(e.pointerId===sid)sm(e)});for(const n of['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(n,()=>{sid=null;joy.x=joy.y=0;knob()});
const cv=$('c');let lid=null,lx,ly;cv.addEventListener('pointerdown',e=>{if(lid!==null)return;lid=e.pointerId;lx=e.clientX;ly=e.clientY;try{cv.setPointerCapture(lid)}catch(_){}});cv.addEventListener('pointermove',e=>{if(e.pointerId!==lid)return;look.dx+=e.clientX-lx;look.dy+=e.clientY-ly;lx=e.clientX;ly=e.clientY});for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>lid=null);
const thr=$('thr');let tid=null;const setThr=v=>{P.thr=clamp(v,0,1);thr.children[1].style.height=P.thr*100+'%';thr.children[2].style.bottom=P.thr*100+'%';thr.setAttribute('aria-valuenow',Math.round(P.thr*100))};const tmv=e=>{const r=thr.getBoundingClientRect();setThr((r.bottom-12-e.clientY)/(r.height-24))};
thr.addEventListener('pointerdown',e=>{tid=e.pointerId;thr.setPointerCapture(tid);tmv(e);audio()});thr.addEventListener('pointermove',e=>{if(e.pointerId===tid)tmv(e)});for(const n of['pointerup','pointercancel'])thr.addEventListener(n,()=>tid=null);

/* ───────── Modes ───────── */
let mode='home',camV=new T.Vector3(),orbit=.6;
const show=(id,v)=>$(id).hidden=!v;
function enter(m){mode=m;if(SON.c||m!=='home')audio();SON.enter(m);sayTxt='';sayUntil=0;show('home',m==='home');show('hud',m!=='home');show('uiFly',m==='fly');show('uiTower',m==='tower');show('stick',m==='term'||m==='fly');show('act',false);
  hall.visible=m==='term'||m==='home';hallX.visible=!hall.visible;far.forEach(o=>o.visible=m==='fly');trees.forEach(o=>o.castShadow=m==='fly');trees[0].count=m==='fly'?650:170;cabIn.visible=m==='tower';cabX.visible=m!=='tower';pit.visible=false;ringO.forEach(r=>r.visible=false);joy.x=joy.y=0;knob();look.dx=look.dy=0;
  if(m!=='term'){ME2.hide=true;placeHero()}if(m!=='fly')parkMe();for(const s of['level','paint','pass','end'])show(s,false);setHemi();trafficReset();fit()}
function home(){enter('home');drawPass()}

/* Terminal */
const H={x:570,y:0,z:0,l:0,h:-Math.PI/2,cam:-Math.PI/2,cp:.16,bag:true,hold:null,ride:null,ph:0,am:0,d:4.6,u:0,v:0,toy:-1};
const near=(x,z,l=0)=>H.l===l&&Math.hypot(H.x-x,H.z-z);
const take=n=>{H.hold=n};
const HOT=[
 {x:561.800,z:-11,r:3.300,t:'Donner la valise',f(){H.bag=false;tell(stamp('valise')?'Valise envoyée ! Elle part vers l\'avion. Tampon gagné !':'Ta valise est déjà en route.','ok',5)}},
 {x:560.500,z:0,r:3.400,t:'Lire le tableau',f(){brdN++;board();const s=stamp('tableau');if(!s)SON.fx('chime',{vol:.3});setTimeout(()=>{tell('Dernier appel pour '+DEST[brdN%10][0]+' !'+(s?' Tampon gagné !':''),'ok',6,false);SON.say(['Dernier appel pour '+DEST[brdN%10][0]+' !'],'pa','a')},s?1100:2100)}},
 {x:551.500,z:0,r:2.600,auto(){if(!got.has('securite')){stamp('securite');tell('Bip ! Contrôle passé. Tampon gagné !','ok',4)}}},{x:551.5,z:4.4,r:2.6,auto(){HOT[2].auto()}},{x:551.5,z:-4.4,r:2.6,auto(){HOT[2].auto()}},
 {x:550,z:-17,r:3,t:'Boire un thé',f(){take('the');SON.play('street',14.6,3.3,{vol:.5,x:551,z:-15,y:0});SON.play('foley',3.36,.5,{vol:.5,when:1.2});serve('cafe','voices',46,1.14,1.6);tell(stamp('the')?'Un thé à la menthe bien chaud. Tampon gagné !':'Tu en reprends un ? À ta santé !','ok',4)}},
 {x:548.800,z:14.800,r:2.600,t:'Essayer un parfum',f(){mist();SON.fx('spray',{vol:.55});tell(stamp('parfum')?'Pschitt ! Ça sent la fleur d\'oranger. Tampon gagné !':pick(['Pschitt ! Ça sent la rose.','Pschitt ! Ça sent le jasmin.','Pschitt ! Ça sent le bois de cèdre.']),'ok',4)}},
 {x:548.800,z:33.400,r:3,t:'Choisir un jouet',f(){H.toy=(H.toy+1)%3;take(TOYS[H.toy]);tell((['Un ballon rouge','Un petit avion','Un ours en peluche'][H.toy])+' ! '+(stamp('jouet')?'Tampon gagné !':'Appuie encore pour changer.'),'ok',4)}},
 {x:548.500,z:-36.500,r:3,t:'Sentir les épices',f(){serve('souk','voices',13.32,2.07,0);tell(pick(['Le safran colore le riz en jaune.','Le cumin parfume le tajine.','La cannelle va très bien avec les oranges.']),'ok',5)}},
 {x:527.200,z:61.500,r:2.600,t:'Caresser le chat',f(){SON.fx('purr',{vol:.7,x:524.9,z:61,y:0});tell(stamp('chat')?'Miaou ! Tu as trouvé le chat de l\'aéroport. Tampon gagné !':'Le chat ronronne.','ok',4)}},
 {x:522.300,z:32,r:2.600,t:'Saluer la cigogne',f(){SON.fx('clatter',{vol:.55});tell(stamp('cigogne')?'La cigogne claque du bec pour te répondre. Tampon gagné !':'La cigogne claque du bec pour te répondre.','ok',4)}},
 {x:535,z:-63,r:3,t:'Monter à la tour',f(){startTower()}},
 {x:523.300,z:0,r:3,t:'Embarquer',f(){show('level',true)}},
 {x:536.800,z:-24,r:1.800,t:"Prendre l'ascenseur",f(){lift()}},{x:542.400,z:-24,r:1.500,l:1,t:"Prendre l'ascenseur",f(){lift()}},
 {x:542.300,z:-14,r:1.700,l:1,t:'Glisser !',f(){H.ride='slide';H.u=.02;H.v=1.5;H.hold=null;}},
 {x:550,z:29,r:3.300,l:1,t:'Commander un burger',f(){take('burger');SON.fx('bite',{vol:.5,when:.5});serve('burger','voices',55.36,.85,.2);tell(stamp('burger')?'Un burger Casa bien garni ! Tampon gagné !':'Bon appétit !','ok',4)}},
 {x:549.800,z:-2.500,r:3,l:1,t:'Prendre une glace',f(){take('glace');serve('glace','voices',46,1.14,.2);tell(stamp('glace')?'Fraise et pistache, miam ! Tampon gagné !':'Encore deux boules !','ok',4)}},
 {x:549,z:-34,r:2.400,l:1,t:'Entrer dans le simulateur',f(){flight='land';mf();show('level',true)}},
 {x:551.500,z:-43,r:2.400,l:1,t:'Jouer',f(){SON.fx('arcade',{vol:.35});tell('Nouveau record ! '+(1+Math.floor(Math.random()*90))*100+' points.','ok',3)}}];
/* parfum : fines gouttes */
const MI={t:9};{const n=90,g=new T.BufferGeometry(),p=new Float32Array(n*3),v=[];for(let i=0;i<n;i++)v.push([rnd()-.5,rnd()*.9+.2,rnd()-.5]);g.setAttribute('position',new T.BufferAttribute(p,3));const m=new T.Points(g,new T.PointsMaterial({color:'#ffe9c4',size:.07,transparent:true,opacity:0,depthWrite:false}));m.frustumCulled=false;hall.add(m);MI.step=dt=>{MI.t+=dt;m.visible=MI.t<2;if(!m.visible)return;const k=1-Math.exp(-MI.t*2.5);for(let i=0;i<n;i++){p[i*3]=MI.x+v[i][0]*1.8*k;p[i*3+1]=1.15+v[i][1]*k*.9-MI.t*MI.t*.12;p[i*3+2]=MI.z+v[i][2]*1.8*k}g.attributes.position.needsUpdate=true;m.material.opacity=.8*(1-MI.t/2)}}
function mist(){MI.t=0;MI.x=H.x+Math.sin(H.h)*.7;MI.z=H.z-Math.cos(H.h)*.7}
function lift(){H.ride='lift';H.to=1-H.l;EL.y=H.l*LV;H.u=0;H.x=EL.x;H.z=EL.z;SON.fx('ding',{vol:.35});SON.fx('door',{vol:.4,when:.3})}
let hot=null,ambT=25;
const serve=(who,bank,s,d,when)=>{const q=STAFF[who];if(!q)return;SON.load(bank);SON.play(bank,s,d,{vol:2.1,x:q.x,z:q.z,y:q.y,far:12,actor:q,when,send:.15})};
function startTerm(){Object.assign(H,{x:569.500,y:0,z:0,l:0,h:-Math.PI/2,cam:-Math.PI/2,cp:.14,bag:true,hold:null,ride:null,am:0,d:4.6});ambT=30;enter('term');SON.fx('chime',{vol:.3});setTimeout(()=>{if(mode==='term'&&!H.ride)tell('Bienvenue ! Donne ta valise, à droite.')},900)}
function termTip(){const g=n=>!got.has(n);if(H.ride==='cart')return'En voiture ! Admire les avions.';if(H.ride)return sayTxt||'C\'est parti !';
  if(H.l){if(g('burger'))return'Casa Burger est au bout, à côté des escalators.';if(g('glace'))return'Une glace ? Le glacier est à l\'étage.';if(g('toboggan'))return'Trouve le toboggan orange… et glisse !';return'Il y a un simulateur de vol au fond de l\'étage.'}
  if(g('valise'))return'Donne ta valise au comptoir, à droite.';if(g('tableau'))return'As-tu lu le tableau des départs ?';if(g('securite'))return'Passe sous un portique de contrôle.';if(g('jouet'))return'Le magasin de jouets est à gauche.';if(g('parfum'))return'Essaie un parfum chez Fleur d\'Oranger.';if(g('burger')||g('glace')||g('toboggan'))return'Prends l\'escalator pour monter à l\'étage.';if(g('the'))return'Un thé t\'attend au Café Atlas.';if(g('voiturette'))return'Monte dans la voiturette, près des fenêtres.';if(g('cigogne'))return'Près des fenêtres, une cigogne a fait son nid.';if(g('chat'))return'Un chat se cache près de la fontaine.';return'Va à la porte 7 pour embarquer, ou à la tour, tout au nord.'}
const hudAct=t=>{const a=$('act');if(t){if(a.textContent!==t)a.textContent=t;if(a.hidden)a.hidden=false}else if(!a.hidden)a.hidden=true};
function term(dt){
  H.cam+=look.dx*.0055;H.cp=clamp(H.cp+look.dy*.004,-.12,.8);look.dx=look.dy=0;
  let x=clamp(joy.x+kx(),-1,1),y=clamp(joy.y+ky(),-1,1),l=Math.min(1,Math.hypot(x,y)),v=0,sit=0,arm=H.hold?1:H.bag?-1:0,camD=4.7,free=true;
  const walk=()=>{if(l>.12){v=l<.62?l*2.300:lerp(1.500,key.ShiftLeft?5.200:4.300,(l-.62)/.38);const a=H.cam+Math.atan2(x,y);H.h+=wrap(a-H.h)*(1-Math.exp(-11*dt));H.x+=Math.sin(a)*v*dt;H.z-=Math.cos(a)*v*dt;if(lid===null)H.cam+=wrap(a-H.cam)*(1-Math.exp(-1.15*dt))*(Math.abs(wrap(a-H.cam))<2.3?1:0)}};
  if(H.ride==='up'||H.ride==='dn'){const s=H.ride==='up'?1:-1,w=l>.2&&Math.sin(H.cam+Math.atan2(x,y))*s>.3?1.6:0;v=w;H.x+=s*(1.25+w)*dt;H.z=damp(H.z,s>0?ESC.up:ESC.dn,5,dt);H.y=escY(H.x);H.h+=wrap(s*Math.PI/2-H.h)*(1-Math.exp(-6*dt));if(lid===null)H.cam+=wrap(s*Math.PI/2-H.cam)*(1-Math.exp(-1.5*dt));if(s>0&&H.x>542.2){H.l=1;H.y=LV;H.ride=null}if(s<0&&H.x<529){H.l=0;H.y=0;H.ride=null}free=false}
  else if(H.ride==='slide'){const L0=SL.getLength?SL._L||(SL._L=SL.getLength()):30;H.v=Math.min(8.5,H.v+4.5*dt);H.u+=H.v*dt/L0;if(H.u>=.995){H.ride=null;H.l=0;H.y=0;H.x=532.200;H.z=-21.300;H.h=0;H.cam=0;tell(stamp('toboggan')?'Quelle glissade ! Tampon gagné !':'Encore ? Remonte par l\'escalator !','ok',4)}else{const p=SL.getPointAt(H.u),d=SL.getTangentAt(H.u);H.x=p.x;H.z=p.z;H.y=p.y-.70;const a=Math.atan2(d.x,-d.z);H.h+=wrap(a-H.h)*(1-Math.exp(-14*dt));H.cam+=wrap(a-H.cam)*(1-Math.exp(-3.5*dt));sit=1;arm=0;camD=3.6}free=false}
  else if(H.ride==='lift'){H.u+=dt/3.600;const g=clamp(H.u*1.15-.05,0,1),e=g*g*(3-2*g);EL.y=H.to?LV*e:LV*(1-e);H.y=EL.y+.06;if(H.u>=1){H.l=H.to;H.y=H.l*LV;H.x=H.l?542.300:536.900;EL.t=H.l?13:0;H.ride=null;SON.fx('ding',{vol:.35})}H.h=H.cam;free=false;camD=4.2}
  else if(H.ride==='cart'){H.y=.40;H.x=CA.x-Math.cos(CA.h)*-.26-Math.sin(CA.h)*.72;H.z=CA.z+Math.sin(CA.h)*.26+Math.cos(CA.h)*.72;H.h=CA.h;if(lid===null)H.cam+=wrap(CA.h-H.cam)*(1-Math.exp(-1.5*dt));sit=1;camD=5.500;free=false}
  else{walk();
    if(H.l===0&&H.z>24&&H.z<50){if(Math.abs(H.x-533)<.8)H.z+=1.5*dt;else if(Math.abs(H.x-535)<.8)H.z-=1.5*dt}
    const r=.36;for(let it=0;it<2;it++)for(const[a,b,c,d]of solids[H.l]){const nx=clamp(H.x,a,b),nz=clamp(H.z,c,d),dx=H.x-nx,dz=H.z-nz,q=Math.hypot(dx,dz);if(q<r){if(q>1e-4){H.x=nx+dx/q*r;H.z=nz+dz/q*r}else{const m=[[H.x-a,-1,0],[b-H.x,1,0],[H.z-c,0,-1],[d-H.z,0,1]].sort((p,s)=>p[0]-s[0])[0];H.x+=m[1]*(m[0]+r);H.z+=m[2]*(m[0]+r)}}}
    if(H.l===0){H.x=clamp(H.x,X0+1,X1-.7);H.z=clamp(H.z,-ZW+1,ZW-1);H.y=0;if(H.x>529&&H.x<530.600&&Math.abs(H.z-ESC.up)<.62&&l>.12){H.ride='up';if(stamp('escalator'))tell('L\'escalator monte tout seul ! Tampon gagné !','ok',4)}}
    else{H.y=LV;if(H.x<541.900&&Math.abs(H.z-ESC.dn)<.7)H.ride='dn';H.x=clamp(H.x,541.750,554.700);H.z=clamp(H.z,-49.500,49.500)}}
  { const q=ME2,st=CROWD.amine.p.stride*q.size;q.hide=false;q.x=H.x;q.y=H.y;q.z=H.z;q.h=H.h;const run=v>2.3?1:0;q.run=run;q.still=damp(q.still,v>.12?0:1,v>.12?16:9,dt);if(q.still<.02)q.still=0;if(q.still>.98)q.still=1;
    q.pose=H.ride==='slide'?7:sit?6:0;if(sit)q.still=1;q.bag=!!H.bag&&!sit;q.grip=H.hold&&!sit&&!H.bag&&!run?1:0;const o=q.ph;q.ph=(q.ph+v*dt/(run?2.05:st*1.12))%1;H.v2=v;
    if(v>.3&&(q.ph<o||(o<.5&&q.ph>=.5)))SON.step(run,{vol:run?.62:.42});
    q.look=damp(q.look,0,3,dt) }
  placeHero();
  for(const n in HOLD)HOLD[n].visible=n===H.hold;if(H.hold){const g=HOLD[H.hold],q=ME2,C=CROWD.amine,off=q.grip?C.cartOffset:q.run?C.rigOffset:q.bag?C.rainOffset:0;handOf(q,off,V2,.055);const s=Math.sin(q.h),c=Math.cos(q.h);g.position.set(q.x+V2.x*c-V2.z*s,q.y+V2.y+(q.grip?.03:0),q.z+V2.x*s+V2.z*c);g.rotation.set(0,-q.h,H.hold==='ballon'?Math.sin(U.time.value*1.7)*.09:0,'YXZ')}
  crowd(dt);MI.step(dt);
  let n=null,bd=1e9;if(!H.ride)for(const h of HOT){if((h.l||0)!==H.l)continue;const d=Math.hypot(H.x-h.x,H.z-h.z);if(d<h.r){if(h.auto)h.auto();else if(d/h.r<bd){bd=d/h.r;n=h}}}
  if(H.ride==='cart')n=CDN;else if(!H.ride&&!n&&H.l===0&&Math.hypot(H.x-CA.x,H.z-CA.z)<2.900)n=CUP;
  hot=n;hudAct(n&&n.t);tell(termTip());
  ambT-=dt;if(ambT<0){ambT=48;if(performance.now()>sayUntil&&!SON.busy()){SON.announce(Math.random()<.25?['Nous vous rappelons de ne pas laisser vos bagages sans surveillance.']:['Mesdames et messieurs.','Embarquement immédiat pour '+pick(DEST)[0]+'.','Porte '+(1+Math.floor(Math.random()*9))+'.'])}}
  /* caméra */
  let dist=camD;const cc=Math.cos(H.cp),sx=Math.sin(H.cam),cz0=Math.cos(H.cam);if(free)for(let q=.7;q<camD;q+=.25){const px=H.x-sx*cc*q,pz=H.z+cz0*cc*q;if(tall[H.l].some(a=>px>a[0]-.3&&px<a[1]+.3&&pz>a[2]-.3&&pz<a[3]+.3)){dist=Math.max(1.5,q-.25);break}}
  H.d=damp(H.d,dist,dist<H.d?18:4,dt);const cx=clamp(H.x-sx*cc*H.d,X0+.6,X1-.6),cz=clamp(H.z+cz0*cc*H.d,-ZW+1,ZW-1);let cy=H.y+1.32+Math.sin(H.cp)*H.d;if(H.l===0&&!H.ride&&cx>540.600)cy=Math.min(cy,cx>546&&cx<555.2&&Math.abs(cz)>8?4:5);
  H.cy=H.cy===undefined||Math.abs(H.cy-cy)>4?cy:damp(H.cy,cy,12,dt);cam.position.set(cx,Math.max(H.y+.3,H.cy),cz);cam.lookAt(H.x+sx*1.4,H.y+1.12,H.z-cz0*1.4);
  if(H.ride==='slide'){const p=SL.getPointAt(Math.max(0,H.u-.1)),q=SL.getPointAt(Math.min(1,H.u+.03));cam.position.set(p.x,p.y+.28,p.z);if(H.u<.1)cam.position.addScaledVector(SL.getTangentAt(0),(H.u-.1)*28);cam.lookAt(q.x,q.y-.05,q.z)}
  focus(H.x,H.y,H.z,30);
  { SON.ear={x:cam.position.x,y:cam.position.y-1,z:cam.position.z,yaw:H.cam};const P1=(x,z,y,r)=>{const q=SON.place(x,z,y);return[clamp(1-q.d/r,0,1)**2,q.pan]};
    SON.set('market',.25,.94,0,.8,1500,.75);const f=P1(533,58,0,24);SON.set('showers',.7*f[0],1.06,f[1],.2,9000,.35);const e=P1(535.5,14,2,17);SON.set('escalator',.34*e[0],1,e[1],.2,5000,.4);
    SON.set('board',H.bag&&H.v2>.2&&!H.ride?.24*Math.min(1,H.v2/2.500):0,.8+H.v2*.09,.15,.09,2600,.3);SON.set('vent',H.ride==='slide'?.5:0,1.25+H.v*.02,0,.12,3500,.2);
    let j=[0,0];for(const p of fleet)if(p.st==='off'||p.st==='roll'||p.st==='go'||p.st==='taxi'||p.st==='in'){const q=SON.place(p.x,p.z,0),a=clamp(1-q.d/1700,0,1)**2*(p.st==='off'||p.st==='go'?.42:p.st==='roll'?.22:.07);if(a>j[0])j=[a,q.pan]}SON.set('jet',j[0],.95,j[1],.5,420,.25) }
}
const CUP={t:'Monter dans la voiturette',f(){H.ride='cart';H.bag=false;SON.fx('beep',{vol:.35});if(stamp('voiturette'))tell('Tut tut ! Tampon gagné !','ok',4)}},CDN={t:'Descendre',f(){H.ride=null;H.y=0;H.x=529.800;H.z=CA.z}};
CA.r=route([[528.100,0],[528.1,47],[526.700,47],[526.700,-47],[528.1,-47],[528.1,-.5]],.7);
function talkers(dt,me){const now=SON.c?SON.c.currentTime:0;for(const p of PAIRS){const on=me&&SON.on&&SON.b[p.bank]&&Math.hypot(p.x-H.x,p.z-H.z)<7&&Math.abs(p.y-H.y)<1;if(on&&now>p.next&&!SON.busy()){const[s,d]=p.cues[p.i],q=p.m[p.i%2];SON.play(p.bank,s,d,{vol:2.1,x:q.x,z:q.z,y:q.y,far:11,actor:q,send:.18});p.i++;p.next=now+d+.18;if(p.i>=p.cues.length){p.i=0;p.next=now+16+Math.random()*14}}
    p.m.forEach((q,i)=>{const j=q.mouth?q.mouth():0,o=p.m[1-i];q.beat=Math.max((q.beat||0)*Math.exp(-dt*3),j);q.pose=damp(q.pose,q.mouth?3.3+1.3*q.beat:3,6,dt);q.listener=o.mouth?1:0;q.syllable=j})}}
function crowd(dt){
  cam.updateMatrixWorld();FR.setFromProjectionMatrix(FM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  for(const f of anim)f(dt);
  const me=mode==='term'&&!H.ride;
  for(const f of folk){const t=f.L[f.k],p=f.L[(f.k||f.L.length)-1],es=(t[2]||0)!==(p[2]||0),fl=p[2]&&t[2],o=f.L===PA.esc?0:f.L===PA.in?f.off*.2:f.off,tx=t[0]+(fl?o*.3:o),tz=t[1]+o,dx=tx-f.x,dz=tz-f.z,d=Math.hypot(dx,dz);
    let w=es?1.05:f.v;if(me&&!es&&Math.abs(f.y-H.y)<1&&Math.hypot(f.x-H.x,f.z-H.z)<.95&&(H.x-f.x)*dx+(H.z-f.z)*dz>0)w=0;
    if(!es&&w)for(const g of folk)if(g!==f&&Math.abs(g.x-f.x)<.8&&Math.abs(g.z-f.z)<.8&&Math.abs(g.y-f.y)<1&&g.who<f.who&&(g.x-f.x)*dx+(g.z-f.z)*dz>0){w*=.25;break}
    f.w=damp(f.w??w,w,5,dt);if(d<.35)f.k=(f.k+1)%f.L.length;else{f.x+=dx/d*f.w*dt;f.z+=dz/d*f.w*dt;f.y=es?escY(f.x):(t[2]||0);const a=Math.atan2(dx,-dz);f.h+=wrap(a-f.h)*(1-Math.exp(-4*dt))}
    f.still=damp(f.still,es||f.w<.2?1:0,7,dt);if(f.still<.02)f.still=0;if(f.still>.98)f.still=1;const ph=f.ph;f.ph=(f.ph+(es?0:f.w)*dt/(CROWD[f.b].p.stride*f.size))%1;
    if(me&&!es&&f.w>.4&&(f.ph<ph||(ph<.5&&f.ph>=.5))&&Math.abs(f.y-H.y)<2&&Math.hypot(f.x-H.x,f.z-H.z)<6)SON.step(0,{vol:.42,x:f.x,z:f.z,y:f.y,far:9});
    if(me){const near2=Math.hypot(f.x-H.x,f.z-H.z)<3.2;f.look=damp(f.look,near2?clamp(wrap(Math.atan2(H.x-f.x,-(H.z-f.z))-f.h),-.9,.9):0,3,dt)}}
  for(const q of still){let a=0;if(q.mate){a=0}else if(me&&Math.hypot(q.x-H.x,q.z-H.z)<4.5&&Math.abs(q.y-H.y)<1)a=clamp(wrap(Math.atan2(H.x-q.x,-(H.z-q.z))-q.h),-.95,.95);q.look=damp(q.look,a,3,dt);if(q.talk===undefined&&q.pose<1&&q.mouth)q.g=damp(q.g||0,1,5,dt);q.ph=(U.time.value*.05+q.wake)%1}
  talkers(dt,me);drawCast();
  const s=Math.sin(CA.h),c=-Math.cos(CA.h),ah=(x,z)=>{const dx=x-CA.x,dz=z-CA.z,q=dx*s+dz*c;return q>0&&q<3.300&&Math.abs(dx*c-dz*s)<.95};const stop=me&&H.l===0&&ah(H.x,H.z)||folk.some(f=>f.y<1&&ah(f.x,f.z));CA.v=damp(CA.v,stop?0:2.6,2.500,dt);CA.u=(CA.u+CA.v*dt)%CA.r.len;const q=CA.r.at(CA.u);CA.x=q[0];CA.z=q[1];CA.h+=wrap(q[2]-CA.h)*(1-Math.exp(-7*dt));cart.position.set(CA.x,0,CA.z);cart.rotation.y=-CA.h;
  cat.userData.t.rotation.z=Math.sin(U.time.value*2.2)*.5}

/* Tour */
const W={yaw:-Math.PI/2+.12,pt:-.09,zoom:false,follow:null};let rows={},tags={};
function startTower(){enter('tower');Object.assign(W,{yaw:-Math.PI/2+.1,pt:-.1,zoom:false,follow:null});$('zoom').setAttribute('aria-pressed',false);tell('Bienvenue à la tour ! Un seul avion à la fois sur chaque piste.','',6)}
function showScore(){$('nScore').textContent=score;$('nStreak').textContent='série '+Math.min(streak,6)+'/6'}
const spell=s=>s.replace(/\d+/,d=>d.split('').join(' '));
function order(f,ok){click();if(f.st==='final'){if(ok){f.ok=true;tell(f.cs+', atterris piste '+RW[f.rw].n+'.','',3,false);SON.say([f.cs,'autorisé à atterrir, piste '+RW[f.rw].n+'.'],'radio','t')}else{around(f);tell(f.cs+' refait un tour. Bien vu !','',3,false);SON.say([f.cs,'refais un tour.'],'radio','t')}}
  else if(f.st==='hold'){if(!ok){W.follow=f;return}if(busy(f.rw,f)){bad();tell('La piste '+RW[f.rw].n+' est occupée. Attends un peu.','no',3,false);SON.say('La piste est occupée. Attends un peu.');return}f.ok=true;tell(f.cs+', décolle piste '+RW[f.rw].n+'.','',3,false);SON.say([f.cs,'autorisé au décollage, piste '+RW[f.rw].n+'.'],'radio','t')}}
function row(f,i){let e=rows[i];if(!e){e=document.createElement('div');e.className='strip';e.innerHTML='<div><b></b><span></span></div><button></button><button></button>';const c=e.children;c[0].onclick=()=>{W.follow=f;click()};c[1].onclick=()=>order(f,true);c[2].onclick=()=>order(f,false);$('strips').append(e);rows[i]=e}
  const a=f.st==='final',km=((f.z-1858)/1000),c=e.children,set=(n,t)=>{if(n.textContent!==t)n.textContent=t};
  e.style.setProperty('--k',RW[f.rw].k);set(c[0].children[0],f.cs);set(c[0].children[1],(a?'Arrive à '+Math.max(0,km).toFixed(1).replace('.',',')+' km':busy(f.rw,f)?'Piste occupée':fleet.some(o=>o.st==='final'&&o.rw===f.rw&&o.z<7000)?'Un avion approche':'Prêt à partir')+' · '+RW[f.rw].n);
  set(c[1],f.ok?'Autorisé':a?'Atterris':'Décolle');c[1].disabled=f.ok;set(c[2],a?'Fais un tour':'Voir');e.className='strip'+(f.ok?' done':a&&km<3?' urg':'')}
const v3=new T.Vector3();let radT=0;
function tower(dt){
  if(look.dx||look.dy){W.follow=null;const k=W.zoom?.0012:.0045;W.yaw+=-look.dx*k*-1*-1;W.pt=clamp(W.pt+look.dy*k,-.7,.3);look.dx=look.dy=0}
  W.yaw+=kx()*dt*.9;W.pt=clamp(W.pt+ky()*dt*.5,-.7,.3);if(kx()||ky())W.follow=null;
  cam.position.set(TOWER.x-2.2,TOWER.eye,TOWER.z);
  if(W.follow){const f=W.follow;if(f.st==='away')W.follow=null;else{const dx=f.x-cam.position.x,dz=f.z-cam.position.z;W.yaw+=wrap(Math.atan2(dx,-dz)-W.yaw)*(1-Math.exp(-4*dt));W.pt=damp(W.pt,Math.atan2(f.y+3-cam.position.y,Math.hypot(dx,dz)),4,dt)}}
  cam.rotation.set(W.pt,-W.yaw,0);const fv=W.zoom?(innerWidth<innerHeight?13:8):baseFov();if(Math.abs(cam.fov-fv)>.05){cam.fov=damp(cam.fov,fv,9,dt);cam.updateProjectionMatrix()}
  cam.updateMatrixWorld();
  const list=fleet.map((f,i)=>[f,i]).filter(([f])=>(f.st==='final'&&f.z<9400&&!f.occ)||f.st==='hold');list.sort((a,b)=>(a[0].st==='final'?a[0].z:4200-a[0].t)-(b[0].st==='final'?b[0].z:4200-b[0].t));
  const keep=list.slice(0,innerHeight<520?2:3);for(const i in rows)if(!keep.some(k=>k[1]==i)){rows[i].remove();delete rows[i]}keep.forEach(([f,i],n)=>{row(f,i);rows[i].style.order=n});
  const w=innerWidth,h=innerHeight;fleet.forEach((f,i)=>{let e=tags[i];if(!e){e=tags[i]=document.createElement('div');e.className='tag';$('tags').append(e)}v3.set(f.x,f.y+14,f.z).project(cam);const vis=f.st!=='park'&&f.st!=='away'&&v3.z<1&&Math.abs(v3.x)<1&&Math.abs(v3.y)<1&&f.z>-6500;e.hidden=!vis;if(vis){if(e.textContent!==f.cs)e.textContent=f.cs;e.style.setProperty('--k',RW[f.rw].k);e.style.transform=`translate(${(v3.x+1)*w/2}px,${(1-v3.y)*h/2}px) translate(-50%,-100%)`}});
  radT-=dt;if(radT<0){radT=.12;radar()}
  if(performance.now()>sayUntil)tell(list.length?(list.some(([f])=>f.st==='final'&&!f.ok&&f.z<5000)?'Un avion arrive : la piste est-elle libre ?':'Regarde le radar, puis donne tes ordres.'):'Tout est calme. Regarde les avions rouler.','',0,false);
  focus(400,0,0,420);
  { SON.ear={x:TOWER.x,y:TOWER.eye,z:TOWER.z,yaw:W.yaw};let j=[0,0,.8];for(const f of fleet)if(f.st!=='park'&&f.st!=='away'&&f.st!=='hold'){const q=SON.place(f.x,f.z,f.y),a=clamp(1-q.d/3200,0,1)**2*(f.st==='off'||f.st==='go'?.34:f.st==='roll'?.2:f.st==='final'?.11:.06);if(a>j[0])j=[a,q.pan,f.st==='off'||f.st==='go'?1.05:.8]}SON.set('jet',j[0],j[2],j[1],.4,1100,.2);SON.set('cabine',.035,1.3,0,.5,500) }
}
function radar(){const c=$('radar').getContext('2d'),w=208,h=432,Y=z=>40+(z+2600)/12200*(h-54),X=x=>w/2+38+x*.2;c.clearRect(0,0,w,h);c.fillStyle='#12342f';c.fillRect(0,0,w,h);c.strokeStyle='rgba(140,230,200,.22)';c.lineWidth=2;for(const r of[90,190,290]){c.beginPath();c.arc(w/2,Y(0),r,0,TAU);c.stroke()}
  for(const k in RW){const b=fleet.some(f=>f.occ===k);c.fillStyle=b?RW[k].k:'#dff5ec';c.fillRect(X(RW[k].x)-6,Y(-1858),12,Y(1858)-Y(-1858));c.strokeStyle=RW[k].k;c.setLineDash([6,7]);c.beginPath();c.moveTo(X(RW[k].x),Y(1900));c.lineTo(X(RW[k].x),h);c.stroke();c.setLineDash([])}
  c.fillStyle='#bfeadb';c.font='600 22px '+F;c.textAlign='center';c.fillText('Casablanca',w/2,24);
  for(const f of fleet){if(f.st==='park'||f.st==='away'||f.z>9400||f.z<-2600)continue;c.save();c.translate(X(f.x),Y(f.z));c.rotate(f.h);c.fillStyle=f.st==='final'&&!f.ok?'#ffd23f':'#fff';c.beginPath();c.moveTo(0,-11);c.lineTo(8,8);c.lineTo(0,4);c.lineTo(-8,8);c.fill();c.restore()}}
$('zoom').onclick=()=>{W.zoom=!W.zoom;$('zoom').setAttribute('aria-pressed',W.zoom);click()};

/* Pilotage */
const P={x:0,y:0,z:1790,hd:0,pt:0,rl:0,v:0,thr:0,gear:true,ground:true,flown:false,high:false,vs:0};
let lvl='easy',flight='tour',rings=[],ri=0,turbo=false,pitView=false,landed=null,over=false,grass=false,gearA=1;
const TOUR=[[0,170,-3300,95],[0,420,-6200,110],[700,640,-11000,130],[2000,700,-17000,130],[3300,560,-22500,120],[3680,360,-26500,120,'mosquee'],[3700,430,-29400,130],[1850,520,-31500,150],[0,580,-29300,150],[0,640,-20000,150],[0,520,-13000,130]];
const ILS=[[0,372,-9000,85],[0,257,-6800,75],[0,163,-5000,65],[0,95,-3700,52],[0,48,-2800,40]];
const hdg=()=>{const h=Math.round((344+P.hd/D)%360+360)%360;return h||360};
function startFly(){enter('fly');over=false;turbo=false;landed=null;grass=false;ri=0;Object.assign(P,{x:0,y:0,z:1790,hd:0,pt:0,rl:0,v:0,gear:true,ground:true,flown:false,high:false,vs:0});rings=flight==='tour'?[...TOUR,...ILS]:flight==='land'?ILS.slice():[];
  if(flight==='land'){Object.assign(P,{y:470,z:-11600,hd:Math.PI,v:92,ground:false,flown:true,high:true});setThr(.16)}else setThr(0);
  gearA=1;$('bGear').setAttribute('aria-pressed',true);$('bTurbo').setAttribute('aria-pressed',false);camV.set(P.x-Math.sin(P.hd)*60,P.y+16,P.z+Math.cos(P.hd)*60);pit.visible=pitView;fit()}
const final17=()=>Math.abs(P.x)<700&&P.z<1500&&P.z>-10500&&Math.abs(wrap(P.hd-Math.PI))<.6, final35=()=>Math.abs(P.x)<700&&P.z>-1500&&P.z<10500&&Math.abs(wrap(P.hd))<.6;
const aligned=()=>Math.abs(P.x)<110&&Math.abs(P.z)<5200&&(Math.abs(wrap(P.hd-Math.PI))<.4||Math.abs(wrap(P.hd))<.4);
const onRw=()=>(Math.abs(P.x)<25||Math.abs(P.x+379)<25)&&Math.abs(P.z)<HALF+40;
const slowLeg=()=>(ri>=rings.length-ILS.length&&rings.length>0)||(P.high&&P.y<520&&(final17()||final35()));
function fly(dt){
  const easy=lvl==='easy',sx=clamp(joy.x+kx(),-1,1);let sy=clamp(joy.y+ky(),-1,1);if(!easy)sy=-sy;
  if(key.KeyR||key.PageUp)setThr(P.thr+dt*.6);if(key.KeyF||key.PageDown)setThr(P.thr-dt*.6);
  if(turbo&&(P.y<220||slowLeg()&&P.y<400||over)){turbo=false;$('bTurbo').setAttribute('aria-pressed',false)}
  $('bTurbo').disabled=P.y<240;$('bTurbo').style.opacity=P.y<240?.45:1;
  const N=turbo?4:1;if(!over)for(let i=0;i<N;i++)phys(dt,sx,sy,easy);
  gearA=damp(gearA,P.gear?1:0,2.2,dt);const g=ME.userData.gear;g.visible=gearA>.08;g.scale.y=gearA;g.position.y=(1-gearA)*2.300;
  ME.position.set(P.x,P.y,P.z);ME.rotation.set(P.pt,-P.hd,-P.rl);ME.userData.bc.visible=U.time.value%1.2<.15;
  /* caméra */
  if(pitView){cam.position.set(0,4.700,-15.3).applyEuler(ME.rotation).add(ME.position);cam.rotation.copy(ME.rotation);cam.rotateY(-look.dx*.004);pfd()}
  else{const d=innerWidth<innerHeight?66:52,ox=P.x-Math.sin(P.hd)*d*Math.cos(P.pt*.6),oz=P.z+Math.cos(P.hd)*d*Math.cos(P.pt*.6),oy=P.y+13-Math.sin(P.pt)*d*.6;const k=1-Math.exp(-(turbo?9:4.5)*dt);const sp=P.v*N*dt;camV.x+=Math.sin(P.hd)*sp*Math.cos(P.pt);camV.z-=Math.cos(P.hd)*sp*Math.cos(P.pt);camV.y+=P.vs*N*dt;camV.x+=(ox-camV.x)*k;camV.y+=(Math.max(oy,4)-camV.y)*k;camV.z+=(oz-camV.z)*k;if(over){camV.y+=dt*2}cam.position.copy(camV);cam.up.set(0,1,0);cam.lookAt(P.x+Math.sin(P.hd)*30,P.y+5+Math.sin(P.pt)*14,P.z-Math.cos(P.hd)*30);cam.rotateZ(-P.rl*.22);look.dx=look.dy=0}
  if(lid===null)look.dx=damp(look.dx,0,4,dt);
  /* anneaux */
  if(P.high&&final17()&&P.y<520)while(ri<rings.length&&ri>=rings.length-ILS.length&&rings[ri][2]<P.z-900)ri++;
  if(P.high&&P.ground)ri=rings.length;
  if(ri<rings.length){const r=rings[ri],pr=rings[ri-1],nx=rings[ri+1]||[0,0,-1500];const a=pr||[P.x0??0,0,r[2]>-5000&&flight==='tour'?1800:-12000];let dx=nx[0]-a[0],dz=nx[2]-a[2];if(ri>=rings.length-ILS.length){dx=0;dz=1}const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
    const s=(P.x-r[0])*dx+(P.z-r[2])*dz,off=Math.hypot((P.x-r[0])-s*dx,(P.z-r[2])-s*dz,P.y+3-r[1]);
    if(s>0&&s<900&&off<2600){const hit=off<r[3]*1.15;if(hit){SON.fx('ding',{vol:.22,send:0});if(r[4]&&stamp(r[4]))tell('Tu survoles la mosquée Hassan II ! Tampon gagné !','ok',5)}else if(r[4]&&off<900&&stamp(r[4]))tell('Voilà la mosquée Hassan II ! Tampon gagné !','ok',5);ri++}
    for(let i=0;i<3;i++){const q=rings[ri+i],o=ringO[i];o.visible=!!q;if(q){o.position.set(q[0],q[1],q[2]);const n=rings[ri+i+1]||[0,0,-1500],p=rings[ri+i-1]||[q[0],0,q[2]+(ri+i<3?500:-500)];const fin=ri+i>=rings.length-ILS.length;o.rotation.y=fin?0:Math.atan2(n[0]-p[0],n[2]-p[2]);o.scale.setScalar(q[3]*(i?1:1+.04*Math.sin(U.time.value*5)))}}}
  else ringO.forEach(o=>o.visible=false);
  /* repère */
  const tg=ri<rings.length?rings[ri]:P.flown&&!P.ground&&(Math.abs(P.z)>3000||Math.abs(P.x)>900)?[0,10,P.z<0?-1858:1858]:null,mk=$('mark');mk.hidden=!tg;
  if(tg){cam.updateMatrixWorld();v3.set(tg[0],tg[1],tg[2]);const dist=v3.distanceTo(ME.position);v3.applyMatrix4(cam.matrixWorldInverse);const bh=v3.z>0;v3.applyMatrix4(cam.projectionMatrix);let mx=v3.x,my2=v3.y;if(bh){mx=-mx;my2=-my2}const w=innerWidth,h=innerHeight,ins=!bh&&Math.abs(mx)<.8&&Math.abs(my2)<.62;if(!ins){const m=Math.max(Math.abs(mx)/.8,my2<0?-my2/(w<h?.12:.3):my2/.5,.001);mx/=m;my2/=m}mk.style.transform=`translate(${(mx+1)*w/2}px,${(1-my2)*h/2}px)`;mk.firstElementChild.style.display=ins?'none':'';mk.firstElementChild.style.transform=`rotate(${Math.atan2(mx,my2)}rad)`;mk.lastElementChild.textContent=dist>950?(dist/1000).toFixed(1).replace('.',',')+' km':Math.round(dist/50)*50+' m'}
  $('dSpd').textContent=Math.round(P.v*3.6);$('dAlt').textContent=Math.round(P.y);$('dHdg').textContent=hdg()+'°';
  coach(easy);setPapi(P.x,P.y,P.z);flightSound();focus(P.x,0,P.z,P.y<300?70:120);
}
function phys(dt,sx,sy,easy){
  const y0=P.y;
  if(P.ground){
    const tv=P.thr*235;let a;if(P.thr<.05)a=-(P.v>1?5.2:P.v/dt);else a=P.v<tv?P.thr*5.4:-3;if(grass&&P.v>12)a-=5;P.v=Math.max(0,P.v+a*dt);
    let st=sx;if(easy&&Math.abs(sx)<.1&&P.v>8&&onRw()){const cx=Math.abs(P.x)<60?0:-379,to=Math.abs(wrap(P.hd))<1.57?0:Math.PI,sg=to?-1:1;st=clamp((wrap(to-P.hd)+clamp((cx-P.x)*sg*.02,-.15,.15))*6,-1,1)}
    P.hd=wrap(P.hd+st*dt*.42*clamp(P.v/10,0,1)*clamp(1.05-P.v/85,.12,1));P.rl=damp(P.rl,0,5,dt);
    const up=P.v>71&&(sy>.15||easy&&P.v>94&&P.thr>.3);P.pt=damp(P.pt,up?8*D:0,up?1.3:2.500,dt);if(up&&P.pt>4*D){P.ground=false;P.flown=true;landed=null}
    P.x+=Math.sin(P.hd)*P.v*dt;P.z-=Math.cos(P.hd)*P.v*dt;P.y=0;P.vs=0;const g0=grass;grass=!onRw()&&!(P.x>100&&P.x<520&&Math.abs(P.z)<2400);if(grass&&!g0&&P.v>10)bad();
    if(landed&&P.v<4&&!over){finish()}
    return}
  const mr=(easy?34:56)*D,mpU=(easy?13:22)*D,mpD=(easy?11:20)*D;let tr=sx*mr,tp=sy>0?sy*mpU:sy*mpD;
  const al=aligned(),near=slowLeg();
  if(easy){
    if(Math.abs(sx)<.12){let want=null;if(final17())want=Math.PI;else if(final35())want=0;if(want!==null&&P.flown&&(near||P.y<150&&al&&P.pt<4*D)){const sg=want?-1:1,e=wrap(want+clamp((0-P.x)*sg/520,-.4,.4)-P.hd);tr=clamp(e*1.9,-22*D,22*D)}}
    if(Math.abs(sy)<.12&&near&&ri<rings.length+1&&(final17()||final35())&&P.thr<.62){const d=(Math.abs(wrap(P.hd))<1.57?P.z:-P.z)-1500,w=Math.max(0,d*.0524);tp=clamp((w-P.y)*.0011-3*D*(d>0?1:0),-7*D,5*D)}
    if(P.y<24&&P.high&&al&&Math.abs(P.z)<HALF+350&&P.thr<.62)tp=Math.abs(sy)<.12?-(P.y>5?1.7:1)*D:clamp(tp,-2*D,2*D);
    else if(!P.high&&P.y<60)tp=Math.max(tp,4*D);
    else if(P.y<45&&!al)tp=Math.max(tp,3*D);
  }
  P.rl=damp(P.rl,tr,easy?2.300:2,dt);P.pt=damp(P.pt,tp,easy?1.8:1.4,dt);
  let ga;
  if(easy){let tv=74+P.thr*165;if(near)tv=Math.min(tv,P.thr>.62?tv:lerp(76,100,clamp((P.y-120)/250,0,1)));const e=tv-P.v;P.v+=clamp(e*.6,-5,5.2)*dt;ga=P.pt;}
  else{const al2=clamp(2.4*D*(96/P.v)**2,0,15*D);ga=P.pt-al2;P.v+=(P.thr*5.2-8e-5*P.v*P.v-9.81*Math.sin(ga)*.8-(P.gear?.3:0)-(P.thr<.05?.5:0))*dt;if(P.v<60){P.pt=damp(P.pt,-9*D,2.500,dt)}P.v=clamp(P.v,42,262)}
  P.hd=wrap(P.hd+9.81*Math.tan(P.rl)/Math.max(P.v,70)*1.75*dt);
  P.vs=P.v*Math.sin(ga);P.y=Math.min(3000,P.y+P.vs*dt);if(P.y>60&&(Math.abs(P.z)>2500||Math.abs(P.x)>900))P.high=true;P.x+=Math.sin(P.hd)*P.v*Math.cos(ga)*dt;P.z-=Math.cos(P.hd)*P.v*Math.cos(ga)*dt;
  if(P.y<=0){P.y=0;const vs=P.vs,rw=onRw();
    if(!easy&&(!P.gear||vs<-8.500||Math.abs(P.rl)>14*D||!rw)){over=true;bad();endCard(0,!P.gear?'Les roues étaient rentrées !':!rw?'À côté de la piste.':'Trop fort !',!P.gear?'Pense à sortir les roues avant de te poser.':!rw?'Vise la ligne blanche au milieu de la piste.':'Relève un peu le nez juste avant de toucher le sol.');return}
    if(!P.gear){P.gear=true;$('bGear').setAttribute('aria-pressed',true)}
    P.ground=true;screech();if(rw&&P.high){const c=Math.min(Math.abs(P.x),Math.abs(P.x+379));landed=vs>-2.300&&c<9?3:vs>-4.500&&c<16?2:1;tell('Et voilà, posé ! Baisse les gaz à zéro pour freiner.','ok',4)}}
}
function flightSound(){const a=P.v/250,t=P.thr,k=pitView,q=SON.set.bind(SON),sp=clamp(.35+.75*t,.35,1.1);H.n1=damp(H.n1??.3,P.ground&&t<.03?.3:.38+.62*t,1.1,.016);const n=H.n1;
  q('jet',k?.09+.14*n:.10+.36*n*n,.72+.42*n,0,.15,k?420:900+5200*n);q('whine',(k?.012:.05)*(.35+n),.42+.62*n,0,.2,k?900:7000);q('vent',(k?.18:.20)*Math.min(1,a*a*2.2)+(P.gear&&!P.ground?.05:0),.6+a*.7,0,.2,k?1500:6500);q('cabine',k?.24:P.ground?.22*Math.min(1,P.v/50):0,P.ground?.75+P.v/110:.95,0,.2,k?900:240)}
function finish(){over=true;stamp('pose');const n=landed;setTimeout(()=>{if(mode==='fly')endCard(n,n===3?'Atterrissage parfait !':n===2?'Bel atterrissage !':'Tu es posé !',n===3?'Tout doux et bien au milieu. Les passagers applaudissent.':n===2?'Encore plus doux la prochaine fois ?':'Ça a un peu secoué, mais tout le monde va bien.')},700)}
function endCard(n,t,x){$('stars').innerHTML=[1,2,3].map(i=>`<svg viewBox="-12 -12 24 24"><path d="M0-10.500L3-3.500 10.500-3 4.700 1.800 6.600 9.300 0 5.200-6.600 9.300-4.700 1.800-10.500-3-3-3.500z" fill="${i<=n?'#ffd23f':'#e3deea'}" stroke="${i<=n?'#c89a10':'#cbc4d3'}" stroke-linejoin="round"/></svg>`).join('');$('endTitle').textContent=t;$('endText').textContent=x;show('end',true);SON.fx(n>1?'good':'tick',{vol:.35});speak(t+' '+x)}
function coach(easy){
  const up=easy?'Pousse le manche vers le haut':'Tire le manche vers toi';
  if(over)return;
  if(!easy&&!P.ground&&P.v<66&&P.y>15)return tell('Trop lent ! Accélère et baisse le nez.','no');
  if(P.ground){if(landed)return tell(P.thr>.05?'Baisse les gaz à zéro pour freiner.':'On freine…');if(grass)return tell('Tu roules dans l\'herbe ! Reviens sur la piste.','no');if(P.thr<.6)return tell('Monte les gaz à fond pour accélérer.');return tell(P.v<71?'Reste au milieu de la ligne blanche.':up+' : on décolle !',P.v<71?'':'ok')}
  if(!P.flown)return;
  if(!easy&&P.gear&&P.y>70&&P.vs>0&&!slowLeg())return tell('Rentre les roues.');
  if(easy&&P.gear&&P.y>60&&!slowLeg()&&!final17()&&flight!=='land'){P.gear=false;$('bGear').setAttribute('aria-pressed',false)}
  if(easy&&!P.gear&&(slowLeg()||P.y<260&&P.vs<0)){P.gear=true;$('bGear').setAttribute('aria-pressed',true)}
  if(Math.hypot(P.x,P.z+14000)>42000)return tell('Tu es très loin. Fais demi-tour vers l\'aéroport.','no');
  if(slowLeg()&&(ri<rings.length||final17()||final35())){
    if(!easy&&!P.gear)return tell('Il faut sortir les roues !','no');
    if(P.y<25&&aligned())return tell(easy?'Laisse-toi descendre tout doucement…':'Relève un tout petit peu le nez…','ok');
    if(P.thr>(easy?.62:.55))return tell('Baisse les gaz, on va atterrir.');
    return tell(P.y>330?'La piste est devant toi. Suis les anneaux.':'Vise le début de la piste.')}
  if(!rings.length)return tell(P.y<400?'Vol libre : va où tu veux !':P.z<-15000?'Casablanca et l\'océan sont devant toi.':'La ville est au nord, tout droit après la piste.');
  if(ri<2)return tell('Bravo ! Traverse les anneaux jaunes.','ok');
  if(ri<5)return tell('En route vers Casablanca. Essaie le bouton Vite.');
  if(ri===5)return tell('Regarde le grand minaret au bord de l\'eau.');
  if(ri<9)return tell('Voilà l\'océan ! Tourne à gauche en suivant les anneaux.');
  return tell('On rentre à l\'aéroport.');
}
$('bGear').onclick=()=>{if(P.ground)return;P.gear=!P.gear;$('bGear').setAttribute('aria-pressed',P.gear);SON.fx('gear',{vol:.7,send:0})};
$('bView').onclick=()=>{pitView=!pitView;pit.visible=pitView;look.dx=0;$('bView').setAttribute('aria-pressed',pitView);camV.set(P.x-Math.sin(P.hd)*60,P.y+14,P.z+Math.cos(P.hd)*60);pit.position.y=.39;fit();click()};
$('bTurbo').onclick=()=>{turbo=!turbo&&P.y>=240;$('bTurbo').setAttribute('aria-pressed',turbo);click()};

/* Accueil */
function homeCam(dt){if(!calm)orbit+=dt*.05;if(lid!==null){orbit-=look.dx*.006}look.dx=look.dy=0;crowd(dt);const pa=!$('paint').hidden,port=innerWidth<innerHeight,a=pa?-2.5+Math.sin(orbit*2)*.35:-2.45+Math.sin(orbit)*.6,d=(port?(pa?66:62):46);
  cam.position.set(486+Math.cos(a)*d,pa?9:6.5,Math.sin(a)*d);cam.lookAt(486,port?(pa?-22:-11):(pa?-7:-3),0);focus(480,0,0,75)}
function focus(x,y,z,s){const c=sun.shadow.camera,d=skyU.sun.value;if(c.right!==s){c.left=c.bottom=-s;c.right=c.top=s;c.near=1;c.far=1400;c.updateProjectionMatrix()}const q=s*2/2048*8;x=Math.round(x/q)*q;z=Math.round(z/q)*q;sun.target.position.set(x,y,z);sun.position.set(x+d.x*600,y+d.y*600,z+d.z*600)}

/* interface */
$('goTerm').onclick=()=>startTerm();$('goTower').onclick=()=>startTower();$('goFly').onclick=()=>{audio();show('level',true)};
$('bHome').onclick=home;$('act').onclick=()=>{if(hot){click();hot.f()}};
for(const b of document.querySelectorAll('[data-lv]'))b.onclick=()=>{lvl=b.dataset.lv;startFly()};
const FL=[...document.querySelectorAll('[data-fl]')],mf=()=>FL.forEach(b=>{const on=b.dataset.fl===flight;b.setAttribute('aria-pressed',on);b.style.outline=on?'4px solid #0f8f8c':'';b.style.outlineOffset='-4px'});FL.forEach(b=>b.onclick=()=>{flight=b.dataset.fl;mf();click()});mf();
$('lvBack').onclick=()=>show('level',false);$('endAgain').onclick=()=>startFly();$('endHome').onclick=home;
$('bPass').onclick=()=>{drawPass();show('pass',true)};$('passOk').onclick=()=>show('pass',false);$('bTime').onclick=()=>{setTime((tod+1)%3);audio();click()};
const sndUi=()=>{$('bSnd').setAttribute('aria-pressed',snd);$('sndOn').toggleAttribute('hidden',!snd);$('sndOff').toggleAttribute('hidden',snd)};sndUi();$('sndOn').style.display=snd?'':'none';$('sndOff').style.display=snd?'none':'';
$('bSnd').onclick=()=>{snd=!snd;store.set('son',snd);sndUi();$('sndOn').style.display=snd?'':'none';$('sndOff').style.display=snd?'none':'';if(snd)audio();SON.mute(!snd)};
/* atelier peinture */
const inN=$('inName');inN.value=my.name;let rpT;inN.oninput=()=>{my.name=inN.value.trim()||'Air Cigogne';clearTimeout(rpT);rpT=setTimeout(repaint,250)};
const CN=['rouge','orange','jaune','vert','turquoise','bleu','violet','rose','noir'];
function swatches(id,k){COLS.forEach((c,i)=>{const b=document.createElement('button');b.className='sw';b.style.background=c;b.setAttribute('aria-label',CN[i]);b.setAttribute('aria-pressed',my[k]===c);b.onclick=()=>{my[k]=c;for(const q of $(id).querySelectorAll('.sw'))q.setAttribute('aria-pressed',q===b);repaint();ems()};$(id).append(b)})}
swatches('swTail','tail');swatches('swBand','band');
function ems(){for(const b of $('ems').querySelectorAll('.em'))b.remove();for(const n in EMB){const b=document.createElement('button');b.className='em';b.setAttribute('aria-label',n);b.setAttribute('aria-pressed',my.em===n);b.append(canvas(100,100,c=>{c.fillStyle=my.tail;c.fillRect(0,0,100,100);emblem(c,n,48,50,74)}));b.onclick=()=>{my.em=n;repaint();ems()};$('ems').append(b)}}ems();
$('bPaint').onclick=()=>{audio();show('paint',true);show('home',false)};$('paintOk').onclick=()=>{show('paint',false);show('home',true);clearTimeout(rpT);repaint()};

/* ───────── Boucle ───────── */
const baseFov=()=>{const a=innerWidth/innerHeight,hf=(mode==='term'?62:58)*D;return a>=1.15?(mode==='term'?58:50):clamp(2*Math.atan(Math.tan(hf/2)/a)/D,50,mode==='fly'?68:74)};
function fit(){pit.position.y=.39;R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=baseFov();cam.near=mode==='fly'&&!pitView?1.5:.3;cam.updateProjectionMatrix();lampU.pr.value=PR}
addEventListener('resize',fit);
let last=0,slow=0,brd=0;
function draw(){mirror();R.render(S,cam)}
function step(dt){U.time.value+=dt;traffic(dt);if(mode==='term')term(dt);else if(mode==='tower')tower(dt);else if(mode==='fly')fly(dt);else homeCam(dt);brd+=dt;if(brd>14){brd=0;brdN++;board()}sky.position.copy(cam.position)}
function loop(t){requestAnimationFrame(loop);const raw=(t-last)/1000;last=t;if(document.hidden)return;const dt=clamp(raw,.001,.05);step(dt);draw();
  if(raw>.034&&raw<.5)slow++;else slow=Math.max(0,slow-.5);if(slow>70){slow=0;if(PR>1.3){PR=1.25;R.setPixelRatio(PR);fit()}else if(mir.on&&mode==='term')mir.on=false;else if(PR>1){PR=1;R.setPixelRatio(PR);fit()}else if(sun.shadow.mapSize.x>1024){sun.shadow.mapSize.set(1024,1024);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}}}
setTime(tod);enter('home');
for(const i of['goTerm','goTower','goFly'])$(i).disabled=false;$('note').textContent='Jeu familial non officiel. Compagnies et vols inventés.';
document.addEventListener('visibilitychange',()=>SON.sleep(document.hidden));
window.SIM={step,render:draw,SON,miss,actors,PAIRS,folk,solids,HOT,EL,CA,hall,R,S,cam,P,H,W,fleet,joy,startTerm,startTower,startFly,home,setTime,setThr,order,set(o){if(o.lvl)lvl=o.lvl;if(o.flight)flight=o.flight},get ri(){return ri},get over(){return over},get landed(){return landed},get score(){return[score,streak]},say:()=>$('say').textContent};
const go=d=>{if(d&&d.m==='term')startTerm();else if(d&&d.m==='tower')startTower();else if(d&&d.m==='fly'){lvl=d.l||'easy';flight=d.f||'tour';mf();startFly()}};
window.claude?.hot?.snapshot(()=>({m:mode,l:lvl,f:flight}));if(window.claude?.hot?.ready)window.claude.hot.ready(go);
if(!/[?&]test/.test(location.search))requestAnimationFrame(t=>{last=t;loop(t)});
}
}
}
