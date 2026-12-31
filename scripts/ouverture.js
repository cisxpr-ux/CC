// L'ouverture. 1 : le Mac au centre, écran vide, ouvert sous nos yeux ; les lettres de chaque côté. 2 : on défile, elles tombent dans l'écran et on y entre.
// 3 : dedans, le déroulé du film de Clément (31/12/2026, 2 h 17), en secondes : un point, son signe, une fiche ; les fiches se battent sur place ; l'anneau se déploie, tourne,
//     s'écarte devant nous et on passe au travers ; le nom monte, puis la barre. Le défilement le presse, il ne le casse jamais.
import * as module from 'three';
const THREE = window.THREE = { ...module }, $ = q => document.querySelector(q), calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ENTRE = 1.5, SUITE = 1.15, FIN = 5.6, NUIT = '#17181b', N = 20, OUVERT = 104;
const section = $('.ouverture'), cadre = $('.ouverture__cadre'), toile = $('.ouverture__scene'), signe = $('.ouverture__signe'), dit = $('.ouverture__dit'), page = document.documentElement;
const borner = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), part = (v, a, b) => borner((v - a) / (b - a)), doux = t => t * t * (3 - 2 * t), sort = t => 1 - (1 - t) ** 3, mi = (a, b, t) => a + (b - a) * t;
section.style.height = `${(ENTRE + SUITE + 1) * 100}vh`;
const souris = { x: 0, y: 0, vx: 0, vy: 0 }; addEventListener('pointermove', e => { souris.vx = e.clientX / innerWidth - .5; souris.vy = e.clientY / innerHeight - .5; }, { passive: true });
const lieu = { x: innerWidth / 2, y: innerHeight * .5, l: 600, h: 400, vitre: [[0, 0], [0, 0], [0, 0], [0, 0]] }, lettres = LETTRES($('.ouverture__lettres'), () => lieu);
const apporter = src => new Promise((ok, non) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = non; document.head.append(s); });

