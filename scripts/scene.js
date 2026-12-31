// La scène du début : le Mac de Cab Store (outils/3DWEB/moteurs/ordinateur.js, SEA) s'ouvre tout seul, on entre dans son écran en défilant,
// puis le site qu'il montrait devient une page qui se penche ; les suivants arrivent, chacun de son côté.
// Partition, en hauteurs d'écran : 0 à ENTRE, on entre dans l'écran ; ensuite DUREE par site.
import * as module from 'three';
const THREE = window.THREE = { ...module };
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ENTRE = 1.6, DUREE = 1.5, OUVERT = 104;
const $ = q => document.querySelector(q);
const section = $('.scene'), cadre = $('.scene__cadre'), toile = $('.scene__mac'), titre = $('.scene__titre'), fenetres = $('.fenetres'), textes = $('.textes');
const borner = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), part = (v, a, b) => borner((v - a) / (b - a)), doux = t => t * t * (3 - 2 * t), mi = (a, b, t) => a + (b - a) * t;
section.style.setProperty('--sites', SITES.length);
section.style.height = `${(ENTRE + SITES.length * DUREE + 1) * 100}vh`;
$('.scene__repere').style.top = `${(ENTRE + .75) * 100}vh`;

/* ---------- Les pages et leurs textes ---------- */
const pages = SITES.map((s, i) => {
  const f = document.createElement('div'); f.className = 'fenetre';
  const v = Object.assign(document.createElement('video'), { src: `films/${s.id}.mp4`, poster: `images/affiches/${s.id}.webp`, muted: true, loop: true, playsInline: true, preload: i ? 'metadata' : 'auto' });
  f.append(v); fenetres.append(f);
  const t = document.createElement('div'); t.className = `texte texte--${i % 2 ? 'droite' : 'gauche'}`;
  t.style.setProperty('--accent', s.accent); t.style.setProperty('--sur', s.sur);
  t.innerHTML = `<h2>${s.nom}</h2><p>${s.dit}</p><a class="appel" href="${s.adresse}" target="_blank" rel="noopener" data-entrer="${s.nom}">Entrer dans le site</a>`;
  textes.append(t);
  return { f, v, t };
});
const jouer = (v, oui) => { if (oui && v.paused && !calme) v.play().catch(() => {}); else if (!oui && !v.paused) v.pause(); };

/* ---------- Le Mac ---------- */
const apporter = src => new Promise((ok, non) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = non; document.head.append(s); });
let mac = null;
async function monter() {
  for (const p of ['clavier', 'ilot', 'ordinateur']) await apporter(`scripts/ordinateur/${p}.js`);
  const pomme = new Image(); pomme.src = 'images/apple.svg'; await pomme.decode();
  const rendu = new THREE.WebGLRenderer({ canvas: toile, alpha: true, antialias: true });
  rendu.toneMapping = THREE.NeutralToneMapping; rendu.toneMappingExposure = 1.05;
  const scene = new THREE.Scene(); ORDINATEUR.eclairer(scene, rendu);
  // la vraie pomme, au dos du capot
  const dos = Object.assign(document.createElement('canvas'), { width: 1920, height: 1308 }), p = dos.getContext('2d'), h = 300, l = h * pomme.width / pomme.height;
  p.translate(1920, 1308); p.rotate(Math.PI); p.drawImage(pomme, 960 - l / 2, 654 - h / 2, l, h); p.resetTransform(); p.globalCompositeOperation = 'source-in'; p.fillStyle = '#1c1d20'; p.fillRect(0, 0, 1920, 1308);
  const logo = new THREE.CanvasTexture(dos); logo.colorSpace = THREE.SRGBColorSpace; logo.anisotropy = 16;
  const pc = ORDINATEUR.creer('#b9bcc4', ORDINATEUR.pieces('ronde'), logo); pc.calme = true; pc.sol.visible = false; pc.angle = OUVERT; pc.clos = pc.vers = 1; scene.add(pc.tout);
  // l'écran montre le film du premier site, cadré pour remplir sa forme
  const image = document.createElement('canvas'); image.width = 1232; image.height = 800; const g = image.getContext('2d'), affiche = new Image(); affiche.src = `images/affiches/${SITES[0].id}.webp`;
  await affiche.decode().catch(() => {});
  const peau = new THREE.CanvasTexture(image); peau.colorSpace = THREE.SRGBColorSpace; peau.anisotropy = 16; pc.verre.map = peau;
  const peindre = () => { const v = pages[0].v, s = v.readyState > 1 ? v : affiche, w = s.videoWidth || s.naturalWidth, y = s.videoHeight || s.naturalHeight; if (!w) return; const k = Math.max(1232 / w, 800 / y); g.drawImage(s, 616 - w * k / 2, 400 - y * k / 2, w * k, y * k); peau.needsUpdate = true; };
  peindre();
  const camera = new THREE.PerspectiveCamera(24, 1, .05, 40), centre = new THREE.Vector3(), normale = new THREE.Vector3(), q = new THREE.Quaternion(), a = new THREE.Vector3(), b = new THREE.Vector3(), regard = new THREE.Vector3();
  const tailler = () => { rendu.setPixelRatio(Math.min(devicePixelRatio, 2)); rendu.setSize(cadre.clientWidth, cadre.clientHeight, false); camera.aspect = cadre.clientWidth / cadre.clientHeight; camera.updateProjectionMatrix(); };
  new ResizeObserver(tailler).observe(cadre); tailler();
  await rendu.compileAsync(scene, camera);
  mac = {
    pc,
    dessiner(k, dt, souris) {
      pc.vers = 0; pc.vivre(dt); peindre();
      const e = doux(k), etroit = camera.aspect < 1;
      pc.tout.rotation.set(0, mi(-.34 + souris.x * .12, 0, doux(borner(k * 1.7))), 0);
      pc.effacer(part(k, .35, .85));
      pc.tout.updateMatrixWorld(true);
      pc.ecran.getWorldPosition(centre); pc.ecran.getWorldQuaternion(q); normale.set(0, 0, 1).applyQuaternion(q);
      // la distance où l'écran couvre toute la fenêtre
      const t = Math.tan(camera.fov * Math.PI / 360), pres = Math.min(ORDINATEUR.EH / 2 / t, ORDINATEUR.EL / 2 / t / camera.aspect) * .985;
      const loin = etroit ? 9.6 / Math.max(camera.aspect, .4) : 10.6;
      a.set(0, etroit ? 4.4 : 2.7 + souris.y * -.25, loin); b.copy(centre).addScaledVector(normale, pres);
      camera.position.lerpVectors(a, b, e);
      regard.set(0, etroit ? 1.3 : 1.56, 0).lerp(centre, doux(borner(k * 1.25))); camera.up.set(0, 1, 0); camera.lookAt(regard);
      rendu.render(scene, camera);
    },
  };
}

