// La console de CIS, une fois dans l'écran : la croix d'OSC (Cab Store), ses rubans de satin, ses bruits, sa manette ; à droite du texte, toujours, un écran penché où l'on touche (console/ecrans.js).
// Un jeu : toucher l'écran d'un thème allume sa case ; les six allumées, le compteur mène à « Parler ». Ce qu'elle dit : MENU, dans donnees.js.
//   const c = CONSOLE(poste, sortir)   c.ouvrir() ; c.fermer() ; c.vivre(dt), à chaque image tant qu'il se voit ; sortir(vers) : rendre la page (ouverture.js), et y aller à « vers »
// Flèches, clic, doigt ou manette. Rien ici ne mène à la page : choisir une ligne la montre, la rechoisir ou Entrée donne la main à son écran. On sort par EXIT, ou par le compteur une fois plein.
function CONSOLE(poste, sortir) {
  const $ = q => poste.querySelector(q), calme = matchMedia('(prefers-reduced-motion: reduce)').matches, vagues = CabVagues(), bruits = CabBruits(), pile = $('.osc__croisees'), vue = $('.osc__vue'), dit = $('output');
  if (vagues) poste.prepend(vagues.toile); const croix = CabCroix(pile); croix.calme = calme; let la = false, montre = '', ecran = null;
  // Tous posés d'avance, et pour toujours : celui qu'on regarde porte « est-la ». Aucun ne s'enlève de la page : une page dans un écran repartirait de zéro, et un départ inachevé le rendrait invisible
  const ecrans = new Map(MENU.flatMap(c => c.lignes.map(l => [l.id, ECRANS(l, () => allumer(c.id), t => teinter(l, t))]))), allumes = new Set(), calmer = b => b.getAnimations().forEach(a => a.cancel()), compte = $('.osc__compte'), phrase = $('.osc__phrase'); for (const e of ecrans.values()) { e.boite.inert = true; vue.append(e.boite); }
  const casesDe = () => pile.firstElementChild.querySelectorAll('.osc__travers .osc__case'), eclairer = () => casesDe().forEach((b, i) => { b.classList.toggle('est-allumee', allumes.has(MENU[i].id)); b.classList.toggle('est-ici', MENU[i].id === osc.cat.id); });
  function allumer(id) {
    if (allumes.has(id)) return; allumes.add(id); eclairer(); barrer(osc.cat, osc.ligne); bruits.jouer('entrer'); const n = allumes.size, tout = n === MENU.length; compte.textContent = tout ? 'On se parle' : `${n} / ${MENU.length}`; compte.classList.toggle('est-gagne', tout); compte.disabled = !tout; compte.setAttribute('aria-label', tout ? 'Tout est allumé : on se parle' : `${n} thèmes allumés sur ${MENU.length}`);
    if (!calme) for (const e of [compte, casesDe()[MENU.findIndex(c => c.id === id)]?.querySelector('img')]) e?.animate([{ scale: 1 }, { scale: 1.35, rotate: '-9deg', offset: .35 }, { scale: .94, rotate: '3deg', offset: .7 }, { scale: 1, rotate: '0deg' }], { duration: 620, easing: 'ease-out' });
  }
  compte.onclick = () => { bruits.jouer('entrer'); sortir('#parler'); }; $('.osc__exit').onclick = () => { bruits.jouer('entrer'); sortir(); };
  // Un écran change sa couleur : le fond et le cadre le suivent, et s'en souviennent
  function teinter(ligne, { couleur, vif }) { Object.assign(ligne, { couleur, vif }); if (osc.ligne.id === ligne.id) { vagues?.teindre(CabVagues.heure(couleur, heure())); poste.style.setProperty('--accent', vif); } }
  // La ligne choisie, encore : l'écran prend la main, et le dit d'un petit rebond
  const donner = () => { if (!ecran) return; bruits.jouer('entrer'); (ecran.boite.querySelector('.osc__data button:not([disabled])') ?? poste).focus({ preventScroll: true }); if (!calme) ecran.boite.animate([{ scale: 1 }, { scale: 1.035, offset: .4 }, { scale: 1 }], { duration: 380, easing: 'ease-out' }); };
  // Au téléphone, la croix d'OSC cède la place à une vraie barre : les six thèmes, tous visibles, et les deux lignes dans le menu à goutte ; l'écran a toute la largeur dessous (Clément, 31/12/2026, 6 h 09)
  const barre = document.createElement('div'); barre.className = 'osc__barre'; barre.innerHTML = `<div class="osc__themes">${MENU.map((c, i) => `<button type="button" data-cat="${i}" aria-label="${c.nom}"><img src="${c.photo}" alt="" draggable="false"></button>`).join('')}</div><div class="osc__lignes"></div>`; $('.osc__croisees').after(barre); const lignes = barre.lastElementChild;
  barre.onclick = e => { const b = e.target.closest('button'); if (!b || glisse) return; const bouge = osc.viser(b.dataset.cat ? { cat: +b.dataset.cat } : { ligne: +b.dataset.n }); if (bouge) bruits.jouer(b.dataset.cat ? 'rayon' : 'appareil'); };
  const barrer = (cat, ligne) => {
    barre.querySelectorAll('button[data-cat]').forEach((b, i) => { b.setAttribute('aria-pressed', MENU[i].id === cat.id); b.classList.toggle('est-allumee', allumes.has(MENU[i].id)); });
    if (lignes.dataset.cat !== cat.id) { lignes.dataset.cat = cat.id; lignes.innerHTML = ECRANS.choix(cat.lignes.map(l => l.nom), cat.lignes.indexOf(ligne)); ECRANS.nager.observe(lignes.firstElementChild); } else ECRANS.prendre(lignes, lignes.querySelectorAll('button')[cat.lignes.indexOf(ligne)]);
  };
  const osc = CabOsc(MENU.map(c => ({ ...c, lignes: c.lignes.map(l => ({ ...l, lien: l.id })) })), { partir: donner, changer: ({ dx, dy }) => { if (la) suivre(dx, dy); } });
  const heure = () => { const t = new Date(); return t.getHours() + t.getMinutes() / 60; }, dater = () => { $('time').textContent = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); }; dater(); setInterval(dater, 20000);
  // Ce qu'il dit au client, en grand, dans la police du thème : deux lignes, réglées sur la place libre à gauche de l'écran
  let dite = ''; const vivants = [], TENIR = matchMedia('(any-pointer:fine)').matches ? 3 : 1;
  // « Je dessine tout » : comme le nom de l'enseigne, un ourlet blanc, un trait noir, et une lettre, une couleur de la palette choisie dans « Les couleurs ». En SVG : ses angles restent ronds
  const MELE = [5, 2, 3, 0, 4, 1], enseigne = t => `<svg class="enseigne" role="img" aria-label="${t}">${['ourlet', 'trait', 'encre'].map(n => `<text class="${n}">${[...t].map((l, i) => `<tspan style="--i:${i}">${l}</tspan>`).join('')}</text>`).join('')}</svg>`;
  const peindre = () => phrase.querySelectorAll('.encre tspan').forEach((u, i) => { const c = PIECES.accord.couleurs(); u.style.fill = c[MELE[i % c.length]]; }); PIECES.accord.suivre(peindre);
  const regler = () => { if (!phrase.childElementCount) return; phrase.style.fontSize = '100px'; const svg = phrase.querySelector('.enseigne'); if (svg) svg.style.width = `${svg.querySelector('.encre').getComputedTextLength() / 100 + .34}em`; const l = Math.max(...[...phrase.children].map(e => e.offsetWidth)), h = phrase.offsetHeight; phrase.style.fontSize = ''; const place = phrase.parentNode.querySelector('.osc__place'), k = Math.min(place.offsetWidth / l, place.offsetHeight / h); phrase.style.fontSize = `${Math.floor(k * 98)}px`; };
  function parler(cat) {
    if (dite === cat.id) return; dite = cat.id; phrase.dataset.police = cat.id; phrase.innerHTML = cat.id === 'design' ? `<span>${enseigne(cat.dit)}</span>` : `<span>${cat.dit.split(' ').map(m => `<b>${m}</b>`).join(' ')}</span>`; peindre(); regler();
    if (!calme) phrase.querySelectorAll('b, .enseigne').forEach((b, i) => b.animate([{ opacity: 0, translate: '0 .7em', rotate: '7deg', scale: .8 }, { opacity: 1, translate: '0 -.07em', rotate: '-1.5deg', scale: 1.03, offset: .65 }, { opacity: 1, translate: '0 0', rotate: '0deg', scale: 1 }], { duration: 520, delay: 60 + i * 65, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' }));
  }
  document.fonts.addEventListener('loadingdone', regler);
  function suivre(dx = 0, dy = 0) {
    const { cat, ligne, cats } = osc;
    croix.poser(0, { cle: 'menu', rang: cats.indexOf(cat), cases: cats }, { cle: cat.id, rang: cat.lignes.indexOf(ligne), cases: cat.lignes.map(l => ({ nom: l.nom, mot: l.mot, photo: l.photo, entre: true })) }, [dx, dy]);
    vagues?.teindre(CabVagues.heure(ligne.couleur, heure())); dit.textContent = `${cat.nom}. ${ligne.nom}. ${ligne.mot}`;
    eclairer(); barrer(cat, ligne); parler(cat);
    if (ligne.id === montre) return; montre = ligne.id; poste.style.setProperty('--accent', ligne.vif);
    // Le shell ne bouge jamais, penché à la même place (Clément, 31/12/2026, 5 h 30) : seul son contenu change, le nouveau recouvre l'ancien d'un bord à l'autre. Une opacité ou un déplacement sur la boîte aplatirait sa 3D : il se redresserait
    const vieux = [...ecrans.values()].filter(e => e.boite.classList.contains('est-la')); ecran = ecrans.get(ligne.id); const neuf = ecran, corps = neuf.boite.querySelector('.fenetre__corps'), retirer = () => { for (const e of vieux) if (e !== neuf && e !== ecran) e.boite.classList.remove('est-la'); };
    // Un téléphone tient huit scènes 3D à la fois, tout compris : là, une seule pièce lourde vit ; à l'ordinateur, les trois dernières
    if (neuf.lourd) { const i = vivants.indexOf(neuf); if (i >= 0) vivants.splice(i, 1); vivants.push(neuf); while (vivants.length > TENIR) vivants.shift().rendre(); } else if (TENIR === 1) while (vivants.length) vivants.shift().rendre();
    for (const e of vieux) { calmer(e.boite); calmer(e.boite.querySelector('.fenetre__corps')); if (e !== neuf) { e.boite.inert = true; e.boite.style.zIndex = 0; e.cacher(); } } calmer(corps); neuf.boite.classList.add('est-la'); neuf.boite.inert = false; neuf.boite.style.zIndex = 1; neuf.montrer();
    if (calme || !vieux.length) { retirer(); return; } const bord = dy ? (dy > 0 ? '100% 0 0 0' : '0 0 100% 0') : dx < 0 ? '0 100% 0 0' : '0 0 0 100%';
    corps.animate([{ clipPath: `inset(${bord} round 19px)` }, { clipPath: 'inset(0 0 0 0 round 19px)' }], { duration: 460, easing: 'cubic-bezier(.3,.9,.3,1)' }).finished.then(retirer, () => {});
  }
  function aller(dx, dy) { const bouge = osc.aller(dx, dy); bruits.jouer(!bouge ? 'butee' : dx ? 'rayon' : 'appareil'); return bouge; }
  poste.addEventListener('click', e => { if (glisse) { glisse = false; return; } const c = e.target.closest('.osc__case'); if (e.target.closest('.osc__son')) { bruits.coupe = !bruits.coupe; son(); if (!bruits.coupe) bruits.jouer('choisir'); return; } if (e.target.closest('.osc__vue, .osc__compte, .osc__exit')) return; if (!c) return; poste.focus({ preventScroll: true }); const n = +c.dataset.rang, bouge = osc.viser(c.dataset.axe === 'x' ? { cat: n } : { ligne: n }); if (bouge) bruits.jouer(c.dataset.axe === 'x' ? 'rayon' : 'appareil'); else if (c.dataset.axe === 'y') osc.entrer(); });
  // À la fenêtre, tant qu'on est dedans : même si le bouton qui avait la main vient de partir avec son écran
  function touche(e) { if (!la || e.altKey || e.ctrlKey || e.metaKey) return; const s = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key]; if (s) { e.preventDefault(); aller(...s); if (!poste.contains(document.activeElement) || document.activeElement.closest('[inert]')) poste.focus({ preventScroll: true }); } else if (e.key === 'Enter' && !e.target.closest?.('button')) { e.preventDefault(); osc.entrer(); } }
  addEventListener('keydown', touche);
  // Glisser de côté : d'une catégorie à l'autre ; de haut en bas, dans la colonne
  let geste = null, glisse = false;
  poste.addEventListener('pointerdown', e => { glisse = false; if (e.target.closest('.osc__vue')) return; geste = { x: e.clientX, y: e.clientY }; });
  addEventListener('pointermove', e => { if (!geste) return; const x = e.clientX - geste.x, y = e.clientY - geste.y; if (Math.abs(x) > 54 && Math.abs(x) > Math.abs(y)) { aller(-Math.sign(x), 0); geste = { ...geste, x: e.clientX, y: e.clientY }; glisse = true; } else if (Math.abs(y) > 44) { aller(0, -Math.sign(y)); geste = { ...geste, x: e.clientX, y: e.clientY }; glisse = true; } });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { geste = null; });
  const son = () => $('.osc__son').toggleAttribute('data-muet', bruits.coupe); son();
  const manette = CabManette({ aller, entrer: () => { if (la) osc.entrer(); }, revenir: () => { if (la) sortir(); }, menu() {}, suivant: n => aller(n, 0), pres() {}, tourner() {}, branchee() {} });
  const cadrer = () => { const l = poste.clientWidth, h = poste.clientHeight; if (l) { croix.cadrer(l, h); poste.classList.toggle('est-debout', h > l); regler(); } }; new ResizeObserver(cadrer).observe(poste); cadrer();
  vagues?.teindre(MENU[0].lignes[0].couleur, true);
  for (const c of MENU) for (const s of [c.photo, ...c.lignes.map(l => l.photo)]) new Image().src = s;   // tout est là d'avance : rien ne se fait attendre
  return {
    ouvrir() { if (la) return; la = true; poste.inert = false; if (osc.etat === 'eveil') osc.eveiller(); croix.montrer(0); suivre(1, 0); poste.focus({ preventScroll: true }); },
    fermer() { if (!la) return; la = false; poste.inert = true; croix.montrer(-1); for (const e of ecrans.values()) { calmer(e.boite); e.boite.classList.remove('est-la'); e.boite.inert = true; e.cacher(); e.rendre(); } vivants.length = 0; ecran = null; montre = dite = ''; },
    vivre(dt) { manette.lire(performance.now(), dt); croix.vivre(dt); vagues?.vivre(dt, calme ? 0 : 1); },
  };
}
