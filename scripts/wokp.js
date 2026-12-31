// WoKp. Le shell est fermé, les statues posées devant : Purple, puis Riese qui la pousse (relevé sur le reel DgfYedTgSbf). Riese se défait en lettres, le shell s'ouvre,
// et on défile dans le site : son châssis seul, sans un mot (Clément, 31/12/2026, 2 h 43 et 3 h 06 : « je veux pas spoiler ma maquette »).
// Tout suit le défilement, dans les deux sens. Les têtes et le glisser échangent les statues aussi.
{
  const zone = document.querySelector('.wokp'), $ = q => zone.querySelector(q), calme = matchMedia('(prefers-reduced-motion: reduce)').matches, scene = $('.wokp__scene'), page = $('.wokp__page'), vue = $('.wokp__vue'), rang = $('.wokp__rang'), portes = zone.querySelectorAll('.wokp__porte'), toile = $('.wokp__lettres');
  const image = (id, src) => `images/figurines/${id}${src}.webp`, borner = v => Math.min(1, Math.max(0, v)), doux = t => t * t * (3 - 2 * t), m = { x: 0, y: 0, vx: 0, vy: 0 };
  let ici = -1, corps = null, eclats = [], visible = false, demande = 0, avant = 0, voulu = 0, part = 0, defile = 0;
  for (const f of FIGURINES) for (const n of ['', ...f.eclats.map(e => `-${e[0]}`)]) new Image().src = image(f.id, n);

  /* ---------- Les statues ---------- */
  function poser(f) {
    const d = document.createElement('div'); d.className = 'figurine'; d.innerHTML = `<img src="${image(f.id, '')}" alt="${f.nom}, figurine de collection" width="${f.taille[0]}" height="${f.taille[1]}" draggable="false">`;
    const e = f.eclats.map(([nom, x, y, l, z]) => { const s = document.createElement('div'); s.className = 'eclat'; s.style.cssText = `left:${x}%;top:${y}%;width:${l}cqh;z-index:${z > 2 ? 3 : 0};filter:${z > 2 ? `blur(${z * 2.2}px)` : 'none'}`; s.innerHTML = `<img src="${image(f.id, `-${nom}`)}" alt="" draggable="false">`; return { s, x, y, z, tour: (x * 7 + y * 13) % 40 - 20 }; });
    d.style.zIndex = 1; scene.append(...e.map(o => o.s), d); return [d, e];
  }
  function aller(i, sens = 1) {
    if (i === ici) return; const f = FIGURINES[i], vieux = [corps, eclats]; ici = i; [corps, eclats] = poser(f); zone.style.setProperty('--figure', f.fond); zone.style.setProperty('--geant', f.geant); [...rang.children].forEach((b, n) => b.setAttribute('aria-pressed', n === i));
    if (i === 1) setTimeout(() => (window.requestIdleCallback ?? setTimeout)(preparer), 950);   // ses lettres se préparent une fois qu'il s'est posé
    if (!vieux[0]) return; if (calme) { [vieux[0], ...vieux[1].map(o => o.s)].forEach(e => e.remove()); return; }
    // L'ancienne part en traînée ; ses débris s'éteignent ; la nouvelle arrive floue, dépasse sa taille, se cale ; les siens jaillissent du choc
    vieux[0].firstChild.animate([{ transform: 'none', filter: 'blur(0)' }, { transform: `translateX(${-sens * 80}vw) rotate(${-sens * 16}deg)`, filter: 'blur(14px)' }], { duration: 340, easing: 'cubic-bezier(.5,0,.9,.5)', fill: 'forwards' }).finished.then(() => vieux[0].remove());
    vieux[1].forEach(o => o.s.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }).finished.then(() => o.s.remove()));
    corps.firstChild.animate([{ transform: `translateX(${sens * 80}vw) rotate(${sens * 14}deg) scale(.86)`, filter: 'blur(16px)' }, { transform: `translateX(${-sens * 2}vw) rotate(${-sens * 3}deg) scale(1.09)`, filter: 'blur(0)', offset: .42 }, { transform: 'none', filter: 'blur(0)' }], { duration: 860, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
    const l = scene.clientWidth, h = scene.clientHeight; eclats.forEach((o, n) => o.s.firstChild.animate([{ transform: `translate(${(50 - o.x) / 100 * l}px,${(60 - o.y) / 100 * h}px) rotate(${o.tour * 9}deg) scale(.1)`, opacity: 0 }, { opacity: 1, offset: .2 }, { transform: 'none', opacity: 1 }], { duration: 1000, delay: 330 + n * 25, easing: 'cubic-bezier(.2,1.25,.35,1)', fill: 'backwards' }));
  }

  /* ---------- Riese se défait : la même matière en lettres que l'ouverture. Il s'efface de haut en bas, chaque lettre s'envole d'où il s'efface ---------- */
  const l = CabGlyphes(toile, `
    attribute vec2 place; attribute vec4 encre; attribute vec2 sort; uniform vec2 taille; uniform float k, t, ppp, corps;
    float doux(float x) { x = clamp(x, 0., 1.); return x * x * (3. - 2. * x); }
    void main() {
      float q = clamp((k * 1.55 - sort.y - .06 * sort.x) / .5, 0., 1.), e = q * q, a = sort.x * 6.283 + t * .4;
      vec2 p = place + vec2(cos(a) * (60. + sort.x * 220.), sin(a) * 90. - 170. - sort.x * 240.) * e + vec2(sin(place.y * .02 + t * 2.) * 26. * q, 0.);
      gl_Position = vec4(p.x / taille.x * 2. - 1., 1. - p.y / taille.y * 2., 0., 1.); gl_PointSize = ppp * corps * (1. + e * 1.1);
      float bond = step(.9, fract(sort.x * 71. + floor(t * 3. + sort.x * 9.) * .381)); rang = min(floor(encre.a * RAMPE) + bond, RAMPE - 1.); teinte = mix(encre.rgb, vec3(1.), sin(q * 3.1416) * .25); penche = e * (sort.x - .5) * 5.;
      voile = step(.001, q) * doux(q * 9.) * (1. - doux((q - .45) / .55));
    }`, ['taille', 'k', 't', 'ppp', 'corps'], [['place', 2], ['encre', 4], ['sort', 2]]);
  let lue = null; const taille = () => `${toile.clientWidth}x${toile.clientHeight}`, preparer = () => { if (l && ici === 1 && lue !== taille()) { lue = taille(); lire(); } };
  async function lire() {   // relu à chaque taille d'écran, là où se tient la statue
    const L = toile.clientWidth, H = toile.clientHeight, i = new Image(); i.src = image('riese', ''); await i.decode(); if (!L || !l) return;
    const ppp = Math.min(devicePixelRatio, 2), h = corps.offsetHeight, w = h * i.width / i.height, s = scene.getBoundingClientRect(), b = toile.getBoundingClientRect(), x0 = s.left - b.left + s.width / 2 - w / 2, y0 = s.top - b.top + corps.offsetTop, cl = Math.max(3.4, w / 110), ch = cl * 1.4, C = Math.floor(w / cl), R = Math.floor(h / ch), c = Object.assign(document.createElement('canvas'), { width: C, height: R }).getContext('2d', { willReadFrequently: true }), d = []; c.imageSmoothingQuality = 'high'; c.drawImage(i, 0, 0, C, R); const px = c.getImageData(0, 0, C, R).data;
    for (let k = 0; k < C * R; k++) { const o = k * 4; if (px[o + 3] < 120) continue; const r = [px[o] / 255, px[o + 1] / 255, px[o + 2] / 255], clair = r[0] * .3 + r[1] * .59 + r[2] * .11, vif = Math.min(1.7, .75 / Math.max(.2, ...r)), y = Math.floor(k / C); d.push(x0 + (k % C + .5) * cl, y0 + (y + .5) * ch, ...r.map(v => Math.min(1, v * vif)), Math.min(.98, .25 + clair), (Math.imul(k ^ 0x9e3779b9, 0x85ebca6b) >>> 0) / 4294967296, y / R); }
    toile.width = L * ppp; toile.height = H * ppp; l.charger(d); l.g.uniform2f(l.u.taille, L, H); l.g.uniform1f(l.u.ppp, ppp); l.g.uniform1f(l.u.corps, ch * 1.4); l.g.uniform1f(l.u.k, 0); l.dessiner();   // un premier dessin, caché : la carte graphique est prête
  }

  /* ---------- Le défilement mène tout ---------- */
  function vivre(t) {
    demande = 0; if (!visible) return; const dt = Math.min((t - avant) / 1000 || 0, .05), k = 1 - Math.exp(-5 * dt), vite = calme ? 1 : 1 - Math.exp(-8 * dt), b = zone.getBoundingClientRect(), q = borner(-b.top / (b.height - innerHeight)); avant = t; m.x += (m.vx - m.x) * k; m.y += (m.vy - m.y) * k;
    const v = q < .17 ? 0 : 1; if (v !== voulu) { voulu = v; aller(v, v ? 1 : -1); } if (q > .34 && ici !== 1) aller(1);
    part += (borner((q - .36) / .2) - part) * vite; defile += (doux(borner((q - .58) / .4)) - defile) * vite; if (part < .0005) part = 0;
    page.style.transform = `translate3d(0,${-defile * Math.max(0, page.offsetHeight - vue.clientHeight)}px,0)`;
    const ouvre = doux(borner((part - .42) / .58)); portes.forEach((p, n) => { p.style.transform = `translateX(${(n ? 1 : -1) * ouvre * 101}%)`; });
    const ligne = (part * 1.55) * 100, im = corps.firstChild; im.style.maskImage = part && ici === 1 ? `linear-gradient(180deg,transparent ${ligne - 3}%,#000 ${ligne + 5}%)` : ''; scene.style.visibility = part >= 1 ? 'hidden' : ''; rang.style.opacity = 1 - borner(part * 5); rang.style.visibility = part > .2 ? 'hidden' : '';
    if (l) { toile.style.visibility = part > 0 && part < 1 ? 'visible' : 'hidden'; if (part > 0 && part < 1 && ici === 1) { preparer(); l.g.uniform1f(l.u.k, part); l.g.uniform1f(l.u.t, t / 1000); l.dessiner(); } }
    const droit = 1 - borner(part * 8); corps.style.transform = `rotateY(${m.x * 14 * droit}deg) rotateX(${-m.y * 6 * droit}deg) translate3d(${m.x * -12 * droit}px,0,0)`;
    eclats.forEach((o, n) => { o.s.style.transform = `translate3d(${m.x * -40 * o.z}px,${Math.sin(t / 1400 + n * 1.7) * 8 * o.z - part * 260 * o.z}px,0) rotate(${o.tour + Math.sin(t / 2300 + n) * 9 + part * 120}deg)`; o.s.firstChild.style.opacity = 1 - borner(part * 1.8); });
    if (!calme) demande = requestAnimationFrame(vivre);
  }
  rang.innerHTML = FIGURINES.map(f => `<button type="button" aria-label="${f.nom}"><img src="${image(f.id, '-tete')}" alt="" draggable="false"></button>`).join('');
  rang.onclick = e => { const n = [...rang.children].indexOf(e.target.closest('button')); if (n >= 0) aller(n, n > ici ? 1 : -1); };
  addEventListener('pointermove', e => { m.vx = e.clientX / innerWidth - .5; m.vy = e.clientY / innerHeight - .5; }, { passive: true });
  let x0 = null; scene.onpointerdown = e => { x0 = e.clientX; }; scene.onpointerup = e => { const d = e.clientX - x0; if (x0 !== null && Math.abs(d) > 40) aller((ici + 1) % FIGURINES.length, -Math.sign(d)); x0 = null; };
  const suivre = () => { if (visible && !demande) demande = requestAnimationFrame(vivre); }; aller(0); new IntersectionObserver(([e]) => { visible = e.isIntersecting; suivre(); }).observe(zone); if (calme) addEventListener('scroll', suivre, { passive: true });
}
