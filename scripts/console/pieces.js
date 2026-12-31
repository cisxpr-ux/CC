// La matière de ses palettes (images de SEA, plan/design/inspirations/palettes-13), puis deux vraies pièces de Clément, à toucher dans la console : les canettes de chacun de ses sites (canettes/) et son burger en couches (SEA, sites/hashtag-bangers/couches), chaque étage détouré seul.
//   PIECES.matiere(e, gagner, teinter) · PIECES.boissons(e, gagner) · PIECES.burger(e, gagner) → { montrer, cacher, preparer }   e : la boîte de l'écran ; rien ne tourne quand elle ne se voit pas
const PIECES = (() => {
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Les canettes de chaque site, telles qu'elles y sont : leur décor, leur ouverture, leur police, toutes leurs boissons (Clément, 31/12/2026, 16 h 15). Une page par site (canettes/, montées par canettes/monter.mjs),
  // dessinée à la taille d'un vrai écran puis réduite d'un bloc ; une seule vit à la fois : en changer rend la carte graphique de l'autre, et rejoue son ouverture. Ses fichiers sont déjà là. Cachée, elle s'arrête.
  const SITES_CANETTES = [['hashtag', '#Bangers'], ['gusto', 'Gusto Pizz’'], ['cheznous', 'Chez Nous'], ['obg', 'OBG']];
  const boissons = (e, gagner) => {
    e.innerHTML = `<div class="can"><div class="can__sites">${SITES_CANETTES.map(([id, nom]) => `<button type="button" data-n="${id}" aria-label="${nom}"><img src="canettes/logos/${id}.webp" width="160" height="160" alt="" draggable="false"></button>`).join('')}</div></div>`;
    const boite = e.firstElementChild, boutons = [...boite.querySelectorAll('button')]; let site = SITES_CANETTES[0][0], cadre = null, vient = null, vu = false, avance = false;
    const large = () => { const l = boite.clientWidth, h = boite.clientHeight; return l > h * 1.25 ? 1180 : l < 420 ? 390 : 440; };   // la mise en page du site : ordinateur, ou téléphone
    const caler = c => { const r = boite.clientWidth / c.large; c.style.cssText = `width:${c.large}px;height:${boite.clientHeight / r}px;transform:scale(${r})`; c.contentDocument?.documentElement?.style.setProperty('--bande', `${60 / r}px`); };
    const cacher = c => { c.style.display = 'none'; };
    function charger() {
      vient?.remove(); const c = vient = Object.assign(document.createElement('iframe'), { title: `Les canettes de ${SITES_CANETTES.find(s => s[0] === site)[1]}`, large: large() }); c.src = `canettes/${site}/?e=${(boite.clientWidth / c.large).toFixed(3)}`; caler(c);
      c.onload = () => {
        const d = c.contentDocument; caler(c); d.addEventListener('pointerdown', gagner); d.addEventListener('wheel', ev => ev.preventDefault(), { passive: false });
        d.addEventListener('keydown', ev => { if (!/^(Escape|Arrow)/.test(ev.key)) return; ev.preventDefault(); document.dispatchEvent(new KeyboardEvent('keydown', { key: ev.key, bubbles: true, cancelable: true })); }, true);   // ses touches restent celles de la console
      }; boite.prepend(c);
    }
    addEventListener('message', ev => { if (ev.origin !== location.origin || ev.data !== 'canette-prete' || !vient || ev.source !== vient.contentWindow) return; cadre?.remove(); cadre = vient; vient = null; cadre.classList.add('est-la'); if (vu) cadre.contentWindow.jouer(); else cacher(cadre); });
    const dire = () => boutons.forEach(b => b.classList.toggle('est-pris', b.dataset.n === site));
    async function devancer() { if (avance || navigator.connection?.saveData) return; avance = true; const liste = await (await fetch('canettes/avance.json')).json(); for (const [id] of SITES_CANETTES) for (const f of id === site ? [] : liste[id]) { try { await (await fetch(`canettes/${f}`, { priority: 'low' })).arrayBuffer(); } catch { return; } } }
    boite.lastElementChild.onclick = ev => { const b = ev.target.closest('button'); if (!b || b.dataset.n === site) return; site = b.dataset.n; dire(); charger(); gagner(); }; dire();
    let dernier = 0; new ResizeObserver(() => { const l = boite.clientWidth; if (!l || l === dernier && !cadre) return; dernier = l; const c = vient ?? cadre; if (!c) return; if (c.large !== large()) charger(); else { const montree = c.style.display !== 'none'; caler(c); if (!montree) cacher(c); } }).observe(boite);
    const preparer = () => { if (!cadre && !vient) charger(); };
    return { preparer, montrer() { vu = true; preparer(); if (cadre) { cadre.style.display = ''; cadre.contentWindow.jouer(); } setTimeout(devancer, 2500); }, cacher() { vu = false; if (cadre) cacher(cadre); } };
  };
  // La matière : six nappes de satin épais, une par couleur de la palette, l'une sur l'autre comme les capsules des images. Le doigt les soulève et y laisse des ondes ; une palette choisie déferle depuis le point touché, puis teinte la console.
  //   En bas, la roue : une pile de six capsules par palette ; on la fait tourner, on en touche une. Sans personne, elle avance seule. teinter({ couleur, vif }) : les rubans du fond, le cadre
  const lire = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), clair = c => { const [r, v, b] = lire(c); return r * .3 + v * .59 + b * .11; }, franc = c => { const v = lire(c); return Math.max(...v) - Math.min(...v); };
  const TONS = PALETTES.map(p => ({ couleur: p.filter(c => clair(c) < .52).sort((a, b) => franc(b) - franc(a))[0], vif: p.filter(c => clair(c) > .55).sort((a, b) => franc(b) - franc(a))[0], nuit: [...p].sort((a, b) => clair(a) - clair(b))[0] }));
  const NAPPES = `precision highp float; varying vec2 u; uniform vec2 taille, doigt; uniform float t, px, leve; uniform vec3 c0[6], c1[6], c2[6], c3[6]; uniform vec4 mer[3], onde[6];
    float relief(vec2 p, float s, float n) {   /* les plis d'une nappe : ils suivent son bord, se serrent et s'ouvrent */
      float a = s * (17. + 7. * sin(p.x * 1.3 + n * 2.1 + t * .11)) + 2.4 * sin(p.x * 1.9 - t * .23 + n * 1.7) + 1.1 * sin(p.x * 3.7 + s * 6. + t * .17 + n);
      return (sin(a) + .28 * sin(a * 2. + p.x * 2.)) * smoothstep(0., .13, s) * .021;
    }
    void main() {
      vec2 p = vec2(u.x * taille.x / taille.y, u.y), g = vec2(0.);
      /* Le doigt : une bosse large ; ses ondes : des anneaux qui s'ouvrent et s'éteignent. h la hauteur, g sa pente */
      vec2 d = p - doigt; float e = exp(-dot(d, d) * 22.) * leve, h = e * .16; g -= d * 44. * h;
      for (int i = 0; i < 6; i++) { vec4 o = onde[i]; if (o.w <= 0.) continue; vec2 q = p - o.xy; float r = length(q) + .0001, x = r - o.z * .62, f = exp(-x * x * 90.) * o.w, w = x * 24.; h += f * cos(w) * .045; g += q / r * f * (-sin(w) * 24. - cos(w) * 180. * x) * .045 * .5; }
      /* Les palettes qui arrivent : un front ondulé, avec sa vague dessus */
      float k[3]; for (int i = 0; i < 3; i++) { vec2 q = p - mer[i].xy; float r = length(q) + .0001, a = atan(q.y, q.x), x = mer[i].z * (1. + .05 * sin(a * 5. + mer[i].z * 3.) + .03 * sin(a * 11. - t)) - r; k[i] = smoothstep(-px, px, x) * step(.001, mer[i].z); float f = exp(-(x - .045) * (x - .045) * 420.) * mer[i].w; h += f * .05; g += q / r * f * (x - .045) * 42. * .9; }
      vec3 o = vec3(0.); float reste = 1.; float avant = 1.;
      for (int i = 5; i >= 0; i--) {
        if (reste < .004) break; float n = float(i), x = p.x, bas = i == 0 ? 3. : 1.06 - n * .142;
        float a1 = x * 1.9 + t * .31 + n * 1.25, a2 = x * 4.1 - t * .43 + n * 2.3, bord = bas + .062 * sin(a1) + .026 * sin(a2) + (x - .8) * .05 + h * .75, pente = .118 * cos(a1) + .107 * cos(a2) + .05 + g.x * .75, norme = 1. / sqrt(1. + pente * pente), s = (bord - p.y) * norme;
        float la = i == 0 ? 1. : smoothstep(-px, px, s);
        if (la > 0.) {
          /* Le bord roule, épais ; dessous, les plis */
          float levre = clamp(1. - s / .052, 0., 1.), b = relief(p, s, n), bx = relief(p + vec2(.004, 0.), s + pente * norme * .004, n), by = relief(p + vec2(0., .004), s - norme * .004, n);
          vec3 N = normalize(vec3(-(bx - b) / .004 - g.x * 1.1 - pente * levre * 1.3, -(by - b) / .004 - g.y * 1.1 + levre * levre * 1.7, 1.));
          float jour = dot(N, normalize(vec3(-.42, .62, .72))), brille = pow(max(dot(N, normalize(vec3(-.3, .5, 1.5))), 0.), 46.), rase = pow(max(dot(N, normalize(vec3(.75, .25, .55))), 0.), 12.);
          COULEUR
          float dessous = i == 5 ? 1. : smoothstep(-.01, .15, avant);   /* la nappe de devant la couvre : elle s'assombrit là où elle passe dessous */
          float pose = clamp(jour, 0., 1.); vec3 m = pow(c, vec3(1. + .5 * (1. - pose))) * (.46 + .72 * pose) * mix(.5, 1., dessous) + mix(vec3(1.), c, .45) * (brille * .34 + rase * .1) * mix(.35, 1., dessous) + c * levre * .06; m = mix(m, .88 + (m - .88) * .35, step(vec3(.88), m));   /* le creux garde sa teinte, le clair ne brûle pas */
          o += reste * la * m; reste *= 1. - la;
        }
        avant = -s;
      }
      o += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 120.;
      gl_FragColor = vec4(o, 1.);
    }`.replace('COULEUR', `vec3 c; ${[0, 1, 2, 3, 4, 5].map(i => `${i ? 'else ' : ''}if (i == ${i}) c = mix(mix(mix(c0[${i}], c1[${i}], k[0]), c2[${i}], k[1]), c3[${i}], k[2]);`).join(' ')}`);
  let palette = 5; const suivreP = new Set();   // celle qu'on a choisie : l'affiche de « Les lettres » la porte aussi
  const matiere = (e, gagner, teinter) => {
    e.innerHTML = `<div class="mat"><canvas></canvas><div class="mat__roue">${PALETTES.map((p, i) => `<button type="button" data-n="${i}" aria-label="Palette ${i + 1}">${p.map((c, j) => `<i style="--n:${j};background:${c}"></i>`).join('')}</button>`).join('')}</div></div>`;
    const c = e.querySelector('canvas'), roue = e.querySelector('.mat__roue'), piles = [...roue.children], N = PALETTES.length, gl = c.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' }), plat = p => PALETTES[p].flatMap(lire);
    const mers = [], ondes = [], bosse = { x: .8, y: .6, vx: 0, vy: 0, h: 0, vh: 0 }; let u = null, L = 1, H = 1, T = 20, n = 0, avant = 0, but = { x: .8, y: .6 }, touche = false, repos = 0, tour = palette, vers = palette, base = plat(palette), derniere = 0, dessine = -1;
    const mesurer = () => { const f = Math.min(devicePixelRatio, 1.5); L = c.clientWidth || 1; H = c.clientHeight || 1; c.width = Math.round(L * f); c.height = Math.round(H * f); gl?.viewport(0, 0, c.width, c.height); dessine = -1; };
    function preparer() {
      if (u || !gl) return; const piece = (type, texte) => { const s = gl.createShader(type); gl.shaderSource(s, texte); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s)); return s; }, p = gl.createProgram(); gl.attachShader(p, piece(gl.VERTEX_SHADER, 'attribute vec2 a; varying vec2 u; void main() { u = a * .5 + .5; gl_Position = vec4(a, 0., 1.); }')); gl.attachShader(p, piece(gl.FRAGMENT_SHADER, NAPPES)); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); u = Object.fromEntries(['taille', 'doigt', 't', 'px', 'leve', 'c0', 'c1', 'c2', 'c3', 'mer', 'onde'].map(k => [k, gl.getUniformLocation(p, k)]));
      mesurer(); dessiner();   // une image d'avance : la carte graphique est prête
    }
    function dessiner() {
      if (!u) return; const m = new Float32Array(12), o = new Float32Array(24); mers.forEach((w, i) => m.set([w.x, w.y, w.r, w.f], i * 4)); ondes.forEach((w, i) => o.set([w.x, w.y, w.a, w.f], i * 4));
      gl.uniform2f(u.taille, c.width, c.height); gl.uniform2f(u.doigt, bosse.x, bosse.y); gl.uniform1f(u.t, T); gl.uniform1f(u.px, 1.1 / c.height); gl.uniform1f(u.leve, bosse.h); gl.uniform3fv(u.c0, base); [u.c1, u.c2, u.c3].forEach((k, i) => gl.uniform3fv(k, mers[i]?.teintes ?? base)); gl.uniform4fv(u.mer, m); gl.uniform4fv(u.onde, o); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    const onde = (x, y, f) => { ondes.unshift({ x, y, a: 0, f0: f, f }); ondes.length = Math.min(6, ondes.length); };
    function choisir(p, x, y) {
      p = (p % N + N) % N; const pas = ((p - vers) % N + N + N / 2) % N - N / 2; vers += Math.round(pas); if (p === palette) return; palette = p; teinter(TONS[p]); suivreP.forEach(f => f());
      if (calme) { base = plat(p); mers.length = 0; dessiner(); ranger(vers); return; } if (mers.length === 3) base = mers.shift().teintes; mers.push({ x, y, r: .001, v: .5, f: 1, teintes: plat(p) }); onde(x, y, 1);
    }
    // La roue : celle du milieu est grande et ouverte ; les autres s'éloignent, plus petites
    function ranger(t) { piles.forEach((b, i) => { const d = ((i - t) % N + N * 1.5) % N - N / 2, a = Math.abs(d), pres = Math.max(0, 1 - a), loin = Math.sign(d) * (Math.min(a, 1) * 6.1 + Math.max(0, a - 1) * 4.3); b.style.transform = `translate(${loin.toFixed(3)}em,0) scale(${(.6 + .4 * pres).toFixed(3)})`; b.style.setProperty('--o', (.62 + .3 * pres).toFixed(3)); b.style.visibility = a > 4.6 ? 'hidden' : ''; b.style.zIndex = 10 - Math.round(a); }); }
    function battre(t) {
      n = requestAnimationFrame(battre); const dt = Math.min(.034, (t - avant) / 1000 || .016); avant = t; T += dt; repos += dt; const seul = repos > 5;
      if (seul) { but = { x: L / H * (.5 + .36 * Math.sin(T * .7)), y: .62 + .24 * Math.sin(T * 1.13) }; if (T - derniere > 3.6) { derniere = T; const [x, y] = [bosse.x, bosse.y]; choisir(palette + 1, x, y); } }
      for (let q = 0; q < 2; q++) { const p = dt / 2; bosse.vx += ((but.x - bosse.x) * 120 - bosse.vx * 15) * p; bosse.vy += ((but.y - bosse.y) * 120 - bosse.vy * 15) * p; bosse.x += bosse.vx * p; bosse.y += bosse.vy * p; const k = touche ? -1.15 : seul || repos < 1.6 ? .8 : 0; bosse.vh += ((k - bosse.h) * 90 - bosse.vh * 9) * p; bosse.h += bosse.vh * p; }
      for (let i = ondes.length - 1; i >= 0; i--) { const o = ondes[i]; o.a += dt; o.f = o.f0 * Math.exp(-o.a * 1.5) * Math.min(1, o.a * 9); if (o.a > 3) ondes.splice(i, 1); }
      const loin = L / H + 1.1; for (const m of mers) { m.v += dt * 1.9; m.r += m.v * dt; m.f = Math.max(0, 1 - Math.max(0, m.r - loin * .8) * 3); } while (mers.length && mers[0].r > loin * 1.25) base = mers.shift().teintes;
      if (!prise) { tour += (vers - tour) * (1 - Math.exp(-9 * dt)); if (Math.abs(vers - tour) < .001) tour = vers; } if (tour !== dessine) { dessine = tour; ranger(tour); } dessiner();
    }
    // Le doigt appuie : la nappe se creuse ; il passe : elle se soulève derrière lui
    const ou = ev => ({ x: ev.offsetX / H, y: 1 - ev.offsetY / H }); let trace = but;
    c.addEventListener('pointerdown', ev => { but = trace = ou(ev); touche = true; repos = 0; c.setPointerCapture(ev.pointerId); onde(but.x, but.y, 1); gagner(); });
    c.addEventListener('pointermove', ev => { if (!touche && ev.pointerType !== 'mouse') return; but = ou(ev); repos = 0; if (Math.hypot(but.x - trace.x, but.y - trace.y) > .13) { onde(but.x, but.y, touche ? .7 : .4); trace = but; } }); for (const g of ['pointerup', 'pointercancel']) c.addEventListener(g, () => { if (touche) onde(but.x, but.y, .8); touche = false; });
    // Tourner la roue, ou toucher une pile : sa palette part de là
    let prise = null; const centre = b => { const r = c.getBoundingClientRect(), q = b.getBoundingClientRect(); return [(q.left + q.width / 2 - r.left) / r.height, 1 - (q.top + q.height / 2 - r.top) / r.height]; };
    roue.addEventListener('pointerdown', ev => { prise = { x: ev.clientX, de: tour, bouge: 0, b: ev.target.closest('button') }; repos = 0; roue.setPointerCapture(ev.pointerId); });
    roue.addEventListener('pointermove', ev => { if (!prise) return; repos = 0; const d = (prise.x - ev.clientX) / (parseFloat(getComputedStyle(roue).fontSize) * 5); prise.bouge = Math.max(prise.bouge, Math.abs(d)); tour = prise.de + d; });
    for (const g of ['pointerup', 'pointercancel']) roue.addEventListener(g, () => { if (!prise) return; const b = prise.bouge < .12 ? prise.b : null, v = b ? +b.dataset.n : Math.round(tour); if (!b) vers = Math.round(tour); prise = null; const x = b ?? piles[(v % N + N) % N]; choisir(v, ...centre(x)); gagner(); });
    roue.addEventListener('click', ev => { if (ev.detail) return; const b = ev.target.closest('button'); repos = 0; if (b) { choisir(+b.dataset.n, ...centre(b)); gagner(); } });   // au clavier
    new ResizeObserver(() => { mesurer(); dessiner(); }).observe(c); ranger(tour); if (!gl) c.style.background = `linear-gradient(${PALETTES[palette].join(',')})`;
    return { preparer, montrer() { preparer(); teinter(TONS[palette]); repos = 4; derniere = T; if (calme) { dessiner(); return; } if (!n) { avant = performance.now(); n = requestAnimationFrame(battre); } }, cacher() { cancelAnimationFrame(n); n = 0; touche = false; } };
  };
  // Le burger : COUCHES, [gauche, haut, large, haute] une fois ouvert ; FERME, leur haut une fois monté ; RANG, laquelle passe devant. On tire vers le haut ou on touche : il s'ouvre, chaque étage avec son ressort.
  const COUCHES = [[286, 0, 1160, 478], [242, 492, 1236, 327], [363, 833, 1004, 292], [306, 1139, 1121, 355], [251, 1508, 1233, 342], [292, 1864, 1148, 353], [292, 2231, 1148, 367], [240, 2611, 1252, 333], [246, 2958, 1241, 327], [291, 3299, 1150, 372]], FERME = [0, 296, 418, 493, 534, 632, 760, 812, 945, 974], RANG = [40, 41, 42, 34, 32, 30, 28, 26, 24, 22], LARGE = 1728;
  const burger = (e, gagner) => {
    e.innerHTML = `<div class="pce pce--burger"><div class="pce__pile">${COUCHES.map((_, i) => `<img src="images/burger/${i}.webp" alt="" draggable="false" style="z-index:${RANG[i]}">`).join('')}</div></div>`;
    const boite = e.firstElementChild, sauce = SPLASH(boite), etages = [...boite.querySelectorAll('.pce__pile img')], x = COUCHES.map(() => ({ v: 0, x: 0 })), HF = Math.max(...FERME.map((y, i) => y + COUCHES[i][3])), bas = COUCHES.at(-1)[1] + COUCHES.at(-1)[3]; let but = 0, n = 0, avant = 0, tenu = null, L = 0, H = 0, seul = 0;
    const mesurer = () => { const l = boite.clientWidth, h = boite.clientHeight; if (l === L && h === H) return; L = l; H = h; if (L) sauce.tailler(L, H); }; new ResizeObserver(() => { mesurer(); poser(); }).observe(boite);
    function poser() { if (!L) return; const m = x.reduce((s, r) => s + r.x, 0) / 10, kf = Math.min(L * (L < H ? .74 : .52) / LARGE, H * .66 / HF), ko = Math.min(L * (L < H ? .74 : .52) / LARGE, H * .9 / bas), k = kf + (ko - kf) * Math.max(0, Math.min(1, m)); etages.forEach((im, i) => { const [g, h, l, t] = COUCHES[i], r = x[i].x, Y = (FERME[i] - HF / 2) * (1 - r) + (h - bas / 2) * r; im.style.width = `${l}px`; im.style.transform = `translate(${L / 2 + (g - LARGE / 2) * k}px,${H / 2 + Y * k}px) scale(${k}) rotate(${(x[i].v * (i % 2 ? 1 : -1) * .9).toFixed(2)}deg)`; }); }
    function battre(t) { n = requestAnimationFrame(battre); const dt = Math.min(.034, (t - avant) / 1000 || .016); avant = t; if (seul >= 0 && (seul += dt) > 1.1) { seul = -1; but = 1; } sauce[but > .5 ? 'jaillir' : 'partir'](); sauce.battre(dt); let bouge = false; x.forEach((r, i) => { const vers = Math.max(0, Math.min(1, but * 1.35 - .35 * (i / 9))); for (let q = 0; q < 4; q++) { r.v += ((vers - r.x) * 130 - r.v * 13) * dt / 4; r.x += r.v * dt / 4; } if (Math.abs(vers - r.x) > .0006 || Math.abs(r.v) > .004) bouge = true; }); if (bouge) poser(); }
    boite.addEventListener('pointerdown', ev => { seul = -1; tenu = { y: ev.clientY, de: but, bouge: 0 }; boite.setPointerCapture(ev.pointerId); gagner(); });
    boite.addEventListener('pointermove', ev => { if (!tenu) return; const d = (tenu.y - ev.clientY) / (H * .7); tenu.bouge = Math.max(tenu.bouge, Math.abs(d)); if (tenu.bouge > .02) but = Math.max(0, Math.min(1, tenu.de + d)); });
    for (const g of ['pointerup', 'pointercancel']) boite.addEventListener(g, () => { if (!tenu) return; but = tenu.bouge > .02 ? Math.round(but) : but > .5 ? 0 : 1; tenu = null; });
    if (calme) { seul = -1; x.forEach(r => { r.x = 1; }); but = 1; }
    return { montrer() { mesurer(); poser(); if (!n) { avant = performance.now(); n = requestAnimationFrame(battre); } }, cacher() { cancelAnimationFrame(n); n = 0; } };
  };
  return { matiere, boissons, burger, accord: { ton: () => TONS[palette], couleurs: () => PALETTES[palette], suivre: f => suivreP.add(f) } };
})();
