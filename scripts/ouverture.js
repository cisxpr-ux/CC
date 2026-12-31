// L'ouverture. 1 : le Mac au centre, la matière en lettres dans les quatre angles et dans son écran. 2 : on défile, tout tombe dedans et on y entre.
// 3 : les lettres écrivent CIS, une lumière en fait du satin, il file vers nous, et le menu est là (console.js). Revenir en arrière rejoue le tout à l'envers.
import * as module from 'three';
const THREE = window.THREE = { ...module }, $ = q => document.querySelector(q), calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ENTRE = 1.5, SUITE = 1.1, NUIT = '#08070d', OUVERT = 104;
const section = $('.ouverture'), cadre = $('.ouverture__cadre'), toile = $('.ouverture__scene'), poste = $('.osc'), page = document.documentElement;
const borner = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), part = (v, a, b) => borner((v - a) / (b - a)), doux = t => t * t * (3 - 2 * t), mi = (a, b, t) => a + (b - a) * t;
section.style.height = `${(ENTRE + SUITE + 1) * 100}vh`;
const souris = { x: 0, y: 0, vx: 0, vy: 0 }; addEventListener('pointermove', e => { souris.vx = e.clientX / innerWidth - .5; souris.vy = e.clientY / innerHeight - .5; }, { passive: true });
const L0 = innerWidth, H0 = innerHeight, lieu = { leve: 0, x: L0 / 2, y: H0 / 2, l: Math.min(L0 * .5, 700), h: H0 * .62, vitre: [[L0 * .3, H0 * .2], [L0 * .7, H0 * .2], [L0 * .7, H0 * .62], [L0 * .3, H0 * .62]] };
const apporter = src => new Promise((ok, non) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = non; document.head.append(s); });
let lettres = null, menu = null, mac = null, eveiller = null;

async function monter() {
  for (const p of ['clavier', 'ilot', 'ordinateur']) await apporter(`scripts/ordinateur/${p}.js`);
  const pomme = new Image(); pomme.src = 'images/apple.svg'; await pomme.decode();
  const rendu = new THREE.WebGLRenderer({ canvas: toile, alpha: true, antialias: true }); rendu.toneMapping = THREE.NeutralToneMapping; rendu.toneMappingExposure = 1.05;
  const bureau = new THREE.Scene(); ORDINATEUR.eclairer(bureau, rendu);
  const dos = Object.assign(document.createElement('canvas'), { width: 1920, height: 1308 }), p = dos.getContext('2d'), h = 300, l = h * pomme.width / pomme.height;
  p.translate(1920, 1308); p.rotate(Math.PI); p.drawImage(pomme, 960 - l / 2, 654 - h / 2, l, h); p.resetTransform(); p.globalCompositeOperation = 'source-in'; p.fillStyle = '#1c1d20'; p.fillRect(0, 0, 1920, 1308);
  const logo = new THREE.CanvasTexture(dos); logo.colorSpace = THREE.SRGBColorSpace; logo.anisotropy = 16;
  const pc = ORDINATEUR.creer('#c3c6cd', ORDINATEUR.pieces('ronde'), logo); pc.calme = true; pc.sol.visible = false; pc.angle = OUVERT; pc.clos = pc.vers = 1; eveiller = () => { pc.vers = 0; }; bureau.add(pc.tout);
  const vide = Object.assign(document.createElement('canvas'), { width: 8, height: 8 }), v = vide.getContext('2d'); v.fillStyle = NUIT; v.fillRect(0, 0, 8, 8);
  const noir = new THREE.CanvasTexture(vide); noir.colorSpace = THREE.SRGBColorSpace; pc.verre.map = noir;                          // l'écran est noir : les lettres s'y posent par-dessus, au pixel près
  const oeil = new THREE.PerspectiveCamera(24, 1, .05, 40), centre = new THREE.Vector3(), normale = new THREE.Vector3(), q = new THREE.Quaternion(), a = new THREE.Vector3(), b = new THREE.Vector3(), regard = new THREE.Vector3(), coin = new THREE.Vector3();
  const tailler = () => { rendu.setPixelRatio(Math.min(devicePixelRatio, 2)); rendu.setSize(cadre.clientWidth, cadre.clientHeight, false); oeil.aspect = cadre.clientWidth / cadre.clientHeight; oeil.updateProjectionMatrix(); };
  const place = (x, y) => { coin.set(x, y, 0).applyMatrix4(pc.ecran.matrixWorld).project(oeil); return [(coin.x + 1) / 2 * cadre.clientWidth, (1 - coin.y) / 2 * cadre.clientHeight]; };
  mac = (k, dt) => {
    pc.vivre(dt); lieu.leve = 1 - borner(pc.clos); const e = doux(k), etroit = oeil.aspect < 1, libre = 1 - doux(borner(k * 1.6)), t = Math.tan(oeil.fov * Math.PI / 360);
    pc.tout.rotation.set(0, souris.x * .22 * libre, 0); pc.effacer(part(k, .3, .8)); pc.tout.updateMatrixWorld(true);
    pc.ecran.getWorldPosition(centre); pc.ecran.getWorldQuaternion(q); normale.set(0, 0, 1).applyQuaternion(q);
    a.set(0, (etroit ? 4.2 : 2.5) - souris.y * .5 * libre, etroit ? 9 / Math.max(oeil.aspect, .4) : 9.6); b.copy(centre).addScaledVector(normale, Math.min(ORDINATEUR.EH / 2 / t, ORDINATEUR.EL / 2 / t / oeil.aspect) * .94);
    oeil.position.lerpVectors(a, b, e); regard.set(0, .82, 0).lerp(centre, doux(borner(k * 1.25))); oeil.lookAt(regard); oeil.updateMatrixWorld(); rendu.render(bureau, oeil);
    const L = ORDINATEUR.EL / 2, H = ORDINATEUR.EH / 2; lieu.vitre = [place(-L, H), place(L, H), place(L, -H), place(-L, -H)];
    const px = cadre.clientHeight / (2 * t * oeil.position.length()); lieu.x = cadre.clientWidth / 2; lieu.l = px * 2.5; lieu.h = px * 2.1; lieu.y = (lieu.vitre[0][1] + lieu.vitre[2][1]) / 2 + px * .3;
  };
  new ResizeObserver(() => { tailler(); if (vu < .01) mac(0, 0); }).observe(cadre); tailler(); await rendu.compileAsync(bureau, oeil); mac(0, 0);
}

