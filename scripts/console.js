// Le menu de CIS, une fois dans l'écran : celui d'OSC (Cab Store), sa croix, ses rubans de satin, ses bruits, sa manette. Ce qu'il dit : MENU, dans donnees.js.
//   const c = CONSOLE(poste)   c.ouvrir() ; c.fermer() ; c.vivre(dt), à chaque image tant qu'il se voit
// Flèches, clic, molette pour la page, doigt ou manette. Entrer mène à la section. Au bout d'une colonne, la flèche rend la main à la page.
function CONSOLE(poste) {
  const $ = q => poste.querySelector(q), calme = matchMedia('(prefers-reduced-motion: reduce)').matches, vagues = CabVagues(), bruits = CabBruits(), pile = $('.osc__croisees'), vue = $('.osc__vue'), dit = $('output');
  if (vagues) poste.prepend(vagues.toile); const croix = CabCroix(pile); croix.calme = calme; let la = false, montre = '';
  const mener = lien => { bruits.jouer('entrer'); const e = document.querySelector(lien); if (e) e.scrollIntoView({ behavior: calme ? 'auto' : 'smooth' }); };
  const osc = CabOsc(MENU.map(c => ({ ...c, icone: ICONES[c.id] })), { partir: mener, changer: ({ dx, dy }) => { if (la) suivre(dx, dy); } });
  const heure = () => { const t = new Date(); return t.getHours() + t.getMinutes() / 60; }, dater = () => { $('time').textContent = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); }; dater(); setInterval(dater, 20000);
  function suivre(dx = 0, dy = 0) {
    const { cat, ligne, cats } = osc;
    croix.poser(0, { cle: 'menu', rang: cats.indexOf(cat), cases: cats }, { cle: cat.id, rang: cat.lignes.indexOf(ligne), cases: cat.lignes.map(l => ({ nom: l.nom, mot: l.mot, photo: l.photo, entre: true })) }, [dx, dy]);
    vagues?.teindre(CabVagues.heure(ligne.couleur, heure())); dit.textContent = `${cat.nom}. ${ligne.nom}. ${ligne.mot}`;
    const cle = `${cat.id}/${ligne.id}`; if (cle === montre) return; montre = cle;
    const neuf = document.createElement('div'), vieux = [...vue.children]; neuf.className = `osc__image osc__image--${ligne.vue[0]}`; neuf.innerHTML = ligne.vue.slice(1).map(s => `<img src="${s}" alt="" draggable="false">`).join(''); vue.append(neuf);
    if (calme) { vieux.forEach(e => e.remove()); return; } const x = dx * 60, y = dy * 44;
    vieux.forEach(e => e.animate([{ opacity: 0, translate: `${-x}px ${-y}px` }], { duration: 200, easing: 'ease-in', fill: 'forwards' }).finished.then(() => e.remove()));
    [...neuf.children].forEach((e, i) => e.animate([{ opacity: 0, translate: `${x || 40}px ${y}px`, scale: .94 }, { opacity: 1, translate: '0 0', scale: 1 }], { duration: 560, delay: 60 + i * 60, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
  }
  function aller(dx, dy) { const bouge = osc.aller(dx, dy); bruits.jouer(!bouge ? 'butee' : dx ? 'rayon' : 'appareil'); return bouge; }
  poste.addEventListener('click', e => { if (glisse) { glisse = false; return; } const c = e.target.closest('.osc__case'); if (e.target.closest('.osc__son')) { bruits.coupe = !bruits.coupe; son(); if (!bruits.coupe) bruits.jouer('choisir'); return; } if (e.target.closest('.osc__vue')) { osc.entrer(); return; } if (!c) return; poste.focus({ preventScroll: true }); const n = +c.dataset.rang, bouge = osc.viser(c.dataset.axe === 'x' ? { cat: n } : { ligne: n }); if (bouge) bruits.jouer(c.dataset.axe === 'x' ? 'rayon' : 'appareil'); else if (c.dataset.axe === 'y') osc.entrer(); });
  poste.addEventListener('keydown', e => { if (e.altKey || e.ctrlKey || e.metaKey) return; const s = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key]; if (s) { if (aller(...s) || s[0]) e.preventDefault(); } else if (e.key === 'Enter' && e.target === poste) osc.entrer(); });
  // Glisser de côté : d'une catégorie à l'autre ; de haut en bas, à la souris, dans la colonne
  let geste = null, glisse = false;
  poste.addEventListener('pointerdown', e => { glisse = false; geste = { x: e.clientX, y: e.clientY, souris: e.pointerType === 'mouse' }; });
  addEventListener('pointermove', e => { if (!geste) return; const x = e.clientX - geste.x, y = e.clientY - geste.y; if (Math.abs(x) > 54 && Math.abs(x) > Math.abs(y)) { aller(-Math.sign(x), 0); geste = { ...geste, x: e.clientX, y: e.clientY }; glisse = true; } else if (geste.souris && Math.abs(y) > 44) { aller(0, -Math.sign(y)); geste = { ...geste, x: e.clientX, y: e.clientY }; glisse = true; } });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { geste = null; });
  const son = () => $('.osc__son').toggleAttribute('data-muet', bruits.coupe); son();
  const manette = CabManette({ aller, entrer: () => osc.entrer(), revenir() {}, menu() {}, suivant: n => aller(n, 0), pres() {}, tourner() {}, branchee() {} });
  const cadrer = () => { const l = poste.clientWidth, h = poste.clientHeight; if (l) { croix.cadrer(l, h); poste.classList.toggle('est-debout', h > l); } }; new ResizeObserver(cadrer).observe(poste); cadrer();
  vagues?.teindre(MENU[0].lignes[0].couleur, true);
  for (const c of MENU) for (const l of c.lignes) for (const s of [l.photo, ...l.vue.slice(1)]) new Image().src = s;   // tout est là d'avance : rien ne se fait attendre
  return {
    ouvrir() { if (la) return; la = true; poste.inert = false; if (osc.etat === 'eveil') osc.eveiller(); croix.montrer(0); suivre(1, 0); if (scrollY > 40) poste.focus({ preventScroll: true }); },
    fermer() { if (!la) return; la = false; poste.inert = true; croix.montrer(-1); vue.replaceChildren(); montre = ''; },
    vivre(dt) { manette.lire(performance.now(), dt); croix.vivre(dt); vagues?.vivre(dt, calme ? 0 : 1); },
  };
}
