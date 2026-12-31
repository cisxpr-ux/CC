/*
 * La partie (Clément, 31/12/2026, 6 h 09) : on naît petit cube, tout seul ; chaque carré de couleur qu'on trouve se pose sur soi ; à vingt-six, on est le cube entier : il bondit et se résout.
 *   JEU.vivre(oui)      on la voit, ou plus : rien ne tourne quand on ne la voit pas · JEU.touche : appelée dès qu'on joue
 * Un minuteur. Plus on a de points, plus les lettres rongent la carte, puis la vue ; les carrés restent devant elles, de plus en plus pâles. Deux carrés de suite en moins de trois secondes comptent double, puis triple, jusqu'à cinq ; celui qui flotte compte double : il faut sauter. À la fin, chaque seconde qui reste vaut dix.
 * Trois mondes (mondes.js), l'un après l'autre ; fini, il ouvre le suivant. La glace emporte, le ciel de lave jette des pierres : touché, on perd un carré. Changer de monde recharge la page : ?m=, et &jouer pour enchaîner.
 * Conduire : rester appuyé, il vient vers le doigt ou la souris ; un appui bref, il saute ; la croix ; ou les flèches, ZQSD, Espace, quand la main est ici. Sans personne, il joue seul.
 */
window.JEU = (() => {
  const $ = q => document.querySelector(q), calme = matchMedia('(prefers-reduced-motion: reduce)').matches, corps = document.body, V = THREE.Vector3, { libre, eau, autour, chemin, appui } = CabRelief, { moule, maille, matiere, planche } = CabEncre, commun = matiere.commun;
  const R = MONDE.jeu, CARTE = MONDES.indexOf(MONDE), ENTIER = 26, TEINTES = CabTeintes, borner = v => Math.min(1, Math.max(0, v));
  const score = $('.score'), taille = $('.taille'), temps = $('.temps'), secondes = $('.temps b'), croix = $('.croix'), mot = $('.mot'), bas = $('.bas'), titre = $('.titre'), dit = $('.dit'), jouer = $('.jouer'), cartes = $('.cartes');
  let s = null, scene = null, vu = false, image = 0, avant = 0, lentes = 0, etat = 'naissance', points = 0, montre = -1, reste = R.temps, suite = 0, dernier = -9, horloge = 0, lettres = '', ronge = 0, finie = 0, secousse = 0;
  /* Ce qu'on garde : la dernière carte ouverte, le record de chacune. */
  const garde = { ouverte: 0, records: [] }; try { Object.assign(garde, JSON.parse(localStorage.getItem('cis-cube') ?? '{}')); } catch { /* navigation privée */ } const garder = () => { try { localStorage.setItem('cis-cube', JSON.stringify(garde)); } catch { /* navigation privée */ } };
  const jeu = { touche: null, vivre, get etat() { return etat; }, get points() { return points; }, get reste() { return reste; }, get ronge() { return ronge; }, get s() { return s; }, get petits() { return petits; }, get roches() { return roches; } };
  /* Un mot, une couleur du cube par lettre ; le lecteur d'écran, lui, lit le mot. */
  const MOTS = ['#e2371f', '#f5b32a', '#3f78ee', '#2aa26c', '#f0839f', '#fffdf6'], lettrer = (e, texte) => { let n = 0; e.setAttribute('aria-label', texte); e.innerHTML = `${texte}`.split(' ').map(m => `<b>${[...m].map(l => `<u data-l="${l}" style="--l:${MOTS[n++ % 6]}">${l}</u>`).join('')}</b>`).join(''); }; lettrer(dit, dit.textContent);
  const passer = e => { etat = e; corps.dataset.etat = e; };

  /* --- Les carrés : de petits cubes, le dessin du grand. Dessinés après les lettres : elles ne les cachent jamais. --- */
  const petits = Array.from({ length: R.vivants }, (_, i) => ({ c: i % 6, p: new V(0, 1, 0), haut: 0, t: -i * .08, la: false, bas: 1 })), pose = new THREE.Object3D(), Y = new V(0, 1, 0), tourne = new THREE.Object3D(); let essaims = [];
  function semer() {
    scene = s.marche.socle.parent; s.partie = s.marche.sansOnde = true; s.cube.seul(); s.cube.naitre(0);
    for (const o of [s.cube.peau, s.cube.noyau]) { o.material.transparent = true; o.material.needsUpdate = true; o.renderOrder = 6; }
    essaims = TEINTES.map(t => {   // le même petit cube que ceux du grand, peint sur ses six faces
      const { p, n, c, f, index } = CabPetitCube(1, () => t), g = maille(p, c, index), Nombres = g.attributes.normal.constructor; g.attributes.normal.array.set(n); g.setAttribute('face', new Nombres(Float32Array.from(f), 3));
      const o = new THREE.InstancedMesh(g, matiere({ grain: .03, clair: .5, franc: true, faces: true }), R.vivants); o.material.transparent = true; o.renderOrder = 7; o.castShadow = true; o.frustumCulled = false; scene.add(o); return o;
    });
    voile = tendre(); s.camera.add(voile); if (R.roches) tailler(); petits.forEach(poser);
  }
  /* Autour de lui, plutôt devant, là où l'on peut aller ; de plus en plus loin à mesure qu'il grandit. */
  function poser(o) {
    const { p, cap } = s.marche, est = new V(p.z, 0, -p.x).normalize(), nord = p.clone().cross(est), vers = Math.atan2(cap.dot(est), cap.dot(nord)), [de, a] = R.loin, large = a * (.7 + .3 * s.cube.compte / ENTIER); let mieux = null, note = -9;
    for (let i = 0; i < 70; i++) {
      const q = autour(p, de + Math.random() * (large - de), vers + (Math.random() - .5) * (i < 40 ? 3 : 6.2)); if (!libre(q) || (!MONDE.gele && eau(q) < .05)) continue; const ecart = Math.min(...petits.map(x => (x !== o && x.la ? x.p.distanceTo(q) : 1))); if (ecart < .13) continue;
      const n = -chemin(q).d * .9 - q.distanceTo(p) * .3 + Math.min(ecart, .35) * 2 + Math.random() * .5; if (n > note) { note = n; mieux = q; }
    }
    if (!mieux) { o.la = false; o.t = -1; return; } o.p.copy(mieux); o.haut = Math.random() < R.hauts ? .19 : 0; o.bas = 1 + appui(mieux); o.c = Math.floor(Math.random() * 6); o.la = true; o.t = -Math.random() * .3;
  }
  const lieu = (o, i = 0) => o.p.clone().multiplyScalar(o.bas + .036 + o.haut + (calme ? 0 : .01 * Math.sin(horloge * 2.4 + i)));
  function animer(dt) {
    const rangs = TEINTES.map(() => 0);
    petits.forEach((o, i) => {
      o.t += dt; if (!o.la) { if (o.t > 0) poser(o); } else if (o.p.distanceTo(s.marche.p) > R.loin[1] + .4) poser(o); if (!o.la) return;
      const k = borner(o.t / .45), e = k ? 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2 : 0, bat = 1 + ronge * .3 * Math.max(0, Math.sin(horloge * 5 + i)) ** 6;
      pose.quaternion.setFromUnitVectors(Y, o.p).multiply(tourne.quaternion.setFromAxisAngle(Y, horloge * 1.3 + i)); pose.position.copy(lieu(o, i)); pose.scale.setScalar(Math.max(1e-4, e * bat * (o.haut ? .05 : .044))); pose.updateMatrix(); essaims[o.c].setMatrixAt(rangs[o.c]++, pose.matrix);
    });
    essaims.forEach((o, i) => { o.count = rangs[i]; o.instanceMatrix.needsUpdate = true; o.material.opacity = 1 - .6 * ronge; });
  }

  /* --- Les lettres devant les yeux : une vitre collée à la caméra, qui se remplit par les bords ; autour du cube, un trou qui rétrécit. --- */
  let voile = null; const taille2 = { value: { x: 1, y: 1 } }, trou = { value: { x: 0, y: 0, z: 1 } };
  function tendre() {
    const m = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthTest: false, depthWrite: false, toneMapped: false });
    m.onBeforeCompile = x => {
      Object.assign(x.uniforms, { cabRonge: commun.cabRonge, cabTemps: commun.cabTemps, cabCase: commun.cabCase, cabPapier: commun.cabPapier, cabLettres: { value: planche }, cabTaille: taille2, cabTrou: trou });
      x.fragmentShader = x.fragmentShader.replace('void main() {', `uniform float cabRonge, cabTemps; uniform vec2 cabCase, cabTaille; uniform vec3 cabPapier, cabTrou; uniform sampler2D cabLettres;
        float cabH(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
        float cabB(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(cabH(i), cabH(i + vec3(1, 0, 0)), f.x), mix(cabH(i + vec3(0, 1, 0)), cabH(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(cabH(i + vec3(0, 0, 1)), cabH(i + vec3(1, 0, 1)), f.x), mix(cabH(i + vec3(0, 1, 1)), cabH(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
        void main() {
        vec2 pas = cabCase * 1.5, g = gl_FragCoord.xy / pas, k = floor(g), f = g - k, c = (k + .5) * pas;
        float bord = length((c / cabTaille - .5) * vec2(1.7, 1.9)), v = bord * .6 + cabB(vec3(k * .14, cabTemps * .2)) * .8, seuil = mix(1.42, .62, cabRonge), reste = v - seuil;
        if (cabRonge < .12 || reste < 0. || length(c - cabTrou.xy) < cabTrou.z * (.85 + .3 * cabH(vec3(k, 1.)))) discard;`)
        .replace('#include <opaque_fragment>', `float n = floor(cabH(vec3(k, floor(cabTemps * 1.2 + cabH(vec3(k, 3.)) * 9.))) * 16.), rang = floor(min(3.99, .6 + reste * 11.)), signe = textureLod(cabLettres, (vec2(n, rang) + vec2(f.x * .84 + .08, 1. - f.y)) / vec2(16., 4.), 2.).r;
        outgoingLight = mix(cabPapier, mix(${MONDE.nuit ? 'vec3(.82, .88, .95)' : 'vec3(.03, .026, .024)'}, vec3(${MONDE.front}), smoothstep(.07, .0, reste)), min(1., signe * 1.9));
        #include <opaque_fragment>`);
    };
    const o = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); o.position.z = -.12; o.renderOrder = 5; o.frustumCulled = false; o.visible = false; return o;
  }
  function ronger(dt) {
    const but = etat === 'partie' ? R.ronge * (1 - Math.exp(-points / 330)) : 0; ronge += (but - ronge) * (1 - Math.exp(-dt * (but ? 1.4 : 2.2))); if (ronge < .004) ronge = 0; commun.cabRonge.value = ronge; voile.visible = ronge > .12; if (!voile.visible) return;
    const { camera } = s, h = 2 * Math.tan(camera.fov * Math.PI / 360) * .12, k = Math.min(devicePixelRatio, 2) * s.part, [x, y] = ecran(s.marche.socle.position); voile.scale.set(h * camera.aspect * 1.02, h * 1.02, 1); Object.assign(taille2.value, { x: innerWidth * k, y: innerHeight * k }); Object.assign(trou.value, { x: x * k, y: (innerHeight - y) * k, z: innerHeight * k * (.34 - .2 * ronge) });
  }

  /* --- Les pierres du ciel : un cercle au sol prévient ; elle tombe où l'on allait. --- */
  const roches = []; let prochaine = 3;
  function tailler() {
    const c = Object.assign(document.createElement('canvas'), { width: 128, height: 128 }), g = c.getContext('2d'); g.strokeStyle = '#ffd24a'; g.lineWidth = 9; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.stroke(); g.lineWidth = 5; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; g.beginPath(); g.moveTo(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44); g.lineTo(64 + Math.cos(a) * 22, 64 + Math.sin(a) * 22); g.stroke(); } const cible = new THREE.CanvasTexture(c);
    const m = moule(), anneau = (y, r, d) => Array.from({ length: 7 }, (_, i) => [Math.cos(i / 7 * 6.283 + d) * r * (.85 + (i * 5 % 7) / 22), y, Math.sin(i / 7 * 6.283 + d) * r]), A = [anneau(-.7, .55, 0), anneau(0, 1, .4), anneau(.65, .6, .1)]; for (let i = 0; i < 7; i++) { const n = (i + 1) % 7, t = i % 3 ? '#2a1d1f' : '#ff7a1c'; for (const e of [0, 1]) m.quad(A[e][i], A[e + 1][i], A[e + 1][n], A[e][n], e ? '#3a292b' : t); m.tri(A[2][i], [0, 1, 0], A[2][n], '#4a3636').tri(A[0][n], [0, -1, 0], A[0][i], '#ffb02e'); } const forme = m.fondre();
    for (let i = 0; i < 4; i++) { const pierre = new THREE.Mesh(forme, matiere({ grain: .2, clair: .3, franc: true })), rond = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: cible, transparent: true, depthWrite: false, depthTest: false, toneMapped: false })); pierre.scale.setScalar(.045); pierre.castShadow = true; rond.renderOrder = 6; pierre.visible = rond.visible = false; pierre.material.transparent = true; pierre.renderOrder = 7; scene.add(pierre, rond); roches.push({ pierre, rond, p: new V(), t: -1 }); }
  }
  const CHUTE = 1.35, devant = new V(0, 0, 1);
  function pleuvoir(dt) {
    if (etat === 'partie' && (prochaine -= dt) < 0) { prochaine = R.roches * (1.1 - .55 * s.cube.compte / ENTIER) * (.8 + Math.random() * .4); const r = roches.find(o => o.t < 0); if (r) { r.p.copy(s.marche.p).addScaledVector(s.marche.cap, s.marche.elan * (.1 + Math.random() * .22)).normalize(); r.t = 0; r.sol = 1 + appui(r.p); r.rond.quaternion.setFromUnitVectors(devant, r.p); r.rond.position.copy(r.p).multiplyScalar(r.sol + .01); r.rond.visible = r.pierre.visible = true; } }
    for (const r of roches) {
      if (r.t < 0) continue; r.t += dt; const k = r.t / CHUTE; r.rond.scale.setScalar(.24 * (1.7 - .7 * Math.min(1, k * 1.6))); r.rond.material.opacity = Math.min(1, k * 4) * (k > .6 && Math.floor(r.t * 14) % 2 ? .45 : 1); r.pierre.position.copy(r.p).multiplyScalar(r.sol + .03 + 1.5 * (1 - k * k)).addScaledVector(s.regard.f, .5 * (1 - k)); r.pierre.rotation.set(r.t * 7, r.t * 5, 0); if (k < 1) continue;
      r.t = -1; r.rond.visible = r.pierre.visible = false; s.lieux.fete(r.p, 26, 1.3); if (etat !== 'partie' || r.p.distanceTo(s.marche.p) > .115 || s.marche.air > .1) continue;
      suite = 0; secousse = 1; crier(s.cube.perdre() ? '−1' : 'Aïe'); compter(); const o = petits.find(x => !x.la) ?? petits[0]; poser(o);
    }
  }

  /* --- À l'écran : où tombe un point du monde. --- */
  const point = new V(), ecran = v => { point.copy(v).project(s.camera); return [(point.x + 1) / 2 * innerWidth, (1 - point.y) / 2 * innerHeight]; };
  const surgir = (texte, x, y) => { const g = document.createElement('p'); g.className = 'gain lettres'; lettrer(g, texte); g.style.left = `${x}px`; g.style.top = `${y}px`; corps.append(g); g.animate([{ scale: .3, translate: '-50% -50%' }, { scale: 1.15, translate: '-50% -130%', offset: .3 }, { scale: 1, translate: '-50% -170%', offset: .75 }, { scale: 0, translate: '-50% -210%' }], { duration: 800, easing: 'ease-out' }).finished.then(() => g.remove()); };
  const crier = (texte, duree = 1300) => { lettrer(mot, texte); mot.getAnimations().forEach(a => a.cancel()); mot.animate([{ opacity: 1, scale: .2, rotate: '-9deg' }, { opacity: 1, scale: 1.25, rotate: '3deg', offset: .2 }, { opacity: 1, scale: 1, rotate: '-2deg', offset: .34 }, { opacity: 1, scale: 1, rotate: '-2deg', offset: .82 }, { opacity: 1, scale: 0, rotate: '4deg' }], { duration: duree, easing: 'ease-out' }); };
  const compter = () => { taille.textContent = `${s.cube.compte}/${ENTIER}`; };

  function prendre(o, i) {
    const ou = lieu(o, i), [x, y] = ecran(ou), double = o.haut > 0; o.la = false; o.t = -.8; s.lieux.fete(o.p, 6, .7); if (s.cube.compte >= ENTIER) { if (etat !== 'partie') s.cube.seul(); return; } s.cube.prendre(ou);
    if (etat !== 'partie') return; const avantS = suite; suite = horloge - dernier < 3 ? Math.min(5, suite + 1) : 1; dernier = horloge; const gain = 10 * suite * (double ? 2 : 1), n = s.cube.compte; points += gain; surgir(`+${gain}`, x, y); compter(); taille.animate([{ scale: 1 }, { scale: 1.25, offset: .4 }, { scale: 1 }], { duration: 320, easing: 'ease-out' });
    if (n === 8) crier('Tu grandis'); else if (n === 20) crier('Encore 6'); else if (suite !== avantS && (suite === 3 || suite === 5)) crier(`x${suite}`, 900);
  }

  /* --- La partie. --- */
  function commencer() {
    if (etat !== 'libre' && etat !== 'fin') return; points = 0; montre = -1; reste = R.temps; suite = 0; dernier = -9; prochaine = 4; lettres = s.lieux.nom; s.cube.seul(); compter(); petits.forEach(o => { o.la = false; o.t = -Math.random() * .4; }); passer('partie'); crier('Trouve 25 carrés', 2000); jeu.touche?.(); focus();
  }
  /* Entier : il bondit, se résout en l'air, les lettres s'en vont, la carte suivante s'ouvre. */
  function gagner() { passer('gagne'); finie = 0; lacher(); points += Math.ceil(reste) * 10; crier('Entier', 2600); s.marche.bondir({ haut: .44, temps: 2.6 }); s.cube.resoudre(); if (garde.ouverte <= CARTE && CARTE + 1 < MONDES.length) garde.ouverte = CARTE + 1; garder(); }
  function feter(dt) { const a = finie; finie += dt; s.regard.f.applyAxisAngle(s.regard.p, dt * .9); if (Math.floor(a / .28) !== Math.floor(finie / .28) && finie < 3) for (let i = 0; i < 3; i++) s.lieux.fete(autour(s.marche.p, .1 + Math.random() * .16, Math.random() * 6.3), 9, 1.5); if (finie > 3.6) finir(true); }
  function finir(oui) {
    const avantR = garde.records[CARTE] ?? 0, neuf = points > avantR; if (neuf) { garde.records[CARTE] = points; garder(); } passer('fin'); lacher(); mot.getAnimations().forEach(a => a.cancel()); lettrer(titre, oui ? points : `${s.cube.compte}/${ENTIER}`); lettrer(dit, neuf && avantR ? 'Nouveau record' : oui ? 'Cube entier' : `Encore ${ENTIER - s.cube.compte}`);
    suivante = oui && CARTE + 1 < MONDES.length; jouer.firstElementChild.textContent = suivante ? 'Monde suivant' : 'Rejouer'; etaler();
  }
  let suivante = false; const partir = (i, vite) => { corps.classList.add('s-en-va'); setTimeout(() => location.replace(`?m=${i}${vite ? '&jouer' : ''}`), 260); }, valider = () => (suivante ? partir(CARTE + 1, true) : commencer());
  const CADENAS = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2.500"/><path d="M8.500 11V8a3.500 3.500 0 0 1 7 0v3"/></svg>';
  function etaler() { cartes.innerHTML = MONDES.map((m, i) => `<button type="button" data-i="${i}" aria-pressed="${i === CARTE}" style="--m:${m.carte}" ${i > garde.ouverte ? `disabled aria-label="${m.nom}, à ouvrir"` : ''}><img src="carte-${i}.webp" alt="" width="160" height="160" draggable="false">${i > garde.ouverte ? CADENAS : ''}<span>${m.nom}</span></button>`).join(''); }
  cartes.onclick = e => { const b = e.target.closest('button'); if (b && +b.dataset.i !== CARTE) partir(+b.dataset.i); }; jouer.onclick = valider; etaler();

  /* --- Conduire. --- */
  const CODES = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, 1], KeyS: [0, -1] }, touches = new Set(), elan = { x: 0, y: 0 }; let doigt = null, pouce = null, cible = null, bloque = 0, loin = 9;
  const lacher = () => { touches.clear(); doigt = pouce = null; };
  function piloter(dt) {
    let x = 0, y = 0; if (etat === 'partie') {
      for (const c of touches) { x += CODES[c][0]; y += CODES[c][1]; } if (pouce) { x += pouce[0]; y += pouce[1]; }
      if (doigt && (horloge - doigt.t > .14 || doigt.tire)) { const [cx, cy] = ecran(s.marche.socle.position), dx = doigt.x - cx, dy = (cy - doigt.y) * 1.5; if (Math.hypot(dx, dy) > innerHeight * .05) { x += dx; y += dy; } }
    } else if (!calme && etat === 'libre') {   // seul, il va au plus proche ; coincé, il saute, puis change d'avis
      if (!cible?.la || bloque > 4) { const p = petits.filter(o => o.la && o !== cible).sort((a, b) => a.p.distanceTo(s.marche.p) - b.p.distanceTo(s.marche.p)); cible = p[0]; bloque = 0; loin = 9; }
      if (cible) { const { p } = s.marche, v = cible.p.clone().sub(p), d = v.length(), f = s.regard.f, r = f.clone().cross(s.regard.p); x = v.dot(r); y = v.dot(f); if (d < loin - .02) { loin = d; bloque = 0; } else { const b = bloque; bloque += dt; if (Math.floor(b / 1.3) !== Math.floor(bloque / 1.3)) s.sauter(); } if (cible.haut && d < .2 && d > .1 && s.marche.air < .01) s.sauter(); }
    }
    let l = Math.hypot(x, y); if (l) { x /= l; y /= l; } croix.style.setProperty('--x', Math.round(x) + 1); croix.style.setProperty('--y', 1 - Math.round(y));
    if (R.glisse) { const k = 1 - Math.exp(-dt * (l ? 3.2 : 1.5) / R.glisse); elan.x += (x - elan.x) * k; elan.y += (y - elan.y) * k; x = elan.x; y = elan.y; l = Math.hypot(x, y); if (l < .22) x = y = 0; }   // la glace : il tourne en retard, et ne s'arrête pas tout de suite
    s.piloter(x, y);
  }
  const auDoigt = e => { const r = croix.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = r.top + r.height / 2 - e.clientY, a = Math.round(Math.atan2(y, x) / (Math.PI / 4)) * Math.PI / 4; pouce = Math.hypot(x, y) < r.width * .09 ? [0, 0] : [Math.cos(a), Math.sin(a)]; };
  croix.addEventListener('pointerdown', e => { croix.setPointerCapture(e.pointerId); auDoigt(e); }); croix.addEventListener('pointermove', e => { if (pouce) auDoigt(e); }); for (const n of ['pointerup', 'pointercancel']) croix.addEventListener(n, () => { pouce = null; });
  addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey || e.key === 'Tab') return; if (e.code === 'Space' || e.code === 'Enter') { if (document.activeElement?.closest?.('button')) return; e.preventDefault(); if (e.repeat) return; if (etat === 'partie') s.sauter(); else if (etat === 'libre' || etat === 'fin') valider(); } else if (CODES[e.code]) { e.preventDefault(); touches.add(e.code); } });
  addEventListener('keyup', e => touches.delete(e.code)); addEventListener('blur', lacher);
  function brancher(c) {
    c.addEventListener('pointerdown', e => { if (e.button || etat !== 'partie') return; c.setPointerCapture(e.pointerId); doigt = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: horloge, tire: false }; });
    c.addEventListener('pointermove', e => { if (!doigt) return; doigt.x = e.clientX; doigt.y = e.clientY; if (Math.hypot(doigt.x - doigt.x0, doigt.y - doigt.y0) > 10) doigt.tire = true; });
    for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => { if (doigt && !doigt.tire && horloge - doigt.t < .2) s.sauter(); doigt = null; });
    c.addEventListener('webglcontextlost', () => { s = null; c.remove(); });
  }

  function battre(t) {
    image = 0; if (!vu || !s) return; const brut = t - avant, dt = Math.min(.05, brut / 1000); avant = t; horloge += dt; if (s.ne) piloter(dt); s.vivre(dt, false); if (s.la) animer(dt); ronger(dt); if (roches.length) pleuvoir(dt);
    if (s.ne && etat !== 'gagne') petits.forEach((o, i) => { if (o.la && o.t > .2 && o.p.distanceTo(s.marche.p) < (o.haut ? .15 : .066 + .026 * s.cube.T) && (!o.haut || s.marche.air > .06)) prendre(o, i); });
    if (etat === 'partie') {
      if (s.cube.compte >= ENTIER && s.cube.arrive) gagner(); else if ((reste -= dt) <= 0) finir(false); if (s.lieux.nom.length > lettres.length) { lettres = s.lieux.nom; points += 50; crier(`${lettres.at(-1)} +50`); }
      const n = Math.max(0, Math.ceil(reste)), b = secondes; if (b.textContent !== `${n}`) { b.textContent = n; temps.classList.toggle('est-court', n <= 10); }
    } else if (etat === 'gagne') feter(dt);
    if (montre < points) { montre = Math.min(points, montre + Math.max(1, Math.ceil((points - montre) * .14))); score.textContent = montre; }
    if (secousse > .01) { secousse *= Math.exp(-dt * 7); s.camera.position.addScaledVector(s.regard.p, Math.sin(horloge * 70) * .012 * secousse); }
    s.rendu.render(scene, s.camera);
    lentes = Math.max(0, lentes + (brut > 26 ? 1 : -.5)); if (lentes > 14 && s.part > .5) { lentes = 0; s.finesse(Math.max(.5, s.part - .17)); }   // l'appareil peine : elle se dessine un peu plus gros
    image = requestAnimationFrame(battre);
  }
  const enchaine = new URLSearchParams(location.search).has('jouer');
  function vivre(oui) { vu = oui; if (!oui) { lacher(); return; } if (s && !image) { if (!s.la) setTimeout(() => s?.lancer(), calme || enchaine ? 0 : 900); avant = performance.now() - 16; lentes = 0; image = requestAnimationFrame(battre); } }
  CabPlanete({ calme, question: 'question.webp' }).then(m => {
    if (!m) { bas.remove(); return; } s = m; semer(); s.signaler = q => { if (q === 'ne' && etat === 'naissance') { passer('libre'); if (enchaine) commencer(); } }; s.toile.setAttribute('aria-label', `${MONDE.nom} : une planète, et un petit cube qui grandit`); corps.prepend(s.toile); brancher(s.toile);
    const cadrer = () => { if (innerWidth) { s.cadrer(innerWidth, innerHeight); s.vivre(0); } }; addEventListener('resize', cadrer); cadrer(); s.toile.classList.add('est-la'); vivre(vu);
  });
  return jeu;
})();
