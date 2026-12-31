// La porte : six origamis en vrais plis, un seul ouvre, la grue violette (Clément, 31/12/2026, 16 h 11 : « il y en a un seul sur lequel il faut cliquer », « il va se déplier et il va ouvrir la page »).
// Ce fichier tient seul : les boutons, et l'ouverture. scene.js y ajoute la 3D ; sans elle, les mêmes origamis sont dessinés à plat et la grue ouvre quand même.
//   PORTE.liste → [{ nom, cle, modele, pose, bouton }]     pose : comment on le regarde une fois plié, [x, y, z] en degrés
//   PORTE.jouer(n)     pris par scene.js : le clic sur le n-ième ; PORTE.ouvrir() : le site
window.PORTE = (() => {
  const M = CabOrigamis, LISTE = [
    { nom: 'Avion jaune', modele: { ...M.avion, recto: '#ffc629', verso: '#ffe9a8' }, pose: [-58, 10, -38] },
    { nom: 'Baleine turquoise', modele: M.baleine, pose: [-8, 24, 0] },
    { nom: 'Grue violette', modele: M.grue, pose: [34, 2, 0], cle: true },
    { nom: 'Papillon orange', modele: M.papillon, pose: [-18, 20, 14] },
    { nom: 'Bateau bleu', modele: M.bateau, pose: [-6, -22, 0] },
    { nom: 'Avion rose', modele: { ...M.avion, recto: '#ff4f9e', verso: '#ffc4dd' }, pose: [-58, -14, 34] },
  ], plis = document.querySelector('.plis');
  function ouvrir() {
    try { sessionStorage.setItem('cis-porte', 'ouverte'); } catch { /* navigation bloquée */ }
    const racine = new URL('../', location.href), vers = new URL(new URLSearchParams(location.search).get('vers') || '', racine); location.replace(vers.href.startsWith(racine.href) ? vers : racine);
  }
  const porte = { liste: LISTE, ouvrir, jouer: n => { if (LISTE[n].cle) ouvrir(); }, aPlat };
  LISTE.forEach((o, n) => { const b = o.bouton = Object.assign(document.createElement('button'), { type: 'button' }); b.setAttribute('aria-label', o.nom); b.onclick = () => porte.jouer(n); plis.append(b); });
  // Sans WebGL : les faces du même pliage, de la plus lointaine à la plus proche
  function aPlat() {
    for (const o of LISTE) {
      const p = CabPliage(o.modele).plier(1), [a, b, c] = o.pose.map((d, i) => (d + p.vue[i]) * Math.PI / 180), tourner = q => { let [x, y, z] = q.map((v, i) => v - p.centre[i]); [x, y] = [x * Math.cos(c) - y * Math.sin(c), x * Math.sin(c) + y * Math.cos(c)]; [x, z] = [x * Math.cos(b) + z * Math.sin(b), z * Math.cos(b) - x * Math.sin(b)]; return [x, y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)]; };
      const faces = p.contours.map(f => { const q = f.map(tourner), u = q[1].map((v, i) => v - q[0][i]), w = q[2].map((v, i) => v - q[0][i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1; return { q, z: q.reduce((s, v) => s + v[2], 0) / q.length, jour: .72 + .28 * Math.abs(n[2] / l), couleur: n[2] > 0 ? o.modele.recto : o.modele.verso }; }).sort((f, g) => f.z - g.z);
      const tout = faces.flatMap(f => f.q), r = Math.max(...tout.map(q => Math.hypot(q[0], q[1])));
      o.bouton.innerHTML = `<svg viewBox="${-r} ${-r} ${2 * r} ${2 * r}" aria-hidden="true">${faces.map(f => `<polygon points="${f.q.map(q => `${q[0].toFixed(3)},${(-q[1]).toFixed(3)}`).join(' ')}" fill="${f.couleur}" stroke="${f.couleur}" stroke-width=".006" style="filter:brightness(${f.jour.toFixed(2)})"/>`).join('')}</svg>`;
    }
  }
  addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
  setTimeout(() => { if (!porte.vive) aPlat(); }, 6000);   // la 3D n'est jamais venue
  return porte;
})();
