"""À lancer après chaque modification : python3 outils/empreintes.py
Recalcule la liste des fichiers que le téléphone doit télécharger pour jouer hors ligne."""
import hashlib, json, os
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F, P = {}, {}
for a, ds, fs in os.walk(D):
    ds[:] = [d for d in ds if d not in ('.git', 'outils')]
    for f in fs:
        p = os.path.relpath(os.path.join(a, f), D).replace(os.sep, '/')
        if f.startswith('.') or p in ('sw.js', 'fichiers.json') or p.endswith(('.txt', '.md')): continue
        b = open(os.path.join(D, p), 'rb').read()
        F[p], P[p] = hashlib.sha256(b).hexdigest()[:16], len(b)
v = hashlib.sha256(json.dumps(F, sort_keys=True).encode()).hexdigest()[:10]
json.dump({'version': v, 'fichiers': dict(sorted(F.items())), 'poids': P}, open(os.path.join(D, 'fichiers.json'), 'w'), indent=1)
print(v, len(F), 'fichiers', round(sum(P.values()) / 1e6, 1), 'Mo')
