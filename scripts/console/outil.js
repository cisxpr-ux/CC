// Un vrai outil de Clément, en marche : le chemin d'une demande dans SEA (modules/pipeline/README.md) : la fiche, le moteur choisi selon la demande, le contrôle, son oui, la livraison ; ratée, elle retourne au moteur avec les raisons.
//   OUTIL(e, gagner, choix, prendre) → { montrer, cacher }   choix, prendre : le menu à goutte des écrans ; on choisit une demande, ou on touche une étape pour repartir de là. Sans personne, les demandes se suivent.
// Tout est dessiné dans une toile, en em ; couché, 40 sur 24 ; debout, 20 sur 36. Un lien ne passe jamais sous un nom : chaque nom est dans sa case.
const OUTIL = (e, gagner, choix, prendre) => {
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches, TOUR = Math.PI * 2, borner = v => Math.min(1, Math.max(0, v)), doux = v => { const b = borner(v); return b * b * (3 - 2 * b); }, part = (k, a, b) => borner((k - a) / (b - a));
  // Une demande : son moteur, ce qui en sort ; reprise : le contrôle la refuse une fois
  const DEMANDES = [{ mot: 'Un bug', moteur: 'codex', sort: 'Bug corrigé', reprise: true }, { mot: 'Un dessin', moteur: 'claude', sort: 'Écran dessiné' }, { mot: 'Une routine', moteur: 'script', sort: 'Tâche faite' }];
  const CASES = { fiche: ['Fiche', 'La fiche s’écrit', 1], script: ['Script', 'Le script tourne', 2], claude: ['Claude', 'Claude dessine', 2], codex: ['Codex', 'Codex code', 2], controle: ['Contrôle', 'Tout est relu', 3], oui: ['Mon oui', 'Je dis oui', 4], livre: ['Livré', 'C’est en place', 5] };
  const COUCHE = { l: 5.4, h: 4.5, fiche: [4.1, 8.9], script: [12.05, 3.4], claude: [12.05, 8.9], codex: [12.05, 14.4], controle: [20, 8.9], oui: [27.95, 8.9], livre: [35.9, 8.9], fin: [25.4, 13.3, 13.2, 3.4],
    liens: { entree: [12, 20.3, 4.1, 20.3, 4.1, 17, 4.1, 11.15], 'fiche-script': [6.8, 8.1, 8.6, 8.1, 7.5, 3.4, 9.35, 3.4], 'fiche-claude': [6.8, 8.9, 7.7, 8.9, 8.5, 8.9, 9.35, 8.9], 'fiche-codex': [6.8, 9.7, 8.6, 9.7, 7.5, 14.4, 9.35, 14.4], 'script-controle': [14.75, 3.4, 16.6, 3.4, 15.5, 8.1, 17.3, 8.1], 'claude-controle': [14.75, 8.9, 15.6, 8.9, 16.4, 8.9, 17.3, 8.9], 'codex-controle': [14.75, 13.4, 16.6, 13.4, 15.5, 9.7, 17.3, 9.7], reprise: [20, 11.15, 20, 15.6, 18, 15.6, 14.75, 15.6], 'controle-oui': [22.7, 8.9, 23.6, 8.9, 24.4, 8.9, 25.25, 8.9], 'oui-livre': [30.65, 8.9, 31.5, 8.9, 32.4, 8.9, 33.2, 8.9], sortie: [35.9, 11.15, 35.9, 11.9, 35.9, 12.5, 35.9, 13.3] } };
  const DEBOUT = { l: 4.7, h: 4, fiche: [8.4, 7.7], codex: [3.4, 13.4], claude: [8.4, 13.4], script: [13.4, 13.4], controle: [3.4, 19.1], oui: [8.4, 19.1], livre: [13.4, 19.1], fin: [1.05, 21.9, 14.7, 2.7],
    liens: { entree: [1.05, 7.7, 2.4, 7.7, 4, 7.7, 6.05, 7.7], 'fiche-codex': [7.2, 9.7, 7.2, 11.2, 3.4, 9.9, 3.4, 11.4], 'fiche-claude': [8.4, 9.7, 8.4, 10.2, 8.4, 10.8, 8.4, 11.4], 'fiche-script': [9.6, 9.7, 9.6, 11.2, 13.4, 9.9, 13.4, 11.4], 'codex-controle': [3.4, 15.4, 3.4, 16, 3.4, 16.5, 3.4, 17.1], 'claude-controle': [8.4, 15.4, 8.4, 16.7, 4.2, 15.8, 4.2, 17.1], 'script-controle': [13.4, 15.4, 13.4, 17, 5, 15.6, 5, 17.1], reprise: [2, 17.1, 2, 16.5, 2, 16, 2, 15.4], 'controle-oui': [5.75, 19.1, 5.85, 19.1, 5.95, 19.1, 6.05, 19.1], 'oui-livre': [10.75, 19.1, 10.85, 19.1, 10.95, 19.1, 11.05, 19.1], sortie: [13.4, 21.1, 13.4, 21.5, 13.4, 21.7, 13.4, 21.9] } };
  e.innerHTML = `<canvas></canvas>${choix(DEMANDES.map(d => d.mot))}<p class="dmo__data otl__dit"><small></small><b></b></p>`;
  const c = e.querySelector('canvas'), g = c.getContext('2d'), rang = e.querySelector('small'), dit = e.querySelector('b'), feu = Object.fromEntries(Object.keys(CASES).map(n => [n, 0])), fait = new Set();
  let em = 12, P = COUCHE, accent = '#8dbaff', n = 0, avant = 0, ici = 0, pas = [], ou = 0, k = 0, sortie = 0, attend = 0;
  const mesurer = () => { const f = Math.min(devicePixelRatio, 2) * 1.25, l = c.clientWidth, h = c.clientHeight; if (!l) return; em = parseFloat(getComputedStyle(c).fontSize); P = h > l ? DEBOUT : COUCHE; c.width = l * f; c.height = h * f; g.setTransform(em * f, 0, 0, em * f, 0, 0); accent = getComputedStyle(c).getPropertyValue('--accent').trim() || accent; dessiner(0); };

  /* ---------- Le chemin d'une demande ---------- */
  function partir(i, depuis = 'fiche') {
    ici = i; const { moteur: m, reprise } = DEMANDES[i], tout = [['va', 'entree'], ['la', 'fiche'], ['va', `fiche-${m}`], ['la', m], ['va', `${m}-controle`], ...(reprise ? [['non', 'controle'], ['va', 'reprise'], ['la', m], ['va', `${m}-controle`]] : []), ['la', 'controle'], ['va', 'controle-oui'], ['la', 'oui'], ['va', 'oui-livre'], ['la', 'livre'], ['va', 'sortie']];
    ou = depuis === 'fiche' ? 0 : tout.findIndex(([g, n]) => g !== 'va' && n === depuis); fait.clear(); for (const [g, n] of tout.slice(0, ou)) if (g === 'la') fait.add(n); pas = tout; k = 0; sortie = 0; attend = 0; dire();
  }
  const DUREE = { va: .5, la: 1.25, non: 1.1 };
  function dire() { const [genre, nom] = pas[ou] ?? []; if (genre === 'la' || genre === 'non') { rang.textContent = `Étape ${CASES[nom][2]} sur 5`; dit.textContent = genre === 'non' ? 'Raté, on reprend' : CASES[nom][1]; } else if (!ou) { rang.textContent = 'Demande'; dit.textContent = DEMANDES[ici].mot; } }
  function avancer(dt) {
    if (ou >= pas.length) { sortie = Math.min(1, sortie + dt * 2.2); if ((attend += dt) > 2.6) { const i = (ici + 1) % DEMANDES.length; prendre(e, e.querySelector(`.dmo__choix [data-n="${i}"]`)); partir(i); } return; }
    const [genre, nom] = pas[ou]; k += dt / (genre === 'va' && nom === 'reprise' ? .75 : DUREE[genre]); if (k >= 1) { if (genre === 'la') fait.add(nom); if (genre === 'non') fait.delete(DEMANDES[ici].moteur); ou++; k = 0; dire(); }
  }

  /* ---------- Les petites machines, chacune son travail : k, de 0 à 1 ; au repos, k vaut 1, sauf mon oui et le colis, qui attendent leur tour ; t, le temps, si elle travaille ---------- */
  const trait = (...p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }, boite = (x, y, l, h, r) => { g.beginPath(); g.roundRect(x, y, l, h, r); };
  const long = (x, y, l, v) => { if (v > .02) trait([x, y], [x + l * v, y]); };
  const MACHINES = {
    // La plume écrit la fiche, ligne après ligne
    fiche(k, t, a) { boite(-1.05, -1.2, 2.1, 2.5, .35); g.stroke(); const L = [1.1, 1.25, .7]; g.strokeStyle = a; L.forEach((l, i) => long(-.62, -.55 + i * .6, l, part(k, i / 3, (i + 1) / 3))); if (t) { const i = Math.min(2, k * 3 | 0), v = k * 3 - i, x = -.62 + L[i] * v, y = -.55 + i * .6; g.fillStyle = '#fff'; g.save(); g.translate(x, y); g.rotate(.7 + Math.sin(t * 26) * .09); g.beginPath(); g.moveTo(0, 0); g.lineTo(-.22, -.5); g.lineTo(-.22, -1.5); g.lineTo(.22, -1.5); g.lineTo(.22, -.5); g.fill(); g.restore(); } },
    // Deux roues qui s'entraînent
    script(k, t, a) { const roue = (x, y, r, d, q) => { g.beginPath(); for (let i = 0; i < d * 4; i++) { const u = (i + .5) / (d * 4) * TOUR + q, s = i % 4 < 2 ? r : r * .76; g.lineTo(x + Math.cos(u) * s, y + Math.sin(u) * s); } g.closePath(); g.stroke(); g.beginPath(); g.arc(x, y, r * .28, 0, TOUR); g.stroke(); }; const q = doux(k) * TOUR; roue(-.5, .3, 1, 8, q); g.strokeStyle = a; roue(.98, -.62, .66, 5, -q * 8 / 5 + .2); },
    // Une courbe se trace entre deux poignées
    claude(k, t, a) { const v = doux(k), A = [-1.3, .85], B = [-1, -1.7], C = [.5, 1.9], D = [1.3, -.75], p = u => [0, 1].map(i => (1 - u) ** 3 * A[i] + 3 * (1 - u) ** 2 * u * B[i] + 3 * (1 - u) * u * u * C[i] + u ** 3 * D[i]); g.strokeStyle = a; g.beginPath(); for (let i = 0; i <= 28; i++) g.lineTo(...p(i / 28 * v)); g.stroke(); g.strokeStyle = '#fff'; g.fillStyle = '#25272f'; for (const [x, y] of [A, p(v)]) { g.beginPath(); g.rect(x - .24, y - .24, .48, .48); g.fill(); g.stroke(); } },
    // Des lignes de code tombent entre deux chevrons
    codex(k, t, a) { trait([-.98, -.72], [-1.6, 0], [-.98, .72]); trait([.98, -.72], [1.6, 0], [.98, .72]); g.strokeStyle = a; [[-.5, .62], [-.2, .74], [-.5, .9]].forEach(([x, l], i) => long(x, -.62 + i * .62, l, part(k, i / 3, (i + 1) / 3))); },
    // La loupe passe sur la grille ; raté, une croix
    controle(k, t, a, non) { const v = part(k, .1, .72), x = t ? -.75 + 1.3 * Math.abs(((v * 3) % 2) - 1) * (v < 1 ? 1 : 0) : -.12, y = t ? -.7 + v * .75 : -.2; for (let i = 0; i < 9; i++) { const f = !non || i !== 5; g.fillStyle = (!t || i / 9 < v) ? (f ? a : '#ff6b62') : '#5a5e6b'; g.beginPath(); g.arc(-1.05 + i % 3 * 1.05, -.98 + (i / 3 | 0) * .98, .17, 0, TOUR); g.fill(); } if (non && k > .72) { const s = .9 * (1 + .5 * Math.exp(-(k - .72) * 26)); g.strokeStyle = '#ff6b62'; g.lineWidth = .36; trait([-s, -s], [s, s]); trait([s, -s], [-s, s]); return; } g.beginPath(); g.arc(x, y, .78, 0, TOUR); g.stroke(); g.lineWidth = .34; trait([x + .6, y + .6], [x + 1.16, y + 1.16]); },
    // Le bouton bascule
    oui(k, t, a) { const v = doux(part(k, .45, .68)), s = 1 - .14 * Math.sin(part(k, .36, .7) * Math.PI); g.scale(s, s); boite(-1.55, -.85, 3.1, 1.7, .85); if (v > .5) { g.fillStyle = a; g.fill(); } else g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-.7 + 1.4 * v, 0, .55, 0, TOUR); g.fill(); if (v > .9) { g.strokeStyle = '#17181d'; g.lineWidth = .22; trait([.46, .02], [.64, .2], [.96, -.18]); } },
    // Le colis se ferme
    livre(k, t, a) { const o = (1 - doux(part(k, .25, .6))) * 2.55, saute = Math.sin(part(k, .6, .9) * Math.PI) * -.3; g.translate(0, saute); boite(-1.25, -.45, 2.5, 1.65, .28); g.stroke(); g.strokeStyle = a; trait([0, .1], [0, .65]); g.strokeStyle = '#fff'; for (const s of [-1, 1]) { g.save(); g.translate(s * 1.25, -.72); g.rotate(s * o); trait([0, 0], [-s * 1.12, 0]); g.restore(); } },
  };
  const point = (B, u) => [0, 1].map(i => (1 - u) ** 3 * B[i] + 3 * (1 - u) ** 2 * u * B[i + 2] + 3 * (1 - u) * u * u * B[i + 4] + u ** 3 * B[i + 6]);
  function dessiner(dt, t = 0) {
    g.clearRect(0, 0, 60, 60); g.lineCap = g.lineJoin = 'round'; const [genre, nom] = pas[ou] ?? [], moteur = DEMANDES[ici].moteur;
    /* Les liens : ceux du chemin pris sont plus clairs ; le retour est en pointillé */
    for (const [n, B] of Object.entries(P.liens)) { const suivi = pas.some(p => p[1] === n), passe = pas.slice(0, ou).some(p => p[1] === n); g.strokeStyle = passe ? accent : suivi ? '#6a6f7e' : '#383b46'; g.lineWidth = .2; g.setLineDash(n === 'reprise' ? [.02, .46] : []); if (n === 'reprise') g.lineWidth = .24; g.beginPath(); g.moveTo(B[0], B[1]); g.bezierCurveTo(...B.slice(2)); g.stroke(); } g.setLineDash([]);
    /* Les cases */
    for (const n of Object.keys(CASES)) {
      const la = nom === n && genre !== 'va', [x, y] = P[n], libre = /script|claude|codex/.test(n) && n !== moteur; feu[n] += ((la ? 1 : 0) - feu[n]) * (dt ? 1 - Math.exp(-dt * 14) : 1); const f = feu[n], non = la && genre === 'non' && k > .72;
      g.save(); g.translate(x, y); const s = 1 + .05 * f; g.scale(s, s); g.globalAlpha = libre ? .5 : 1; boite(-P.l / 2, -P.h / 2, P.l, P.h, 1.15); g.fillStyle = la ? '#31343f' : '#25272f'; g.fill(); if (f > .02) { g.globalAlpha = f; g.strokeStyle = non ? '#ff6b62' : accent; g.lineWidth = .2; g.stroke(); g.globalAlpha = 1; }
      g.fillStyle = '#fff'; g.font = '600 1.12px "Instrument Sans",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(CASES[n][0], 0, -P.h / 2 + .98);
      g.translate(0, P.h * .16); const m = P.h / 4.5 * .88; g.scale(m, m); g.strokeStyle = '#fff'; g.lineWidth = .2; MACHINES[n](la ? k : fait.has(n) || !/oui|livre/.test(n) ? 1 : 0, la ? t || .01 : 0, la || fait.has(n) ? accent : '#8b909e', genre === 'non' && la); g.restore();
    }
    /* La demande en route : une goutte et sa traîne */
    if (genre === 'va') { const B = P.liens[nom], tete = doux(k); g.fillStyle = accent; for (let i = 9; i >= 0; i--) { const [x, y] = point(B, Math.max(0, tete - i * .045 * Math.sin(k * Math.PI))); g.beginPath(); g.arc(x, y, .56 * (1 - i * .075) * Math.min(1, k * 5 + .4), 0, TOUR); g.fill(); } }
    /* Ce qui sort */
    if (ou >= pas.length && sortie) { const [x, y, l, h] = P.fin, s = calme ? 1 : 1 + 2.2 * (sortie - 1) ** 3 + 1.2 * (sortie - 1) ** 2; g.save(); g.beginPath(); g.translate(x + l, y); g.scale(Math.max(0, s), Math.max(0, s)); g.translate(-l, 0); boite(0, 0, l, h, 1.05); g.fillStyle = accent; g.fill(); g.strokeStyle = '#17181d'; g.lineWidth = .32; const v = part(sortie, .5, 1), a = [1.25, h / 2 + .05], b = [1.85, h / 2 + .6], d = [2.95, h / 2 - .6]; if (v) { trait(a, [a[0] + (b[0] - a[0]) * Math.min(1, v * 3), a[1] + (b[1] - a[1]) * Math.min(1, v * 3)]); if (v > .33) { const w = (v - .33) / .67; trait(b, [b[0] + (d[0] - b[0]) * w, b[1] + (d[1] - b[1]) * w]); } } g.fillStyle = '#17181d'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = '800 1.4px Anybody,Impact,sans-serif'; g.fillText(DEMANDES[ici].sort, 3.8, h / 2 + .06, l - 4.7); g.restore(); }
  }
  const battre = t => { n = requestAnimationFrame(battre); const dt = Math.max(0, Math.min(.034, (t - avant) / 1000 || .016)); avant = t; avancer(dt); dessiner(dt, t / 1000); };
  new ResizeObserver(mesurer).observe(c); document.fonts.addEventListener('loadingdone', () => { if (!n) mesurer(); });
  const viser = ev => { const x = ev.offsetX / em, y = ev.offsetY / em; return Object.keys(CASES).find(n => Math.abs(x - P[n][0]) < P.l / 2 && Math.abs(y - P[n][1]) < P.h / 2); };
  c.addEventListener('pointermove', ev => { c.style.cursor = viser(ev) ? 'pointer' : 'default'; });
  c.addEventListener('click', ev => { const nom = viser(ev); if (!nom) return; const m = DEMANDES.findIndex(d => d.moteur === nom); if (m >= 0) prendre(e, e.querySelector(`.dmo__choix [data-n="${m}"]`)); partir(m < 0 ? ici : m, nom); gagner(); });
  e.querySelector('.dmo__choix').addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; prendre(e, b); partir(+b.dataset.n); gagner(); });
  partir(0); if (calme) { ou = pas.length; for (const [g, n] of pas) if (g === 'la') fait.add(n); sortie = 1; }
  return { montrer() { mesurer(); if (calme && !n) { const lent = t => { n = requestAnimationFrame(lent); dessiner(0, 0); if (ou < pas.length) { for (const [g, n] of pas) if (g === 'la') fait.add(n); ou = pas.length; sortie = 1; } }; n = requestAnimationFrame(lent); } else if (!n) { avant = performance.now(); n = requestAnimationFrame(battre); } }, cacher() { cancelAnimationFrame(n); n = 0; } };
};