let scene = null;
async function monter() {
  const fiches = Promise.all(Array.from({ length: N }, async (_, i) => { const im = new Image(); im.src = `images/fiches/${String(i).padStart(2, '0')}.webp`; await im.decode(); return im; }));
  for (const p of ['clavier', 'ilot', 'ordinateur']) await apporter(`scripts/ordinateur/${p}.js`);
  const pomme = new Image(); pomme.src = 'images/apple.svg'; await pomme.decode();
  const rendu = new THREE.WebGLRenderer({ canvas: toile, alpha: true, antialias: true }); rendu.toneMapping = THREE.NeutralToneMapping; rendu.toneMappingExposure = 1.05;
  /* ---------- Le Mac de Cab Store ---------- */
  const bureau = new THREE.Scene(); ORDINATEUR.eclairer(bureau, rendu);
  const dos = Object.assign(document.createElement('canvas'), { width: 1920, height: 1308 }), p = dos.getContext('2d'), h = 300, l = h * pomme.width / pomme.height;
  p.translate(1920, 1308); p.rotate(Math.PI); p.drawImage(pomme, 960 - l / 2, 654 - h / 2, l, h); p.resetTransform(); p.globalCompositeOperation = 'source-in'; p.fillStyle = '#1c1d20'; p.fillRect(0, 0, 1920, 1308);
  const logo = new THREE.CanvasTexture(dos); logo.colorSpace = THREE.SRGBColorSpace; logo.anisotropy = 16;
  const pc = ORDINATEUR.creer('#c3c6cd', ORDINATEUR.pieces('ronde'), logo); pc.calme = true; pc.sol.visible = false; pc.angle = OUVERT; pc.clos = pc.vers = calme ? 0 : 1; bureau.add(pc.tout);
  const vide = Object.assign(document.createElement('canvas'), { width: 8, height: 8 }), v = vide.getContext('2d'); v.fillStyle = NUIT; v.fillRect(0, 0, 8, 8);
  const noir = new THREE.CanvasTexture(vide); noir.colorSpace = THREE.SRGBColorSpace; pc.verre.map = noir;                          // l'écran est vide : la nuit de la page, on y entre sans raccord
  /* ---------- L'anneau de fiches : une face dehors, la même dedans, à l'endroit ---------- */
  const monde = new THREE.Scene(), LARGE = 2 * Math.PI / N * .93, HAUT = LARGE * 1.25, courbe = dedans => {
    const g = new THREE.PlaneGeometry(LARGE, HAUT, 14, 1), q = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < q.count; i++) { const a = q.getX(i); q.setXYZ(i, Math.sin(a), q.getY(i), Math.cos(a) - 1 - (dedans ? .003 : 0)); if (dedans) uv.setX(i, 1 - uv.getX(i)); }
    if (dedans) { const k = g.index.array; for (let i = 0; i < k.length; i += 3) [k[i], k[i + 1]] = [k[i + 1], k[i]]; } return g;
  }, dehors = courbe(false), dedansG = courbe(true);
  const cartes = (await fiches).map((im, i) => {
    const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.needsUpdate = true; const m = new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .4, toneMapped: false }), o = new THREE.Group(), c = new THREE.Group();
    c.add(new THREE.Mesh(dehors, m), new THREE.Mesh(dedansG, m)); o.add(c); monde.add(o); rendu.initTexture(t); return { o, c, i, a: i / N * Math.PI * 2 };
  });
  const oeil = new THREE.PerspectiveCamera(24, 1, .05, 40), vueA = new THREE.PerspectiveCamera(42, 1, .02, 30), centre = new THREE.Vector3(), normale = new THREE.Vector3(), q = new THREE.Quaternion(), a = new THREE.Vector3(), b = new THREE.Vector3(), regard = new THREE.Vector3(), coin = new THREE.Vector3();
  const tailler = () => { rendu.setPixelRatio(Math.min(devicePixelRatio, 2)); rendu.setSize(cadre.clientWidth, cadre.clientHeight, false); for (const c of [oeil, vueA]) { c.aspect = cadre.clientWidth / cadre.clientHeight; c.updateProjectionMatrix(); } };
  new ResizeObserver(tailler).observe(cadre); tailler(); await Promise.all([rendu.compileAsync(bureau, oeil), rendu.compileAsync(monde, vueA)]);
  const place = (x, y, z) => { coin.set(x, y, z).applyMatrix4(pc.ecran.matrixWorld).project(oeil); return [(coin.x + 1) / 2 * cadre.clientWidth, (1 - coin.y) / 2 * cadre.clientHeight]; };
  let tourne = 0;
  scene = {
    mac(k, dt) {
      pc.vers = 0; pc.vivre(dt); const e = doux(k), etroit = oeil.aspect < 1, libre = 1 - doux(borner(k * 1.6));
      pc.tout.rotation.set(0, souris.x * .34 * libre, 0); pc.effacer(part(k, .3, .8)); pc.tout.updateMatrixWorld(true);
      pc.ecran.getWorldPosition(centre); pc.ecran.getWorldQuaternion(q); normale.set(0, 0, 1).applyQuaternion(q);
      const t = Math.tan(oeil.fov * Math.PI / 360), pres = Math.min(ORDINATEUR.EH / 2 / t, ORDINATEUR.EL / 2 / t / oeil.aspect) * .94;
      a.set(0, 2.5 - souris.y * .5 * libre, etroit ? 9 / Math.max(oeil.aspect, .4) : 9.6); if (etroit) a.y = 4.2; b.copy(centre).addScaledVector(normale, pres);
      oeil.position.lerpVectors(a, b, e); regard.set(0, .82, 0).lerp(centre, doux(borner(k * 1.25))); oeil.lookAt(regard); oeil.updateMatrixWorld(); rendu.render(bureau, oeil);
      const L = ORDINATEUR.EL / 2, H = ORDINATEUR.EH / 2; lieu.vitre = [place(-L, H, 0), place(L, H, 0), place(L, -H, 0), place(-L, -H, 0)];
      const px = cadre.clientHeight / (2 * t * oeil.position.length()); lieu.x = cadre.clientWidth / 2; lieu.y = (lieu.vitre[0][1] + lieu.vitre[2][1]) / 2 + px * .3; lieu.l = px * 2.25; lieu.h = px * 1.9;
    },
    anneau(s, dt) {
      // s, en secondes ; tout s'en déduit, sauf la rotation libre de la fin
      const bat = part(s, .95, 2.05), ouvre = part(s, 1.95, 2.95), avance = doux(part(s, 3.25, 4.75)), pose = part(s, 4.3, 5.4), etroit = vueA.aspect < 1;
      tourne += dt * (.05 + souris.x * -.1) * pose;
      const elan = sort(part(s, 1.95, 4.9)) * 3.6 + tourne, devant = Math.floor(bat * 15);
      cartes.forEach(({ o, c, i, a: ou }) => {
        const k = doux(borner(ouvre * 1.5 - i / N * .5)); let angle = ou * k + elan;
        let d = Math.atan2(Math.sin(angle), Math.cos(angle)); const passe = Math.sin(part(s, 3.05, 4.9) * Math.PI); angle += Math.sign(d || 1) * Math.exp(-d * d * 3.2) * .95 * passe * k;   // celles d'en face s'écartent, on passe
        if (k < 1) angle = mi(0, angle, k);
        o.rotation.y = angle; c.rotation.z = ((i * 37) % 7 - 3) * .022 * (1 - k) * bat; c.position.z = k + i * .007 * Math.max(passe, Math.sin(ouvre * Math.PI)); c.position.x = (1 - k) * ((i * 53) % 9 - 4) * .012 * bat; c.position.y = Math.sin(k * Math.PI) * .05;
        const rang = (i - devant + N * 4) % N; o.visible = s > .9 && (k > .02 || rang < 3); c.position.z += (1 - k) * (3 - rang) * .004;
        const nait = rang === 0 && bat < 1 && k < .02 ? 1 + .1 * (1 - (bat * 15) % 1) : 1; c.scale.setScalar(nait * (i === 0 ? mi(.2, 1, sort(part(s, .85, 1.1))) : 1));
      });
      const loin = mi(etroit ? 1.9 : 1.3, etroit ? 6.4 : 3.9, doux(part(s, 1.9, 2.8))), z = mi(mi(loin, etroit ? 5 : 3, doux(part(s, 2.7, 3.4))), etroit ? .82 : .7, avance), haut = mi(mi(0, .62, doux(part(s, 1.9, 2.7))), .02, avance);
      vueA.position.set(0, haut, z); vueA.lookAt(0, mi(mi(0, .02, avance), etroit ? .5 : .36, doux(part(s, 3.8, 5.1))) - souris.y * .03 * pose, avance > .5 || z < 1 ? -1 * avance : 0); rendu.render(monde, vueA);
    },
  };
}

