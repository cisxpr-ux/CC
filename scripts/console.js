// La console de CIS, une fois dans l'écran : la croix d'OSC (Cab Store), ses rubans de satin, ses bruits, sa manette ; à droite du texte, toujours, un écran penché où l'on touche (console/ecrans.js).
// Un jeu : toucher l'écran d'un thème allume sa case ; les six allumées, le compteur mène à « Parler ». Ce qu'elle dit : MENU, dans donnees.js.
//   const c = CONSOLE(poste)   c.ouvrir() ; c.fermer() ; c.vivre(dt), à chaque image tant qu'il se voit
// Flèches, clic, molette pour la page, doigt ou manette. Entrer mène à la section. Au bout d'une colonne, la flèche rend la main à la page.
function CONSOLE(poste) {
  const $ = q => poste.querySelector(q), calme = matchMedia('(prefers-reduced-motion: reduce)').matches, vagues = CabVagues(), bruits = CabBruits(), pile = $('.osc__croisees'), vue = $('.osc__vue'), dit = $('output');
  if (vagues) poste.prepend(vagues.toile); const croix = CabCroix(pile); croix.calme = calme; let la = false, montre = '', ecran = null;
  // Tous montés d'avance : changer de ligne ne fait rien attendre
  const ecrans = new Map(MENU.flatMap(c => c.lignes.map(l => [l.id, ECRANS(l, () => allumer(c.id))]))), allumes = new Set(), compte = $('.osc__compte'), phrase = $('.osc__phrase');
  const casesDe = () => pile.firstElementChild.querySelectorAll('.osc__travers .osc__case'), eclairer = () => casesDe().forEach((b, i) => { b.classList.toggle('est-allumee', allumes.has(MENU[i].id)); b.classList.toggle('est-ici', MENU[i].id === osc.cat.id); });
  function allumer(id) {
    if (allumes.has(id)) return; allumes.add(id); eclairer(); bruits.jouer('entrer'); const n = allumes.size, tout = n === MENU.length; compte.textContent = tout ? 'On se parle' : `${n} / ${MENU.length}`; compte.classList.toggle('est-gagne', tout); compte.disabled = !tout; compte.setAttribute('aria-label', tout ? 'Tout est allumé : on se parle' : `${n} thèmes allumés sur ${MENU.length}`);
    if (!calme) for (const e of [compte, casesDe()[MENU.findIndex(c => c.id === id)]?.querySelector('img')]) e?.animate([{ scale: 1 }, { scale: 1.35, rotate: '-9deg', offset: .35 }, { scale: .94, rotate: '3deg', offset: .7 }, { scale: 1, rotate: '0deg' }], { duration: 620, easing: 'ease-out' });
  }
  compte.onclick = () => mener('#parler');
  const mener = lien => { bruits.jouer('entrer'); const e = document.querySelector(lien); if (e) e.scrollIntoView({ behavior: calme ? 'auto' : 'smooth' }); };
  const osc = CabOsc(MENU, { partir: mener, changer: ({ dx, dy }) => { if (la) suivre(dx, dy); } });
  const heure = () => { const t = new Date(); return t.getHours() + t.getMinutes() / 60; }, dater = () => { $('time').textContent = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); }; dater(); setInterval(dater, 20000);
  function suivre(dx = 0, dy = 0) {
    const { cat, ligne, cats } = osc;
    croix.poser(0, { cle: 'menu', rang: cats.indexOf(cat), cases: cats }, { cle: cat.id, rang: cat.lignes.indexOf(ligne), cases: cat.lignes.map(l => ({ nom: l.nom, mot: l.mot, photo: l.photo, entre: true })) }, [dx, dy]);
    vagues?.teindre(CabVagues.heure(ligne.couleur, heure())); dit.textContent = `${cat.nom}. ${ligne.nom}. ${ligne.mot}`;
    eclairer(); if (phrase.textContent !== cat.dit) { phrase.textContent = cat.dit; if (!calme) phrase.animate([{ opacity: 0, translate: '0 10px' }, { opacity: 1, translate: '0 0' }], { duration: 360, easing: 'ease-out' }); }
    if (ligne.id === montre) return; montre = ligne.id; ecran?.cacher(); ecran = ecrans.get(ligne.id); const neuf = ecran.boite, vieux = [...vue.children].filter(e => e !== neuf); neuf.getAnimations().forEach(a => a.cancel()); neuf.inert = false; poste.style.setProperty('--accent', ligne.vif); vue.append(neuf); ecran.montrer();
    if (calme) { vieux.forEach(e => e.remove()); return; } const x = dx * 60, y = dy * 44;
    vieux.forEach(e => { e.inert = true; e.animate([{ opacity: 0, translate: `${-x}px ${-y}px` }], { duration: 200, easing: 'ease-in', fill: 'forwards' }).finished.then(() => e.remove(), () => {}); });
    neuf.animate([{ opacity: 0, translate: `${x || 40}px ${y}px`, scale: .94 }, { opacity: 1, translate: '0 0', scale: 1 }], { duration: 560, delay: 60, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
  }
  function aller(dx, dy) { const bouge = osc.aller(dx, dy); bruits.jouer(!bouge ? 'butee' : dx ? 'rayon' : 'appareil'); return bouge; }
  poste.addEventListener('click', e => { if (glisse) { glisse = false; return; } const c = e.target.closest('.osc__case'); if (e.target.closest('.osc__son')) { bruits.coupe = !bruits.coupe; son(); if (!bruits.coupe) bruits.jouer('choisir'); return; } if (e.target.closest('.osc__vue, .osc__compte')) return; if (!c) return; poste.focus({ preventScroll: true }); const n = +c.dataset.rang, bouge = osc.viser(c.dataset.axe === 'x' ? { cat: n } : { ligne: n }); if (bouge) bruits.jouer(c.dataset.axe === 'x' ? 'rayon' : 'appareil'); else if (c.dataset.axe === 'y') osc.entrer(); });
  poste.addEventListener('keydown', e => { if (e.altKey || e.ctrlKey || e.metaKey) return; const s = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key]; if (s) { if (aller(...s) || s[0]) e.preventDefault(); } else if (e.key === 'Enter' && e.target === poste) osc.entrer(); });
  // Glisser de côté : d'une catégorie à l'autre ; de haut en bas, à la souris, dans la colonne
  let geste = null, glisse = false;
  poste.addEventListener('pointerdown', e => { glisse = false; if (e.target.closest('.osc__vue')) return; geste = { x: e.clientX, y: e.clientY, souris: e.pointerType === 'mouse' }; });
  addEventListener('pointermove', e => { if (!geste) return; const x = e.clientX - geste.x, y = e.clientY - geste.y; if (Math.abs(x) > 54 && Math.abs(x) > Math.abs(y)) { aller(-Math.sign(x), 0); geste = { ...geste, x: e.clientX, y: e.clientY }; glisse = true; } else if (geste.souris && Math.abs(y) > 44) { aller(0, -Math.sign(y)); geste = { ...geste, x: e.clientX, y: e.clientY }; glisse = true; } });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { geste = null; });
  const son = () => $('.osc__son').toggleAttribute('data-muet', bruits.coupe); son();
  const manette = CabManette({ aller, entrer: () => osc.entrer(), revenir() {}, menu() {}, suivant: n => aller(n, 0), pres() {}, tourner() {}, branchee() {} });
  // Debout, la croix tient dans la moitié gauche : l'écran reste à droite du texte
  const cadrer = () => { const l = poste.clientWidth, h = poste.clientHeight; if (l) { croix.cadrer(h > l ? l * .56 : l, h); poste.classList.toggle('est-debout', h > l); } }; new ResizeObserver(cadrer).observe(poste); cadrer();
  vagues?.teindre(MENU[0].lignes[0].couleur, true);
  for (const c of MENU) for (const s of [c.photo, ...c.lignes.map(l => l.photo)]) new Image().src = s;   // tout est là d'avance : rien ne se fait attendre
  return {
    ouvrir() { if (la) return; la = true; poste.inert = false; if (osc.etat === 'eveil') osc.eveiller(); croix.montrer(0); suivre(1, 0); if (scrollY > 40) poste.focus({ preventScroll: true }); },
    fermer() { if (!la) return; la = false; poste.inert = true; croix.montrer(-1); ecran?.cacher(); ecran = null; vue.replaceChildren(); montre = ''; },
    vivre(dt) { manette.lire(performance.now(), dt); croix.vivre(dt); vagues?.vivre(dt, calme ? 0 : 1); },
  };
}