/* ---------- La boucle ---------- */
let vu = 0, avant = 0, s = 0, visible = true, demande = 0;
const haut = () => -section.getBoundingClientRect().top / innerHeight;
function boucle(t) {
  demande = 0; if (!visible) return; const dt = Math.min((t - avant) / 1000 || 0, .05), y = haut(); avant = t; vu = calme || Math.abs(y - vu) > 3 ? y : vu + (y - vu) * (1 - Math.exp(-9 * dt));
  souris.x += (souris.vx - souris.x) * (1 - Math.exp(-4 * dt)); souris.y += (souris.vy - souris.y) * (1 - Math.exp(-4 * dt));
  const k = borner(vu / ENTRE), FIN = lettres?.FIN ?? 0; s = k > .985 ? (calme ? FIN : Math.min(FIN, s + dt)) : k < .5 ? 0 : Math.max(0, s - dt * 7);
  if (mac && (k < 1 || s < FIN)) mac(k, dt); lettres?.peindre(borner(k / .7), s);
  const la = lettres ? doux(part(s, lettres.PART, FIN - .15)) : k > .985 ? 1 : 0; poste.style.opacity = la; poste.style.visibility = la ? 'visible' : 'hidden';
  if (la > .15) menu.ouvrir(); else menu.fermer(); if (la) menu.vivre(dt);
  const dehors = y > ENTRE + SUITE + .45; if (page.classList.contains('avant-entree') === dehors) { page.classList.toggle('avant-entree', !dehors); dispatchEvent(new Event('entree')); }
  demande = requestAnimationFrame(boucle);
}
const suivre = () => { demande ||= requestAnimationFrame(boucle); };
new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) suivre(); else if (haut() > 1) { page.classList.remove('avant-entree'); dispatchEvent(new Event('entree')); } }).observe(section);
// Toucher le Mac : on entre tout seul
cadre.addEventListener('click', e => { if (e.target.closest('.osc') || haut() > .3) return; const de = scrollY, a = section.offsetTop + innerHeight * ENTRE * 1.03, t0 = performance.now(); if (calme) return scrollTo(0, a); let arret = false; addEventListener('wheel', () => { arret = true; }, { once: true, passive: true }); (function va(t) { const k = borner((t - t0) / 1900); if (arret) return; scrollTo(0, mi(de, a, doux(k))); if (k < 1) requestAnimationFrame(va); })(t0); });
menu = CONSOLE(poste); poste.inert = true; monter().catch(e => console.warn('Ouverture', e)).then(() => { lettres = LETTRES($('.ouverture__lettres'), $('.ouverture__satin'), () => lieu); suivre(); return lettres?.la; }).finally(CHARGEUR.pret);
CHARGEUR.ouvert.then(() => { eveiller?.(); lettres?.naitre(); });   // la faille découvre le Mac : son capot s'ouvre, la matière monte
