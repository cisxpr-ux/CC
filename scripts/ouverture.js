// L'ouverture. 1 : le Mac au centre, la matière en lettres dans les quatre angles, un play dans l'écran, et les yeux de SEA qui en descendent (bureau.js). 2 : on clique sur le play : la matière le remplit, lui et les yeux.
// 3 : elle écrit CIS dans l'écran du Mac, une lumière en fait du satin. 4 : il file vers nous, on entre dans l'écran, et la console est déjà dedans (console.js). EXIT, ou Échap, rejoue le tout à l'envers.
// La page et la console ne se mêlent pas (Clément, 31/12/2026, 4 h 41) : seul le play fait entrer, et on entre une fois avant de défiler plus bas (16 h 12). Dedans, la page est verrouillée ; on n'en sort que par EXIT, Échap, ou le bouton final.
import * as module from 'three';
const THREE = window.THREE = { ...module }, $ = q => document.querySelector(q), calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NUIT = '#08070d', OUVERT = 104, ALLER = 4.6, RETOUR = 1.4;   // les secondes pour entrer, et pour ressortir
const section = $('.ouverture'), cadre = $('.ouverture__cadre'), toile = $('.ouverture__scene'), poste = $('.osc'), page = document.documentElement;
const borner = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), part = (v, a, b) => borner((v - a) / (b - a)), doux = t => t * t * (3 - 2 * t), mi = (a, b, t) => a + (b - a) * t;
const souris = { x: 0, y: 0, vx: 0, vy: 0 }; addEventListener('pointermove', e => { souris.vx = e.clientX / innerWidth - .5; souris.vy = e.clientY / innerHeight - .5; }, { passive: true });
const L0 = innerWidth, H0 = innerHeight, lieu = { leve: 0, x: L0 / 2, y: H0 / 2, l: Math.min(L0 * .5, 700), h: H0 * .62, vitre: [[L0 * .3, H0 * .2], [L0 * .7, H0 * .2], [L0 * .7, H0 * .62], [L0 * .3, H0 * .62]] };
const apporter = src => new Promise((ok, non) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = non; document.head.append(s); });
const bureau = BUREAU($('.bureau'), () => { but = 1; ensuite = null; page.classList.add('en-console'); dispatchEvent(new Event('console')); verrouiller(false); try { sessionStorage.setItem('cis-mac', 'vu'); } catch { /* stockage fermé */ } suivre(); });
let lettres = null, menu = null, mac = null, eveiller = null;

async function monter() {
  for (const p of ['clavier', 'ilot', 'ordinateur']) await apporter(`scripts/ordinateur/${p}.js`);
  const pomme = new Image(); pomme.src = 'images/apple.svg'; await pomme.decode();
  const rendu = new THREE.WebGLRenderer({ canvas: toile, alpha: true, antialias: true }); rendu.toneMapping = THREE.NeutralToneMapping; rendu.toneMappingExposure = 1.05;
  const bureau = new THREE.Scene(); ORDINATEUR.eclairer(bureau, rendu);
  const dos = Object.assign(document.createElement('canvas'), { width: 1920, height: 1308 }), p = dos.getContext('2d'), h = 300, l = h * pomme.width / pomme.height;
  p.translate(1920, 1308); p.rotate(Math.PI); p.drawImage(pomme, 960 - l / 2, 654 - h / 2, l, h); p.resetTransform(); p.globalCompositeOperation = 'source-in'; p.fillStyle = '#1c1d20'; p.fillRect(0, 0, 1920, 1308);
  const logo = new THREE.CanvasTexture(dos); logo.colorSpace = THREE.SRGBColorSpace; logo.anisotropy = 16;
  const pc = ORDINATEUR.creer('#c3c6cd', ORDINATEUR.pieces('ronde'), logo); pc.calme = true; pc.sol.visible = false; pc.regarder(false); pc.angle = OUVERT; pc.clos = pc.vers = 1; eveiller = () => { pc.vers = 0; }; bureau.add(pc.tout);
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
    const px = cadre.clientHeight / (2 * t * oeil.position.length()); const l = Math.min(L, H * oeil.aspect) * .94; lieu.vue = [place(-l, l / oeil.aspect), place(l, l / oeil.aspect), place(l, -l / oeil.aspect), place(-l, -l / oeil.aspect)];   // ce que l'écran montrera une fois dedans : la console y est déjà
    lieu.x = cadre.clientWidth / 2; lieu.l = px * 2.5; lieu.h = px * 2.1; lieu.y = (lieu.vitre[0][1] + lieu.vitre[2][1]) / 2 + px * .3;
  };
  new ResizeObserver(() => { tailler(); if (!chemin) mac(0, 0); }).observe(cadre); tailler(); await rendu.compileAsync(bureau, oeil); mac(0, 0);
}

