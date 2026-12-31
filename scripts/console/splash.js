// SPLASH, dans la police de Hashtag, derrière le burger qui s'ouvre : les lettres claquent de chaque côté, la sauce gicle du milieu, s'écrase sur la vitre et coule ; refermé, elle glisse et s'en va (Clément, 31/12/2026, 5 h 31).
//   const s = SPLASH(boite)   s.jaillir() ; s.partir() ; s.battre(dt) ; s.tailler(l, h)
const SPLASH = boite => {
  const SAUCES = [['#e0261b', '#ff8d7a'], ['#ffb516', '#ffe9a3'], ['#fff1d2', '#ffffff'], ['#e0261b', '#ff8d7a'], ['#b5151a', '#ff7a6b']], TOUR = [-13, 6, -5, 7, -6, 12], calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  boite.insertAdjacentHTML('afterbegin', `<canvas class="pce__sauce" aria-hidden="true"></canvas><p class="pce__splash" aria-hidden="true">${['SPL', 'ASH'].map(m => `<span>${[...m].map(l => `<b>${l}</b>`).join('')}</span>`).join('')}</p>`);
  const c = boite.querySelector('.pce__sauce'), g = c.getContext('2d'), lettres = [...boite.querySelectorAll('.pce__splash b')], hasard = (a, b) => a + Math.random() * (b - a); let L = 0, H = 0, U = 1, gouttes = [], la = false;
  // Une éclaboussure : un corps à lobes, des perles autour, une ou deux coulures
  const tache = r => ({ lobes: Array.from({ length: 11 }, (_, i) => hasard(.72, i % 2 ? .95 : 1.35) * r), perles: Array.from({ length: 5 }, () => { const a = hasard(0, 6.28), d = hasard(1.5, 2.3) * r; return [Math.cos(a) * d, Math.sin(a) * d, hasard(.09, .24) * r]; }), coule: Array.from({ length: r > U * .032 ? 2 : 1 }, () => [hasard(-.5, .5) * r, hasard(.13, .22) * r, hasard(1.2, 3.4) * r]) });
  function jaillir() {
    if (la || !L) return; la = true; gouttes = gouttes.filter(o => o.pose && !o.part);
    for (let i = 0; i < 34; i++) { const a = i / 34 * 6.283 + hasard(-.12, .12), loin = hasard(.66, 1.08), r = U * (i % 3 ? hasard(.009, .02) : hasard(.03, .052)); gouttes.push({ x: L / 2, y: H * .52, ax: L / 2, ay: H * .52, bx: L / 2 + Math.cos(a) * L * .5 * loin, by: H / 2 + Math.sin(a) * H * .5 * loin, r, t: calme ? 1 : -hasard(0, .09), d: hasard(.26, .5), haut: hasard(.05, .22) * H, teinte: SAUCES[i % SAUCES.length], pose: false, vie: 0, chute: 0, v: 0, ...tache(r) }); }
    lettres.forEach((l, i) => { l.getAnimations().forEach(x => x.cancel()); l.style.scale = 1; l.style.rotate = `${TOUR[i]}deg`; if (!calme) l.animate([{ scale: 0, rotate: `${-TOUR[i] * 3}deg`, translate: `${i < 3 ? 120 : -120}% 30%` }, { scale: 1.32, rotate: `${TOUR[i] * 1.6}deg`, translate: '0 -8%', offset: .5 }, { scale: .92, offset: .72 }, { scale: 1, rotate: `${TOUR[i]}deg`, translate: '0 0' }], { duration: 560, delay: Math.abs(2.5 - i) * 45, easing: 'ease-out', fill: 'backwards' }); });
  }
  function partir() { if (!la) return; la = false; for (const o of gouttes) { o.part = true; o.v = hasard(.1, .7) * H; } lettres.forEach((l, i) => { l.style.scale = 0; if (!calme) l.animate([{ scale: 1 }, { scale: 1.12, offset: .3 }, { scale: 0, translate: `${i < 3 ? 100 : -100}% 0` }], { duration: 260, easing: 'ease-in' }); }); }
  function peindre(o) {
    const [fond, clair] = o.teinte, r = o.r; g.fillStyle = fond;
    if (!o.pose) { const q = r * 3.2 * (1 - Math.max(0, o.t / o.d) * .5); g.save(); g.translate(o.x, o.y); g.rotate(Math.atan2(o.y - o.ay, o.x - o.ax)); g.beginPath(); g.moveTo(-q, 0); g.quadraticCurveTo(-r * .4, -r, r * .3, -r * .92); g.arc(r * .3, 0, r * .92, -1.57, 1.57); g.quadraticCurveTo(-r * .4, r, -q, 0); g.fill(); g.fillStyle = clair; g.beginPath(); g.ellipse(r * .35, -r * .4, r * .3, r * .15, 0, 0, 7); g.fill(); g.restore(); return; }
    const e = 1 + .5 * Math.exp(-o.vie * 9) * Math.cos(o.vie * 30), n = o.lobes.length, y0 = o.y + o.chute, p = i => { const a = i % n / n * 6.283, d = o.lobes[i % n] * e; return [o.x + Math.cos(a) * d, y0 + Math.sin(a) * d]; };
    g.beginPath(); for (let i = 0; i <= n; i++) { const a = p(i), b = p(i + 1), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; i ? g.quadraticCurveTo(...a, ...m) : g.moveTo(...m); } g.fill();
    for (const [x, y, t] of o.perles) { g.beginPath(); g.arc(o.x + x * e, y0 + y * e, t, 0, 7); g.fill(); }
    for (const [dx, l, long] of o.coule) { const x = o.x + dx, h = y0 + r * .7 + long * (1 - Math.exp(-o.vie * .9)); g.beginPath(); g.moveTo(x - l * 1.5, y0); g.quadraticCurveTo(x - l * .7, y0 + r * .9, x - l, h); g.arc(x, h, l, 3.1416, 0, true); g.quadraticCurveTo(x + l * .7, y0 + r * .9, x + l * 1.5, y0); g.fill(); }
    g.strokeStyle = clair; g.lineWidth = r * .13; g.lineCap = 'round'; g.beginPath(); g.arc(o.x, y0, r * .55 * e, 3.5, 4.5); g.stroke();
  }
  return { jaillir, partir,
    tailler(l, h) { L = l; H = h; U = Math.min(l, h * 1.4); const f = Math.min(devicePixelRatio, 2); c.width = l * f; c.height = h * f; g.setTransform(f, 0, 0, f, 0, 0); gouttes = []; if (la) { la = false; jaillir(); } },
    battre(dt) {
      if (!gouttes.length) return; g.clearRect(0, 0, L, H); gouttes = gouttes.filter(o => o.y + o.chute < H * 1.4);
      for (const o of gouttes) { if (o.part) { o.v += H * 3 * dt; if (o.pose) o.chute += o.v * dt; else o.y += o.v * dt; } if (o.pose) o.vie += dt; else if (!o.part) { o.t += dt; if (o.t < 0) continue; const k = Math.min(1, o.t / o.d), q = 1 - (1 - k) ** 2; o.ax = o.x; o.ay = o.y; o.x = L / 2 + (o.bx - L / 2) * q; o.y = H * .52 + (o.by - H * .52) * q - Math.sin(k * 3.1416) * o.haut; if (k >= 1) o.pose = true; } peindre(o); }
    } };
};
