// Le curseur de CIS mène la visite : il part de l'anneau et trace la route de section en section. Le trait déjà fait reste, léger ; derrière lui, une traînée vive.
// La route est faite de lignes droites aux coins ronds, par les marges et les creux entre deux sections : elle ne passe jamais sur un texte.
{
  const main = document.querySelector('main'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches, NS = 'http://www.w3.org/2000/svg';
  const boite = document.createElement('div'); boite.className = 'trace'; boite.setAttribute('aria-hidden', 'true');
  boite.innerHTML = `<svg><path class="trace__fait"/>${[1, 2, 3, 4, 5].map(i => `<path class="trace__vif" style="--n:${i}"/>`).join('')}</svg><div class="trace__curseur"><img src="images/curseur-cis.png" alt="" width="64" height="64"><span></span></div>`; main.append(boite);
  const svg = boite.querySelector('svg'), fait = boite.querySelector('.trace__fait'), vifs = [...boite.querySelectorAll('.trace__vif')], curseur = boite.querySelector('.trace__curseur'), nom = curseur.querySelector('span');
  let bords = [0, 0], long = 0, table = [], arrets = [], ou = 0, avant = 0, demande = 0, dernier = -2;
  function tracer() {
    const L = main.clientWidth, haut = e => { let y = 0; for (; e && e !== main; e = e.offsetParent) y += e.offsetTop; return y; }, marge = L < 760 ? 9 : Math.max(18, Math.min(42, L * .025)), R = L < 760 ? 14 : 34, D = L - marge, M = L / 2; bords = [marge + 40, D - 40];
    const P = []; arrets = []; const o = document.querySelector('.ouverture'); let x = M; P.push([M, haut(o) + o.offsetHeight - innerHeight * .13]);
    const aller = (nx, y) => { P.push([x, y], [nx, y]); x = nx; };
    document.querySelectorAll('[data-etape]').forEach(e => { const y = haut(e), air = parseFloat(getComputedStyle(e).paddingTop), c = e.dataset.cote === 'droite' ? D : marge; aller(c, y + (air > 60 ? 30 : -46)); arrets.push([y - innerHeight * .1, e.dataset.etape]); });
    const envoi = document.querySelector('#envoi'), y = haut(envoi) + envoi.offsetHeight / 2; let ex = 0; for (let e = envoi; e && e !== main; e = e.offsetParent) ex += e.offsetLeft; P.push([x, y], [x < ex ? ex - 14 : ex + envoi.offsetWidth + 16, y]);
    let d = `M${P[0]}`; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, e] = P[i], n = P[i + 1], t = Math.hypot(c - a, e - b); if (!t) continue; if (!n) { d += `L${c} ${e}`; continue; } const t2 = Math.hypot(n[0] - c, n[1] - e); if (!t2) continue; const r = Math.min(R, t / 2, t2 / 2); d += `L${c - (c - a) / t * r} ${e - (e - b) / t * r}Q${c} ${e} ${c + (n[0] - c) / t2 * r} ${e + (n[1] - e) / t2 * r}`; }
    svg.setAttribute('width', L); svg.setAttribute('height', main.scrollHeight); [fait, ...vifs].forEach(p => p.setAttribute('d', d)); long = fait.getTotalLength(); table = []; for (let s = 0; s <= long; s += 12) table.push(fait.getPointAtLength(s).y); fait.style.strokeDasharray = `${long} ${long}`; dernier = -2; suivre();
  }
  const cible = () => { const y = scrollY - main.offsetTop + innerHeight * .6; let a = 0, b = table.length - 1; if (!b || y >= table[b]) return long; while (a < b) { const m = (a + b + 1) >> 1; if (table[m] <= y) a = m; else b = m - 1; } return a * 12; };
  function battre(t) {
    demande = 0; const dt = Math.min((t - avant) / 1000 || 0, .05), but = cible(), ecart = but - ou; avant = t; if (calme || Math.abs(ecart) > innerHeight * 4) ou = but; else ou += ecart * (1 - Math.exp(-4.2 * dt));
    if (long) {
      const p = fait.getPointAtLength(ou), vite = Math.min(1, Math.abs(ecart) / 420), traine = 90 + vite * 420; fait.style.strokeDashoffset = long - ou;
      vifs.forEach((v, i) => { const l = Math.min(ou, traine * (1 - i * .18)); v.style.strokeDasharray = `${l} ${long + 10}`; v.style.strokeDashoffset = -(ou - l); });
      curseur.style.transform = `translate(${p.x}px,${p.y}px) scale(${1 + vite * .12})`; curseur.classList.toggle('a-gauche', p.x > main.clientWidth * .7); curseur.classList.toggle('en-route', p.x > bords[0] && p.x < bords[1]);   // son nom se lit dans les creux ; dans la marge, il gênerait les textes
      let n = -1; arrets.forEach(([y], i) => { if (p.y > y) n = i; }); if (n !== dernier) { dernier = n; nom.textContent = n < 0 ? 'Par ici' : arrets[n][1]; if (n >= 0 && !calme) { const o = document.createElement('i'); curseur.append(o); o.onanimationend = () => o.remove(); } }
    }
    if (Math.abs(ecart) > .5) suivre();
  }
  const suivre = () => { if (!demande) demande = requestAnimationFrame(battre); };
  addEventListener('scroll', suivre, { passive: true }); addEventListener('entree', suivre); new ResizeObserver(tracer).observe(main); document.fonts.ready.then(tracer);
}
