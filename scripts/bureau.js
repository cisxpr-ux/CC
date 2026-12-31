// Ce que montre l'écran du Mac au repos : le play de Hashtag, et les yeux de SEA rentrés dans l'îlot. Le curseur sur le play, ils descendent au-dessus de lui : une petite tête, et un clin d'œil, le droit, en lettres
// (Clément, 31/12/2026, 4 h 17). Au clic, la matière vient le remplir, lui et les yeux (lettres.js) : les places de ses lettres viennent d'ici.
//   const b = BUREAU(boite, lancer)    boite : .bureau ; lancer : appelé au clic
//   b.places(l, pas) → [[x, y]…]       l : la largeur de l'écran en px ; x, y de 0 à 1 dans l'écran ; b.coeur : le milieu du play, d'où il gonfle
//   b.arriver()    le play se pose, une fois le capot levé ; tenue quand il est là
//   b.vivre(dt, vitre, { leve, plein })   à chaque image ; vitre : les quatre coins à l'écran ; leve : le capot, de 0 à 1 ; plein : la matière est arrivée, de 0 à 1
function BUREAU(boite, lancer) {
  const L = 1000, H = L / 1.54, play = boite.querySelector('.bureau__play'), dessin = play.firstElementChild, echo = play.querySelector('.echo'), toile = boite.querySelector('.bureau__yeux'), g = toile.getContext('2d');
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches, tactile = matchMedia('(hover: none)').matches, borner = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), alea = k => { const v = Math.sin(k * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  boite.style.width = `${L}px`; boite.style.height = `${H}px`;
  /* Le play, puis les yeux au-dessus : deux gélules debout. Sur téléphone, l'écran est petit : tout y est plus grand */
  const gros = innerWidth < innerHeight ? 1.3 : 1, COTE = 138 * gros, P = [L / 2, H * .58], OEIL = { l: 38 * gros, h: 72 * gros, x: 48 * gros, y: P[1] - COTE * .5 - 50 * gros }, ILOT = { y: 21, e: .24 / gros }; play.style.cssText = `left:${P[0] - COTE / 2}px;top:${P[1] - COTE / 2}px;width:${COTE}px;height:${COTE}px`;
  const net = Math.min(devicePixelRatio, 2); toile.width = L * net; toile.height = H * net; g.scale(net, net); g.textAlign = 'center'; g.textBaseline = 'middle';
  const RANGS = 4, COLS = 2, pas = [OEIL.l / COLS, OEIL.h / RANGS], TEINTES = ['#8f6bff', '#c45cf6', '#ff5ca8', '#ff8a4c', '#ffc93c', '#36d3d6'], PLEINES = [...'#@M8%BE'];
  const tete = { but: 0, x: 0, v: 0 }; let dessus = false, age = 0, posee = 0, clin = -1, etincelles = [], vu = false, sale = true, vie = 0;
  const signe = k => PLEINES[Math.floor(alea(k * 7 + Math.floor(age * 8 + alea(k) * 9)) * PLEINES.length)];
  const viser = v => { dessus = v; if (v && !tete.but) posee = 0; }; play.addEventListener('pointerenter', () => viser(true)); play.addEventListener('pointerleave', () => viser(document.activeElement === play && play.matches(':focus-visible'))); play.addEventListener('focus', () => { if (play.matches(':focus-visible')) viser(true); }); play.addEventListener('blur', () => viser(false));
  play.addEventListener('click', () => { battre(); lancer(); });
  const battre = () => { if (!calme) echo.animate([{ opacity: .5, scale: '1' }, { opacity: 0, scale: '2.1' }], { duration: 900, easing: 'ease-out' }); };
  // Il attend l'écran grand ouvert et immobile, grandit sur place, d'un trait, puis son écho part (Clément, 31/12/2026, 17 h 01 : « il n'arrive pas bien »)
  let pose = false; const arriver = async () => { pose = true; if (calme) return; await dessin.animate([{ scale: '0', opacity: 0, easing: 'cubic-bezier(.2,.9,.25,1)' }, { scale: '1.07', opacity: 1, offset: .68, easing: 'ease-in-out' }, { scale: '1', opacity: 1 }], { duration: 620, fill: 'backwards' }).finished; battre(); };

  function peindre() {
    g.clearRect(0, 0, L, H); const k = tete.x, e = ILOT.e + (1 - ILOT.e) * k, y0 = ILOT.y + (OEIL.y - ILOT.y) * k, ferme = clin < 0 ? 0 : Math.sin(Math.PI * borner(clin / .42)) ** .6;
    for (const c of [-1, 1]) {
      const f = c > 0 ? ferme : 0, x0 = P[0] + c * OEIL.x * e * (1 + .12 * f); g.font = `800 ${pas[1] * 1.28 * e}px ui-monospace,"SF Mono",Menlo,monospace`; g.fillStyle = '#fff';
      if (k < .06) { g.beginPath(); g.roundRect(x0 - OEIL.l * e / 2, y0 - OEIL.h * e / 2, OEIL.l * e, OEIL.h * e, OEIL.l * e / 2); g.fill(); continue; }   // dans l'îlot, trop petits pour se lire : pleins
      for (let j = 0; j < RANGS; j++) for (let i = 0; i < COLS; i++) { g.fillText(f > .6 ? '=' : signe(i + j * 9 + c * 50), x0 + (i - (COLS - 1) / 2) * pas[0] * e * (1 + .75 * f), y0 + (j - (RANGS - 1) / 2) * pas[1] * e * (1 - .9 * f)); }
    }
    for (const s of etincelles) { g.globalAlpha = borner(1 - s.t / s.d); g.fillStyle = s.c; g.font = `800 ${s.g}px ui-monospace,"SF Mono",Menlo,monospace`; g.fillText(s.s, s.x, s.y); } g.globalAlpha = 1;
  }
  const cligner = () => { clin = 0; const x = P[0] + OEIL.x; for (let i = 0; i < 9; i++) { const a = -Math.PI * (.06 + .5 * i / 8), v = 130 + 150 * Math.random(); etincelles.push({ x: x + 18, y: OEIL.y, vx: Math.cos(a) * v * gros, vy: Math.sin(a) * v * gros, t: 0, d: .5 + Math.random() * .4, c: TEINTES[i % 6], s: PLEINES[i % 7], g: (24 + Math.random() * 14) * gros }); } };
  /* La projection de l'écran penché : carre, du carré de 0 à 1 à ses quatre coins, en matrice 3 × 3 (les lettres s'en servent aussi) ; plan, la même pour une boîte de l sur h, en CSS */
  const carre = ([A, B, C, D]) => { const e = [0, 1].map(i => A[i] - B[i] + C[i] - D[i]), u = [0, 1].map(i => B[i] - C[i]), v = [0, 1].map(i => D[i] - C[i]), n = u[0] * v[1] - v[0] * u[1], p = (e[0] * v[1] - v[0] * e[1]) / n, q = (u[0] * e[1] - e[0] * u[1]) / n; return [B[0] - A[0] + p * B[0], B[1] - A[1] + p * B[1], p, D[0] - A[0] + q * D[0], D[1] - A[1] + q * D[1], q, A[0], A[1], 1]; };
  const plan = (coins, l, h) => { const m = carre(coins); return `matrix3d(${[m[0] / l, m[1] / l, 0, m[2] / l, m[3] / h, m[4] / h, 0, m[5] / h, 0, 0, 1, 0, m[6], m[7], 0, 1].map(x => +x.toFixed(7)).join(',')})`; };
  const gonfle = plein => .06 + (gros > 1 ? .16 : .36) * plein * plein * (3 - 2 * plein);   // la tête grossit à mesure qu'elle se remplit
  toile.style.transformOrigin = `${P[0]}px ${P[1]}px`;
  function vivre(dt, vitre, { leve, plein }) {
    const la = borner((leve - .72) / .28), voit = la > 0 && plein < 1; boite.style.visibility = voit ? 'visible' : 'hidden'; play.disabled = plein > .02; if (!voit) return;
    boite.style.transform = plan(vitre, L, H); boite.style.opacity = la; age += dt; play.style.visibility = pose ? '' : 'hidden'; if (pose) vie += dt;
    /* Le curseur dessus, au doigt une fois le play posé, ou dès que la matière arrive : ils descendent */
    tete.but = dessus || plein > 0 || (tactile && vie > 1.5) ? 1 : 0; const avant = tete.x; if (calme) tete.x = tete.but; else for (let i = 0; i < 4; i++) { tete.v += ((tete.but - tete.x) * 150 - tete.v * 15) * dt / 4; tete.x += tete.v * dt / 4; }
    if (tete.but && tete.x > .97) { posee += dt; if (!calme && !plein && clin < 0 && (posee > .28 && !vu || posee > 3.4)) { vu = true; posee = .3; cligner(); } } else if (!tete.but) { vu = false; posee = 0; }
    if (clin >= 0) { clin += dt; if (clin > .42) clin = -1; } for (const s of etincelles) { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 420 * gros * dt; } etincelles = etincelles.filter(s => s.t < s.d);
    toile.style.opacity = 1 - borner((plein - .55) / .4); dessin.style.opacity = 1 - borner((plein - .5) / .4); play.style.scale = 1 + gonfle(plein) * borner(tete.x + plein); toile.style.scale = 1 + gonfle(plein) - gonfle(0);
    if (tete.x > .05 || avant > .05 || sale) { peindre(); sale = tete.x > .001; }
  }
  /* Les places des lettres : dans le triangle, lu dans son propre tracé, et dans les deux yeux */
  function places(l, cl) {
    const t = Object.assign(document.createElement('canvas'), { width: L, height: H }), p = t.getContext('2d', { willReadFrequently: true }), k = L / l, liste = []; p.translate(...P); p.scale(COTE / 100, COTE / 100); p.fill(new Path2D(echo.getAttribute('d'))); p.resetTransform(); for (const c of [-1, 1]) { p.beginPath(); p.roundRect(P[0] + c * OEIL.x - OEIL.l / 2, OEIL.y - OEIL.h / 2, OEIL.l, OEIL.h, OEIL.l / 2); p.fill(); }
    const d = p.getImageData(0, 0, L, H).data; for (let y = cl * k * .7; y < H; y += cl * k * 1.4) for (let x = cl * k / 2; x < L; x += cl * k) if (d[((y | 0) * L + (x | 0)) * 4 + 3] > 120) liste.push([x / L, y / H]); return liste;
  }
  return { vivre, arriver, places, carre, plan, gonfle, coeur: [P[0] / L, P[1] / H] };
}
