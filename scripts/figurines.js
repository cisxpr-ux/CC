// Les figurines : une seule scène, l'une pousse l'autre. Relevé image par image sur le reel DgfYedTgSbf (SEA, outils/3DWEB/inspirations.md) :
// la nouvelle arrive floue par la droite en 0,15 s, dépasse sa taille, l'ancienne part en traînée ; le nom, puis la couleur, puis les débris suivent.
{
  const zone = document.querySelector('.figurines'), $ = q => zone.querySelector(q), calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scene = $('.figurines__scene'), geant = $('.figurines__geant'), dit = $('.figurines__dit'), faits = $('.figurines__faits'), rang = $('.figurines__rang');
  let ici = -1, corps = null, eclats = [], visible = false, demande = 0, avant = 0; const m = { x: 0, y: 0, vx: 0, vy: 0 };
  const image = (id, src) => `images/figurines/${id}${src}.webp`, ressort = 'cubic-bezier(.2,1.25,.35,1)';

  function poser(f) {
    const d = document.createElement('div'); d.className = 'figurine';
    d.innerHTML = `<img src="${image(f.id, '')}" alt="${f.nom}, figurine de collection" width="${f.taille?.[0] ?? 1100}" height="${f.taille?.[1] ?? 1377}" draggable="false">`;
    const e = f.eclats.map(([nom, x, y, l, z]) => { const s = document.createElement('div'); s.className = 'eclat'; s.style.cssText = `left:${x}%;top:${y}%;width:min(${l}vh,${l * 1.7}vw);z-index:${z > 2 ? 3 : 0};filter:${z > 2 ? `blur(${z * 3}px)` : 'none'}`; s.innerHTML = `<img src="${image(f.id, `-${nom}`)}" alt="" draggable="false">`; return { s, x, y, z, tour: (x * 7 + y * 13) % 40 - 20 }; });
    d.style.zIndex = 1; scene.append(...e.map(o => o.s), d); return [d, e];
  }
  function aller(i, sens = 1) {
    if (i === ici || !FIGURINES[i]) return; const f = FIGURINES[i], vieux = [corps, eclats]; ici = i; [corps, eclats] = poser(f);
    zone.style.cssText = `--fond-figurine:${f.fond};--geant:${f.geant};--accent:${f.accent};--sur:${f.sur};--geant-taille:${(132 / f.nom.length).toFixed(1)}vw`;
    geant.textContent = f.nom; dit.children[0].textContent = f.nom; dit.children[1].textContent = f.dit; faits.innerHTML = f.faits.map(([t, v]) => `<div><dt>${t}</dt><dd>${v}</dd></div>`).join('');
    [...rang.children].forEach((b, n) => b.setAttribute('aria-pressed', n === i));
    if (vieux[0]) { const fin = a => a.finished.then(() => a.effect.target.remove()); if (calme) [vieux[0], ...vieux[1].map(o => o.s)].forEach(e => e.remove()); else { fin(vieux[0].animate([{ transform: 'none', filter: 'blur(0)' }, { transform: `translateX(${-sens * 85}vw) rotate(${-sens * 16}deg)`, filter: 'blur(14px)' }], { duration: 340, easing: 'cubic-bezier(.5,0,.9,.5)', fill: 'forwards' })); vieux[1].forEach(o => fin(o.s.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }))); } }
    if (!calme) arriver(sens);
  }
  function arriver(sens) {
    corps.firstChild.animate([{ transform: `translateX(${sens * 80}vw) rotate(${sens * 14}deg) scale(.86)`, filter: 'blur(16px)' }, { transform: `translateX(${-sens * 2}vw) rotate(${-sens * 3}deg) scale(1.09)`, filter: 'blur(0)', offset: .42 }, { transform: 'none', filter: 'blur(0)' }], { duration: 860, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
    geant.animate([{ transform: `translateX(${sens * 40}vw)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 900, delay: 120, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
    [...dit.children, ...faits.children].forEach((e, n) => e.animate([{ transform: 'translateY(34px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 620, delay: 260 + n * 60, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
    // les débris jaillissent du choc, depuis la figurine
    eclats.forEach((o, n) => { const b = scene.getBoundingClientRect(); o.s.firstChild.animate([{ transform: `translate(${(50 - o.x) / 100 * b.width}px,${(56 - o.y) / 100 * b.height}px) rotate(${o.tour * 9}deg) scale(.1)`, opacity: 0 }, { opacity: 1, offset: .2 }, { transform: 'none', opacity: 1 }], { duration: 1000, delay: 330 + n * 25, easing: ressort, fill: 'backwards' }); });
  }
  function vivre(t) {
    demande = 0; if (!visible) return; const dt = Math.min((t - avant) / 1000 || 0, .05), k = 1 - Math.exp(-5 * dt); avant = t; m.x += (m.vx - m.x) * k; m.y += (m.vy - m.y) * k;
    const b = zone.getBoundingClientRect(), y = (b.top + b.height / 2) / innerHeight - .5;
    corps.style.transform = `rotateY(${m.x * 16}deg) rotateX(${-m.y * 7}deg) translate3d(${m.x * -14}px,${y * 40}px,0)`; geant.style.transform = `translate(${m.x * 34}px,${y * -90}px)`;
    eclats.forEach((o, n) => { o.s.style.transform = `translate3d(${m.x * -46 * o.z}px,${y * 150 * o.z + Math.sin(t / 1400 + n * 1.7) * 9 * o.z}px,0) rotate(${o.tour + Math.sin(t / 2300 + n) * 9}deg)`; });
    if (!calme) demande = requestAnimationFrame(vivre);
  }
  if (FIGURINES.length) {
    zone.hidden = false;
    if (FIGURINES.length > 1) rang.innerHTML = FIGURINES.map(f => `<button type="button" aria-label="${f.nom}"><img src="${image(f.id, '-tete')}" alt="" draggable="false"></button>`).join('');
    rang.onclick = e => { const n = [...rang.children].indexOf(e.target.closest('button')); if (n >= 0) aller(n, n > ici ? 1 : -1); };
    addEventListener('pointermove', e => { m.vx = e.clientX / innerWidth - .5; m.vy = e.clientY / innerHeight - .5; }, { passive: true });
    let x0 = null; scene.onpointerdown = e => { x0 = e.clientX; }; scene.onpointerup = e => { const d = e.clientX - x0; if (x0 !== null && Math.abs(d) > 50 && FIGURINES.length > 1) aller((ici - Math.sign(d) + FIGURINES.length) % FIGURINES.length, -Math.sign(d)); else if (!calme) arriver(1); x0 = null; };
    aller(0); corps.style.visibility = calme ? '' : 'hidden'; let venue = calme;
    new IntersectionObserver(([e]) => { if (!venue && e.intersectionRatio > .4) { venue = true; corps.style.visibility = ''; arriver(1); } }, { threshold: [.4, .5] }).observe(zone);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !demande) demande = requestAnimationFrame(vivre); }).observe(zone);
  } else document.querySelector('.barre a[href="#figurines"]').remove();
}
