// SEA mène la visite. Son curseur, celui du Mac de Clément, à sa vraie taille (32 points, la flèche en fait 15), suit
// la route et tourne avec elle ; sa traînée sort de derrière lui :
// un serpent de lettres à ses couleurs, une à une, qui ne se touchent jamais et ne touchent pas le curseur.
// Son nom n'est écrit nulle part.
// La route est faite de lignes droites aux coins ronds, par les marges et les creux entre deux sections : elle ne
// passe jamais sur un texte.
{
  const main = document.querySelector('main'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches, PAS = 5, N = 13;
  const boite = document.createElement('div'); boite.className = 'trace'; boite.setAttribute('aria-hidden', 'true');
  boite.innerHTML = '<canvas></canvas><div class="trace__curseur"><img src="images/curseur-cis.png" alt="" width="32" height="32"></div>'; main.append(boite);
  const toile = boite.querySelector('canvas'), g = toile.getContext('2d'), curseur = boite.querySelector('.trace__curseur'), fleche = curseur.querySelector('img');
  const TEINTES = [[143, 107, 255], [196, 92, 246], [255, 92, 168], [255, 138, 76], [255, 201, 60], [54, 211, 214]], RAMPE = [...'SEA#8B3C@axs'];
  let long = 0, X = [], Y = [], ou = 0, elan = 0, tour = null, avant = 0, demande = 0, visible = true, peint = 0, L = 0, H = 0, ppp = 1, haut0 = -1, dernier = -1, arrets = [], sens = 0; const queue = [1, 0];
  function tracer() {
    liberer();
    L = main.clientWidth; const haut = e => { let y = 0; for (; e && e !== main; e = e.offsetParent) y += e.offsetTop; return y; }, marge = L < 760 ? 10 : Math.max(18, Math.min(42, L * .025)), R = L < 760 ? 14 : 40, D = L - marge, M = L / 2;
    const P = []; arrets = []; const o = document.querySelector('.ouverture'); let x = M; P.push([M, haut(o) + o.offsetHeight - innerHeight * .13]);
    const aller = (nx, y) => { P.push([x, y], [nx, y]); x = nx; };
    document.querySelectorAll('[data-etape]').forEach(e => { const y = haut(e), air = parseFloat(getComputedStyle(e).paddingTop), c = e.dataset.cote === 'droite' ? D : marge; aller(c, y + (air > 60 ? 30 : -46)); arrets.push(y); });
    // Au bout de la route, l'enveloppe ; sans elle, le bas de la page
    const envoi = document.querySelector('#envoi');
    if (envoi) { const y = haut(envoi) + envoi.offsetHeight / 2; let ex = 0; for (let e = envoi; e && e !== main; e = e.offsetParent) ex += e.offsetLeft; P.push([x, y], [x < ex ? ex - 16 : ex + envoi.offsetWidth + 16, y]); } else P.push([x, main.offsetHeight - 80]);
    /* La route en points serrés, ses coins en courbe, puis un point tous les PAS : tout se calcule ici, un tracé
       SVG interrogé point par point bloquait la page deux secondes */
    const F = [P[0]]; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, e] = P[i], n = P[i + 1], t = Math.hypot(c - a, e - b); if (!t) continue; if (!n) { F.push([c, e]); continue; } const t2 = Math.hypot(n[0] - c, n[1] - e); if (!t2) continue; const r = Math.min(R, t / 2, t2 / 2), A = [c - (c - a) / t * r, e - (e - b) / t * r], B = [c + (n[0] - c) / t2 * r, e + (n[1] - e) / t2 * r]; for (let k = 0; k <= 12; k++) { const u = k / 12, v = 1 - u; F.push([v * v * A[0] + 2 * v * u * c + u * u * B[0], v * v * A[1] + 2 * v * u * e + u * u * B[1]]); } }
    X = [F[0][0]]; Y = [F[0][1]]; long = 0; for (let i = 1; i < F.length; i++) { const [a, b] = F[i - 1], [c, e] = F[i], t = Math.hypot(c - a, e - b); for (let s = X.length * PAS - long; s <= t; s += PAS) { X.push(a + (c - a) * s / t); Y.push(b + (e - b) * s / t); } long += t; }
    H = Math.round(innerHeight * 1.7); ppp = Math.min(devicePixelRatio, 2); toile.width = L * ppp; toile.height = H * ppp; toile.style.height = `${H}px`; haut0 = -1; suivre();
  }
  const en = s => { const k = Math.max(0, Math.min(X.length - 1.001, s / PAS)), i = k | 0, f = k - i; return [X[i] + (X[i + 1] - X[i]) * f, Y[i] + (Y[i + 1] - Y[i]) * f]; }, cap = s => { const a = en(s - 6), b = en(s + 6); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  const cible = () => { const y = scrollY - main.offsetTop + innerHeight * .6; let a = 0, b = Y.length - 1; if (b < 1 || y >= Y[b]) return long - 1; while (a < b) { const m = (a + b + 1) >> 1; if (Y[m] <= y) a = m; else b = m - 1; } return a * PAS; };
  // Le serpent : les lettres se suivent une à une sur la route, à distance l'une de l'autre et du curseur ; elles
  // ondulent de plus en plus vers la queue. Jamais deux qui se touchent.
  // Il est toujours derrière la flèche : quand elle fait demi-tour, il rentre en elle d'un côté et ressort de
  // l'autre. queue : [ce qui est sorti vers le haut, vers le bas]
  function dessiner(t, x, y) {
    const etroit = L < 760, n = etroit ? 8 : N, pas = (etroit ? 15 : 19) * (1 + .35 * elan), large = etroit ? 5 : 9, haut = Math.max(0, Math.round(y - H * .62)); if (haut !== haut0) { haut0 = haut; toile.style.transform = `translateY(${haut}px)`; }
    g.setTransform(ppp, 0, 0, ppp, 0, -haut * ppp); g.clearRect(0, haut, L, H); g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const [cote, sorti] of queue.entries()) for (let i = Math.ceil((1 - sorti) * n); i < n; i++) {
      const j = i - (1 - sorti) * n, s = ou + (cote ? 1 : -1) * (34 + j * pas); if (s < 0 || s > long) break; const [px, py] = en(s), a = cap(s) + Math.PI / 2, q = Math.min(1, j / (n - 1)), k = Math.sin(i * .85 - t * 3.6) * large * (.25 + .75 * q), c = (i * .42 - t * .5) % TEINTES.length, h = c < 0 ? c + TEINTES.length : c, m = h | 0, f = h - m, A = TEINTES[m], B = TEINTES[(m + 1) % TEINTES.length];
      g.font = `800 ${(etroit ? 11 : 14) - q * 3}px ui-monospace,"SF Mono",Menlo,monospace`; g.globalAlpha = 1 - q ** 2 * .8; g.fillStyle = `rgb(${A.map((v, o) => Math.round(v + (B[o] - v) * f))})`; g.fillText(RAMPE[(i * 5 + Math.floor(t * 1.6 + i * .37)) % RAMPE.length], px + Math.cos(a) * k, py + Math.sin(a) * k);
    }
    g.globalAlpha = 1;
  }
  // Dans une section qui reste en place pendant qu'on défile (l'agence, WoKp), SEA aussi : figée à l'écran, seules
  // ses lettres vivent ; elle repart d'où elle était dès que la page bouge
  const tenues = document.querySelectorAll('.metiers, .wokp, .vitrine, .vol'); let fige = -1, defile0 = scrollY;
  const tenue = () => [...tenues].find(e => { const b = e.getBoundingClientRect(); return b.top <= 0 && b.bottom >= innerHeight; });
  const liberer = () => { if (fige < 0) return; ou = Math.max(0, Math.min(long - 1, ou + scrollY - fige)); fige = -1; boite.style.position = boite.style.top = ''; };
  function battre(t) {
    demande = 0; if (!visible) return; const dt = Math.min((t - avant) / 1000 || 0, .05), but = cible(); let ecart = but - ou; avant = t; const pris = tenue(), glisse = scrollY - defile0; defile0 = scrollY; if (!pris) liberer(); else if (fige < 0 && Math.abs(ecart) < 14) { fige = scrollY; boite.style.position = 'fixed'; boite.style.top = `${main.offsetTop - scrollY}px`; } if (fige >= 0) ecart = 0; else if (pris && Y[Math.round(ou / PAS)] > pris.offsetTop + 60) { ou += glisse; ecart = but - ou; }
    if (fige < 0) ou = calme || Math.abs(ecart) > innerHeight * 4 ? but : ou + ecart * (1 - Math.exp(-4.2 * dt)); if (Math.abs(ecart) > 4) sens = ecart < 0 ? 1 : 0; queue.forEach((v, i) => { const vers = i === sens ? 1 : 0; queue[i] = calme ? vers : v + Math.sign(vers - v) * Math.min(Math.abs(vers - v), dt * 3.4); }); elan += ((fige >= 0 ? 0 : 1) * Math.min(1, Math.abs(ecart) / 420) - elan) * (1 - Math.exp(-6 * dt));
    if (X.length > 2) {
      const [x, y] = en(ou), c = cap(ou) + (sens ? Math.PI : 0); tour ??= c; tour += Math.atan2(Math.sin(c - tour), Math.cos(c - tour)) * (calme ? 1 : 1 - Math.exp(-11 * dt)); curseur.style.transform = `translate(${x}px,${y}px)`; fleche.style.rotate = `${tour + Math.PI * .75}rad`;   // sur l'image, la pointe regarde en haut à gauche
      let n = -1; arrets.forEach((v, i) => { if (y > v) n = i; }); if (n !== dernier) { if (dernier !== -1 && n >= 0 && !calme) { const o = document.createElement('i'); curseur.append(o); o.onanimationend = () => o.remove(); } dernier = n; }
      if (Math.abs(ecart) > .5 || t - peint > 31) { peint = t; dessiner(calme ? 2 : t / 1000, x, y); }
    }
    if (!calme || Math.abs(ecart) > .5) suivre();
  }
  const suivre = () => { if (!demande && visible && !document.hidden) demande = requestAnimationFrame(battre); };
  addEventListener('scroll', suivre, { passive: true }); addEventListener('entree', suivre); document.addEventListener('visibilitychange', suivre); new ResizeObserver(tracer).observe(main); document.fonts.ready.then(tracer);
}
