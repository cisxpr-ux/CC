// « Le burger » : dix étages, chacun détouré seul (images/burger/), et SPLASH derrière quand il s'ouvre (splash.js).
//   BURGER(e, gagner) → { montrer, cacher }   e : la boîte de l'écran ; rien ne tourne quand elle ne se voit pas
const BURGER = (() => {
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Le burger : COUCHES, [gauche, haut, large, haute] une fois ouvert ; FERME, leur haut une fois monté ; RANG,
  // laquelle passe devant. On tire vers le haut ou on touche : il s'ouvre, chaque étage avec son ressort.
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
  return burger;
})();
