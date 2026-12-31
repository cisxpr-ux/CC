// Le jeu de la console : la planète d'encre et le cube de Clément, repris de Cab Store, en un vrai jeu à trois mondes (jeu/, dans sa page à elle : jeu/partie.js) ; changer de monde recharge cette page.
//   JEU_CONSOLE(e, gagner) → { montrer, cacher, preparer }   comme les pièces (pieces.js) ; rien ne tourne quand il ne se voit pas
const JEU_CONSOLE = (e, gagner) => {
  e.innerHTML = '<div class="pce pce--jeu"></div><button type="button" class="cache" tabindex="-1">Jouer</button>'; const boite = e.firstElementChild, entree = e.lastElementChild; let cadre = null, vu = false, attente = 0;
  const jeu = () => cadre?.contentWindow?.JEU;
  // Entrée, dans la console : la main passe au jeu ; Échap la rend. Sinon les flèches restent à la console
  entree.onfocus = () => cadre?.contentWindow?.focus();
  function charger() {
    clearTimeout(attente); if (cadre) return; cadre = Object.assign(document.createElement('iframe'), { title: 'La planète et son cube, un jeu', src: 'jeu/' });
    cadre.onload = () => {
      const d = cadre.contentDocument; d.addEventListener('wheel', ev => ev.preventDefault(), { passive: false }); d.addEventListener('keydown', ev => { if (ev.key === 'Escape') { ev.preventDefault(); e.closest('[tabindex="0"], .osc')?.focus({ preventScroll: true }); } });
      if (jeu()) { jeu().touche = gagner; jeu().vivre(vu); } cadre.classList.add('est-la');
    }; boite.append(cadre);
  }
  return { preparer() { attente ||= setTimeout(charger, 2600); }, montrer() { vu = true; charger(); jeu()?.vivre(true); }, cacher() { vu = false; jeu()?.vivre(false); } };   // préparé quand la console a fini d'entrer : bâtir la planète ne la fait pas ramer
};
