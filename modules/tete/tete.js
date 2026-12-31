// La tête du site : la laque qui coule du haut de l'écran, l'autocollant « Charles Clément », le menu où nage la
// goutte d'Orbit & Wall, et la bombe de peinture.
// Elle se range quand on descend, revient en coulant quand on remonte. Images : images/enseigne/.
{
  // Le menu ne garde que les sections qui sont dans la page
  const barre = document.querySelector('.barre'), nav = barre.querySelector('nav'), liens = [...nav.querySelectorAll('a')].filter(a => document.querySelector(a.hash) || a.remove()), toile = nav.querySelector('canvas'), bombe = barre.querySelector('.bombe'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let avant = 0, tenue = 0, ici = null;
  const poser = b => { for (const a of liens) { a.toggleAttribute('aria-current', a === b); if (a !== b) a.style.translate = a.style.rotate = ''; } };

  /* ---------- Le menu : la goutte va au mot touché, puis suit la zone où l'on est ---------- */
  const eau = GOUTTE(toile, (y, a) => { if (ici) { ici.style.translate = `0 ${(y * .5).toFixed(2)}px`; ici.style.rotate = `${(a * .35).toFixed(2)}deg`; } });
  const nager = (b, net) => { if (!b.offsetWidth || (b === ici && !net)) return; ici = b; poser(b); eau.aller(b.offsetLeft + b.offsetWidth / 2 - toile.offsetLeft, b.offsetTop + b.offsetHeight / 2 - toile.offsetTop, net); };
  const zones = liens.map(a => document.querySelector(a.hash)), chez = () => { let n = 0; zones.forEach((z, i) => { if (z.getBoundingClientRect().top <= innerHeight * .5) n = i; }); return liens[n]; };
  const tailler = () => { if (!nav.offsetWidth) return; const h = liens[0].offsetHeight, r = h * .5; eau.tailler(toile.offsetWidth, toile.offsetHeight, r, Math.max(...liens.map(a => a.offsetWidth)) / 2 / r); nager(ici ?? chez(), true); };
  new ResizeObserver(tailler).observe(nav);
  nav.addEventListener('click', e => { const b = e.target.closest('a'); if (!b || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); tenir(1500); nager(b); setTimeout(() => { document.querySelector(b.hash).scrollIntoView(); history.replaceState(null, '', b.hash); }, calme ? 0 : 420); });

  let image = 0;
  const suivre = () => { image = 0; const y = scrollY, t = performance.now(); if (t > tenue) { nager(chez()); if (Math.abs(y - avant) > 6) barre.classList.toggle('est-rangee', y > avant && y > 120); } if (Math.abs(y - avant) > 6) avant = y; };
  const tenir = ms => { tenue = performance.now() + ms; setTimeout(() => { image ||= requestAnimationFrame(suivre); }, ms + 40); };   // la tête reste en place le temps du voyage, puis la goutte rejoint la zone où l'on est
  addEventListener('scroll', () => { image ||= requestAnimationFrame(suivre); }, { passive: true }); addEventListener('entree', () => barre.classList.remove('est-rangee'));   // sorti du menu : la tête arrive

  /* ---------- La bombe : on la secoue, elle crache, la peinture couvre l'écran ; derrière, on est à la dernière
     section, qui est de la même couleur, et la peinture coule ---------- */
  const secouer = () => { if (calme || bombe.dataset.jet) return; bombe.querySelector('.bombe__corps').animate([0, -14, 10, -12, 8, -5, 0].map((r, i) => ({ rotate: `${8 + r}deg`, translate: `0 ${i % 2 ? -5 : 0}px` })), { duration: 460 }); };
  bombe.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') secouer(); });
  bombe.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || calme) return; e.preventDefault(); if (bombe.dataset.jet) return; bombe.dataset.jet = 1; tenir(2600);
    const c = Object.assign(document.createElement('canvas'), { className: 'jet' }), g = c.getContext('2d'), L = innerWidth, H = innerHeight, b = bombe.querySelector('.bombe__corps').getBoundingClientRect(), x0 = b.left + b.width * .1, y0 = b.top + b.height * .14, D = Math.hypot(L, H), h = (a, z) => a + Math.random() * (z - a); c.width = L; c.height = H; document.body.append(c);
    bombe.querySelector('.bombe__corps').animate([{ rotate: '8deg', scale: 1 }, { rotate: '-4deg', scale: '1.12 .88', offset: .12 }, { rotate: '16deg', scale: '.94 1.08', translate: '9px 0', offset: .22 }, { rotate: '13deg', translate: '6px 1px', offset: .8 }, { rotate: '8deg', scale: 1, translate: '0 0' }], { duration: 900 }); bombe.querySelector('.bombe__tache').animate([{ scale: 1 }, { scale: '1.12 1.22', offset: .2 }, { scale: '.96 .92', offset: .45 }, { scale: 1 }], { duration: 520, delay: 60 });
    // Des taches à lobes, de la buse vers le fond de l'écran ; les plus proches d'abord
    const N = 46, taches = Array.from({ length: N }, (_, i) => { const x = ((i % 8) + h(.1, .9)) / 8 * L, y = (Math.floor(i / 8) + h(.1, .9)) / 6 * H, d = Math.hypot(x - x0, y - y0) / D; return { x, y, t: .06 + d * .34 + h(0, .05), r: Math.max(L / 8, H / 6) * h(1, 1.35), lobes: Array.from({ length: 12 }, (_, k) => k % 2 ? h(.74, .9) : h(1, 1.3)) }; }), perles = Array.from({ length: 60 }, () => ({ x: h(-.1, 1) * L, y: h(0, 1.1) * H, t: h(0, .3), r: h(3, 15) }));
    const doigts = Array.from({ length: Math.max(6, Math.round(L / 90)) }, () => h(.05, .34)), teinte = getComputedStyle(document.documentElement).getPropertyValue('--braise'); let debut = 0, passe = false;
    const pas = t => {
      debut ||= t; const s = (t - debut) / 1000; g.clearRect(0, 0, L, H); g.fillStyle = teinte;
      if (s < .62) {
        for (const p of perles) { const k = (s - p.t) / .24; if (k <= 0 || k > 1.6) continue; const q = Math.min(1, k); g.beginPath(); g.ellipse(x0 + (p.x - x0) * q, y0 + (p.y - y0) * q, p.r * (2 - q), p.r, Math.atan2(p.y - y0, p.x - x0), 0, 7); g.fill(); }
        for (const o of taches) { const k = (s - o.t) / .17; if (k <= 0) continue; const e = k >= 1 ? 1 : 1 - (1 - k) ** 3, n = 12, p = i => { const a = i % n / n * 6.283, d = o.r * o.lobes[i % n] * e; return [o.x + Math.cos(a) * d, o.y + Math.sin(a) * d]; }; g.beginPath(); for (let i = 0; i <= n; i++) { const a = p(i), z = p(i + 1), m = [(a[0] + z[0]) / 2, (a[1] + z[1]) / 2]; i ? g.quadraticCurveTo(...a, ...m) : g.moveTo(...m); } g.fill(); }
      } else {
        if (!passe) { passe = true; document.querySelector(bombe.hash).scrollIntoView({ behavior: 'instant' }); history.replaceState(null, '', bombe.hash); }
        // Pleine, elle coule : son bord haut descend, en doigts inégaux
        const k = Math.max(0, (s - .72) / .75), y = k * k * H * 1.45 - H * .36, w = L / (doigts.length - 1); g.beginPath(); g.moveTo(0, H); g.lineTo(0, y + doigts[0] * H); for (let i = 1; i < doigts.length; i++) { const a = (i - 1) * w, z = i * w, m = (a + z) / 2; g.bezierCurveTo(m, y + doigts[i - 1] * H, m, y + doigts[i] * H, z, y + doigts[i] * H); } g.lineTo(L, H); g.fill();
        if (k >= 1.15) { c.remove(); delete bombe.dataset.jet; return; }
      }
      requestAnimationFrame(pas);
    }; requestAnimationFrame(pas);
  });
}
