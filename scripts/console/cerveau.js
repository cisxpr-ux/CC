// Le cerveau de SEA, le vrai (sa page /neurones : SEA, outils/galaxie/anneaux), dans une page à lui (cerveau/) : trois anneaux qui pensent, un neurone par métier. On lui pose une question : les neurones cherchent, la vue plonge vers le métier trouvé, le chemin s'allume jusqu'à la tâche, la réponse sort.
//   CERVEAU(e, gagner, choix, prendre) → { montrer, cacher, preparer }   Le métier, la fonction et la tâche de chaque question sont ceux que rend le vrai routeur de SEA (modules/equipe/routeur.js), relevés le 31/12/2026.
const CERVEAU = (e, gagner, choix, prendre) => {
  const QUESTIONS = [['Un site', 'Fais-moi un site', 'creation-un-site-vitrine-complet', 'Je dessine, puis j’essaie.'], ['Un post', 'Écris un post', 'marketing-caption-writing', 'Une légende par réseau.'], ['Mes prix', 'Fixe mes prix', 'offres-fixer-le-prix-d-un-produit', 'Ta marge, puis le marché.']], calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  e.innerHTML = `<div class="pce pce--cerveau"></div><p class="dmo__data crv__dit" aria-live="polite"><small></small><b></b></p>${choix(QUESTIONS.map(q => q[0]), -1)}`;
  const boite = e.querySelector('.pce'), petit = e.querySelector('small'), gros = e.querySelector('.crv__dit b'), menu = e.querySelector('.dmo__choix'), attentes = []; let cadre = null, vu = false, ecrit = 0, ici = -1, touche = false;
  const apres = (f, ms) => attentes.push(setTimeout(f, ms)), taire = () => { attentes.splice(0).forEach(clearTimeout); clearInterval(ecrit); }, sea = () => cadre?.contentWindow?.SEA;
  function dire(a, b, lettres) { clearInterval(ecrit); petit.textContent = a; gros.style.fontSize = ''; gros.textContent = b; const place = e.clientWidth - 2 * gros.parentNode.offsetLeft, l = gros.offsetWidth; if (l > place) gros.style.fontSize = `${parseFloat(getComputedStyle(gros).fontSize) * place / l}px`; if (!lettres || calme) return; let i = 0; gros.textContent = '\u00a0'; ecrit = setInterval(() => { gros.textContent = b.slice(0, ++i); if (i >= b.length) clearInterval(ecrit); }, 26); }
  function repos() { taire(); prendre(e, null); sea()?.repos(); dire('SEA', 'Demande-moi.'); }
  function demander(i) {
    if (!sea()) return; taire(); ici = i; prendre(e, menu.querySelector(`[data-n="${i}"]`)); const [, q, id, reponse] = QUESTIONS[i], [metier, fonction] = sea().chemin(id); dire(q, 'Elle cherche'); sea().chercher();
    apres(() => { sea().trouver(id); dire(q, metier); }, 1500); apres(() => { sea().entrer(id); dire(metier, fonction); }, 3300); apres(() => dire(metier, reponse, true), 5200); apres(() => { if (touche) repos(); else demander((i + 1) % QUESTIONS.length); }, touche ? 11500 : 9500);
  }
  function commencer() { if (!vu || !sea()) return; repos(); if (!touche && !calme) apres(() => demander((ici + 1) % QUESTIONS.length), 3600); }
  function preparer() {
    if (cadre) return; cadre = Object.assign(document.createElement('iframe'), { title: 'Le cerveau de SEA en 3D', src: 'cerveau/' });
    cadre.onload = async () => {
      const w = cadre.contentWindow, d = cadre.contentDocument; await w.PRET; d.addEventListener('pointerdown', () => { gagner(); touche = true; taire(); });
      d.addEventListener('keydown', ev => { if (!/^(Escape|Arrow)/.test(ev.key)) return; ev.preventDefault(); document.dispatchEvent(new KeyboardEvent('keydown', { key: ev.key, bubbles: true, cancelable: true })); });   // ses touches restent celles de la console
      w.addEventListener('choix', ev => dire('SEA', ev.detail ?? 'Demande-moi.')); cadre.classList.add('est-la'); if (vu) commencer(); else setTimeout(() => { if (!vu) cadre.style.display = 'none'; }, 1200);   // prêt, il attend sans tourner
    }; boite.append(cadre);
  }
  menu.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; touche = true; demander(+b.dataset.n); gagner(); });
  return { preparer, montrer() { vu = true; preparer(); cadre.style.display = ''; commencer(); }, cacher() { vu = false; taire(); if (cadre?.classList.contains('est-la')) cadre.style.display = 'none'; } };
};
