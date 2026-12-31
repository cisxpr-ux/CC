// « On fait le tien ? » : on touche son commerce et ses envies, de vrais objets en autocollants ; l'affiche collée au mur s'écrit sous les yeux ; à l'envoi elle se plie dans l'enveloppe, qui décolle, et le message est prêt (Clément, 31/12/2026, 6 h 09).
// Les choix : COMMERCES et ENVIES ; WHATSAPP rempli, le message part là, sinon par e-mail (contenu/parler.js).
{
  const $ = (q, d = document) => d.querySelector(q), $$ = (q, d = document) => [...d.querySelectorAll(q)], zone = $('.parler'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const metier = $('#metier'), boutiques = $('.commerces'), envies = $('.envies'), affiche = $('.affiche'), colle = $('.affiche__objet'), lignes = $('.affiche__lignes'), envoi = $('#envoi'), copie = $('#copie'), COURRIEL = envoi.href.split('?')[0];
  const bouton = (nom, image, plus) => `<button type="button" aria-pressed="false"${plus}><span><i aria-hidden="true"></i><img src="${image}" alt="" width="256" height="256" loading="lazy" draggable="false"></span><b>${nom}</b></button>`;
  boutiques.innerHTML = COMMERCES.map(([n, dit, f]) => bouton(n, f, ` data-dit="${dit}"`)).join(''); envies.innerHTML = ENVIES.map(([n, dit, f]) => bouton(n, `images/stickers/${f}.webp`, ` data-dit="${dit}"`)).join('');
  const pris = d => $$('[aria-pressed=true]', d), voulu = () => pris(envies).map(b => b.dataset.dit);
  // Le rendez-vous : il propose un jour et une heure, l'affiche l'écrit, le message le demande
  const jours = $('.jours'), heures = $('.heures'), prenom = $('#prenom'), telephone = $('#telephone'), quand = $('.affiche__quand'), signe = $('.affiche__signe'), whatsapp = $('#whatsapp'), Maj = t => t[0].toUpperCase() + t.slice(1), dire = (d, o) => d.toLocaleDateString('fr-FR', o).replace(/\p{L}+/gu, m => m.length > 1 ? Maj(m) : m).replace('.', '');
  const DATES = []; for (let i = 1; DATES.length < 6; i++) { const d = new Date(); d.setDate(d.getDate() + i); if (d.getDay()) DATES.push(d); }
  jours.innerHTML = DATES.map(d => `<button type="button" aria-pressed="false" data-dit="${dire(d, { weekday: 'long', day: 'numeric', month: 'long' })}"><span>${dire(d, { weekday: 'short' })}</span><b>${d.getDate()}</b><span>${dire(d, { month: 'short' })}</span></button>`).join(''); heures.innerHTML = HEURES.map(h => `<button type="button" aria-pressed="false" data-dit="${h}">${h}</button>`).join('');
  const choisi = d => pris(d)[0]?.dataset.dit, rendezvous = () => [choisi(jours), choisi(heures) && `à ${choisi(heures)}`].filter(Boolean).join(' ');
  const message = () => ['Bonjour Charles,', '', prenom.value.trim() ? `Moi, c'est ${prenom.value.trim()}.` : '', metier.value.trim() ? `Mon activité : ${metier.value.trim()}.` : '', voulu().length ? `J'aimerais : ${voulu().join(', ')}.` : '', '', rendezvous() ? `On se parle ${rendezvous()} ?` : 'On en parle ?', telephone.value.trim() ? `Mon numéro : ${telephone.value.trim()}` : ''].filter((l, i, t) => l || t[i - 1]).join('\n');
  const adresser = () => { envoi.href = WHATSAPP ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message())}` : `${COURRIEL}?subject=${encodeURIComponent('Mon site')}&body=${encodeURIComponent(message())}`; if (WHATSAPP) whatsapp.href = envoi.href; }; whatsapp.hidden = !WHATSAPP;

  /* ---------- L'affiche s'écrit au marqueur, lettre par lettre ---------- */
  const plumes = new Map();
  const tracer = (e, texte, poser) => { clearInterval(plumes.get(e)); if (calme) { poser(texte); return; } let n = 0; poser(''); plumes.set(e, setInterval(() => { poser(texte.slice(0, ++n)); if (n >= texte.length) clearInterval(plumes.get(e)); }, 24)); };
  const claquer = e => { if (!calme) e.animate([{ scale: 2.1, rotate: '-22deg', opacity: 0 }, { scale: .9, opacity: 1, offset: .6 }, { scale: 1 }], { duration: 340, easing: 'cubic-bezier(.4,0,.6,1)' }); };
  const secouer = b => { if (!calme) $('img', b).animate([{ scale: 1 }, { scale: '1.16 .82', offset: .2 }, { scale: '.9 1.18', translate: '0 -14%', offset: .5 }, { scale: '1.06 .95', offset: .8 }, { scale: 1 }], { duration: 460, easing: 'ease-out' }); };
  boutiques.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const oui = b.getAttribute('aria-pressed') !== 'true'; for (const x of boutiques.children) x.setAttribute('aria-pressed', x === b && oui); secouer(b);
    if (oui) { colle.src = $('img', b).src; colle.hidden = false; claquer(colle); tracer(metier, b.dataset.dit, v => { metier.value = v; adresser(); }); } else { clearInterval(plumes.get(metier)); metier.value = ''; colle.hidden = true; } adresser();
  };
  metier.addEventListener('input', () => { clearInterval(plumes.get(metier)); for (const x of boutiques.children) x.setAttribute('aria-pressed', false); colle.hidden = true; adresser(); });
  envies.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const oui = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', oui); secouer(b);
    if (oui) { const l = document.createElement('li'); l.dataset.dit = b.dataset.dit; l.innerHTML = `<img src="${$('img', b).src}" alt="" width="256" height="256"><span></span>`; lignes.append(l); claquer(l.firstChild); tracer(l, b.dataset.dit, v => { l.lastChild.textContent = v; }); }
    else { const l = $$('li', lignes).find(x => x.dataset.dit === b.dataset.dit); clearInterval(plumes.get(l)); l?.remove(); } lignes.classList.toggle('est-vide', !lignes.children.length); adresser();
  };
  /* ---------- Trois pas : son commerce, ses envies, le rendez-vous ---------- */
  const volets = $$('.volet'), pas = $$('.pas button'), cadre = $('.volets'), suite = $('.suite'), retour = $('.parler__retour'); let ici = 0;
  const caler = () => { cadre.style.height = `${volets[ici].offsetHeight}px`; };
  const aller = (n, main) => { const sens = Math.sign(n - ici); ici = n; volets.forEach((v, i) => { v.inert = i !== n; v.classList.toggle('est-la', i === n); v.style.setProperty('--x', i < n ? '-1' : '1'); }); pas.forEach((b, i) => { b.toggleAttribute('aria-current', i === n); b.classList.toggle('est-fait', i < n); }); $('.pas').style.setProperty('--n', n); retour.hidden = !n; suite.hidden = n === volets.length - 1; caler(); if (main && sens && $('.pas').getBoundingClientRect().top < 60) $('.pas').scrollIntoView({ behavior: calme ? 'auto' : 'smooth', block: 'start' }); };
  pas.forEach((b, i) => { b.onclick = () => aller(i, true); }); suite.onclick = () => aller(ici + 1, true); retour.onclick = () => aller(ici - 1, true); aller(0); new ResizeObserver(caler).observe(volets[0]); document.fonts.ready.then(caler);
  const dater = () => { const r = rendezvous(); tracer(quand, r ? `${r} ?` : 'On en parle ?', v => { quand.textContent = v; }); quand.classList.toggle('est-pris', !!r); adresser(); };
  for (const l of [jours, heures]) l.onclick = e => { const b = e.target.closest('button'); if (!b) return; const oui = b.getAttribute('aria-pressed') !== 'true'; for (const x of l.children) x.setAttribute('aria-pressed', x === b && oui); if (!calme) b.animate([{ scale: 1 }, { scale: '1.12 .84', offset: .3 }, { scale: '.94 1.1', offset: .6 }, { scale: 1 }], 360); dater(); };
  prenom.oninput = () => { signe.hidden = !prenom.value.trim(); signe.textContent = prenom.value.trim(); adresser(); }; telephone.oninput = adresser;
  $('.parler form').addEventListener('submit', e => e.preventDefault()); adresser();
  copie.onclick = async () => { let dit = 'Message copié'; try { await navigator.clipboard.writeText(message()); } catch { dit = 'Copie refusée'; } copie.textContent = dit; setTimeout(() => { copie.textContent = 'Copier le message'; }, 1800); };

  /* ---------- L'envoi : l'affiche se plie, l'enveloppe l'avale, prend son élan, fait un tour et s'en va en semant la peinture ; le message s'ouvre quand elle sort de l'écran ---------- */
  let vole = false;
  envoi.addEventListener('click', e => {
    if (calme || e.metaKey || e.ctrlKey) return; e.preventDefault(); if (vole) return; vole = true;
    const lettre = $('img', envoi), a = affiche.getBoundingClientRect(), b = lettre.getBoundingClientRect(), X = b.left + b.width / 2, Y = b.top + b.height / 2, L = innerWidth, H = innerHeight, h = (p, q) => p + Math.random() * (q - p);
    affiche.animate([{ transform: 'none' }, { transform: 'scale(1.03,.94) rotate(-2deg)', offset: .18 }, { transform: 'scale(.62,.4) rotate(9deg)', offset: .5 }, { transform: `translate(${X - a.left - a.width / 2}px,${Y - a.top - a.height / 2}px) scale(0) rotate(24deg)` }], { duration: 620, easing: 'cubic-bezier(.5,0,.7,.6)', fill: 'forwards' });
    lettre.animate([{ scale: 1 }, { scale: 1, offset: .82 }, { scale: '1.3 .72', offset: .9 }, { scale: '.86 1.2', offset: .96 }, { scale: 1 }], { duration: 700 });
    const c = Object.assign(document.createElement('canvas'), { className: 'jet' }), g = c.getContext('2d'), f = Math.min(devicePixelRatio, 1.5), im = new Image(); c.width = L * f; c.height = H * f; im.src = lettre.src; document.body.append(c);
    // Sa route : un recul, une boucle, puis le coin haut droit
    const R = Math.min(L * .24, H * .24, 210), cx = Math.min(Math.max(X - R * .3, R + 20), L - R - 20), cy = Math.max(R + 30, Math.min(Y - R * 1.15, H - R - 20)), P = [[X, Y], [X - 26, Y + 16]]; for (let i = 0; i <= 26; i++) { const t = 1.35 - i / 26 * 6.5; P.push([cx + Math.cos(t) * R, cy + Math.sin(t) * R]); } const [fx, fy] = P.at(-1); for (let i = 1; i <= 12; i++) { const k = i / 12; P.push([fx + (L + b.width - fx) * k, fy + (-b.height * 1.5 - fy) * k ** 1.5]); }
    const ou = k => { const q = Math.min(P.length - 1.001, k * (P.length - 1)), i = q | 0, r = q - i; return [P[i][0] + (P[i + 1][0] - P[i][0]) * r, P[i][1] + (P[i + 1][1] - P[i][1]) * r]; }, perles = [], TEINTES = ['#ff2d92', '#8b3df5', '#ffd029', '#fffdf6']; let debut = 0, avant = 0, tour = 0;
    const pas = t => {
      debut ||= t; const s = (t - debut) / 1000 - .68, dt = Math.min(.034, (t - avant) / 1000 || 0); avant = t; g.setTransform(f, 0, 0, f, 0, 0); g.clearRect(0, 0, L, H);
      const k = Math.min(1, Math.max(0, s / 1.35)), q = k < .12 ? k * .4 : .048 + (k - .12) / .88 * .952, [x, y] = ou(q), [x2, y2] = ou(Math.min(1, q + .012));
      if (s > 0 && k < 1) { lettre.style.visibility = 'hidden'; for (let i = 0; i < 3; i++) perles.push({ x: x + h(-12, 12), y: y + h(-8, 8), vx: h(-60, 60), vy: h(-40, 60), r: h(3, 11), c: TEINTES[perles.length % 4], t: 0 }); }
      for (const o of perles) { o.t += dt; o.vy += 620 * dt; o.x += o.vx * dt; o.y += o.vy * dt; const r = o.r * Math.max(0, 1 - o.t / 1.1); if (r <= 0) continue; g.fillStyle = o.c; g.strokeStyle = '#17060f'; g.lineWidth = 2; g.beginPath(); g.ellipse(o.x, o.y, r, r * 1.25, 0, 0, 7); g.fill(); g.stroke(); }
      if (s > 0 && k < 1) { const vers = k < .1 ? 0 : Math.atan2(y2 - y, x2 - x); tour += Math.atan2(Math.sin(vers - tour), Math.cos(vers - tour)) * Math.min(1, dt * 14); const w = b.width * (1 + Math.sin(k * 3.14) * .45); g.save(); g.translate(x, y); g.rotate(tour); if (Math.cos(tour) < 0) g.scale(1, -1); g.drawImage(im, -w / 2, -w * .201, w, w * .402); g.restore(); }
      if (s > 2.3) { c.remove(); revenir(); return; } requestAnimationFrame(pas);
    }; requestAnimationFrame(pas); setTimeout(() => { location.href = envoi.href; }, 1950);
    // Une affiche neuve se recolle, une autre enveloppe attend
    const revenir = () => { affiche.getAnimations().forEach(x => x.cancel()); affiche.animate([{ transform: 'scale(1.35) rotate(-6deg)', opacity: 0 }, { transform: 'scale(.98)', opacity: 1, offset: .6 }, { transform: 'none' }], { duration: 420, easing: 'ease-in' }); lettre.style.visibility = ''; lettre.animate([{ scale: 0 }, { scale: 1.15, offset: .6 }, { scale: 1 }], { duration: 380 }); vole = false; };
  });
  new IntersectionObserver(([e]) => zone.classList.toggle('est-vu', e.isIntersecting)).observe(zone);
}
