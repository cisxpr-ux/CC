// WoKp. Le shell est fermé, les statues posées devant : Purple, puis Riese qui la pousse (relevé sur le reel DgfYedTgSbf). Riese se défait en lettres, elles emplissent la vitre
// à ses couleurs, et la matière s'ouvre comme deux ailes qui rentrent dans les murs du shell (3 h 23).
// Derrière, on défile dans le site : son châssis seul, sans un mot (Clément, 31/12/2026, 2 h 43 et 3 h 06 : « je veux pas spoiler ma maquette »).
// Tout suit le défilement, dans les deux sens. Leurs pochons, ceux de la boutique, et le glisser échangent les statues aussi ; chacun se cache derrière le sien, son corps à moitié dehors : Purple à gauche, Riese à droite (5 h 18) ; celui qui est là en sort davantage.
// En bas de la page, le pied du vrai site sans un mot : la bande de chantier et le papier calque, sans tampon (Clément, 31/12/2026, 5 h 21).
{
  const zone = document.querySelector('.wokp'), $ = q => zone.querySelector(q), calme = matchMedia('(prefers-reduced-motion: reduce)').matches, scene = $('.wokp__scene'), page = $('.wokp__page'), vue = $('.wokp__vue'), rang = $('.wokp__rang'), portes = zone.querySelectorAll('.wokp__porte'); let toile = $('.wokp__lettres'), l = null;
  const image = (id, src) => `images/figurines/${id}${src}.webp`, borner = v => Math.min(1, Math.max(0, v)), doux = t => t * t * (3 - 2 * t), m = { x: 0, y: 0, vx: 0, vy: 0 };
  let ici = -1, corps = null, eclats = [], visible = false, demande = 0, avant = 0, voulu = 0, part = 0, defile = 0, avantOuvre = -1;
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

  /* ---------- Riese se défait : la même matière en lettres que l'ouverture. Il s'efface de haut en bas ; chaque lettre s'envole d'où il s'efface et prend sa maille dans la vitre.
     La matière emplit l'écran, jamais plus (3 h 28 : « quelque chose qui se matérialise dans l'écran ») : deux ailes, x0 de 0, au milieu, à 1, au mur. aile(v), la même ici et dans le shader : où en est son bord à la hauteur v ; le milieu part d'abord, le haut et le bas suivent en courbe. ---------- */
  const aile = (v, o, t) => { const e = doux(borner(o * 1.55 - .55 * Math.abs(v * 2 - 1) ** 1.6)); return borner(e + Math.sin(v * 9 - t * 2.2) * .03 * Math.sin(Math.PI * e)); };
  // Ses lettres s'allument quand Riese est là, et s'éteignent quand on entre dans la console : elle a besoin de la carte graphique
  const allumer = () => CabGlyphes(toile, `
    attribute vec2 place, maille; attribute vec4 encre, sort; uniform vec2 taille; uniform mat3 plan, vitre; uniform float k, o, t, ppp, corps, grain;
    float doux(float x) { x = clamp(x, 0., 1.); return x * x * (3. - 2. * x); }
    void main() {
      float h = sort.x, v = maille.y, q = clamp((k * 1.62 - sort.y * .62 - h * .1) / .9, 0., 1.), vol = doux(q), arc = sin(vol * 3.1416);
      float e = doux(o * 1.55 - .55 * pow(abs(v * 2. - 1.), 1.6)), a = clamp(e + sin(v * 9. - t * 2.2) * .03 * sin(3.1416 * e), 0., 1.);
      /* Un courant traverse la matière ; près du bord de l'aile, des lettres se détachent et filent vers le mur */
      float bordure = smoothstep(.22, 0., maille.x) * sin(3.1416 * a), x = a + maille.x * (1. - a) + bordure * h * .16, courant = sin(maille.x * 5. * sort.z + v * 7. - t * 1.5) * .5 + sin(v * 13. - maille.x * 9. + t * 1.1) * .3 + sin((maille.x + v) * 21. + t * 2.3) * .2;
      vec3 w = plan * vec3(.5 + sort.z * .5 * x, v, 1.); vec2 but = w.xy / w.z;
      vec2 p = mix(place, but, vol) + vec2(sort.z * (30. + h * 130.) * arc + sin(place.y * .03 + t * 2.) * 16. * arc, -(60. + h * 190.) * arc);
      gl_Position = vec4(p.x / taille.x * 2. - 1., 1. - p.y / taille.y * 2., 0., 1.); gl_PointSize = ppp * mix(corps, grain, vol) * (1. + arc * .5);
      float jour = .6 + .4 * courant, bond = step(.92, fract(h * 71. + floor(t * 2.4 + h * 9.) * .381));
      rang = min(floor(clamp(encre.a * mix(1., .45 + .6 * jour, vol), 0., .999) * RAMPE) + bond, RAMPE - 1.); teinte = mix(encre.rgb, vec3(1.), arc * .25) * mix(1., .5 + .62 * jour, vol); penche = arc * (h - .5) * 5.;
      /* Tout se passe dans la vitre : rien ne dépasse sur la barre ni sur les bords ; en bas, la statue est devant */
      vec3 z = vitre * vec3(p, 1.); vec2 ou = z.xy / z.z; float dans = step(.008, ou.y) * step(.004, ou.x) * step(ou.x, .996) * max(step(ou.y, .996), 1. - step(.55, vol));
      voile = dans * step(.0005, q) * mix(1., sort.w, smoothstep(.75, 1., vol)) * (1. - smoothstep(.975, 1., x) * vol) * (1. - smoothstep(.92, 1., a));
    }`, ['taille', 'plan', 'vitre', 'k', 'o', 't', 'ppp', 'corps', 'grain'], [['place', 2], ['maille', 2], ['encre', 4], ['sort', 4]]);
  // La projection, et son inverse, qui dit où une lettre tombe dans la vitre
  const projeter = () => { const [a, b, c, d, e, f, g, h, i] = plan(), A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, n = a * A + b * B + c * C; l.g.uniformMatrix3fv(l.u.plan, false, [a, b, c, d, e, f, g, h, i]); l.g.uniformMatrix3fv(l.u.vitre, false, [A, c * h - b * i, b * f - c * e, B, a * i - c * g, c * d - a * f, C, b * g - a * h, a * e - b * d].map(v => v / n)); };
  let lue = null; const taille = () => `${toile.clientWidth}x${toile.clientHeight}`, preparer = () => { if (ici !== 1 || page.closest('.en-console')) return; l ??= allumer(); if (l && lue !== taille()) { lue = taille(); lire(); } };
  // Le shell penche : ses quatre coins à l'écran donnent la projection exacte, du carré de l'étoffe à la vitre
  const plan = () => {
    const b = toile.getBoundingClientRect(), [A, B, C, D] = [...vue.querySelectorAll('.wokp__coin')].map(c => { const r = c.getBoundingClientRect(); return [r.left - b.left, r.top - b.top]; }), e = [0, 1].map(i => A[i] - B[i] + C[i] - D[i]), u = [0, 1].map(i => B[i] - C[i]), v = [0, 1].map(i => D[i] - C[i]), n = u[0] * v[1] - v[0] * u[1], g = (e[0] * v[1] - v[0] * e[1]) / n, h = (u[0] * e[1] - e[0] * u[1]) / n;
    return [B[0] - A[0] + g * B[0], B[1] - A[1] + g * B[1], g, D[0] - A[0] + h * D[0], D[1] - A[1] + h * D[1], h, A[0], A[1], 1];
  };
  async function lire() {   // relu à chaque taille d'écran, là où se tient la statue
    const L = toile.clientWidth, H = toile.clientHeight, i = new Image(); i.src = image('riese', ''); await i.decode(); if (!L || !l) return; if (!corps?.offsetHeight) { lue = null; return; }   // la statue n'est pas encore posée : on relira
    const ppp = Math.min(devicePixelRatio, 2), h = corps.offsetHeight, w = h * i.width / i.height, s = scene.getBoundingClientRect(), b = toile.getBoundingClientRect(), x0 = s.left - b.left + s.width / 2 - w / 2, y0 = s.top - b.top + corps.offsetTop, cl = Math.max(2.5, w / 118), ch = cl * 1.4, C = Math.floor(w / cl), R = Math.floor(h / ch), c = Object.assign(document.createElement('canvas'), { width: C, height: R }).getContext('2d', { willReadFrequently: true }), eux = []; c.imageSmoothingQuality = 'high'; c.drawImage(i, 0, 0, C, R); const px = c.getImageData(0, 0, C, R).data;
    for (let k = 0; k < C * R; k++) { const o = k * 4; if (px[o + 3] < 120) continue; const r = [px[o] / 255, px[o + 1] / 255, px[o + 2] / 255], clair = r[0] * .3 + r[1] * .59 + r[2] * .11, vif = Math.min(1.8, .8 / Math.max(.2, ...r)), y = Math.floor(k / C); eux.push({ x: x0 + (k % C + .5) * cl, y: y0 + (y + .5) * ch, encre: r.map(v => Math.min(1, v * vif)), plein: Math.min(.98, .3 + clair), h: (Math.imul(k ^ 0x9e3779b9, 0x85ebca6b) >>> 0) / 4294967296, v: y / R }); }
    // Une maille par lettre, ou presque ; celles d'en haut tissent le haut, celles de gauche la gauche
    const l0 = vue.clientWidth, h0 = vue.clientHeight, g = Math.sqrt(l0 * h0 / (eux.length * .94) / 1.4), G = Math.ceil(l0 / g / 2) * 2, N = Math.ceil(h0 / g / 1.4), mailles = Array.from({ length: G * N }, (_, k) => ({ x: (k % G + .5) / G, y: (Math.floor(k / G) + .5) / N, prise: false })), haut = [...eux].sort((p, q) => p.y - q.y), d = [];
    for (let r = 0; r < N; r++) { const e = haut.slice(Math.round(r / N * haut.length), Math.round((r + 1) / N * haut.length)).sort((p, q) => p.x - q.x); e.forEach((x, n) => { x.m = mailles[r * G + Math.min(G - 1, Math.floor((n + .5) / e.length * G))]; }); for (let q = e.length; q < G; q++) { const x = { ...e[q % e.length], h: (q * .618) % 1 }; e.push(x); eux.push(x); } e.forEach((x, n) => { x.m = mailles[r * G + n % G]; }); }
    for (const e of eux) { const cote = e.m.x < .5 ? -1 : 1, garde = e.m.prise ? 0 : 1; e.m.prise = true; d.push(e.x, e.y, Math.abs(e.m.x - .5) * 2, e.m.y, ...e.encre, e.plein, e.h, e.v, cote, garde); }
    toile.width = L * ppp; toile.height = H * ppp; l.charger(d); l.g.uniform2f(l.u.taille, L, H); l.g.uniform1f(l.u.ppp, ppp); l.g.uniform1f(l.u.corps, ch * 1.4); l.g.uniform1f(l.u.grain, h0 / N * 1.42); projeter(); l.g.uniform1f(l.u.k, 0); l.dessiner();   // un premier dessin, caché : la carte graphique est prête
  }

  /* ---------- Le défilement mène tout ---------- */
  function vivre(t) {
    demande = 0; if (!visible) return; const dt = Math.min((t - avant) / 1000 || 0, .05), k = 1 - Math.exp(-5 * dt), vite = calme ? 1 : 1 - Math.exp(-8 * dt), b = zone.getBoundingClientRect(), q = borner(-b.top / (b.height - innerHeight)); avant = t; m.x += (m.vx - m.x) * k; m.y += (m.vy - m.y) * k;
    const v = q < .14 ? 0 : 1; if (v !== voulu) { voulu = v; aller(v, v ? 1 : -1); } if (q > .29 && ici !== 1) aller(1);
    part += (borner((q - .3) / .36) - part) * vite; defile += (doux(borner((q - .68) / .3)) - defile) * vite; if (part < .0005) part = 0;
    page.style.transform = `translate3d(0,${-defile * Math.max(0, page.offsetHeight - vue.clientHeight)}px,0)`;
    // tisse : 0, Riese entier ; 1, la vitre est pleine. ouvre : les deux ailes ; le fond du shell se découpe sur leur bord
    const tisse = borner(part / .58), ouvre = borner((part - .6) / .4), h = t / 1000; if (ouvre !== avantOuvre || (ouvre > 0 && ouvre < 1)) { avantOuvre = ouvre; const bord = Array.from({ length: 25 }, (_, n) => [aile(n / 24, ouvre, h) * 100, n / 24 * 100]); portes.forEach((p, n) => { p.style.clipPath = ouvre ? `polygon(${bord.map(([x, y]) => `${(n ? x + 1.6 : 98.4 - x).toFixed(2)}% ${y.toFixed(1)}%`).join(',')},${n ? '101% 100%,101% 0' : '-1% 100%,-1% 0'})` : ''; p.style.visibility = ouvre >= 1 ? 'hidden' : ''; }); }
    const ligne = tisse * 172, im = corps.firstChild; im.style.maskImage = part && ici === 1 ? `linear-gradient(180deg,transparent ${ligne - 3}%,#000 ${ligne + 5}%)` : ''; scene.style.visibility = tisse >= 1 ? 'hidden' : ''; rang.style.opacity = 1 - borner(part * 5); rang.style.visibility = part > .2 ? 'hidden' : '';
    if (part > 0 && ici === 1) preparer(); if (l) { toile.style.visibility = part > 0 && part < 1 ? 'visible' : 'hidden'; if (part > 0 && part < 1 && ici === 1) { projeter(); l.g.uniform1f(l.u.k, tisse); l.g.uniform1f(l.u.o, ouvre); l.g.uniform1f(l.u.t, h); l.dessiner(); } }
    const droit = 1 - borner(part * 8); corps.style.transform = `rotateY(${m.x * 14 * droit}deg) rotateX(${-m.y * 6 * droit}deg) translate3d(${m.x * -12 * droit}px,0,0)`;
    eclats.forEach((o, n) => { o.s.style.transform = `translate3d(${m.x * -40 * o.z}px,${Math.sin(t / 1400 + n * 1.7) * 8 * o.z - part * 260 * o.z}px,0) rotate(${o.tour + Math.sin(t / 2300 + n) * 9 + part * 120}deg)`; o.s.firstChild.style.opacity = 1 - borner(part * 1.8); });
    if (!calme) demande = requestAnimationFrame(vivre);
  }
  rang.innerHTML = FIGURINES.map(f => `<button class="cache-${f.id}" type="button" aria-label="${f.nom}"><img class="wokp__corps" src="images/wokp/corps-${f.id}.webp" alt="" width="${f.corps[0]}" height="${f.corps[1]}" draggable="false"><img src="images/wokp/pochon-${f.id}.webp" alt="" width="320" height="326" draggable="false"></button>`).join('');
  addEventListener('console', () => { if (!l) return; toile = CARTE.rendre(toile); l = lue = null; });
  rang.onclick = e => { const n = [...rang.children].indexOf(e.target.closest('button')); if (n >= 0) aller(n, n > ici ? 1 : -1); };
  addEventListener('pointermove', e => { m.vx = e.clientX / innerWidth - .5; m.vy = e.clientY / innerHeight - .5; }, { passive: true });
  let x0 = null; scene.onpointerdown = e => { x0 = e.clientX; }; scene.onpointerup = e => { const d = e.clientX - x0; if (x0 !== null && Math.abs(d) > 40) aller((ici + 1) % FIGURINES.length, -Math.sign(d)); x0 = null; };
  const suivre = () => { if (visible && !demande) demande = requestAnimationFrame(vivre); }; aller(0); new IntersectionObserver(([e]) => { visible = e.isIntersecting; suivre(); }).observe(zone); if (calme) addEventListener('scroll', suivre, { passive: true });
}
