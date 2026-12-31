/*
 * La partie : sur la planète de Clément, le cube ramasse des petits cubes de trois couleurs. Trois pareils font une ligne sur sa face : elle s'envole, sa couronne tourne, et la planète entière s'écrit en lettres depuis ses pieds.
 *   JEU.vivre(oui)      on la voit, ou plus : rien ne tourne quand on ne la voit pas · JEU.touche : appelée dès qu'on joue
 * Une minute ; une ligne rend trois secondes, puis deux, une, plus rien ; deux lignes de suite en moins de douze secondes comptent double, puis triple. Ceux qui flottent valent double : il faut sauter. Les lettres S, E, A de la planète valent cinquante.
 * Conduire : rester appuyé, il vient vers le doigt ou la souris ; un appui bref, il saute ; la croix ; ou les flèches, ZQSD, Espace, quand la main est ici. Sans personne, il joue seul.
 */
window.JEU = (() => {
  const $ = q => document.querySelector(q), calme = matchMedia('(prefers-reduced-motion: reduce)').matches, corps = document.body, V = THREE.Vector3, { libre, eau, autour, chemin, appui } = CabRelief, { moule, matiere } = CabEncre;
  const TEINTES = ['#d8331c', '#e2a32c', '#27468f'], DUREE = 60, N = 12, PRES = .088;
  const face = $('.face'), score = $('.score'), temps = $('.temps'), croix = $('.croix'), mot = $('.mot'), bas = $('.bas'), jouer = $('.bas button');
  face.innerHTML = TEINTES.map(c => `<i style="--c:${c}"></i>`.repeat(3)).join(''); const cases = [...face.children];
  let s = null, vu = false, image = 0, avant = 0, lentes = 0, etat = 'naissance', points = 0, montre = 0, reste = DUREE, rangs = [0, 0, 0], suite = 0, faites = 0, derniere = -99, horloge = 0, record = 0, lettres = '', scene = null, essaims = [];
  try { record = +localStorage.getItem('cis-planete') || 0; } catch { /* navigation privée */ }
  const jeu = { touche: null, vivre, get etat() { return etat; }, get points() { return points; }, get rangs() { return rangs; }, get s() { return s; }, prendre: i => prendre(petits[i]), get petits() { return petits; } };
  const passer = e => { etat = e; corps.dataset.etat = e; };

  /* --- Les petits cubes : le dessin du grand, en un seul morceau. --- */
  const petits = Array.from({ length: N }, (_, i) => ({ c: i % 3, k: Math.floor(i / 3), p: new V(), haut: 0, t: -i * .08, la: false, bas: 1 })), pose = new THREE.Object3D(), Y = new V(0, 1, 0), tourne = new THREE.Object3D();
  function semer() {
    scene = s.marche.socle.parent;
    essaims = TEINTES.map(t => { const m = moule().pave(.94, .94, .94, 0, 0, 0, '#1c1917'); for (const d of [[1.04, .74, .74], [.74, 1.04, .74], [.74, .74, 1.04]]) m.pave(...d, 0, 0, 0, t); const o = new THREE.InstancedMesh(m.fondre(), matiere({ grain: .06, clair: .4, franc: true }), N / 3); o.castShadow = true; o.frustumCulled = false; scene.add(o); return o; });
    petits.forEach(poser);
  }
  /* Devant lui, pas trop loin, sur l'herbe ou un chemin ; un sur quatre flotte. */
  function poser(o) {
    const { p, cap } = s.marche, est = new V(p.z, 0, -p.x).normalize(), nord = p.clone().cross(est), vers = Math.atan2(cap.dot(est), cap.dot(nord)); let mieux = null, note = -9;
    for (let i = 0; i < 60; i++) {
      const q = autour(p, .24 + Math.random() * .62, vers + (Math.random() - .5) * (i < 40 ? 2.8 : 6.2)); if (!libre(q) || eau(q) < .05) continue; const ecart = Math.min(...petits.map(x => (x !== o && x.la ? x.p.distanceTo(q) : 1))); if (ecart < .12) continue;
      const n = -chemin(q).d * 1.5 - q.distanceTo(p) * .5 + Math.min(ecart, .3) * 2 + Math.random() * .3; if (n > note) { note = n; mieux = q; }
    }
    if (!mieux) { o.la = false; o.t = -1; return; } o.p.copy(mieux); o.haut = Math.random() < .25 ? .2 : 0; o.bas = 1 + appui(mieux); o.la = true; o.t = -Math.random() * .3;
  }
  function animer(dt) {
    petits.forEach((o, i) => {
      o.t += dt; if (!o.la) { if (o.t > 0) poser(o); } else if (o.p.distanceTo(s.marche.p) > 1.15) poser(o);
      const k = o.la ? Math.max(0, Math.min(1, o.t / .45)) : 0, e = k ? 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2 : 0, y = .036 + o.haut + (calme ? 0 : .01 * Math.sin(horloge * 2.4 + i));
      pose.quaternion.setFromUnitVectors(Y, o.p); pose.quaternion.multiply(tourne.quaternion.setFromAxisAngle(Y, horloge * 1.3 + i)); pose.position.copy(o.p).multiplyScalar(o.bas + y); pose.scale.setScalar(Math.max(1e-4, e * (o.haut ? .05 : .044))); pose.updateMatrix(); essaims[o.c].setMatrixAt(o.k, pose.matrix);
    });
    for (const o of essaims) o.instanceMatrix.needsUpdate = true;
  }

  /* --- À l'écran : où tombe un point du monde. --- */
  const point = new V(), ecran = v => { point.copy(v).project(s.camera); return [(point.x + 1) / 2 * innerWidth, (1 - point.y) / 2 * innerHeight]; };
  const surgir = (texte, x, y) => { const g = document.createElement('p'); g.className = 'gain'; g.textContent = texte; g.style.left = `${x}px`; g.style.top = `${y}px`; corps.append(g); g.animate([{ scale: .3, translate: '-50% -50%' }, { scale: 1.15, translate: '-50% -130%', offset: .3 }, { scale: 1, translate: '-50% -170%', offset: .75 }, { scale: 0, translate: '-50% -210%' }], { duration: 800, easing: 'ease-out' }).finished.then(() => g.remove()); };
  const crier = texte => { mot.textContent = texte; mot.getAnimations().forEach(a => a.cancel()); mot.animate([{ opacity: 1, scale: .2, rotate: '-9deg' }, { opacity: 1, scale: 1.25, rotate: '3deg', offset: .22 }, { opacity: 1, scale: 1, rotate: '-2deg', offset: .36 }, { opacity: 1, scale: 1, rotate: '-2deg', offset: .8 }, { opacity: 1, scale: 0, rotate: '4deg' }], { duration: 1500, easing: 'ease-out' }); };

  function prendre(o) {
    const [x, y] = ecran(point.copy(o.p).multiplyScalar(o.bas + .05 + o.haut).clone()), double = o.haut > 0; o.la = false; o.t = -.9; s.lieux.fete(o.p, 7, .7);
    if (etat !== 'partie') { if (!s.cube.occupe) s.cube.couronne(s.marche.ciel(), 1); return; }
    const gain = double ? 20 : 10; points += gain; surgir(`+${gain}`, x, y); if (!s.cube.occupe) s.cube.couronne(s.marche.ciel(), 1);
    const n = rangs[o.c]++, c = cases[o.c * 3 + n], pleine = rangs[o.c] === 3; if (pleine) rangs[o.c] = 0; const arriver = () => { c.classList.add('est-plein'); if (pleine) ligne(o.c); };
    if (calme) { arriver(); return; } const r = c.getBoundingClientRect(), v = document.createElement('i'); v.className = 'vole'; v.style.background = TEINTES[o.c]; corps.append(v);
    v.animate([{ transform: `translate(${x - r.width / 2}px,${y - r.height / 2}px) rotate(0) scale(.7)` }, { transform: `translate(${(x + r.left) / 2}px,${Math.min(y, r.top) - innerHeight * .02}px) rotate(200deg) scale(1.7)`, offset: .5 }, { transform: `translate(${r.left}px,${r.top}px) rotate(360deg) scale(1)` }], { duration: 480, easing: 'cubic-bezier(.4,0,.4,1)' }).finished.then(() => { v.remove(); arriver(); });
  }
  /* Une ligne : sa rangée éclate, la planète s'écrit depuis ses pieds, les feuilles partent en cercle. */
  function ligne(c) {
    if (etat !== 'partie') return;
    suite = horloge - derniere < 12 ? Math.min(3, suite + 1) : 1; derniere = horloge; const gain = 100 * suite; points += gain; reste = Math.min(DUREE, reste + Math.max(0, 3 - Math.floor(faites++ / 2))); crier(suite > 1 ? `Ligne x${suite}` : 'Ligne');
    const { p } = s.marche; if (!calme) { CabEncre.matiere.commun.cabCode.value = 0; CabEncre.matiere.commun.cabJardin.value.copy(p); s.lieux.ecrire(true, 2.4); } for (let i = 0; i < 9; i++) s.lieux.fete(autour(p, .12 + (i % 3) * .05, i / 9 * 6.283), 9, 1.25); s.cube.couronne(s.marche.ciel(), 6);
    cases.slice(c * 3, c * 3 + 3).forEach((e, i) => { const fin = () => e.classList.toggle('est-plein', i < rangs[c]); if (calme) { fin(); return; } e.animate([{ scale: 1 }, { scale: 1.45, rotate: '12deg', offset: .3 }, { scale: 0, rotate: '90deg', offset: .7 }, { scale: 1, rotate: '90deg' }], { duration: 520, delay: i * 70, easing: 'ease-in-out' }).finished.then(fin); });
    temps.animate([{ scale: 1 }, { scale: 1.18, offset: .4 }, { scale: 1 }], { duration: 380, easing: 'ease-out' });
  }

  /* --- La partie. --- */
  function commencer() { if (etat !== 'libre' && etat !== 'fin') return; points = montre = 0; reste = DUREE; rangs = [0, 0, 0]; suite = faites = 0; derniere = -99; lettres = s.lieux.nom; score.textContent = 0; cases.forEach(c => c.classList.remove('est-plein')); passer('partie'); jeu.touche?.(); focus(); }
  function finir() { const neuf = points > record && record > 0; if (points > record) { record = points; try { localStorage.setItem('cis-planete', record); } catch { /* navigation privée */ } } passer('fin'); bas.querySelector('strong').textContent = points; bas.querySelector('p').textContent = neuf ? 'Nouveau record' : `Record : ${record}`; jouer.textContent = 'Rejouer'; s.saluer(); lacher(); }
  jouer.onclick = commencer;

  /* --- Conduire. --- */
  const CODES = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, 1], KeyS: [0, -1] }, touches = new Set(); let doigt = null, pouce = null, cible = null, bloque = 0, loin = 9;
  const lacher = () => { touches.clear(); doigt = pouce = null; };
  function piloter(dt) {
    let x = 0, y = 0; if (etat === 'partie') {
      for (const c of touches) { x += CODES[c][0]; y += CODES[c][1]; } if (pouce) { x += pouce[0]; y += pouce[1]; }
      if (doigt && (horloge - doigt.t > .16 || doigt.tire)) { const [cx, cy] = ecran(s.marche.socle.position), dx = doigt.x - cx, dy = (cy - doigt.y) * 1.5; if (Math.hypot(dx, dy) > innerHeight * .06) { x += dx; y += dy; } }
    } else if (!calme) {   // seul, il va au plus proche ; coincé, il saute, puis change d'avis
      if (!cible?.la || bloque > 4) { const p = petits.filter(o => o.la && o !== cible).sort((a, b) => a.p.distanceTo(s.marche.p) - b.p.distanceTo(s.marche.p)); cible = p[0]; bloque = 0; loin = 9; }
      if (cible) { const { p } = s.marche, v = cible.p.clone().sub(p), d = v.length(), f = s.regard.f, r = f.clone().cross(s.regard.p); x = v.dot(r); y = v.dot(f); if (d < loin - .02) { loin = d; bloque = 0; } else { const b = bloque; bloque += dt; if (Math.floor(b / 1.3) !== Math.floor(bloque / 1.3)) s.sauter(); } if (cible.haut && d < .2 && d > .1 && s.marche.air < .01) s.sauter(); }
    }
    const l = Math.hypot(x, y); s.piloter(l ? x / l : 0, l ? y / l : 0); croix.style.setProperty('--x', l ? Math.round(x / l) + 1 : 1); croix.style.setProperty('--y', l ? 1 - Math.round(y / l) : 1);
  }
  const auDoigt = e => { const r = croix.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = r.top + r.height / 2 - e.clientY, a = Math.round(Math.atan2(y, x) / (Math.PI / 4)) * Math.PI / 4; pouce = Math.hypot(x, y) < r.width * .09 ? [0, 0] : [Math.cos(a), Math.sin(a)]; };
  croix.addEventListener('pointerdown', e => { croix.setPointerCapture(e.pointerId); auDoigt(e); }); croix.addEventListener('pointermove', e => { if (pouce) auDoigt(e); }); for (const n of ['pointerup', 'pointercancel']) croix.addEventListener(n, () => { pouce = null; });
  addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey) return; if (e.code === 'Space' || (e.code === 'Enter' && document.activeElement !== jouer)) { e.preventDefault(); if (e.repeat) return; if (etat === 'partie') s.sauter(); else commencer(); } else if (CODES[e.code]) { e.preventDefault(); if (etat === 'libre') commencer(); touches.add(e.code); } });
  addEventListener('keyup', e => touches.delete(e.code)); addEventListener('blur', lacher);
  function brancher(c) {
    c.addEventListener('pointerdown', e => { if (e.button) return; if (etat === 'libre') commencer(); if (etat !== 'partie') return; c.setPointerCapture(e.pointerId); doigt = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: horloge, tire: false }; });
    c.addEventListener('pointermove', e => { if (!doigt) return; doigt.x = e.clientX; doigt.y = e.clientY; if (Math.hypot(doigt.x - doigt.x0, doigt.y - doigt.y0) > 10) doigt.tire = true; });
    for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => { if (doigt && !doigt.tire && horloge - doigt.t < .22) s.sauter(); doigt = null; });
    c.addEventListener('webglcontextlost', () => { s = null; c.remove(); });
  }

  function battre(t) {
    image = 0; if (!vu || !s) return; const brut = t - avant, dt = Math.min(.05, brut / 1000); avant = t; horloge += dt; if (s.ne) piloter(dt); s.vivre(dt, false); if (s.la) animer(dt);
    if (s.ne) for (const o of petits) if (o.la && o.t > .2 && o.p.distanceTo(s.marche.p) < (o.haut ? .15 : PRES) && (!o.haut || s.marche.air > .07)) prendre(o);
    if (etat === 'partie') {
      if (!s.lieux.visite) reste -= dt; if (s.lieux.nom.length > lettres.length) { lettres = s.lieux.nom; points += 50; crier(`${lettres.at(-1)} +50`); } if (reste <= 0) finir();
      const n = Math.max(0, Math.ceil(reste)), b = temps.lastElementChild; if (b.textContent !== `${n}`) { b.textContent = n; temps.classList.toggle('est-court', n <= 10); }
      if (montre < points) { montre = Math.min(points, montre + Math.max(1, Math.ceil((points - montre) * .14))); score.textContent = montre; }
    }
    s.rendu.render(scene, s.camera);
    lentes = Math.max(0, lentes + (brut > 26 ? 1 : -.5)); if (lentes > 14 && s.part > .5) { lentes = 0; s.finesse(Math.max(.5, s.part - .17)); }   // l'appareil peine : elle se dessine un peu plus gros
    image = requestAnimationFrame(battre);
  }
  function vivre(oui) { vu = oui; if (!oui) { lacher(); return; } if (s && !image) { if (!s.la) setTimeout(() => s?.lancer(), calme ? 0 : 900); avant = performance.now() - 16; lentes = 0; image = requestAnimationFrame(battre); } }
  CabPlanete({ calme, question: 'question.webp' }).then(m => {
    if (!m) { bas.remove(); return; } s = m; semer(); s.signaler = q => { if (q === 'ne' && etat === 'naissance') passer('libre'); }; s.toile.setAttribute('aria-label', 'La planète et son cube'); corps.prepend(s.toile); brancher(s.toile);
    const cadrer = () => { if (innerWidth) { s.cadrer(innerWidth, innerHeight); s.vivre(0); } }; addEventListener('resize', cadrer); cadrer(); s.toile.classList.add('est-la'); vivre(vu);
  });
  return jeu;
})();
