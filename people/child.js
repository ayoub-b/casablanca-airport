// Un enfant d'environ huit ans, taillé dans un corps adulte : chaque os reçoit la longueur et l'épaisseur d'un enfant,
// puis la marche est recalculée sur le nouveau squelette.
import {landmarks} from './people.js'
export function child(p,{name,tall=1,head=1.0,girl=false,faceOf}={}) {
  const B=p.bones,ix=n=>B.indexOf(n),J=p.joints,N=[],k=tall
  const seg=b=>/leg|foot/.test(b)?.70:/toe/.test(b)?.76:/clav/.test(b)?.56:/uarm/.test(b)?.60:/farm|hand/.test(b)?.70:b==='head'?.78:.735
  const G=b=>/uleg|lleg/.test(b)?[.60,.70,.62]:/foot|toe/.test(b)?[.77,.76,.77]:/uarm|farm|clav/.test(b)?[.60,.66,.60]:/hand/.test(b)?[.76,.76,.76]:b==='head'?[head,head,head]:b==='neck'?[.66,.8,.66]:[.735,.735,.735]
  const f=J[ix('footL')],u=J[ix('ulegL')],h=J[0]
  B.forEach((b,i)=>{
    if(!i){N.push([h[0]*k*.72,k*(f[1]*.76+(u[1]-f[1])*.70+(h[1]-u[1])*.735),h[2]*k*.72]);return}
    const q=p.parent[i],s=seg(b)*k;N.push([0,1,2].map(a=>N[q][a]+(J[i][a]-J[q][a])*s))
  })
  const g=p.lods[0].attributes,P=g.position,O=P.array.slice(),SI=g.skinIndex.array,SW=g.skinWeight.array,sc=B.map(b=>G(b).map(x=>x*k))
  // un torse d'enfant : droit, sans carrure ni taille marquée
  const T=B.map((b,i)=>/hips|spine|chest/.test(b)?1:0),tw=v=>{let t=0;for(let c=0;c<4;c++)t+=T[SI[v*4+c]]*SW[v*4+c]/255;return t}
  const lin=(y,l)=>{let i=0;while(i<l.length-2&&y>l[i+1][0])i++;const[a,b]=[l[i],l[i+1]],t=Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0])));return a[1]+(b[1]-a[1])*t}
  const H=p.height,bin=y=>Math.max(0,Math.min(39,Math.floor((y/H-.44)*80))),mx=new Float32Array(40),mf=new Float32Array(40),mb=new Float32Array(40),wt=new Float32Array(P.count)
  for(let v=0;v<P.count;v++){wt[v]=tw(v);if(wt[v]>.97){const j=bin(O[v*3+1]);mx[j]=Math.max(mx[j],Math.abs(O[v*3]));mf[j]=Math.max(mf[j],-O[v*3+2]);mb[j]=Math.max(mb[j],O[v*3+2])}}
  const sm=a=>a.map((x,i)=>{let t=0,n=0;for(let j=-2;j<3;j++){const q=a[i+j];if(q>.02){t+=q;n++}}return n?t/n:0}),X=sm(mx),F=sm(mf),K=sm(mb)
  for(let v=0;v<P.count;v++){const w=wt[v];if(w<.05)continue;const y=O[v*3+1],q=y/H,j=bin(y);if(q<.44||q>.9)continue
    const kx=X[j]?lin(q,[[.46,.163],[.55,.155],[.64,.150],[.72,.158],[.79,.150],[.83,.10]])/X[j]:1,kf=F[j]?lin(q,[[.46,.118],[.56,.128],[.66,.118],[.74,.108],[.80,.092],[.84,.06]])/F[j]:1,kb=K[j]?Math.min(1.1,.112/K[j]):1
    const e=w*(q>.79?Math.max(0,(.85-q)/.06):1);O[v*3]*=1+(Math.min(1.15,kx)-1)*e;O[v*3+2]*=1+((O[v*3+2]<0?Math.min(1.25,kf):kb)-1)*e}
  // l'ourlet passe par-dessus le pantalon ; le menton remonte et les joues s'arrondissent
  const tint=g.aTint.array,aw=B.map(b=>/arm|hand|clav/.test(b)?1:0),hd=ix('head'),eye=landmarks[p.name][0]/1000;let hem=1;for(let v=0;v<P.count;v++){const c=Math.round(tint[v]*255);if(c>20&&c<60&&wt[v]>.3)hem=Math.min(hem,O[v*3+1]/H)}
  for(let v=0;v<P.count;v++){const c=Math.round(tint[v]*255),q=O[v*3+1]/H;let a=0,hw=0;for(let i=0;i<4;i++){a+=aw[SI[v*4+i]]*SW[v*4+i]/255;if(SI[v*4+i]===hd)hw+=SW[v*4+i]/255}
    if(wt[v]>.5&&q>.6&&q<.79&&O[v*3+2]<-.03){const hx=lin(q,[[.6,.155],[.72,.160],[.82,.13]]),z=-lin(q,[[.6,.118],[.7,.112],[.76,.104],[.82,.075]])*Math.sqrt(Math.max(.05,1-(O[v*3]/hx)**2));const e=Math.min(1,(q-.6)/.04,(.79-q)/.05)*.94;O[v*3+2]+=(z-O[v*3+2])*e}
    if(a<.25&&q>.44&&q<.66){if(c>20&&c<60){const t=q<.6?1:(.66-q)/.06,lx=.182,lz=.146,l=Math.hypot(O[v*3]/lx,O[v*3+2]/lz),k=Math.min(1,1/l);const m=1+((l>.62?1/l:k)-1)*t*(l>.62?.9:1);O[v*3]*=m;O[v*3+2]*=m}
      else if(c>=60&&c<100&&q>hem-.012){const t=Math.min(1,(q-hem+.012)/.012),l=Math.hypot(O[v*3]/.160,O[v*3+2]/.122);if(l>1){O[v*3]*=1+(1/l-1)*t;O[v*3+2]*=1+(1/l-1)*t}}}
    if(hw>.5){const d=eye-O[v*3+1];if(d>0){const t=Math.min(1,d/.05);O[v*3+1]+=Math.min(d,.13)*.13*hw;const ch=Math.exp(-(((d-.055)/.035)**2));O[v*3]*=1+(.07*ch-.03*Math.max(0,Math.min(1,(d-.09)/.03)))*hw}else if(d<0){O[v*3]*=1+.025*hw}}}
  for(let v=0;v<P.count;v++)for(let a=0;a<3;a++){let t=0,w=0;for(let c=0;c<4;c++){const q=SW[v*4+c]/255;if(!q)continue;const b=SI[v*4+c];t+=q*(N[b][a]+(O[v*3+a]-J[b][a])*sc[b][a]);w+=q}P.array[v*3+a]=t/w}
  // normales recalculées, en gardant les coutures lisses
  {const I=p.lods[0].index.array,M=new Map(),id=new Int32Array(P.count),n=[];for(let v=0;v<P.count;v++){const q=[0,1,2].map(a=>Math.round(O[v*3+a]*20000)).join();let i=M.get(q);if(i===undefined){i=n.length/3;M.set(q,i);n.push(0,0,0)}id[v]=i}
   const A=P.array,e=(a,b,c)=>{const x=[0,1,2].map(i=>A[b*3+i]-A[a*3+i]),y=[0,1,2].map(i=>A[c*3+i]-A[a*3+i]);return[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]]}
   for(let i=0;i<I.length;i+=3){const q=e(I[i],I[i+1],I[i+2]);for(let c=0;c<3;c++)for(let a=0;a<3;a++)n[id[I[i+c]]*3+a]+=q[a]}
   const Q=g.normal.array;for(let v=0;v<P.count;v++){if(!(wt[v]>.05))continue;const i=id[v]*3,l=Math.hypot(n[i],n[i+1],n[i+2])||1;for(let a=0;a<3;a++)Q[v*4+a]=Math.round(n[i+a]/l*127)}g.normal.needsUpdate=true}
  P.needsUpdate=true
  const W=B.length*12,A=p.anim=p.anim.slice(),rows=A.length/W
  for(let r=0;r<rows;r++){
    const at=[],o0=r*W
    for(let i=0;i<B.length;i++){
      const o=o0+i*12,q=p.parent[i];let c
      if(!i)c=[0,1,2].map(a=>N[0][a]+(A[o+a*4]*J[0][0]+A[o+a*4+1]*J[0][1]+A[o+a*4+2]*J[0][2]+A[o+a*4+3]-J[0][a])*.70*k)
      else{const e=o0+q*12,d=[0,1,2].map(a=>N[i][a]-N[q][a]);c=[0,1,2].map(a=>at[q][a]+A[e+a*4]*d[0]+A[e+a*4+1]*d[1]+A[e+a*4+2]*d[2])}
      at.push(c)
    }
    for(let i=0;i<B.length;i++){const o=o0+i*12;for(let a=0;a<3;a++)A[o+a*4+3]=at[i][a]-(A[o+a*4]*N[i][0]+A[o+a*4+1]*N[i][1]+A[o+a*4+2]*N[i][2])}
  }
  const hi=ix('head'),m=landmarks[p.name],hk=head*k
  p.marks=[1000*(N[hi][1]+hk*(m[0]/1000-J[hi][1])),-1000*(N[hi][2]+hk*(-m[1]/1000-J[hi][2])),m[2]/hk]
  run(p,N,A,W,k)
  p.faceOf=faceOf||p.name;p.name=name;p.joints=N;p.stride*=.70*k
  if(p.wear)p.wear.lim*=.35
  p.height=N[hi][1]+hk*(p.height-J[hi][1])
  p.pull=[.30*.72*k,.50*k+.06,.30*k];p.hold=[.13*k,.80*k,-.30*k]
  return p
}