/* ---------- La boucle ---------- */
// but : 0, devant le Mac ; 1, dans la console. chemin : où l'on en est, mené par le temps seul, jamais par la page. ensuite : où aller, une fois ressorti
let but = 0, chemin = 0, ensuite = null, avant = 0, mene = -1, visible = true, demande = 0;
const haut = () => -section.getBoundingClientRect().top / innerHeight;
function sortir(vers = null) { if (!but) return; but = 0; ensuite = vers; suivre(); }
function ressorti() {
  page.classList.remove('en-console'); const vers = ensuite && $(ensuite); ensuite = null;
  if (vers) vers.scrollIntoView({ behavior: calme ? 'auto' : 'smooth' }); else $('.bureau__play').focus({ preventScroll: true, focusVisible: false });
}
function boucle(t) {
  demande = 0; if (!visible && !page.classList.contains('en-console')) return; const dt = Math.min((t - avant) / 1000 || 0, .05), y = haut(); avant = t;
  souris.x += (souris.vx - souris.x) * (1 - Math.exp(-4 * dt)); souris.y += (souris.vy - souris.y) * (1 - Math.exp(-4 * dt));
  if (but && Math.abs(y) > .0005) scrollTo({ top: section.offsetTop + (Math.abs(y) < .002 ? 0 : y * innerHeight * Math.exp(-12 * dt)), behavior: 'instant' });   // cliqué un peu plus bas : le Mac revient en face
  const FIN = lettres?.FIN ?? 1, PART = lettres?.PART ?? .7, dedans = chemin > 0; chemin = calme ? but : but ? Math.min(1, chemin + dt / ALLER) : Math.max(0, chemin - dt / RETOUR);
  const entre = part(chemin, 0, .36), s = part(chemin, .36, 1) * FIN, k = part(s, PART - .5, FIN), la = part(s, PART - .15, PART + .4);
  if (mac && (chemin < 1 || mene < 1)) { mac(k, dt); mene = chemin; } bureau.vivre(dt, lieu.vitre, { leve: lieu.leve, plein: entre }); lettres?.peindre(entre, s);
  poste.style.opacity = la; poste.style.visibility = la ? 'visible' : 'hidden'; poste.style.transform = la && k < 1 && lieu.vue ? bureau.plan(lieu.vue, cadre.clientWidth, cadre.clientHeight) : '';
  if (but && la > .15) menu.ouvrir(); else if (!la) menu.fermer(); if (la) menu.vivre(dt); if (dedans && !chemin) ressorti();
  const dehors = y > .5; if (page.classList.contains('avant-entree') === dehors) { page.classList.toggle('avant-entree', !dehors); dispatchEvent(new Event('entree')); }
  demande = requestAnimationFrame(boucle);
}
addEventListener('keydown', e => { if (e.key === 'Escape' && but) { e.preventDefault(); sortir(); } });
const suivre = () => { demande ||= requestAnimationFrame(boucle); };
new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) suivre(); else if (haut() > .5) { page.classList.remove('avant-entree'); dispatchEvent(new Event('entree')); } }).observe(section);
menu = CONSOLE(poste, sortir); poste.inert = true; monter().catch(e => console.warn('Ouverture', e)).then(() => { lettres = LETTRES($('.ouverture__lettres'), $('.ouverture__satin'), () => lieu, bureau); suivre(); return lettres?.la; }).finally(CHARGEUR.pret);
// L'ordre (Clément, 31/12/2026, 16 h 12) : la faille est ouverte, puis le Mac arrive et se lève, puis le play se pose, puis les lettres poussent dans les quatre angles. Rien d'autre à l'écran
CHARGEUR.ouvert.then(async () => {
  toile.style.opacity = 1; if (!calme) await toile.animate([{ opacity: 0, translate: '0 9%', scale: .9 }, { opacity: 1, translate: '0 0', scale: 1 }], { duration: 820, easing: 'cubic-bezier(.2,.8,.2,1)' }).finished;
  eveiller?.(); while (mac && !calme && lieu.leve < .995) await new Promise(requestAnimationFrame); await bureau.arriver(); lettres?.naitre();
});
// On entre dans le Mac avant d'aller plus bas : la page ne défile pas, et rien de la suite ne se touche, tant que le play n'a pas servi une fois dans cet onglet
const suiteDeLaPage = [...document.querySelectorAll('main > :not(.ouverture)')], verrouiller = oui => { page.classList.toggle('devant-mac', oui); for (const e of suiteDeLaPage) e.inert = oui; };
let entre = false; try { entre = sessionStorage.getItem('cis-mac') === 'vu'; } catch { /* stockage fermé : il entrera à chaque fois */ }
if (!entre) { history.scrollRestoration = 'manual'; verrouiller(true); const rester = () => { if (page.classList.contains('devant-mac')) scrollTo({ top: 0, behavior: 'instant' }); }; rester(); addEventListener('scroll', rester, { passive: true }); }   // une adresse en #sites attend aussi
