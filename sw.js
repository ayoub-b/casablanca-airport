// Sert le jeu depuis le téléphone. Les fichiers sont rangés par empreinte : une mise à jour ne remplace
// l'ancienne version qu'une fois entièrement téléchargée, et seulement au lancement suivant.
const BOITE='aeroport-casa';
let liste=null;
const cle=n=>new URL('./__'+n,registration.scope).href;
const lire=async(c,n)=>{const r=await c.match(cle(n));return r?r.json():null};
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
async function repondre(req,nav){
  const c=await caches.open(BOITE);
  if(nav){const s=await lire(c,'suivant');if(s){await c.put(cle('actif'),new Response(JSON.stringify(s)));await c.delete(cle('suivant'));liste=s}}
  liste=liste||await lire(c,'actif');const l=liste||await lire(c,'suivant');
  if(l){const u=new URL(req.url),base=new URL(registration.scope).pathname;let p=decodeURIComponent(u.pathname.slice(base.length));if(nav||p==='')p='index.html';
    const h=l.fichiers[p];if(h){const r=await c.match(new URL('./'+p+'?h='+h,registration.scope).href);if(r)return r}}
  return fetch(req);
}
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;const u=new URL(e.request.url);
  if(u.origin!==location.origin||!u.href.startsWith(registration.scope)||u.searchParams.has('h')||u.pathname.endsWith('/fichiers.json')||u.pathname.endsWith('/sw.js'))return;
  e.respondWith(repondre(e.request,e.request.mode==='navigate'));
});