/* ---------- La boucle : tout suit le défilement, amorti ---------- */
let vu = 0, avant = 0, actif = true, demande = 0; const souris = { x: 0, y: 0, vx: 0, vy: 0 };
addEventListener('pointermove', e => { souris.vx = e.clientX / innerWidth - .5; souris.vy = e.clientY / innerHeight - .5; }, { passive: true });
const melange = (a, b, t) => `color-mix(in srgb,${b} ${(t * 100).toFixed(1)}%,${a})`;

function boucle(t) {
  demande = 0; if (!actif) return;
  const dt = Math.min((t - avant) / 1000 || 0, .05); avant = t;
  const y = -section.getBoundingClientRect().top / innerHeight;
  vu = calme ? y : vu + (y - vu) * (1 - Math.exp(-11 * dt)); if (Math.abs(y - vu) > 3) vu = y;
  souris.x += (souris.vx - souris.x) * (1 - Math.exp(-4 * dt)); souris.y += (souris.vy - souris.y) * (1 - Math.exp(-4 * dt));
  const k = borner(vu / ENTRE), dedans = vu >= ENTRE;
  titre.style.opacity = 1 - part(k, .04, .3); titre.style.transform = `translateY(${-part(k, 0, .35) * 70}px)`; titre.style.visibility = k > .32 ? 'hidden' : '';
  toile.style.visibility = dedans && mac ? 'hidden' : '';
  if (mac && !dedans) mac.dessiner(k, dt, souris);
  let fond = '#17181b';
  const L = cadre.clientWidth, H = cadre.clientHeight, etroit = L < 760;
  pages.forEach(({ f, v, t: texte }, i) => {
    const p = (vu - ENTRE) / DUREE - i, dernier = i === pages.length - 1, vient = i ? doux(part(p, -.32, .12)) : 1, part2 = dernier ? 0 : doux(part(p, .68, 1.12)), penche = i ? 1 : doux(part(p, .04, .4));
    const visible = (i ? p > -.32 : dedans || (!mac && k > .9)) && part2 < 1;
    f.style.visibility = visible ? 'visible' : 'hidden'; jouer(v, visible || (!i && !dedans && actif));
    const cote = i % 2 ? -1 : 1, montre = part(p, i ? .02 : .28, i ? .22 : .46) * (1 - part(p, .66, .8) * (dernier ? 0 : 1));
    texte.style.visibility = montre > .01 ? 'visible' : 'hidden'; texte.style.opacity = montre; texte.style.transform = `translateX(${(1 - montre) * -46 * cote}px)`;
    if (p > -.32) fond = melange(fond, SITES[i].fond, i ? vient : penche);
    if (!visible) return;
    // plein écran, puis penchée sur le côté ; la suivante monte du fond, celle d'avant s'envole
    const e = mi(1, etroit ? .84 : .54, penche), x = etroit ? 0 : cote * L * .225 * penche, h = etroit ? -H * .17 * penche : 0, derive = penche * (p - .45) * 5;
    const X = x + (1 - vient) * cote * L * .55 - part2 * cote * L * .3, Y = h + (1 - vient) * H * .75 - part2 * H * 1.15, tour = cote * -(17 + derive + souris.x * 6) * penche - (1 - vient) * cote * 34, bascule = (5 - souris.y * 5) * penche + (1 - vient) * 22;
    f.style.height = etroit ? `${mi(H, L * .66, penche)}px` : `${mi(H, L * .625, penche)}px`; f.style.top = `${(H - parseFloat(f.style.height)) / 2}px`;
    f.style.transform = `translate3d(${X}px,${Y}px,0) rotateY(${tour}deg) rotateX(${bascule}deg) rotateZ(${cote * 1.6 * penche + part2 * cote * -9}deg) scale(${e})`;
    f.style.borderRadius = `${34 * penche}px`;
  });
  cadre.style.setProperty('--fond-scene', fond);
  suivre();
}
const suivre = () => { demande ||= requestAnimationFrame(boucle); };
new IntersectionObserver(([e]) => { actif = e.isIntersecting; if (actif) suivre(); else pages.forEach(p => jouer(p.v, false)); }).observe(section);
suivre();
monter().catch(e => { console.warn('Mac', e); });
