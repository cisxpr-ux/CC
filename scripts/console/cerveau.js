// Les outils de SEA, les vrais : ceux qui ont servi dans la semaine, relevés dans ses dépôts et sur le Mac (Clément, 31/12/2026, 16 h 25 : « faut pas mentir sur ce qu'on fait avec l'IA »). SEA au milieu, en lettres ; chaque outil lui est relié par un fil de lettres qui coule.
// On touche un outil : elle le regarde, son fil s'allume, son nom et ce qu'il fait se lisent dessous. On touche SEA : un de ses nombres, comptés par cerveau/releve.mjs. Les données : cerveau/outils.json.
//   CERVEAU(e, gagner) → { montrer, cacher, preparer }   Deux mises en place : large, deux colonnes de chaque côté ; debout, des rangées dessus et dessous. Les fils passent entre les noms, jamais dessus.
const CERVEAU = (e, gagner) => {
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches, SIGNES = '01<>/{}#+=*SEA', PLEIN = '.:-=+*#%@', BOUT = '@M8%BE#', alea = k => { const v = Math.sin(k * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  e.innerHTML = '<div class="uti"><canvas></canvas><button class="uti__sea" type="button" aria-label="SEA, ses nombres"></button><p class="uti__dit" aria-live="polite"><b></b><small></small></p></div>';
  const boite = e.firstElementChild, toile = boite.querySelector('canvas'), g = toile.getContext('2d'), coeur = boite.querySelector('.uti__sea'), [titre, sous] = boite.querySelector('.uti__dit').children;
  let outils = [], nombres = [], au = '', L = 0, H = 0, S = { x: 0, y: 0, r: 0 }, corps = 10, n = 0, avant = 0, t = 0, ici = -1, compte = -1, touche = false, repos = 0, vu = false, clin = -3; const regard = { x: 0, y: 0 };

  /* ---------- La mise en place ---------- */
  function placer() {
    L = boite.clientWidth; H = boite.clientHeight; if (!L || !outils.length) return; const f = Math.min(devicePixelRatio, 2), q = L / 40, large = L / H > 1.1, p = outils.map(() => ({})); toile.width = L * f; toile.height = H * f; g.setTransform(f, 0, 0, f, 0, 0); boite.style.fontSize = `${Math.max(large ? L / 43 : L / 26, 10.5)}px`; corps = Math.max(8, parseFloat(boite.style.fontSize) * .74);
    if (large) {   // les six premiers près d'elle, les huit autres au bord, une demi-marche plus haut : leurs fils passent entre
      const haut = H * .1, pas = H * .165, bord = q * 1.8; S = { x: L / 2, y: haut + pas * 1.5, r: Math.min(q * 5, H * .2) };
      outils.forEach((o, i) => { const c = i < 6 ? (i < 3 ? -1 : 1) : i < 10 ? -1 : 1, rang = i < 6 ? i % 3 + .5 : (i - 6) % 4, y = haut + pas * rang, x = 0; Object.assign(p[i], { y, x, c, bord, rang }); });
    } else {
      const col = L / 3, pas = Math.max(44, H * .098), haut = pas * .62, bas = haut + pas * 2 + (S.r = Math.min(L * .16, H * .115)) * 2 + pas * .35; S = { x: L / 2, y: (haut + pas + bas) / 2, r: S.r };
      const RANGS = [[6, 4, 7], [1, 0, 2], [5, 3], [11, 10, 12], [13, 9, 8]]; RANGS.forEach((r, j) => r.forEach((i, k) => Object.assign(p[i], { x: j === 2 ? (k ? L - col / 2 : col / 2) : col * (k + .5), y: j < 2 ? haut + pas * j : j === 2 ? S.y : bas + pas * (j - 3), j, k })));
    }
    outils.forEach((o, i) => {
      const a = p[i], b = o.bouton; b.style.left = b.style.top = '0'; const l = b.offsetWidth, h = b.offsetHeight; if (large) { const m = o.mot.offsetWidth / 2; a.x = i > 5 ? (a.c < 0 ? a.bord + m : L - a.bord - m) : S.x + a.c * (S.r + q * 1.7 + m); } b.style.left = `${a.x - l / 2}px`; b.style.top = `${a.y - h / 2}px`; o.x = a.x; o.y = a.y; const dl = o.mot.offsetWidth / 2 + corps, dh = o.mot.offsetHeight / 2 + corps * .8;
      // Le fil : de lui jusqu'au bord de SEA, par des couloirs vides
      let voie; if (large) { const x0 = a.x - a.c * dl, bout = a.rang % 3 === 0 && i > 5; voie = [[x0, a.y]]; if (bout) voie.push([S.x + a.c * S.r * .5, a.y]); else if (i > 5) voie.push([S.x + a.c * (S.r + corps), a.y]); }
      else if (a.j === 2) voie = [[a.x + (a.k ? -dl : dl), a.y]];
      else if (a.j === 1 || a.j === 3) voie = [[a.x, a.y + (a.j < 2 ? dh : -dh)]];
      else { const vers = a.k === 2 ? 1 : -1, couloir = S.x + vers * (L / 6 + corps * (a.k === 1 ? -.75 : .55)), dy = a.j ? -1 : 1; voie = [[a.x + (a.k === 1 ? vers : -vers) * dl, a.y], [couloir, a.y], [couloir, a.y + dy * (Math.abs(S.y - a.y) - S.r * .9)]]; if (a.k === 1 || (voie[0][0] - couloir) * (a.x - couloir) < 0) voie = [[couloir, a.y + dy * dh], voie[2]]; }
      const d = voie.at(-1), an = Math.atan2(d[1] - S.y, d[0] - S.x), R = S.r + corps; if (Math.hypot(d[0] - S.x, d[1] - S.y) > R) voie.push([S.x + Math.cos(an) * R, S.y + Math.sin(an) * R]); o.fil = []; const pas = corps * .92; let reste = 0;
      for (let k = 1; k < voie.length; k++) { const [x, y] = voie[k - 1], dx = voie[k][0] - x, dy = voie[k][1] - y, long = Math.hypot(dx, dy); let s = reste; for (; s < long; s += pas) o.fil.push([x + dx * s / long, y + dy * s / long]); reste = s - long; }
    });
    const c = S.r * 2; coeur.style.cssText = `left:${S.x - S.r}px;top:${S.y - S.r}px;width:${c}px;height:${c}px`;
  }

  /* ---------- Le dessin ---------- */
  function dessiner() {
    if (!L) return; g.clearRect(0, 0, L, H); g.textAlign = 'center'; g.textBaseline = 'middle'; const but = outils[ici], bx = but ? (but.x - S.x) / L * 2 : 0, by = but ? (but.y - S.y) / H * 2 : 0; regard.x += (bx - regard.x) * .12; regard.y += (by - regard.y) * .12;
    g.font = `700 ${corps}px ui-monospace,"SF Mono",Menlo,monospace`;
    outils.forEach((o, i) => {   // le fil coule vers elle ; choisi, il s'allume ; en tâche de fond, il ne s'arrête jamais
      const vif = i === ici, v = vif ? 13 : o.fond ? 6 : 2.4, N = o.fil.length; g.fillStyle = vif || o.fond ? o.teinte : '#7fa6a4';
      o.fil.forEach(([x, y], k) => { const c = k - t * v, pouls = .5 + .5 * Math.sin(c * (vif ? .9 : .55) + i * 2), bord = Math.min(1, (k + 1) / 2, (N - k) / 2); g.globalAlpha = bord * (vif ? .55 + .45 * pouls : (o.fond ? .3 : .16) + .42 * pouls ** 4); g.fillText(SIGNES[Math.floor(alea(Math.floor(c) * 3 + i * 71) * SIGNES.length)], x, y); });
    });
    /* SEA : une boule de lettres qui tourne, éclairée d'en haut, et ses deux yeux, qui suivent ce qu'on touche */
    const cl = Math.max(4.6, S.r / 13), ch = cl * 1.5; g.font = `800 ${ch * 1.02}px ui-monospace,"SF Mono",Menlo,monospace`; const teinte = but?.teinte ?? '#6bebe1';
    const ferme = clin > 0 && clin < .3 ? Math.sin(clin / .3 * Math.PI) : 0, ox = regard.x * S.r * .34, oy = regard.y * S.r * .3, ol = S.r * .13, oh = S.r * .3 * (1 - .86 * ferme), oeil = (x, y) => Math.min(...[-1, 1].map(c => { const dx = x - ox - c * S.r * .3, dy = Math.max(0, Math.abs(y - oy) - (oh - ol)); return Math.hypot(dx, dy) - ol; }));
    for (let y = -S.r + ch / 2; y < S.r; y += ch) for (let x = -S.r + cl / 2; x < S.r; x += cl) {
      const u = x / S.r, w = y / S.r, d = u * u + w * w; if (d > 1) continue; const z = Math.sqrt(1 - d), a = Math.atan2(u, z) + t * .35, blanc = oeil(x, y); if (blanc > 0 && blanc < cl * 1.1) continue;   // un vide autour des yeux : ils se lisent
      if (blanc <= 0) { g.globalAlpha = 1; g.fillStyle = '#fff'; g.fillText(BOUT[Math.floor(alea(x * 3 + y + Math.floor(t * 7)) * BOUT.length)], S.x + x, S.y + y); continue; }
      const onde = .5 + .5 * Math.sin(a * 5 + Math.sin(w * 6 + t * .8) * 1.6) * Math.cos(w * 7 - t * .5), jour = .35 + .65 * Math.max(0, z * .55 - w * .6 - u * .25 + .2), f = Math.min(.999, onde * .5 + jour * .5);
      g.globalAlpha = .28 + .72 * f; g.fillStyle = f > .62 ? teinte : f > .4 ? '#2fb3a8' : '#1c7d78'; g.fillText(PLEIN[Math.floor(f * PLEIN.length)], S.x + x, S.y + y);
    }
    g.globalAlpha = 1;
  }
  const pas = m => { n = requestAnimationFrame(pas); const dt = Math.min(.05, (m - avant) / 1000 || .016); avant = m; t += dt; clin += dt; if (clin > .3) clin = -2.2 - Math.random() * 2.5; if (!touche && (repos += dt) > 2.8) { repos = 0; choisir((ici + 1) % outils.length); } dessiner(); };

  /* ---------- Ce qu'on lit ---------- */
  function dire(a, b) { titre.textContent = a; sous.textContent = b; if (!calme) for (const x of [titre, sous]) x.animate([{ opacity: 0, translate: '0 .35em' }, { opacity: 1, translate: '0 0' }], { duration: 240, easing: 'ease-out' }); }
  function choisir(i) { if (i === ici) return; outils[ici]?.bouton.removeAttribute('aria-pressed'); ici = i; const o = outils[i]; o.bouton.setAttribute('aria-pressed', 'true'); dire(o.nom, o.fond ? `${o.sert}, en tâche de fond` : o.sert); if (calme) { regard.x = (o.x - S.x) / L * 2; regard.y = (o.y - S.y) / H * 2; dessiner(); } }
  coeur.onclick = () => { touche = true; outils[ici]?.bouton.removeAttribute('aria-pressed'); ici = -1; compte = (compte + 1) % nombres.length; clin = .001; const [quoi, combien] = nombres[compte]; dire(quoi, `${combien.toLocaleString('fr-FR')}, au ${au}`); if (calme) dessiner(); gagner(); };

  let charge = null; const preparer = () => charge ??= fetch('cerveau/outils.json').then(r => r.json()).then(async d => {
    au = d.au; nombres = d.nombres; outils = d.outils; outils.forEach((o, i) => { const b = Object.assign(document.createElement('button'), { type: 'button', className: 'uti__nom' }); b.style.setProperty('--c', o.teinte); o.mot = Object.assign(document.createElement('span'), { textContent: o.nom }); b.append(o.mot); b.onclick = () => { touche = true; choisir(i); gagner(); }; o.bouton = b; boite.append(b); });
    await document.fonts.ready; new ResizeObserver(() => { placer(); dessiner(); }).observe(boite); if (vu) montrer();
  });
  function montrer() { vu = true; preparer(); if (!outils.length) return; if (ici < 0 && compte < 0) choisir(0); if (calme) dessiner(); else if (!n) { avant = 0; n = requestAnimationFrame(pas); } }
  return { preparer, montrer, cacher() { vu = false; cancelAnimationFrame(n); n = 0; } };
};
