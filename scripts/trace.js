// SEA mène la visite. Son curseur, celui du Mac de Clément, à sa vraie taille (32 points, la flèche en fait 15), suit la route et tourne avec elle ; sa traînée sort de derrière lui :
// quelques lettres aux couleurs de SEA, assez grandes pour se lire, qui s'écartent et s'éteignent (Clément, 31/12/2026 : « pas un vieux trait », « pas des points », « un petit peu »).
// La route est faite de lignes droites aux coins ronds, par les marges et les creux entre deux sections : elle ne passe jamais sur un texte.
{
  const main = document.querySelector('main'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches, PAS = 5, N = 58;
  const boite = document.createElement('div'); boite.className = 'trace'; boite.setAttribute('aria-hidden', 'true');
  boite.innerHTML = '<canvas></canvas><div class="trace__curseur"><img src="images/curseur-cis.png" alt="" width="32" height="32"><span><b>S</b><b>E</b><b>A</b></span></div>'; main.append(boite);
  const toile = boite.querySelector('canvas'), g = toile.getContext('2d'), curseur = boite.querySelector('.trace__curseur'), fleche = curseur.querySelector('img');
  const TEINTES = [[143, 107, 255], [196, 92, 246], [255, 92, 168], [255, 138, 76], [255, 201, 60], [54, 211, 214]], RAMPE = [...'SEA#8B3C@axs'], alea = k => { const v = Math.sin(k * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  const lettres = Array.from({ length: N }, (_, i) => ({ s: (i / N) ** 1.15, h: alea(i), l: alea(i + 999) * 2 - 1, r: alea(i + 5555) }));
  let long = 0, X = [], Y = [], bords = [0, 0], ou = 0, elan = 0, tour = null, avant = 0, demande = 0, visible = true, peint = 0, L = 0, H = 0, ppp = 1, haut0 = -1, dernier = -1, arrets = [];
  function tracer() {
    L = main.clientWidth; const haut = e => { let y = 0; for (; e && e !== main; e = e.offsetParent) y += e.offsetTop; return y; }, marge = L < 760 ? 10 : Math.max(18, Math.min(42, L * .025)), R = L < 760 ? 14 : 40, D = L - marge, M = L / 2; bords = [marge + 34, D - 34];
    const P = []; arrets = []; const o = document.querySelector('.ouverture'); let x = M; P.push([M, haut(o) + o.offsetHeight - innerHeight * .13]);
    const aller = (nx, y) => { P.push([x, y], [nx, y]); x = nx; };
    document.querySelectorAll('[data-etape]').forEach(e => { const y = haut(e), air = parseFloat(getComputedStyle(e).paddingTop), c = e.dataset.cote === 'droite' ? D : marge; aller(c, y + (air > 60 ? 30 : -46)); arrets.push(y); });
    const envoi = document.querySelector('#envoi'), y = haut(envoi) + envoi.offsetHeight / 2; let ex = 0; for (let e = envoi; e && e !== main; e = e.offsetParent) ex += e.offsetLeft; P.push([x, y], [x < ex ? ex - 16 : ex + envoi.offsetWidth + 16, y]);
    /* La route en points serrés, ses coins en courbe, puis un point tous les PAS : tout se calcule ici, un tracé SVG interrogé point par point bloquait la page deux secondes */
    const F = [P[0]]; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, e] = P[i], n = P[i + 1], t = Math.hypot(c - a, e - b); if (!t) continue; if (!n) { F.push([c, e]); continue; } const t2 = Math.hypot(n[0] - c, n[1] - e); if (!t2) continue; const r = Math.min(R, t / 2, t2 / 2), A = [c - (c - a) / t * r, e - (e - b) / t * r], B = [c + (n[0] - c) / t2 * r, e + (n[1] - e) / t2 * r]; for (let k = 0; k <= 12; k++) { const u = k / 12, v = 1 - u; F.push([v * v * A[0] + 2 * v * u * c + u * u * B[0], v * v * A[1] + 2 * v * u * e + u * u * B[1]]); } }
    X = [F[0][0]]; Y = [F[0][1]]; long = 0; for (let i = 1; i < F.length; i++) { const [a, b] = F[i - 1], [c, e] = F[i], t = Math.hypot(c - a, e - b); for (let s = X.length * PAS - long; s <= t; s += PAS) { X.push(a + (c - a) * s / t); Y.push(b + (e - b) * s / t); } long += t; }
    H = Math.round(innerHeight * 1.7); ppp = Math.min(devicePixelRatio, 2); toile.width = L * ppp; toile.height = H * ppp; toile.style.height = `${H}px`; haut0 = -1; suivre();
  }
  const en = s => { const k = Math.max(0, Math.min(X.length - 1.001, s / PAS)), i = k | 0, f = k - i; return [X[i] + (X[i + 1] - X[i]) * f, Y[i] + (Y[i + 1] - Y[i]) * f]; }, cap = s => { const a = en(s - 6), b = en(s + 6); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  const cible = () => { const y = scrollY - main.offsetTop + innerHeight * .6; let a = 0, b = Y.length - 1; if (b < 1 || y >= Y[b]) return long - 1; while (a < b) { const m = (a + b + 1) >> 1; if (Y[m] <= y) a = m; else b = m - 1; } return a * PAS; };
  function dessiner(t, x, y) {
    const etroit = L < 760, traine = Math.min(ou, (etroit ? 130 : 210) + elan * (etroit ? 120 : 260)), large = etroit ? 6 : 15, haut = Math.max(0, Math.round(y - H * .62)); if (haut !== haut0) { haut0 = haut; toile.style.transform = `translateY(${haut}px)`; }
    g.setTransform(ppp, 0, 0, ppp, 0, -haut * ppp); g.clearRect(0, haut, L, H); g.textAlign = 'center'; g.textBaseline = 'middle'; let corps = 0;
    for (const e of lettres) {
      const s = ou - 11 - e.s * traine; if (s < 0 || etroit && e.r > .5) continue; const [px, py] = en(s), a = cap(s) + Math.PI / 2, ouvre = Math.min(1, e.s * 7) * (.35 + .65 * Math.sin(Math.min(1, e.s * 1.15) * Math.PI * .72 + .5)), onde = Math.sin(e.s * 16 - t * 3.4 + e.h) * large * .35 * Math.min(1, e.s * 4), k = e.l * large * ouvre + onde;
      const vie = (1 - e.s) ** 1.25 * (.72 + .28 * Math.sin(t * 5 + e.h * 40)); if (vie < .03) continue; const c = (e.s * 4.2 + t * .55 + e.r * .5) % TEINTES.length, i = c | 0, f = c - i, A = TEINTES[i], B = TEINTES[(i + 1) % TEINTES.length], taille = Math.round((etroit ? 9 : 11) + (1 - e.s) * (etroit ? 3 : 4));
      if (taille !== corps) { corps = taille; g.font = `800 ${taille}px ui-monospace,"SF Mono",Menlo,monospace`; } g.globalAlpha = Math.min(1, vie * 1.25); g.fillStyle = `rgb(${A.map((v, n) => Math.round(v + (B[n] - v) * f))})`;
      g.fillText(RAMPE[Math.min(RAMPE.length - 1, Math.floor(e.s * RAMPE.length * .9 + (Math.floor(t * 3 + e.h * 9) % 3)))], px + Math.cos(a) * k, py + Math.sin(a) * k);
    }
    g.globalAlpha = 1;
  }
  function battre(t) {
    demande = 0; if (!visible) return; const dt = Math.min((t - avant) / 1000 || 0, .05), but = cible(), ecart = but - ou; avant = t; if (calme || Math.abs(ecart) > innerHeight * 4) ou = but; else ou += ecart * (1 - Math.exp(-4.2 * dt)); elan += (Math.min(1, Math.abs(ecart) / 420) - elan) * (1 - Math.exp(-6 * dt));
    if (X.length > 2) {
      const [x, y] = en(ou), c = cap(ou) + (ecart < -4 ? Math.PI : 0); tour ??= c; tour += Math.atan2(Math.sin(c - tour), Math.cos(c - tour)) * (calme ? 1 : 1 - Math.exp(-11 * dt)); curseur.style.transform = `translate(${x}px,${y}px)`; fleche.style.rotate = `${tour + Math.PI * .75}rad`;   // sur l'image, la pointe regarde en haut à gauche
      curseur.classList.toggle('en-route', x > bords[0] && x < bords[1]); let n = -1; arrets.forEach((v, i) => { if (y > v) n = i; }); if (n !== dernier) { if (dernier !== -1 && n >= 0 && !calme) { const o = document.createElement('i'); curseur.append(o); o.onanimationend = () => o.remove(); } dernier = n; }
      if (Math.abs(ecart) > .5 || t - peint > 31) { peint = t; dessiner(calme ? 2 : t / 1000, x, y); }
    }
    if (!calme || Math.abs(ecart) > .5) suivre();
  }
  const suivre = () => { if (!demande && visible && !document.hidden) demande = requestAnimationFrame(battre); };
  addEventListener('scroll', suivre, { passive: true }); addEventListener('entree', suivre); document.addEventListener('visibilitychange', suivre); new ResizeObserver(tracer).observe(main); document.fonts.ready.then(tracer);
}
