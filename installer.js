// Installation sur l'écran d'accueil et téléchargement complet pour jouer sans réseau.
const $=i=>document.getElementById(i),BOITE='aeroport-casa',ici=location.href.replace(/[^/]*([?#].*)?$/,'');
const app=matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches||navigator.standalone===true;
const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),android=/Android/.test(ua);
const possible=window.top===window.self&&isSecureContext&&'serviceWorker'in navigator&&'caches'in window;
let invite=null,enCours=false,pret=false;
const etat=(t,k='')=>{const e=$('off');e.hidden=!t;e.textContent=t;e.className=k};
const cle=n=>ici+'__'+n,url=(p,h)=>ici+p+'?h='+h;
const empreinte=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].slice(0,8).map(x=>x.toString(16).padStart(2,'0')).join('');
const lire=async(c,n)=>{const r=await c.match(cle(n));return r?r.json():null};
const complet=async(c,l)=>{if(!l)return false;const k=new Set((await c.keys()).map(r=>r.url));return Object.entries(l.fichiers).every(([p,h])=>k.has(url(p,h)))};
const dit=()=>etat(app?'Prêt : tu peux jouer sans internet':'Jeu téléchargé. Installe-le pour jouer sans internet.','ok');
async function telecharger(){
  if(enCours)return;enCours=true;
  try{
    const c=await caches.open(BOITE),actif=await lire(c,'actif'),attente=await lire(c,'suivant');pret=await complet(c,actif)||await complet(c,attente);if(pret)dit();
    let l;try{const r=await fetch(ici+'fichiers.json',{cache:'no-store'});if(!r.ok)throw 0;l=await r.json()}catch(e){if(!pret)etat('Connecte-toi à internet une fois pour finir le téléchargement.','att');return}
    if((attente||actif)?.version===l.version&&pret)return;
    // ménage : on ne garde que la version en service et celle qui arrive
    const garde=new Set([l,actif,attente].filter(Boolean).flatMap(x=>Object.entries(x.fichiers).map(([p,h])=>url(p,h))));for(const r of await c.keys())if(r.url.includes('?h=')&&!garde.has(r.url))await c.delete(r);
    const deja=new Set((await c.keys()).map(r=>r.url)),reste=Object.entries(l.fichiers).filter(([p,h])=>!deja.has(url(p,h)));const total=Object.values(l.poids).reduce((a,b)=>a+b,0);let fait=total-reste.reduce((a,[p])=>a+l.poids[p],0);
    const voir=()=>{if(!pret)etat((app?'Garde le jeu ouvert : ':'')+'téléchargement '+Math.floor(fait/total*100)+' %','att')};voir();
    const un=async([p,h])=>{for(let i=0;i<4;i++){try{const r=await fetch(url(p,h),{cache:i?'reload':'default'});if(!r.ok)throw r.status;const b=await r.arrayBuffer();if(await empreinte(b)!==h)throw'version';await c.put(url(p,h),new Response(b,{headers:{'Content-Type':r.headers.get('Content-Type')||'application/octet-stream','Content-Length':String(b.byteLength)}}));fait+=l.poids[p];voir();return}catch(e){if(i===3)throw e;await new Promise(q=>setTimeout(q,600*2**i))}}};
    await Promise.all([0,1,2,3].map(async()=>{while(reste.length)await un(reste.shift())}));
    await c.put(cle('suivant'),new Response(JSON.stringify(l)));pret=true;dit();navigator.storage?.persist?.().catch(()=>{});
  }catch(e){if(!pret)etat(navigator.onLine?'Téléchargement interrompu. Rouvre le jeu pour continuer.':'Connexion perdue. Le téléchargement reprendra tout seul.','att')}
  finally{enCours=false}
}
if(possible){
  navigator.serviceWorker.register(ici+'sw.js').catch(e=>console.warn('hors ligne',e));
  // on laisse d'abord le jeu se charger
  const go=()=>setTimeout(telecharger,300);document.readyState==='complete'?go():addEventListener('load',go);addEventListener('online',telecharger);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!pret)telecharger()});
  if(!app){
    $('bInst').hidden=false;addEventListener('beforeinstallprompt',e=>{e.preventDefault();invite=e});addEventListener('appinstalled',()=>{$('bInst').hidden=true;$('inst').hidden=true;etat("Installé. Ouvre le jeu depuis l'écran d'accueil.",'ok')});
    $('bInst').onclick=async()=>{if(invite){const i=invite;invite=null;i.prompt();return}
      const e=ios?['Ouvre cette page dans Safari.','Touche le bouton Partager : un carré avec une flèche vers le haut. Il est parfois dans le menu « … ».',"Choisis « Sur l'écran d'accueil », puis « Ajouter ».","Ouvre le jeu depuis sa nouvelle icône, avec internet, et attends le message « Prêt : tu peux jouer sans internet »."]
        :android?['Ouvre cette page dans Chrome.','Touche le menu ⋮ en haut à droite.',"Choisis « Installer l'application » ou « Ajouter à l'écran d'accueil ».","Ouvre le jeu depuis sa nouvelle icône et attends le message « Prêt : tu peux jouer sans internet »."]
        :["Ouvre cette page sur le téléphone, avec Safari sur iPhone ou Chrome sur Android.",'Touche de nouveau « Installer » et suis les étapes.'];
      $('etapes').replaceChildren(...e.map(t=>{const l=document.createElement('li');l.textContent=t;return l}));$('inst').hidden=false};
    $('instOk').onclick=()=>$('inst').hidden=true;
  }
}