const mul=(a,b)=>{const o=new Array(9);for(let r=0;r<3;r++)for(let c=0;c<3;c++)o[r*3+c]=a[r*3]*b[c]+a[r*3+1]*b[3+c]+a[r*3+2]*b[6+c];return o}
const app=(m,v)=>[0,1,2].map(r=>m[r*3]*v[0]+m[r*3+1]*v[1]+m[r*3+2]*v[2])
const rx=d=>{const a=d*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return[1,0,0,0,c,-s,0,s,c]},ry=d=>{const a=d*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return[c,0,s,0,1,0,-s,0,c]},rz=d=>{const a=d*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return[c,-s,0,s,c,0,0,0,1]}
const curve=(k,t)=>{t=((t%1)+1)%1;let i=0;while(i<k.length-2&&t>k[i+1][0])i++;const a=k[i],b=k[i+1],u=(t-a[0])/(b[0]-a[0]),e=u*u*(3-2*u);return a[1]+(b[1]-a[1])*e}
const HIP=[[0,34],[.12,24],[.26,-2],[.36,-20],[.44,-22],[.58,8],[.72,44],[.84,52],[1,34]],KNEE=[[0,20],[.1,38],[.2,34],[.34,14],[.42,24],[.56,82],[.68,102],[.82,66],[.93,24],[1,20]],ANK=[[0,4],[.12,16],[.26,12],[.38,-22],[.5,-28],[.75,2],[1,4]]
/** Une vraie course (et la pose assise jambes tendues du toboggan), calculées à partir de la pose debout. */
function run(p,N,A,W,k){
  const B=p.bones,ix=n=>B.indexOf(n),st=p.frames*W,base=B.map((b,i)=>{const o=st+i*12;return[0,1,2,4,5,6,8,9,10].map(j=>A[o+j])})
  const solve=(R,lift)=>{const at=[];B.forEach((b,i)=>{const q=p.parent[i];at.push(q<0?N[0].slice():(d=>at[q].map((x,a)=>x+d[a]))(app(R[q],N[i].map((x,a)=>x-N[q][a]))))});
    let lo=9;for(const s of'LR')for(const b of['foot'+s,'toe'+s]){const i=ix(b);lo=Math.min(lo,at[i][1]-N[i][1]*.9)}if(lift.hip!=null)lo=at[0][1]-lift.hip;at.forEach(q=>q[1]-=lo-(lift.up||0));return at}
  const write=(out,o0,R,at)=>B.forEach((b,i)=>{const o=o0+i*12,c=app(R[i],N[i]);for(let a=0;a<3;a++){for(let j=0;j<3;j++)out[o+a*4+j]=R[i][a*3+j];out[o+a*4+3]=at[i][a]-c[a]}})
  const out=A.slice()
  for(let f=0;f<p.frames;f++){
    const t=f/p.frames,c2=Math.cos(2*Math.PI*t),R=base.map(m=>m.slice()),lean=rx(-9)
    R[0]=mul(ry(8*c2),mul(lean,base[0]));R[1]=mul(ry(1*c2),mul(rx(-11),base[1]));R[2]=mul(ry(-11*c2),mul(rx(-12),base[2]));R[3]=mul(ry(-3*c2),mul(rx(-6),base[3]));R[4]=mul(rx(-1),base[4])
    for(const[s,ph]of[['L',0],['R',.5]]){const u=t+ph,sg=Math.sign(N[ix('uleg'+s)][0]),h=curve(HIP,u),kn=curve(KNEE,u),a=curve(ANK,u)
      R[ix('uleg'+s)]=mul(rx(h),base[ix('uleg'+s)]);R[ix('lleg'+s)]=mul(rx(h-kn),base[ix('lleg'+s)]);R[ix('foot'+s)]=mul(rx(h-kn+a),base[ix('foot'+s)]);R[ix('toe'+s)]=R[ix('foot'+s)]
      const arm=-curve(HIP,u)*.85+6,el=78+10*Math.cos(2*Math.PI*u);R[ix('clav'+s)]=R[2]
      R[ix('uarm'+s)]=mul(ry(-11*c2),mul(rx(arm),mul(rz(sg*7),base[ix('uarm'+s)])));R[ix('farm'+s)]=mul(ry(-11*c2+sg*14),mul(rx(arm+el),base[ix('farm'+s)]));R[ix('hand'+s)]=R[ix('farm'+s)]}
    const up=.055*k*Math.max(0,Math.cos(4*Math.PI*(t-.46)))
    write(out,f*W,R,solve(R,{up}))
  }
  p.variant={anim:out,leg:1,free:true}
  { const R=base.map(m=>m.slice());R[0]=mul(rx(14),base[0]);for(const i of[1,2,3])R[i]=mul(rx(10),base[i]);R[4]=mul(rx(-4),base[4])
    for(const s of'LR'){const sg=Math.sign(N[ix('uleg'+s)][0]);R[ix('uleg'+s)]=mul(ry(-sg*7),mul(rx(82),base[ix('uleg'+s)]));R[ix('lleg'+s)]=mul(ry(-sg*7),mul(rx(68),base[ix('lleg'+s)]));R[ix('foot'+s)]=R[ix('toe'+s)]=mul(rx(76),base[ix('foot'+s)])
      R[ix('clav'+s)]=R[2];R[ix('uarm'+s)]=mul(rz(sg*24),mul(rx(118),base[ix('uarm'+s)]));R[ix('farm'+s)]=mul(rz(sg*16),mul(rx(150),base[ix('farm'+s)]));R[ix('hand'+s)]=R[ix('farm'+s)]}
    const at=solve(R,{hip:.12*k});write(A,(p.frames+7)*W,R,at);write(p.variant.anim,(p.frames+7)*W,R,at) }
}
