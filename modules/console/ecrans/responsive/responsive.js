// Le responsive : un vrai MacBook, un vrai iPad, un vrai iPhone, et le même site de Clément (Chez Nous) qui se range autrement dans chacun. Aucun mot : la pomme, et les appareils (Clément, 31/12/2026, 16 h 24).
//   RESPONSIVE(e, gagner) → { preparer, montrer, cacher }   toucher un appareil l'amène devant ; tirer celui de devant le fait tourner, il revient de face. Sans personne, la ronde avance seule.
// Les modèles : le Mac, scripts/ordinateur/ ; l'iPhone 15, modules/console/ecrans/responsive/iphone-15.glb, celui de Cab Store (fiedleradam358, CC BY 4.0) ; l'iPad, modules/console/ecrans/responsive/ipad.js. Leurs écrans : responsive/*.webp, pris sur le site à 1440, 834 et 393 points de large.
const RESPONSIVE = (e, gagner) => {
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches, borner = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), meler = (a, b, k) => a + (b - a) * k, doux = t => t * t * (3 - 2 * t), TOUR = Math.PI * 2, NOMS = ['MacBook', 'iPad', 'iPhone'], ALU = '#c3c6cd', LOIN = 34;
  e.innerHTML = `<div class="trio"><canvas></canvas><img class="trio__pomme" src="images/apple.svg" alt="" draggable="false">${NOMS.map((n, i) => `<button type="button" class="cache" data-n="${i}">${n}</button>`).join('')}</div>`;
  const scene = e.querySelector('.trio'), toile = e.querySelector('canvas'), signe = e.querySelector('.trio__pomme');
  let rendu = null, monde = null, oeil = null, trio = [], pret = null, la = false, n = 0, avant = 0, vers = 0, ronde = 0, elan = 0, seul = 0, tenu = null, angle = 0, vite = 0, libre = 9, places = null;

  const apporter = src => new Promise((ok, non) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = non; document.head.append(s); }), image = async src => { const i = new Image(); i.src = src; await i.decode(); return i; }, souffler = () => new Promise(ok => (window.requestIdleCallback ? requestIdleCallback(ok, { timeout: 400 }) : setTimeout(ok, 30)));
  // Un écran, en points : la barre du haut prend la couleur du site, la page dessous
  const dalle = (l, h, f, haut, photo, dessus, retourne = true) => { const c = Object.assign(document.createElement('canvas'), { width: Math.round(l * f), height: Math.round(h * f) }), g = c.getContext('2d'); g.scale(f, f); g.imageSmoothingQuality = 'high'; g.fillStyle = '#17130f'; g.fillRect(0, 0, l, h); g.drawImage(photo, 0, haut, l, h - haut); g.fillStyle = '#000'; dessus?.(g); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.flipY = retourne; return t; };
  async function monter() {
    while (!window.THREE || typeof ORDINATEUR === 'undefined') await new Promise(ok => setTimeout(ok, 120));
    const [pomme, ...photos] = await Promise.all([image('images/apple.svg'), ...['mac', 'ipad', 'iphone'].map(p => image(`images/responsive/${p}.webp`)), apporter('noyau/modele.js'), apporter('modules/console/ecrans/responsive/ipad.js')]).then(r => r.slice(0, 4)), corps = await CabModele('modules/console/ecrans/responsive/iphone-15.glb'); await souffler(); if (!toile.isConnected) return;   // l'écran a été quitté pendant le chargement
    rendu = new THREE.WebGLRenderer({ canvas: toile, alpha: true, antialias: true, powerPreference: 'high-performance' }); rendu.toneMapping = THREE.NeutralToneMapping; rendu.toneMappingExposure = 1.05; monde = new THREE.Scene(); ORDINATEUR.eclairer(monde, rendu).castShadow = false; rendu.shadowMap.enabled = false; oeil = new THREE.PerspectiveCamera(2 * Math.atan(5 / LOIN) * 180 / Math.PI, 1, 4, 80); oeil.position.z = LOIN; await souffler();
    /* La pomme, sombre et lisse, prise sur son vrai tracé */
    const c = Object.assign(document.createElement('canvas'), { width: 256, height: Math.round(256 * pomme.height / pomme.width) }), p = c.getContext('2d'); p.drawImage(pomme, 0, 0, c.width, c.height); p.globalCompositeOperation = 'source-in'; p.fillStyle = '#fff'; p.fillRect(0, 0, c.width, c.height); const carte = new THREE.CanvasTexture(c); carte.colorSpace = THREE.SRGBColorSpace; carte.anisotropy = 8;
    const encre = new THREE.MeshStandardMaterial({ map: carte, color: '#1c1d20', roughness: .2, metalness: .5, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), marque = l => new THREE.Mesh(new THREE.PlaneGeometry(l, l * c.height / c.width), encre);
    /* Le Mac, ouvert ; sa vraie encoche dans la barre des menus, la pomme à gauche */
    const dos = Object.assign(document.createElement('canvas'), { width: 1024, height: 698 }), d = dos.getContext('2d'), ph = 158; d.translate(1024, 698); d.rotate(Math.PI); d.drawImage(c, 512 - ph * c.width / c.height / 2, 349 - ph / 2, ph * c.width / c.height, ph); d.resetTransform(); d.globalCompositeOperation = 'source-in'; d.fillStyle = '#1c1d20'; d.fillRect(0, 0, 1024, 698); const auDos = new THREE.CanvasTexture(dos); auDos.colorSpace = THREE.SRGBColorSpace; auDos.anisotropy = 8;
    const pc = ORDINATEUR.creer(ALU, ORDINATEUR.pieces('ronde'), auDos); pc.calme = true; pc.sol.visible = false; pc.angle = 101; pc.effacer(1); pc.vivre(.001);
    pc.verre.map = dalle(1440, 1440 / ORDINATEUR.RATIO, 1.34, 37, photos[0], g => { g.beginPath(); g.roundRect(720 - 92, -20, 184, 52, 11); g.fill(); g.filter = 'invert(1)'; g.drawImage(pomme, 26, 9, 15, 15 * pomme.height / pomme.width); g.filter = 'none'; }); const mac = new THREE.Group(); pc.tout.position.set(0, -1.02, 0); pc.tout.rotation.x = .1; mac.add(pc.tout); await souffler();
    const pad = IPAD.creer(ALU, marque); pad.verre.map = dalle(834, 1194, 1.5, 24, photos[1]); await souffler();
    /* L'iPhone : son modèle, remis à la même échelle (7,16 cm de large) ; son écran a l'îlot */
    corps.updateMatrixWorld(true); const boite = new THREE.Box3().setFromObject(corps), t = boite.getSize(new THREE.Vector3()), k = 7.16 * 3.2 / 31.26 / t.x, tel = new THREE.Group(); corps.scale.multiplyScalar(k); corps.position.multiplyScalar(k).addScaledVector(boite.getCenter(new THREE.Vector3()), -k); tel.add(corps);
    corps.traverse(m => { if (!m.isMesh) return; if (m.material.name === 'teinte') { m.material.color.set('#d5d8de'); } if (m.material.name === 'ecran-ile') m.material = new THREE.MeshBasicMaterial({ toneMapped: false, map: dalle(393, 852, 2.4, 59, photos[2], g => { g.beginPath(); g.roundRect(196.5 - 62, 12, 124, 36, 18); g.fill(); }, false) }); }); const po = marque(t.x * k * .2); po.rotation.y = Math.PI; po.position.z = -t.z * k / 2 - .003; tel.add(po);
    trio = [{ tout: mac, l: 3.3, h: 2.62, verre: pc.verre }, { ...pad }, { tout: tel, l: t.x * k, h: t.y * k }]; for (const o of trio) { o.x = o.y = 0; monde.add(o.tout); }
    tailler(); disposer(); await rendu.compileAsync(monde, oeil); rendu.render(monde, oeil); toile.style.opacity = 1;
  }
  // Où chacun se tient : la place de devant, et celles de derrière. Couché : derrière, c'est de part et d'autre ; debout : c'est au-dessus. En dixièmes de la hauteur
  function tailler() {
    const L = toile.clientWidth, H = toile.clientHeight; if (!rendu || !L || !H) return; rendu.setPixelRatio(Math.min(devicePixelRatio, 2)); rendu.setSize(L, H, false); oeil.aspect = L / H; oeil.updateProjectionMatrix(); const W = 10 * L / H, debout = L / H < 1.25;
    const bas = -5 + (H - signe.offsetTop) / H * 10 + .4, yd = 3.35, hd = 2.5, haut = yd - hd / 2 - .45;   // au-dessus de la pomme, au-dessous des deux autres
    places = debout ? { devant: [W * .82, haut - bas], derriere: [W * .32, hd], y: (haut + bas) / 2, yd, x: W * .24 } : { devant: [W * .46, Math.min(7, 9.3 - bas - 5)], derriere: [W * .185, 4.2], y: Math.max(.6, bas + 3.5), yd: .6, x: W * .385 };
  }
  function disposer() {
    if (!places) return;
    trio.forEach((o, i) => {
      const a = (i / 3) * TOUR - ronde, pres = doux(borner((Math.cos(a) - .25) / .75)), tient = ([l, h]) => Math.min(l / o.l, h / o.h), cote = Math.sin(a) / Math.sin(TOUR / 3);
      const s = meler(tient(places.derriere), tient(places.devant), pres); o.x = cote * places.x; o.y = meler(places.yd, places.y, pres); o.s = s; o.pres = pres; o.tout.position.set(o.x, o.y, meler(-3.4, 1.2, pres)); o.tout.scale.setScalar(s);
      o.tout.rotation.set(meler(.04, .05, pres), -cote * .5 + angle * pres, 0);
    });
  }
  const devant = () => ((Math.round(ronde / TOUR * 3) % 3) + 3) % 3;
  function amener(i) { const ici = Math.round(vers / TOUR * 3), pas = ((i - ici) % 3 + 4) % 3 - 1; vers = (ici + pas) * TOUR / 3; tourner(0); }
  const tourner = v => { vite = v; angle = Math.atan2(Math.sin(angle), Math.cos(angle)); };
  function battre(t) {
    n = requestAnimationFrame(battre); const dt = Math.min(.034, Math.max(0, (t - avant) / 1000)) || .016; avant = t; if (!trio.length) return;
    if (seul >= 0 && !calme && (seul += dt) > 3.2) { seul = 0; vers += TOUR / 3; }
    if (calme) { ronde = vers; elan = 0; } else for (let i = 0; i < 4; i++) { elan += ((vers - ronde) * 46 - elan * 12.4) * dt / 4; ronde += elan * dt / 4; }
    if (!tenu) { libre += dt; if (libre < 1.1) { angle += vite * dt; vite *= Math.exp(-dt * 2.6); } else for (let i = 0; i < 4; i++) { vite += (-Math.sin(angle / 2) * 2 * 40 - vite * 11) * dt / 4; angle += vite * dt / 4; } }
    disposer(); rendu.render(monde, oeil);
  }
  // Le doigt : sur celui de devant, on le tourne ; un simple toucher sur un autre l'amène
  const viser = (x, y) => { const X = (x / toile.clientWidth - .5) * 10 * oeil.aspect, Y = (.5 - y / toile.clientHeight) * 10; return trio.map((o, i) => [i, o]).sort((a, b) => b[1].pres - a[1].pres).find(([, o]) => Math.abs(X - o.x) < o.l * o.s / 2 + .4 && Math.abs(Y - o.y) < o.h * o.s / 2 + .4)?.[0] ?? -1; };
  toile.addEventListener('pointerdown', ev => { if (!trio.length) return; seul = -1; tenu = { x: ev.offsetX, debut: ev.offsetX, y: ev.offsetY, t: ev.timeStamp, sur: viser(ev.offsetX, ev.offsetY) }; toile.setPointerCapture(ev.pointerId); gagner(); });
  toile.addEventListener('pointermove', ev => { if (!tenu) return; const dx = ev.offsetX - tenu.x, dt = Math.max(8, ev.timeStamp - tenu.t) / 1000; tenu.x = ev.offsetX; tenu.t = ev.timeStamp; if (Math.abs(ev.offsetX - tenu.debut) > 6) tenu.tire = true; if (!tenu.tire) return; const v = dx / toile.clientWidth * TOUR * .95; angle += v; vite = meler(vite, v / dt, .5); });
  for (const g of ['pointerup', 'pointercancel']) toile.addEventListener(g, () => { if (!tenu) return; const { tire, sur } = tenu; tenu = null; libre = 0; vite = tire ? borner(vite, -9, 9) : 0; if (!tire && sur >= 0 && sur !== devant()) amener(sur); });
  scene.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b || !trio.length) return; seul = -1; amener(+b.dataset.n); gagner(); });
  new ResizeObserver(() => { tailler(); if (trio.length) { disposer(); rendu.render(monde, oeil); } }).observe(toile);
  const preparer = () => pret ??= monter().catch(x => { console.warn('Responsive', x); }), marcher = () => { if (la && !n) { avant = performance.now(); n = requestAnimationFrame(battre); } };
  return { preparer, montrer() { la = true; preparer().then(marcher); }, cacher() { la = false; cancelAnimationFrame(n); n = 0; tenu = null; } };
};
