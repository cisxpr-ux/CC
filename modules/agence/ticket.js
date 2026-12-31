// Comment ça se passe. Une matière de lettres flotte ; on touche le bouton, elle tisse le ticket de haut en bas, lettre par lettre à ses vraies couleurs, et le vrai ticket apparaît derrière son bord.
// Une fois sorti, il reste : remonter ou redescendre n'y change rien (Clément, 31/12/2026, 5 h 27). Les textes : ETAPES, dans contenu/agence.js. Planche de lettres : glyphes.js.
{
  const $ = (q, d = document) => d.querySelector(q), $$ = (q, d = document) => [...d.querySelectorAll(q)], calme = matchMedia('(prefers-reduced-motion: reduce)').matches, alea = k => { const v = Math.sin(k * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  const zone = $('.deroule'), ticket = $('.ticket'), toile = $('.ticket__lettres'), bouton = $('.deroule__bouton'), DUREE = 3.1;
  $('.ticket__lignes').innerHTML = ETAPES.map(([t, d, s]) => `<li><div><h3>${t}</h3><p>${d}</p></div><img src="images/stickers/${s}.webp" alt="" width="256" height="256" draggable="false"></li>`).join('');
  $('.ticket__code').innerHTML = Array.from({ length: 46 }, (_, i) => `<i style="width:${1 + (alea(i + 5) * 4 | 0)}px"></i>`).join('');
  let l = null, sorti = false, depart = 0, visible = false, demande = 0, pret = false, lu = '', bords = [0, 1];
  const finir = () => { sorti = true; zone.classList.add('est-sorti'); ticket.style.maskImage = ''; toile.remove(); l?.g.getExtension('WEBGL_lose_context')?.loseContext(); l = null; };
  // Le ticket, dessiné petit : une case par lettre, à la couleur de ce qu'il y a dessous
  async function lire() {
    const b = ticket.getBoundingClientRect(), t = toile.getBoundingClientRect(), cle = `${b.width | 0}x${b.height | 0}`; if (!b.width || cle === lu) return; lu = cle;
    await Promise.all([document.fonts.ready, ...$$('img', ticket).map(i => i.decode().catch(() => {}))]); if (!l) return;
    const cl = b.width < 420 ? 4.6 : 5.6, ch = cl * 1.4, C = Math.round(b.width / cl), R = Math.round(b.height / ch), x0 = b.left - t.left, y0 = b.top - t.top, ppp = Math.min(devicePixelRatio, 2), p = Object.assign(document.createElement('canvas'), { width: C, height: R }).getContext('2d', { willReadFrequently: true });
    p.scale(C / b.width, R / b.height); p.imageSmoothingQuality = 'high'; const ou = e => { const r = e.getBoundingClientRect(); return [r.left - b.left, r.top - b.top, r.width, r.height]; };
    for (const e of $$('.ticket__haut,.ticket__corps,.ticket__souche', ticket)) { p.fillStyle = getComputedStyle(e).backgroundColor; p.beginPath(); p.roundRect(...ou(e), e.matches('.ticket__haut') ? [26, 26, 0, 0] : e.matches('.ticket__souche') ? [0, 0, 16, 16] : 0); p.fill(); }
    for (const e of $$('h3,p,.ticket__total span,.ticket__total b', ticket)) { if (e.querySelector('span')) continue; const s = getComputedStyle(e), [x, y, w, h] = ou(e); p.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; p.fillStyle = s.color; p.textBaseline = 'middle'; p.textAlign = s.textAlign === 'center' ? 'center' : 'left'; p.fillText(e.textContent, s.textAlign === 'center' ? x + w / 2 : x, y + h / 2, w); }
    p.fillStyle = '#17181b'; for (const e of $$('.ticket__code i', ticket)) p.fillRect(...ou(e)); for (const e of $$('img', ticket)) p.drawImage(e, ...ou(e));
    const px = p.getImageData(0, 0, C, R).data, d = [];
    for (let k = 0; k < C * R; k++) { const o = k * 4; if (px[o + 3] < 100) continue; const u = (k % C + .5) / C, v = (Math.floor(k / C) + .5) / R, r = [px[o], px[o + 1], px[o + 2]].map(n => n / 255), clair = r[0] * .3 + r[1] * .59 + r[2] * .11, sombre = clair < .22; d.push(x0 + u * b.width, y0 + v * b.height, u, v, ...(sombre ? [.36, .34, .42] : r), sombre ? .55 : Math.min(.98, .5 + clair * .5), alea(k), alea(k + 9e4)); }
    toile.width = Math.round(t.width * ppp); toile.height = Math.round(t.height * ppp); l.charger(d); l.g.uniform2f(l.u.taille, t.width, t.height); l.g.uniform4f(l.u.boite, x0, y0, b.width, b.height); l.g.uniform1f(l.u.ppp, ppp); l.g.uniform1f(l.u.corps, ch * 1.36); bords = [0, 1]; pret = true;
  }
  const monter = () => { l = CabGlyphes(toile, `
    attribute vec2 but, uv; attribute vec4 encre; attribute vec2 sort; uniform vec2 taille; uniform vec4 boite; uniform float t, k, ppp, corps, bord;
    float doux(float x) { x = clamp(x, 0., 1.); return x * x * (3. - 2. * x); }
    void main() {
      /* Au repos : un grand ruban qui se tord dans la place du ticket ; une lettre sur trois s'y voit */
      float a = sort.x * 6.2832 + t * (.16 + sort.y * .12), h = (sort.y - .5) * 2.; vec2 m = boite.xy + boite.zw * .5;
      float tord = sin(a * 2. + t * .5) * .5 + .5; vec2 ruban = m + vec2(cos(a) * boite.z * (.44 + .1 * h * tord), sin(a) * boite.w * .36 + sin(a * 3. - t * .8) * boite.w * .05 + h * boite.w * .075 * (.35 + tord));
      /* Elles partent du ruban et prennent leur maille, le haut d'abord */
      float vol = doux((k * 1.5 - uv.y * .92 - sort.x * .16) / .34), arc = sin(vol * 3.1416), tour = (1. - vol) * vol * 3.4 * (sort.y - .5); vec2 v = ruban - but; float c = cos(tour), s = sin(tour);
      vec2 p = but + vec2(c * v.x - s * v.y, s * v.x + c * v.y) * (1. - vol);
      gl_Position = vec4(p.x / taille.x * 2. - 1., 1. - p.y / taille.y * 2., 0., 1.); gl_PointSize = ppp * corps * (1. + arc * .7);
      float vague = .5 + .5 * sin(a * 4. - t * 1.6), bond = step(.93, fract(sort.x * 71. + floor(t * 2. + sort.x * 9.) * .381));
      rang = min(floor(clamp(mix(.2 + .65 * vague * tord, encre.a, vol), 0., .999) * RAMPE) + bond * (1. - vol), RAMPE - 1.);
      vec3 repos = mix(vec3(1., .35, .17), vec3(1., .79, .16), tord); repos = mix(repos, vec3(.95, .36, .66), smoothstep(.3, 1., h)); teinte = mix(repos * (.55 + .45 * vague), mix(encre.rgb, vec3(1.), arc * .3), vol);
      voile = mix(step(.62, fract(sort.x * 37.7)), 1., doux(vol * 5.)) * (1. - smoothstep(bord - .015, bord - .05, uv.y)); penche = arc * (sort.x - .5) * 4.;
    }`, ['taille', 'boite', 't', 'k', 'ppp', 'corps', 'bord'], [['but', 2], ['uv', 2], ['encre', 4], ['sort', 2]]); };
  function battre(t) {
    demande = 0; if (!visible || sorti) return; demande = requestAnimationFrame(battre); if (!pret) return; const s = depart ? (t - depart) / 1000 : 0, k = Math.min(1, s / DUREE), bord = depart ? Math.min(1.12, Math.max(-.06, (k * 1.5 - .5) / .92 * 1.02)) : -.06;
    l.g.uniform1f(l.u.t, t / 1000); l.g.uniform1f(l.u.k, k); l.g.uniform1f(l.u.bord, bord); l.dessiner();
    if (depart) { ticket.style.maskImage = `linear-gradient(180deg,#000 ${(bord * 100 - 3).toFixed(2)}%,transparent ${(bord * 100).toFixed(2)}%)`; if (bord > 1.05) finir(); }
  }
  const suivre = () => { if (!demande && visible && !sorti) demande = requestAnimationFrame(battre); };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (!visible || sorti) return; if (!l) { if (calme) return; monter(); if (!l) return; new ResizeObserver(() => { if (l && !depart) lire(); }).observe(ticket); } lire(); suivre(); }, { rootMargin: '30% 0px' }).observe(ticket);
  bouton.onclick = () => { if (depart || sorti) return; zone.classList.add('est-parti'); zone.dispatchEvent(new Event('ticket')); const b = ticket.getBoundingClientRect(); if (b.top < 0 || b.bottom > innerHeight) ticket.scrollIntoView({ block: 'center', behavior: calme ? 'auto' : 'smooth' }); if (!pret) { finir(); return; } depart = performance.now(); };
}
