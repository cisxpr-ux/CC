// Le mur de « Comment ça se passe » : quatre dessins à la craie, un par ligne du ticket. Quand le ticket se tisse, le peintre les couvre de peinture, l'un après l'autre (Clément, 31/12/2026, 6 h 09).
// Dessins : DESSINS, [milieu, couleur, traits], dans la scène de 680 sur 640. Images : images/mur/, une planche de ChatGPT, fiche Codex « cis-mur ».
{
  const DESSINS = [
    [[124, 176], '#ff3f96', ['M-46 44C-84 34 -92 -56 -40 -66C-10 -72 30 -72 52 -62C94 -44 82 38 40 44C26 46 8 46 -4 45L-40 78Z', 'M-34 -10V-9', 'M2 -12V-11', 'M38 -10V-9']],
    [[362, 122], '#ffc629', ['M-78 -52Q-78 -66 -64 -66L66 -62Q80 -62 80 -48L76 48Q76 60 62 60L-66 56Q-80 56 -79 42Z', 'M-76 -30L78 -28', 'M-14 -8L34 14L12 20L4 42Z']],
    [[566, 268], '#36d3d6', ['M-58 -78C-70 -58 66 -72 58 -48C48 -26 -62 -44 -56 -20C-48 2 62 -14 58 10C50 32 -62 14 -56 38C-48 60 40 44 56 58', 'M-60 -78L-22 -92', 'M56 58L20 78']],
    [[556, 496], '#ff7a3d', ['M0 -72C96 -72 96 72 0 72C-96 72 -96 -72 0 -72Z', 'M0 -72C-44 -34 -44 34 0 72C44 34 44 -34 0 -72', 'M-66 -24C-24 -10 24 -10 66 -24', 'M-66 26C-24 12 24 12 66 26']],
  ], FLECHES = ['M226 110Q242 92 262 96M246 82L264 96L248 112', 'M462 134Q496 142 510 162M490 168L512 164L514 142', 'M572 372Q578 388 574 402M558 390L574 406L590 392'];
  const zone = document.querySelector('.deroule'), scene = zone.querySelector('.mur__scene'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches, peintre = scene.querySelector('.mur__peintre'), toile = scene.querySelector('canvas'), g = toile.getContext('2d');
  scene.querySelector('svg').innerHTML = DESSINS.map(([[x, y], c, t], n) => `<g class="dessin" transform="translate(${x} ${y})" style="--c:${c}">${['craie', 'noir', 'peint', 'reflet'].map(k => `<g class="${k}">${t.map(d => `<path d="${d}" pathLength="1"/>`).join('')}</g>`).join('')}</g>`).join('') + `<g class="fleches">${FLECHES.map(d => `<path d="${d}"/>`).join('')}</g>`;
  const dessins = [...scene.querySelectorAll('.dessin')], fleches = [...scene.querySelectorAll('.fleches path')]; let vu = false, parti = false, gouttes = [], image = 0, avant = 0;
  // Les gouttes vont de la buse au dessin
  function battre(t) {
    const dt = Math.min(.034, (t - avant) / 1000); avant = t; const f = toile.width / 680; g.setTransform(f, 0, 0, f, 0, 0); g.clearRect(0, 0, 680, 640); gouttes = gouttes.filter(o => (o.t += dt) < o.d);
    for (const o of gouttes) { if (o.t < 0) continue; const k = o.t / o.d, y = o.y0 + (o.y - o.y0) * k - Math.sin(k * 3.14) * o.h; g.fillStyle = o.c; g.beginPath(); g.ellipse(o.x0 + (o.x - o.x0) * k, y, o.r * 1.7, o.r, Math.atan2(o.y - o.y0, o.x - o.x0), 0, 7); g.fill(); }
    image = gouttes.length ? requestAnimationFrame(battre) : 0;
  }
  function gicler([[x, y], c], n) {
    const h = (a, b) => a + Math.random() * (b - a); toile.width = scene.clientWidth * Math.min(devicePixelRatio, 2); toile.height = toile.width * 640 / 680; for (let i = 0; i < 34; i++) gouttes.push({ x0: 318, y0: 432, x: x + h(-60, 60), y: y + h(-55, 55), r: h(2.5, 8), t: -i * .018, d: h(.3, .45), h: h(10, 60), c }); if (!image) { avant = performance.now(); image = requestAnimationFrame(battre); }
    peintre.animate([{ rotate: '0deg' }, { rotate: `${[-9, -4, 3, 7][n]}deg`, translate: '0 -6px', offset: .2 }, { rotate: `${[-6, -2, 1, 4][n]}deg`, offset: .75 }, { rotate: '0deg' }], { duration: 640, easing: 'ease-in-out' });
  }
  function peindre() { if (!vu || !parti || zone.classList.contains('est-peint')) return; zone.classList.add('est-peint'); dessins.forEach((d, n) => setTimeout(() => { if (!calme) gicler(DESSINS[n], n); setTimeout(() => { d.classList.add('est-fait'); fleches[n]?.classList.add('est-fait'); }, calme ? 0 : 260); }, calme ? 0 : 250 + n * 700)); }
  zone.addEventListener('ticket', () => { parti = true; peindre(); });
  new IntersectionObserver(([e]) => { vu = e.intersectionRatio >= .45; zone.classList.toggle('est-vu', e.isIntersecting); peindre(); }, { threshold: [0, .45] }).observe(scene);
}