/* ---------- La boucle ---------- */
let vu = 0, avant = 0, s = 0, actif = true, demande = 0, ici = false;
const mots = [...dit.querySelectorAll('[data-monte]')]; page.classList.add('avant-entree');
function boucle(t) {
  demande = 0; if (!actif) return; const dt = Math.min((t - avant) / 1000 || 0, .05); avant = t;
  const y = -section.getBoundingClientRect().top / innerHeight; vu = calme || Math.abs(y - vu) > 3 ? y : vu + (y - vu) * (1 - Math.exp(-9 * dt));
  souris.x += (souris.vx - souris.x) * (1 - Math.exp(-4 * dt)); souris.y += (souris.vy - souris.y) * (1 - Math.exp(-4 * dt));
  const k = borner(vu / ENTRE), dedans = k > .985;
  lettres?.peindre(borner(k / .62));
  if (dedans) { s = calme ? FIN : Math.min(FIN, Math.max(s + dt, part(vu, ENTRE + .25, ENTRE + SUITE) * FIN)); } else if (k < .8) s = 0;
  if (scene) { if (dedans || (s > 0 && k > .8)) scene.anneau(s, dt); else scene.mac(k, dt); }
  const naît = sort(part(s, .1, .45)), part2 = part(s, .72, .95); signe.style.opacity = s > .05 && part2 < 1 ? 1 : 0; signe.style.transform = `scale(${mi(.04, 1, naît) * (1 - part2 * .2)}) rotate(${mi(-200, 0, naît)}deg) rotateY(${part2 * 90}deg)`;
  mots.forEach((m, i) => { const e = sort(part(s, 4.35 + i * .13, 5.05 + i * .13)); m.style.opacity = e; m.style.transform = `translateY(${(1 - e) * 46}px)`; });
  dit.style.visibility = s > 4.3 ? 'visible' : 'hidden';
  if (ici !== s > 4.9) { ici = s > 4.9; page.classList.toggle('avant-entree', !ici); dispatchEvent(new Event('entree')); }
  demande = requestAnimationFrame(boucle);
}
const suivre = () => { demande ||= requestAnimationFrame(boucle); };
new IntersectionObserver(([e]) => { actif = e.isIntersecting; if (actif) suivre(); else if (y0() > 1) { s = FIN; page.classList.remove('avant-entree'); ici = true; dispatchEvent(new Event('entree')); } }).observe(section);
const y0 = () => -section.getBoundingClientRect().top;
// Toucher le Mac : on entre tout seul
cadre.addEventListener('click', e => { if (e.target.closest('a,button') || y0() > innerHeight * .3) return; const de = scrollY, a = section.offsetTop + innerHeight * ENTRE * 1.02, t0 = performance.now(); if (calme) return scrollTo(0, a); let arret = false; addEventListener('wheel', () => { arret = true; }, { once: true, passive: true }); (function va(t) { const k = borner((t - t0) / 1900); if (arret) return; scrollTo(0, mi(de, a, doux(k))); if (k < 1) requestAnimationFrame(va); })(t0); });
monter().catch(e => { console.warn('Ouverture', e); s = FIN; }); suivre();
