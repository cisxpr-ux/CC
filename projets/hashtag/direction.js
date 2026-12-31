// La direction artistique de Hashtag Bangers, en trois scènes à toucher : le mur qu'on peint à la bombe, les matières
// (cheddar, tenders, papier), la rue et sa bande. Appelée par modules/fiche/fiche.js ; le dessin : direction.css.
// Tout vient de son vrai site : la rue, les poses, les autocollants, le
// cheddar, le papier. Du 2D seulement, et rien ne tourne hors de l'écran.
const DIRECTION = (() => {
  const borner = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), doux = t => t * t * (3 - 2 * t), hasard = (a, z) => a + Math.random() * (z - a), $$ = (q, d) => [...d.querySelectorAll(q)];
  const charger = url => { const i = new Image(); i.src = url; return i.decode().then(() => i); }, finesse = () => Math.min(devicePixelRatio || 1, 1.5);
  const tailler = (toile, l, h) => { const f = finesse(); toile.width = Math.round(l * f); toile.height = Math.round(h * f); const g = toile.getContext('2d'); g.setTransform(f, 0, 0, f, 0, 0); return g; };

  // Une boucle dort tant qu'on ne la réveille pas ; elle s'arrête quand sa scène quitte l'écran, ou quand « battre »
  // rend faux.
  function boucle(scene, battre, voir = () => {}) {
    let la = false, n = 0, avant = 0;
    const tour = t => { const dt = Math.min(.04, (t - avant) / 1000); avant = t; n = la && battre(dt, t) ? requestAnimationFrame(tour) : 0; };
    const reveiller = () => { if (la && !n) { avant = performance.now(); n = requestAnimationFrame(tour); } };
    new IntersectionObserver(([e]) => { la = e.isIntersecting; voir(la); reveiller(); }, { rootMargin: '4% 0px' }).observe(scene);
    return reveiller;
  }

  // Un geste horizontal, au doigt comme à la souris : la page défile toujours à la verticale. Sans bouger, c'est une
  // touche ; au clavier aussi.
  function tirer(e, { prendre = () => {}, bouger = () => {}, lacher = () => {}, toucher = () => {} }) {
    let de = null, tire = false;
    e.addEventListener('pointerdown', v => { if (v.button) return; de = [v.clientX, v.clientY]; tire = false; });
    e.addEventListener('pointermove', v => {
      if (!de) return; if (!tire && Math.hypot(v.clientX - de[0], v.clientY - de[1]) > 6) { tire = true; e.setPointerCapture(v.pointerId); e.classList.add('est-tenu'); prendre(v, de); }
      if (tire) bouger(v);
    });
    const fin = v => { if (tire) { lacher(v); e.classList.remove('est-tenu'); } de = null; }; e.addEventListener('pointerup', fin); e.addEventListener('pointercancel', fin);
    e.addEventListener('click', v => { if (tire && v.detail) { tire = false; return; } toucher(v); });
  }

  /* ---------- Les couleurs : un mur, cinq passages de bombe. On touche, elle repasse ; on tire, elle suit le
     doigt, puis finit le trait ---------- */
  const couleurs = ({ p, src }) => `<div class="tags"><ul>${p.palette.map(([c, n, e], i) => `<li style="--e:${e}"><button type="button" data-i="${i}" aria-label="Copier ${n}, ${c}"><canvas></canvas><span><b>${n}</b><small>${c}</small></span></button></li>`).join('')}</ul><i class="tags__bombe" aria-hidden="true">${p.palette.map((_, i) => `<img src="${src(`bombe${i}`)}" alt="" draggable="false">`).join('')}</i></div>`;

  // Le jet : un cœur couvert et des bords en grains, comme une vraie bombe. Trois tampons par couleur, pour qu'aucun
  // ne se reconnaisse ; la pression change le long du trait.
  function tampons(couleur, r) {
    return [0, 1, 2].map(() => {
      const t = document.createElement('canvas'), R = r * 1.75, g = tailler(t, R * 2, R * 2); g.fillStyle = couleur; g.beginPath(); g.arc(R, R, r * .6, 0, 7); g.fill();
      for (let i = 0; i < 900; i++) { const a = hasard(0, 6.283), d = r * (.55 + Math.abs(hasard(-1, 1) * hasard(0, 1)) * .95); g.globalAlpha = hasard(.35, 1); g.beginPath(); g.arc(R + Math.cos(a) * d, R + Math.sin(a) * d, hasard(.35, 1.5), 0, 7); g.fill(); }
      return { t, R };
    });
  }

  function vivreCouleurs(section, { p, calme, copier }) {
    const mur = section.querySelector('.tags'), bombe = mur.querySelector('.tags__bombe'), corps = $$('img', bombe), file = []; let L = 0, H = 0, actif = null, range = 0, main = { x: 0, y: 0, sens: 1 };
    const traits = $$('button', mur).map((e, i) => ({ e, i, toile: e.querySelector('canvas'), mots: e.querySelector('span'), code: e.querySelector('small'), sens: i % 2 ? -1 : 1, onde: [1.3, 1.9, 1.1, 1.6, 2.1][i], bout: 0, but: 1, vu: false, coulures: [] }));
    const ligne = (o, u) => H * (.5 + Math.sin(u * o.onde * 3.1 + o.i * 1.7) * .028), abscisse = (o, u) => { const m = o.r * 1.15, x = m + u * (L - 2 * m); return o.sens > 0 ? x : L - x; };
    const vider = o => { o.g.clearRect(0, -H * .35, L, H * 1.95); o.bout = 0; o.pas = 0; o.coulures = Array.from({ length: L < 700 ? 4 : 8 }, () => ({ u: hasard(.03, .97), long: H * hasard(.12, .42), l: hasard(1.6, 3.6), y: 0 })); o.mots.style.clipPath = 'inset(-20% 100% -20% 0)'; };

    // Le bout avance : un tampon tous les quelques pixels, le nom et le code sortent de la peinture derrière lui
    function avancer(o, u) {
      const n = Math.ceil((L / (o.r * .17)) * u), total = Math.ceil(L / (o.r * .17));
      for (; o.pas <= n; o.pas++) { const v = Math.min(1, o.pas / total), { t, R } = o.jets[o.pas % 3], x = abscisse(o, v), y = ligne(o, v) + hasard(-1, 1); o.g.save(); o.g.translate(x, y); o.g.rotate(hasard(0, 6.283)); const force = 1 + Math.sin(v * 11 + o.i * 2) * .06 + Math.sin(v * 27 + o.i) * .04 - .26 * (1 - doux(borner(Math.min(v, 1 - v) * 24))); o.g.scale(force, force); o.g.drawImage(t, -R, -R, R * 2, R * 2); o.g.restore(); }
      o.bout = u; const vu = borner((u * L - o.r * .4) / L) * 100, cache = u >= 1 ? -5 : 100 - vu; o.mots.style.clipPath = o.sens > 0 ? `inset(-20% ${cache}% -20% -5%)` : `inset(-20% -5% -20% ${cache}%)`;
    }
    // Une coulure part quand le jet est passé, ralentit, et finit en goutte
    function couler(o, dt) {
      let reste = false; o.g.fillStyle = p.palette[o.i][0];
      for (const c of o.coulures) { if (o.bout < c.u || c.y >= c.long) continue; const x = abscisse(o, c.u), y0 = ligne(o, c.u) + o.r * .6, pas = Math.max(.25, (c.long - c.y) * 2.1 * dt); for (let k = 0; k < pas; k += .5) { o.g.beginPath(); o.g.arc(x, y0 + c.y + k, c.l * (.62 + .5 * (c.y / c.long) ** 3), 0, 7); o.g.fill(); } c.y += pas; reste = true; }
      return reste;
    }
    const tenir = (x, y, sens, tourne) => { bombe.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scaleX(${sens}) rotate(${tourne.toFixed(1)}deg)`; }, montrer = i => corps.forEach((c, k) => { c.style.visibility = k === i ? 'visible' : 'hidden'; });

    const reveiller = boucle(mur, (dt, t) => {
      if (!actif && file.length) { actif = file.shift(); actif.jet = false; actif.e.classList.add('est-efface'); setTimeout(o => { vider(o); o.e.classList.remove('est-efface'); o.jet = true; reveiller(); }, 170, actif); montrer(actif.i); }
      let encore = !!actif;
      if (actif) {
        const o = actif, y = o.e.offsetTop, vise = [abscisse(o, o.bout), y + ligne(o, o.bout)], k = o.jet ? 1 : 1 - Math.exp(-22 * dt); main = { x: main.x + (vise[0] - main.x) * k, y: main.y + (vise[1] - main.y) * k, sens: o.sens };
        if (o.jet) { avancer(o, Math.min(o.but, o.bout + dt * 1.75)); if (o.bout >= 1) { actif = null; range = o.sens < 0 ? Math.min(main.x, bombe.offsetWidth * .8 + 4) : main.x; } }
        tenir(main.x, main.y, o.sens, o.jet && o.bout < o.but ? 7 + Math.sin(t / 26) * 2.4 : 3);
      }
      else if (Math.abs(range - main.x) > .5) { main.x += (range - main.x) * (1 - Math.exp(-14 * dt)); tenir(main.x, main.y, main.sens, 3); encore = true; }   // le trait fini, elle s'écarte du nom
      for (const o of traits) if (couler(o, dt)) encore = true;
      return encore || file.length > 0;
    });
    const repasser = o => { o.but = 1; if (actif !== o && !file.includes(o)) file.push(o); reveiller(); };

    const mesurer = () => {
      const l = mur.clientWidth; if (l === L) return; L = l; H = traits[0].e.clientHeight; file.length = 0; actif = null;
      for (const o of traits) { o.r = H * .45; o.g = tailler(o.toile, L, H * 1.95); o.g.translate(0, H * .35); o.jets = tampons(p.palette[o.i][0], o.r); vider(o); if (calme || o.vu) { avancer(o, 1); while (couler(o, .05)); } }
      const d = traits.at(-1); montrer(d.i); main = { x: abscisse(d, 1), y: d.e.offsetTop + ligne(d, 1), sens: 1 }; range = main.x; tenir(main.x, main.y, 1, 3);
    };
    mesurer(); addEventListener('resize', mesurer);
    const oeil = new IntersectionObserver(l => l.forEach(({ isIntersecting, target }) => { const o = traits[target.dataset.i]; if (!isIntersecting || o.vu) return; o.vu = true; oeil.unobserve(target); if (!calme) repasser(o); }), { threshold: .6 }); traits.forEach(o => oeil.observe(o.e));

    // Le code part au presse-papiers et se dit dans la peinture, à sa place
    const dire = async o => { if (!await copier(p.palette[o.i][0])) return; o.code.textContent = 'Copié'; clearTimeout(o.minuteur); o.minuteur = setTimeout(() => { o.code.textContent = p.palette[o.i][0]; }, 1500); };
    for (const o of traits) {
      const part = v => { const x = v.clientX - mur.getBoundingClientRect().left; return borner((o.sens > 0 ? x : L - x) / L, .04); };
      tirer(o.e, { toucher: () => { dire(o); if (!calme) repasser(o); }, prendre: v => { if (calme) return; repasser(o); o.but = part(v); }, bouger: v => { if (calme) return; o.but = Math.max(o.bout, part(v)); reveiller(); }, lacher: () => { o.but = 1; dire(o); reveiller(); } });
    }
  }

  /* ---------- Les matières : le cheddar s'étire et goutte sur les tenders, les tenders se bousculent, le papier se
     déchire sur le burger ---------- */
  const matieres = () => `<div class="matiere"><i class="matiere__rose"></i>
    <button class="papier" type="button" aria-label="Déchirer le papier"><canvas></canvas></button>
    <button class="tenders" type="button" aria-label="Bousculer les tenders"></button>
    <button class="cheddar" type="button" aria-label="Étirer le cheddar"><canvas></canvas></button></div>`;

  async function vivreMatieres(section, { src, calme }) {
    const scene = section.querySelector('.matiere'), [papier, tas, cheddar] = ['.papier', '.tenders', '.cheddar'].map(q => scene.querySelector(q)), [bande, feuille, burger, ...tags] = await Promise.all(['m0', 'm1', 'creve', 'tag0', 'tag1', 'tag2', 'tag3', 'tag4'].map(n => charger(src(n))));
    let L = 0, C = 0, F = 0, sol = 0;   // la largeur ; la hauteur du cheddar, celle d'une feuille, et où elle commence

    // Une matière répétée d'un bord à l'autre, dessinée une fois : les colonnes se prennent dedans, sans couture
    const derouler = (im, h, decale = 0) => { const t = document.createElement('canvas'), g = tailler(t, L + 4, h), l = h * im.width / im.height; for (let x = -decale * l; x < L + 4; x += l) g.drawImage(im, x, 0, l + .5, h); return t; };

    // Le haut du papier, colonne par colonne, en parts de sa hauteur : son premier pixel plein
    function relever() {
      const w = 500, t = document.createElement('canvas'), h = Math.round(w * feuille.height / feuille.width), g = t.getContext('2d', { willReadFrequently: true }), l = F * feuille.width / feuille.height; t.width = w; t.height = h; g.drawImage(feuille, 0, 0, w, h); const a = g.getImageData(0, 0, w, h).data;
      const bords = Array.from({ length: w }, (_, x) => { let y = 0; while (y < h - 1 && a[(y * w + x) * 4 + 3] < 128) y++; return y / h; }); return Array.from({ length: 600 }, (_, i) => bords[Math.floor(i / 600 * L % l / l * w)]);
    }

    /* Le cheddar : une prise tire la coulure la plus proche. Le col s'allonge, la goutte au bout garde sa forme,
       le reste de la bande ne bouge pas */
    const COULURES = [[103, 162, 258, 274, 316], [226, 326, 244, 262, 297], [440, 482, 204, 222, 246], [698, 742, 240, 290, 342], [899, 935, 222, 248, 275], [1246, 1288, 240, 295, 346], [1400, 1506, 262, 285, 325]], prises = []; let gc, nappe;   // dans l'image : [gauche, droite, haut du col, haut de la goutte, bout]
    function fondre() {
      const f = finesse(); gc.clearRect(0, 0, L, C * 2); gc.drawImage(nappe, 0, 0, (L + 4) * f, C * f, 0, 0, L + 4, C); for (const { g, l, col } of prises) gc.clearRect(g, col, l, C);
      for (const { g, l, col, goutte, d } of prises) { const s = Math.max((col - goutte) * .5, d); for (const [de, a, y, h] of [[col, goutte, col, goutte - col + s], [goutte, C, goutte + s, C - goutte]]) gc.drawImage(nappe, g * f, de * f, l * f, (a - de) * f, g, y - .5, l, h + .5); }
    }
    function prise(x) {
      const k = C / bande.height, l = bande.width * k, toutes = Array.from({ length: Math.ceil(L / l) }, (_, n) => COULURES.map(([g, d, col, goutte, bout]) => ({ x: (g + d) / 2 * k + n * l, g: g * k + n * l, l: (d - g) * k, col: col * k, goutte: goutte * k, bout: bout * k }))).flat().filter(c => c.g > 4 && c.g + c.l < L - 4), c = toutes.reduce((a, b) => Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a);
      const deja = prises.find(q => q.g === c.g); if (deja) return deja; const q = { ...c, d: 0, v: 0, but: null }; prises.push(q); return q;
    }
    const fromage = boucle(cheddar, dt => {
      for (let i = prises.length; i--;) {
        const q = prises[i];
        if (q.but !== null) { q.v = 0; q.d += (q.but - q.d) * (1 - Math.exp(-16 * dt)); } else { q.v += (-210 * q.d - 9 * q.v) * dt; q.d += q.v * dt; if (Math.abs(q.d) < .4 && Math.abs(q.v) < 6) prises.splice(i, 1); }
      }
      fondre(); return prises.length > 0;
    });
    // Une pointe s'allonge, lâche sa goutte, remonte
    function goutter(x = hasard(0, L), force = .34) { const q = prise(x); q.but = C * force; fromage(); setTimeout(() => { q.but = null; tomber(q.x, q.bout + q.d); fromage(); }, 520); }
    let tenue = null; const bord = () => scene.getBoundingClientRect();
    tirer(cheddar, {
      prendre: (v, de) => { tenue = prise(de[0] - bord().left); tenue.de = de[1]; tenue.but = 0; },
      bouger: v => { tenue.but = borner(v.clientY - tenue.de + C * .12, 0, C * .95); fromage(); },
      lacher: () => { const { x, d, bout: y } = tenue; tenue.but = null; if (d > C * .12) tomber(x, y + d); fromage(); },
      toucher: v => goutter(v.detail ? v.clientX - bord().left : undefined, .5),
    });

    /* Les tenders : trois billes liées chacun, qui se poussent sans jamais se traverser, sans ressortir par le
       cheddar ; leur sol est le vrai bord du papier */
    const RAPPORT = [192 / 513, 186 / 488, 195 / 575]; let corps = [], gouttes = [], T = 0, r = 0, calmeDepuis = 0, tenu = null;
    const plancher = x => sol + profil[Math.floor(borner(x / L, 0, .999) * profil.length)] * F - ouvert(x) * F * MONTE; let profil = [0];
    function semer() {
      T = borner(L * .19, 158, 280); r = T * .152; const n = borner(Math.round(L / T * 2.3), 6, 13); tas.replaceChildren(); gouttes = [];
      corps = Array.from({ length: n }, (_, i) => {
        const e = document.createElement('i'), a = hasard(-.5, .5), x = T * .6 + (L - T * 1.2) * ((i * .618 + .1) % 1), y = C * .3 - i * T * .42; e.className = 'tender'; e.style.cssText = `width:${T}px;height:${T * RAPPORT[i % 3]}px;background-image:url(${src(`tender${i % 3}`)})`; tas.append(e);
        return { e, b: [-1, 0, 1].map(k => { const X = x + Math.cos(a) * k * T * .3, Y = y + Math.sin(a) * k * T * .3; return { x: X, y: Y, X, Y }; }) };
      });
    }
    function lier(a, b, d) { const x = b.x - a.x, y = b.y - a.y, l = Math.hypot(x, y) || 1, k = (l - d) / l / 2; a.x += x * k; a.y += y * k; b.x -= x * k; b.y -= y * k; }
    function pousser(h) {
      let vif = 0;
      for (const { b } of corps) for (const q of b) { let x = (q.x - q.X) * .996, y = (q.y - q.Y) * .996; const v = Math.hypot(x, y), m = r * .8; if (v > m) { x *= m / v; y *= m / v; } vif = Math.max(vif, v); q.X = q.x; q.Y = q.y; q.x += x; q.y += y + 2500 * h * h; }
      if (tenu) { const q = tenu.bille, k = .22; q.x += (tenu.x - q.x) * k; q.y += (tenu.y - q.y) * k; q.X += (q.x - q.X) * .5; q.Y += (q.y - q.Y) * .5; }
      for (let n = 0; n < 9; n++) {
        for (const { b } of corps) { lier(b[0], b[1], T * .3); lier(b[1], b[2], T * .3); lier(b[0], b[2], T * .6); }
        for (let i = 0; i < corps.length; i++) for (let j = i + 1; j < corps.length; j++) for (const a of corps[i].b) for (const c of corps[j].b) { const x = c.x - a.x, y = c.y - a.y, d = x * x + y * y; if (d >= 4 * r * r || !d) continue; const l = Math.sqrt(d), k = (2 * r - l) / l / 2; a.x -= x * k; a.y -= y * k; c.x += x * k; c.y += y * k; if (!n) for (const q of [a, c]) { q.X += (q.x - q.X) * .06; q.Y += (q.y - q.Y) * .06; } }
        for (const { b } of corps) for (const q of b) { q.x = borner(q.x, r * 1.25, L - r * 1.25); if (q.Y >= C * .34) q.y = Math.max(q.y, C * .34); const bas = plancher(q.x) - r; if (q.y > bas) { q.y = bas; if (!n) { q.X += (q.x - q.X) * .22; q.Y = q.y; } } }
      }
      return vif;
    }
    const placer = () => { for (const c of corps) { const [a, m, z] = c.b; c.a = Math.atan2(z.y - a.y, z.x - a.x); c.e.style.transform = `translate3d(${((a.x + m.x + z.x) / 3 - T / 2).toFixed(1)}px,${((a.y + m.y + z.y) / 3 - c.e.offsetHeight / 2).toFixed(1)}px,0) rotate(${c.a.toFixed(4)}rad)`; } };
    const bousculer = boucle(tas, dt => {
      let vif = 0; const n = Math.max(1, Math.round(dt * 120)); for (let i = 0; i < n; i++) vif = pousser(1 / 120); placer(); pleuvoir(dt);
      calmeDepuis = vif > .16 || tenu || gouttes.length ? 0 : calmeDepuis + dt; return calmeDepuis < .5;
    });
    const remuer = () => { calmeDepuis = 0; bousculer(); };
    const elan = (x, y, force, portee) => { for (const { b } of corps) for (const q of b) { const dx = q.x - x, dy = q.y - y, d = Math.hypot(dx, dy) || 1; if (d > portee) continue; const k = force * (1 - d / portee); q.X -= dx / d * k; q.Y -= (dy / d - .9) * k; } remuer(); };

    /* La goutte tombe ; sur un tender, elle laisse sa tranche fondue, qui roule avec lui */
    function tomber(x, y) { if (calme) return; const e = Object.assign(new Image(), { src: src('goutte'), alt: '', draggable: false, className: 'goutte' }); tas.append(e); gouttes.push({ e, x, y, v: 60 }); remuer(); }
    function pleuvoir(dt) {
      for (let i = gouttes.length; i--;) {
        const g = gouttes[i]; g.v += 2100 * dt; g.y += g.v * dt; g.e.style.transform = `translate3d(${g.x - 8}px,${g.y - 38}px,0) scale(1,${Math.min(1.35, .8 + g.v / 1800)})`; const touche = corps.find(({ b }) => b.some(q => Math.hypot(q.x - g.x, q.y - g.y) < r * 1.05)), parterre = g.y > plancher(borner(g.x, 0, L)) + 8;
        if (!touche && !parterre) continue; gouttes.splice(i, 1); g.e.remove(); if (touche) { napper(touche, g.x); elan(g.x, g.y - r, r * .16, r * 3); }
      }
    }
    function napper(c, x) {
      c.e.replaceChildren(); const t = new Image(), m = c.b[1], envers = Math.cos(c.a) < 0, u = borner(((x - m.x) * Math.cos(c.a)) / T, -.2, .2); t.src = src('tranche'); t.alt = ''; t.draggable = false; t.style.cssText = `left:${50 + u * 100}%;${envers ? 'bottom' : 'top'}:-6%;--t:${envers ? 180 : 0}deg`; c.e.append(t);
      t.animate([{ scale: '.1 .5', translate: '-50% -30%' }, { scale: '1.12 .8', translate: '-50% 4%', offset: .5 }, { scale: '1 1', translate: '-50% 0' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.3,1)' });
    }
    const lieu = v => { const b = bord(); return [v.clientX - b.left, v.clientY - b.top]; }, proche = (x, y) => corps.flatMap(c => c.b).reduce((a, q) => Math.hypot(q.x - x, q.y - y) < Math.hypot(a.x - x, a.y - y) ? q : a);
    tirer(tas, { prendre: (_, de) => { const b = bord(), [x, y] = [de[0] - b.left, de[1] - b.top]; tenu = { bille: proche(x, y), x, y }; remuer(); }, bouger: v => { [tenu.x, tenu.y] = lieu(v); }, lacher: () => { tenu = null; }, toucher: v => { const [x, y] = v.detail ? lieu(v) : [L * hasard(.2, .8), sol]; elan(x, y + r, r * .62, T * 1.5); } });
    tas.addEventListener('pointermove', v => { if (tenu || v.pointerType !== 'mouse') return; const [x, y] = lieu(v), fx = borner(v.movementX, -26, 26), fy = borner(v.movementY, -26, 26); let t = false; for (const { b } of corps) for (const q of b) if (Math.hypot(q.x - x, q.y - y) < r * 1.2) { q.X -= fx * .1; q.Y -= fy * .1; t = true; } if (t) remuer(); });

    /* Le papier : deux vraies feuilles l'une sur l'autre. La déchirure suit le doigt ; dessous, le mur de tags et
       le burger */
    const MONTE = .95, BAISSE = .45, MURAL = [[0, -.36, -.12, .56, -.09], [2, -.7, .3, .32, .05], [1, .36, .24, .44, .06], [3, .76, -.2, .44, -.08]], POCHE = [[4, -.5, -.18, .3, -.1], [4, .52, .2, .22, .14]], ECART = .5, envie = .2; let gp, dessous, feuilles, X = 0, but = 0, vX = 0, dechire = false;
    const ouvert = x => doux(borner((X * L - x) / (L * .55)));
    function dechirer() {
      const f = finesse(), pas = 2, y0 = F * MONTE; gp.clearRect(0, 0, L, F * 3.2);
      for (let x = 0; x < L; x += pas) {
        const o = ouvert(x + pas / 2), h = y0 - o * F * MONTE, b = y0 + F * ECART + o * F * BAISSE;
        if (o > 0) gp.drawImage(dessous, x * f, (h + F * .5) * f, pas * f, (b - h) * f, x, h + F * .5, pas + .5, b - h);
        gp.drawImage(feuilles[1], x * f, 0, pas * f, F * f, x, b, pas + .5, F); gp.drawImage(feuilles[0], x * f, 0, pas * f, F * f, x, h, pas + .5, F);
      }
    }
    const ouvrir = boucle(papier, dt => { vX += ((but - X) * 120 - vX * 17) * dt; X += vX * dt; const bouge = Math.abs(but - X) > .001 || Math.abs(vX) > .004; if (!bouge) { X = but; vX = 0; } dechirer(); remuer(); return bouge; });
    const viser = v => { but = v; if (calme) { X = v; dechirer(); } else ouvrir(); }, tout = oui => { dechire = oui; viser(oui ? 1.6 : envie); };
    let depuis = 0; tirer(papier, { prendre: (_, de) => { depuis = X - (de[0] - bord().left) / L; if (!dechire) depuis = Math.max(.12, Math.min(depuis, .3)); }, bouger: v => viser(borner((v.clientX - bord().left) / L + depuis, 0, 1.6)), lacher: () => tout(but > (dechire ? 1.35 : .6)), toucher: () => tout(!dechire) });

    /* Les mesures, une fois par largeur */
    function mesurer() {
      const l = scene.clientWidth; if (l === L) return; L = l; const s = getComputedStyle(scene), px = n => { const e = document.createElement('i'); e.style.cssText = `position:absolute;height:${s.getPropertyValue(n)}`; scene.append(e); const h = e.offsetHeight; e.remove(); return h; }; [C, F, sol] = ['--cheddar', '--feuille', '--sol'].map(px);
      nappe = derouler(bande, C); feuilles = [derouler(feuille, F), derouler(feuille, F, .43)]; gc = tailler(cheddar.firstChild, L, C * 2); gp = tailler(papier.firstChild, L, F * 3.2);
      // le bord du papier est relevé dans son image : les tenders s'y posent vraiment
      profil = relever();
      // ce que cache le papier, peint d'avance ; MURAL : [tag, place dans la moitié gauche (moins) ou droite, hauteur
      // du milieu, taille, angle], POCHE au téléphone
      dessous = document.createElement('canvas'); const d = tailler(dessous, L, F * 3.2), B = F * 1.02, lb = B * burger.width / burger.height, S = (L - lb) / 2, m = F * (MONTE + .54); d.fillStyle = '#120a0e'; d.fillRect(0, 0, L, F * 3.2); for (const [i, x, y, h, t] of S > 160 ? MURAL : POCHE) { const im = tags[i], k = Math.min(h * F / im.height, S * .8 / im.width); d.save(); d.translate(x < 0 ? S * -x : L - S * (1 - x), m + y * F); d.rotate(t); d.drawImage(im, -im.width * k / 2, -im.height * k / 2, im.width * k, im.height * k); d.restore(); } d.drawImage(burger, L / 2 - lb / 2, m - B / 2, lb, B);
      semer(); X = but = dechire ? 1.6 : envie; fondre(); dechirer(); if (calme) { for (let i = 0; i < 900; i++) pousser(1 / 120); } placer(); remuer();
    }
    mesurer(); addEventListener('resize', mesurer);
    let vue = false; new IntersectionObserver(([e]) => { vue = e.isIntersecting; }).observe(cheddar); if (!calme) setInterval(() => { if (vue && !tenue?.but) goutter(); }, 2900);
  }

  /* ---------- Les pièces : leur rue. La bande vit sa vie, on la touche et elle réagit ; les autocollants se
     décollent ; la fourchette crie ---------- */
  // Tout est en parts de l'image de la rue, comme sur leur site. GENS : [qui, x et y de
  // son repère, hauteur, miroir] ; le repère : ses coudes ou ses pieds. L'ordre dit qui passe devant.
  const POSES = { croque: [5, 409 / 507, .4988, .9014], frites: [7, 434 / 501, .5461, .8942], assis: [4, 533 / 663, .4953, .9879], boit: [4, 371 / 447, .5067, .9038], guette: [4, 462 / 619, .4978, .8546], adosse: [6, 522 / 673, .408, .9881], livreur: [6, 611 / 675, .5221, .9881], livraison: [8, 780 / 640, .241, .9828] };
  const RUES = {
    ordi: { image: 'rue', rapport: 2688 / 1512, burger: [.4985, .77, .172], gens: [['frites', .2145, .332, .168, true], ['guette', .781, .332, .132], ['croque', .374, .769, .222], ['boit', .623, .769, .215], ['adosse', .732, .93, .29], ['assis', .29, .955, .232]], colles: [['des-bangers.svg', 'Des bangers', .5, .235, .27, -2], ['indecis.svg', 'L’indécis', .5, .828, .2, 1.5]] },
    tel: { image: 'rue-tel', rapport: 1080 / 1920, burger: [.5, .742, .34], gens: [['croque', .225, .742, .155], ['frites', .785, .742, .155], ['adosse', .61, .945, .163], ['assis', .21, .95, .15]], colles: [['des-bangers.svg', 'Des bangers', .5, .235, .76, -2], ['indecis.svg', 'L’indécis', .5, .43, .5, 2.5]] },
  };
  // Ce que fait chacun quand on le touche : [pose, secondes]
  const GESTES = {
    croque: [[1, .17], [2, .36], [3, .6], [4, 1.7]], frites: [[1, .35], [2, .5], [3, .55], [4, 1.1], [5, .42], [6, .42]], boit: [[1, .12], [2, .12], [3, 1.3], [2, .1], [1, .1]],
    guette: [[1, .3], [2, .8], [3, .8], [2, .6], [3, .8], [1, .12]], assis: [[1, .75], [2, .8], [3, 1.4], [2, .12], [1, .2]],
  };
  // Le burger de leur clip, étage par étage (images/burger/) : [gauche, haut ouvert, large], et son haut une fois fermé
  const ETAGES = [[286, 0, 1160, 0], [242, 492, 1236, 296], [363, 833, 1004, 418], [306, 1139, 1121, 493], [251, 1508, 1233, 534], [292, 1864, 1148, 632], [292, 2231, 1148, 760], [240, 2611, 1252, 812], [246, 2958, 1241, 945], [291, 3299, 1150, 974]], DEVANT = [40, 41, 42, 34, 32, 30, 28, 26, 24, 22];

  const pieces = ({ R, src, img }) => `<div class="rue"><i class="rue__bord rue__bord--haut" style="background-image:url(${src('m1')})"></i><div class="rue__scene"></div><i class="rue__bord rue__bord--bas" style="background-image:url(${src('m0')})"></i></div>
    <button class="appel" type="button" aria-label="Secouer la fourchette"><b>Commander</b><span class="appel__rond" aria-hidden="true"><svg viewBox="0 0 84 84"><path id="tour-hashtag" d="M42 42m-33 0a33 33 0 1 1 66 0a33 33 0 1 1-66 0" fill="none" stroke="none"/><text textLength="204"><textPath href="#tour-hashtag" textLength="204">ONLY YOU MATTER • </textPath></text></svg><strong>#</strong></span>
    <span class="appel__fourche">${img('goutte', 'class="appel__goutte"').repeat(2)}<img class="appel__image" src="${R}images/boutons/fourchette.webp" width="900" height="149" alt="" draggable="false"><i class="appel__cri" style="--cri:url(${src('cri')})"></i></span></button>`;

  function vivrePieces(section, { R, src, calme }) {
    const rue = section.querySelector('.rue'), scene = rue.querySelector('.rue__scene'), etroit = matchMedia('(max-width:760px)'); let plan, gens = {}, tournee = -1, passages = 0, livre = false;

    /* Un personnage : ses poses côte à côte, une seule se voit, calée sur son repère */
    function personnage(qui, x, y, haut, miroir, genre = 'button') {
      const [n, l, axe, base] = POSES[qui], e = document.createElement(genre), w = haut * l / plan.rapport; e.className = 'gars'; e.style.cssText = `left:${(x - axe * w) * 100}%;top:${(y - base * haut) * 100}%;width:${w * 100}%;height:${haut * 100}%;transform-origin:${axe * 100}% ${base * 100}%;background:url(${src(qui)}) 0 0/${n * 100}% 100%${miroir ? ';scale:-1 1' : ''}`; if (genre === 'button') { e.type = 'button'; e.setAttribute('aria-label', 'Faire réagir la bande'); } else e.setAttribute('aria-hidden', 'true');
      const g = { e, qui, x, n, suite: [], reste: 0, montrer(k) { e.style.backgroundPosition = `${k / (n - 1) * 100}% 0`; g.pose = k; } }; g.montrer(0); return g;
    }
    const sauter = g => { if (!calme) g.e.animate([{ transform: 'none' }, { transform: 'scale(1.06,.9)', offset: .22 }, { transform: 'translateY(-5%) scale(.97,1.05)', offset: .5 }, { transform: 'scale(1.03,.97)', offset: .8 }, { transform: 'none' }], { duration: 430, easing: 'ease-out' }); };
    const agir = g => { if (!GESTES[g.qui] || g.suite.length || g.pose) return; g.suite = [...GESTES[g.qui]]; g.reste = 0; battre(); };

    /* La livraison : le livreur arrive, donne le sac, les poings se collent, il repart. Jusqu'à quelle seconde, et
       quelle pose ; -1, chacun a son dessin (dès qu'ils se touchent, ils sont dans la même image) */
    const DUO = [[1.95, -1], [2.3, 0], [2.75, 1], [3.3, 2], [3.62, 3], [3.68, 4], [4.02, 5], [4.09, 6], [4.7, 7]], LIVRE = [[4.7, 1], [6, 4], [7.4, 0]], RECOIT = [[1.4, 0], [4.7, 1], [6.1, 4], [7.4, 5]], lire = (cles, t, sinon) => (cles.find(c => t < c[0]) ?? [0, sinon])[1]; let route, taille, duo, livreur, eclats;
    const livrer = () => { if (tournee >= 0) return; livre = true; if (calme) { gens.adosse.montrer(gens.adosse.pose ? 0 : 5); return; } tournee = 0; battre(); };
    function rouler(dt) {
      tournee += dt * (tournee > 3.56 && tournee < 3.88 ? .35 : 1); const t = tournee, k = lire(DUO, t, -1), i = Math.max(1, route.findIndex(c => c[0] > t)), [a, b] = t >= route.at(-1)[0] ? [route.at(-1), route.at(-1)] : [route[i - 1], route[i]], u = a === b ? 0 : (t - a[0]) / (b[0] - a[0]), x = a[1] + (b[1] - a[1]) * (i === 1 ? 1 - (1 - u) ** 2 : u * u), roule = a[1] !== b[1];
      livreur.montrer(lire(LIVRE, t, 0)); livreur.e.style.visibility = k >= 0 || t > 6.6 ? 'hidden' : 'visible'; livreur.e.style.transform = `translate3d(${(x * scene.clientWidth).toFixed(1)}px,${roule ? (Math.sin(x * 90) * 1.4).toFixed(1) : 0}px,0) rotate(${roule ? (Math.sin(x * 60) * .8).toFixed(2) : 0}deg)`;
      duo.e.style.visibility = k >= 0 ? 'visible' : 'hidden'; gens.adosse.e.style.visibility = k >= 0 ? 'hidden' : 'visible'; if (k >= 0) duo.montrer(k); gens.adosse.montrer(lire(RECOIT, t, 4)); feter(t - 4);
      if (t > 7.4) { tournee = -1; gens.adosse.montrer(0); }
    }
    function feter(v) { eclats.forEach((c, k) => { const la = v > 0 && v < 1.1; c.style.visibility = la ? 'visible' : 'hidden'; if (!la) return; const f = 1 - Math.exp(-v * 5); c.style.transform = `translate3d(${(c.dx * f * scene.clientHeight).toFixed(1)}px,${((c.dy * f + .5 * taille * v * v) * scene.clientHeight).toFixed(1)}px,0) rotate(${c.dr * v}deg) scale(${1 - borner((v - .8) / .3)})`; }); }

    // Ils tiennent chacun leur geste ; entre deux, l'un d'eux en fait un tout seul
    let ennui = 1.4; const battre = boucle(rue, dt => {
      for (const g of Object.values(gens)) if (g.suite.length || g.pose && g.qui !== 'adosse') { g.reste -= dt; if (g.reste > 0) continue; const s = g.suite.shift(); if (s) { g.montrer(s[0]); g.reste = s[1]; } else g.montrer(0); }
      if (tournee >= 0) rouler(dt); else if (!livre && !calme && (passages += dt) > 2.2) livrer();
      if (!calme && (ennui -= dt) < 0) { ennui = hasard(1.6, 3.4); const l = Object.values(gens).filter(g => GESTES[g.qui] && !g.pose); if (l.length) agir(l[Math.floor(Math.random() * l.length)]); }
      return !calme || Object.values(gens).some(g => g.suite.length || g.pose && g.qui !== 'adosse');
    });

    /* Un autocollant : le coin qu'on tire se replie sur son dos de papier, il suit la main, et se recolle où on le
       pose */
    async function coller([fichier, nom, x, y, l, penche]) {
      const e = document.createElement('button'), toile = document.createElement('canvas'), ici = plan, im = await charger(src(fichier)), M = .2; if (ici !== plan) return; e.type = 'button'; e.className = 'colle'; e.setAttribute('aria-label', `Décoller « ${nom} »`); e.append(toile); scene.append(e);
      const W = l * scene.clientWidth, H = W * im.height / im.width, m = H * M, g = tailler(toile, W + 2 * m, H + 2 * m), dos = document.createElement('canvas'), gd = tailler(dos, W, H); gd.drawImage(im, 0, 0, W, H); gd.globalCompositeOperation = 'source-in'; gd.fillStyle = '#f7e6ee'; gd.fillRect(0, 0, W, H);
      e.style.cssText = `left:${x * 100}%;top:${y * 100}%;width:${W}px;height:${H}px`; toile.style.cssText = `inset:${-m}px;width:${W + 2 * m}px;height:${H + 2 * m}px`;
      let pli = 0, but = 0, v = 0, D = [1, 0], P = { x: 0, y: 0 }, C = { x: 0, y: 0 }, de = null, incline = 0;
      const demi = (f, dedans) => { g.beginPath(); const [a, b] = D, k = W * 2, ox = a * f, oy = b * f; g.moveTo(ox - b * k, oy + a * k); g.lineTo(ox + b * k, oy - a * k); g.lineTo(ox + b * k + a * k * dedans, oy - a * k + b * k * dedans); g.lineTo(ox - b * k + a * k * dedans, oy + a * k + b * k * dedans); g.clip(); };
      function dessiner() {
        g.clearRect(0, 0, W + 2 * m, H + 2 * m); g.save(); g.translate(m + W / 2, m + H / 2); const s = (Math.abs(D[0]) * W + Math.abs(D[1]) * H) / 2, f = -s + pli * s * .68;
        g.save(); demi(f, 1); g.drawImage(im, -W / 2, -H / 2, W, H); g.restore();
        if (pli > .01) { const [a, b] = D; g.save(); demi(f, 1); g.transform(1 - 2 * a * a, -2 * a * b, -2 * a * b, 1 - 2 * b * b, 2 * f * a, 2 * f * b); g.drawImage(dos, -W / 2, -H / 2, W, H); g.restore(); }
        g.restore();
      }
      const poser = () => { e.style.transform = `translate(-50%,-50%) translate3d(${P.x.toFixed(1)}px,${P.y.toFixed(1)}px,0) rotate(${(penche + incline).toFixed(2)}deg) scale(${1 + borner(pli) * .05})`; };
      const animer = boucle(e, dt => {
        v += ((but - pli) * 260 - v * 20) * dt; pli = Math.max(0, pli + v * dt); const k = 1 - Math.exp(-20 * dt), dx = (C.x - P.x) * k; P.x += dx; P.y += (C.y - P.y) * k; incline += (borner(dx * .5, -9, 9) - incline) * k; dessiner(); poser();
        const fini = !de && Math.abs(but - pli) < .002 && Math.abs(v) < .01 && Math.hypot(C.x - P.x, C.y - P.y) < .3 && Math.abs(incline) < .05; if (fini) e.classList.remove('est-leve'); return !fini;
      });
      const lever = (cx, cy) => { const b = e.getBoundingClientRect(), a = cx < b.left + b.width / 2 ? 1 : -1, h = cy < b.top + b.height / 2 ? .8 : -.8, n = Math.hypot(a, h); D = [a / n, h / n]; e.classList.add('est-leve'); but = 1; animer(); };
      tirer(e, {
        prendre: (_, d) => { de = [d[0] - C.x, d[1] - C.y]; lever(...d); }, lacher: () => { de = null; but = 0; animer(); }, toucher: t => { const b = e.getBoundingClientRect(); lever(t.detail ? t.clientX : b.right, t.detail ? t.clientY : b.top); setTimeout(() => { if (!de) { but = 0; animer(); } }, 620); },
        bouger: t => { const X = x * scene.clientWidth, Y = y * scene.clientHeight, vue = rue.getBoundingClientRect(), s = scene.getBoundingClientRect(), g0 = vue.left - s.left; C = { x: borner(t.clientX - de[0], g0 + W / 2 + 8 - X, g0 + vue.width - W / 2 - 8 - X), y: borner(t.clientY - de[1], H * .6 + s.height * .06 - Y, s.height * .93 - H / 2 - Y) }; animer(); },
      });
      dessiner(); poser();
    }

    /* La rue se monte pour son format, et se remonte si l'écran bascule */
    function monter() {
      plan = { ...RUES[etroit.matches ? 'tel' : 'ordi'] }; gens = {}; tournee = -1; const [bx, by, bl] = plan.burger; rue.classList.toggle('rue--tel', etroit.matches);
      scene.innerHTML = `<img class="rue__fond" src="${src(plan.image)}" alt="" draggable="false"><button class="etages" type="button" aria-label="Ouvrir le burger" aria-pressed="false" style="left:${bx * 100}%;bottom:${(1 - by) * 100}%;width:${bl * 100}%">${ETAGES.map(([g, o, l, f], i) => `<img src="${R}images/burger/${i}.webp" alt="" draggable="false" style="--g:${g - 240};--l:${l};--o:${o};--f:${f};z-index:${DEVANT[i]}">`).join('')}</button>`;
      const burger = scene.querySelector('.etages'); burger.onclick = () => { burger.setAttribute('aria-pressed', burger.classList.toggle('est-ouvert')); for (const q of ['guette', 'frites', 'croque']) if (gens[q]) agir(gens[q]); };
      for (const [qui, ...ou] of plan.gens) { const g = gens[qui] = personnage(qui, ...ou); g.e.onclick = () => { if (qui === 'adosse') livrer(); else { sauter(g); agir(g); } }; scene.append(g.e); }
      const [, ax, ay, grand] = plan.gens.find(g => g[0] === 'adosse'), haut = grand / .9703, large = haut * POSES.livraison[1] / plan.rapport, arret = ax + .4526 * large;
      livreur = personnage('livreur', 0, ay, grand * 1.024, false, 'i'); duo = personnage('livraison', ax, ay, haut, false, 'i'); livreur.e.style.visibility = duo.e.style.visibility = 'hidden'; gens.assis.e.before(livreur.e, duo.e); taille = grand; route = [[0, 1.25], [1.9, arret], [4.7, arret], [6.6, -.25]];
      eclats = Array.from({ length: 18 }, (_, k) => { const c = document.createElement('i'), a = k * 2.4, f = hasard(.1, .22) * haut / .3; c.className = 'eclat'; c.style.cssText = `left:${(ax + .255 * large) * 100}%;top:${(ay - .545 * haut) * 100}%`; Object.assign(c, { dx: Math.cos(a) * f * .7, dy: Math.sin(a) * f - .05, dr: hasard(-700, 700) }); return c; }); scene.append(...eclats);
      plan.colles.forEach(coller); battre();
    }
    monter(); let L = innerWidth; addEventListener('resize', () => { if (innerWidth !== L) { L = innerWidth; monter(); } });

    // La fourchette : on la touche, elle se secoue, crie et goutte
    const appel = section.querySelector('.appel'); appel.addEventListener('click', () => { appel.classList.remove('est-secoue'); void appel.offsetWidth; appel.classList.add('est-secoue'); }); appel.querySelector('.appel__cri').addEventListener('animationend', () => appel.classList.remove('est-secoue'));
    new IntersectionObserver(([e]) => appel.classList.toggle('est-vue', e.isIntersecting)).observe(appel);
  }

  return { couleurs, matieres, pieces, vivre(section, aide) { vivreCouleurs(section, aide); vivreMatieres(section, aide); vivrePieces(section, aide); } };
})();
