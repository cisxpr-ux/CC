// Une fiche de projet : l'accueil, l'idée, la direction artistique (couleurs, lettres, matières, pièces), les écrans dans le MacBook, les téléphones, le travail, le projet d'après. Le contenu : projets-donnees.js ; le dessin : projet.css.
// Tout le mouvement suit le défilement, dans les deux sens, et ne touche qu'à transform ; rien ne tourne hors de l'écran.
{
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches, borner = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), doux = t => t * t * (3 - 2 * t), $$ = (q, d = document) => [...d.querySelectorAll(q)];
  const p = PROJETS.find(x => x.id === document.body.dataset.projet) ?? PROJETS[0], suite = PROJETS[(PROJETS.indexOf(p) + 1) % PROJETS.length], R = '../../', I = `${R}images/projets/${p.id}/`, src = n => I + (n.includes('.') ? n : `${n}.webp`);
  const img = (n, plus = '') => `<img src="${src(n)}" alt="" draggable="false" ${plus}>`;
  const mac = APPAREILS.mac, tel = ([n, haut], i) => `<li class="tel" data-tel="${i}">${APPAREILS.iphone(img(n, 'width="640" height="1385" loading="lazy"'), haut)}</li>`;
  const bord = i => p.bords[i] === 'v' ? `<svg class="bord bord--vague" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true"><path fill="${p.fonds[i]}" d="M0 0h1440v34c-130 44-250 50-392 20S770 6 610 32 330 92 190 72 50 40 0 52z"/></svg>` : `<i class="bord" style="background-image:url(${src(p.id === 'cheznous' ? '../../bordures/creme.webp' : p.bords[i])})" aria-hidden="true"></i>`;
  const zone = (i, nom, dedans) => `<section class="z z--${nom}" style="--fond:${p.fonds[i]};--encre:${p.encres[i]}">${i ? bord(i - 1) : ''}${p.mur && [0, 2, 4].includes(i) ? '<i class="mur" aria-hidden="true"></i>' : ''}${dedans}</section>`;
  const PIECES = {
    img: ([, n, l]) => `<li style="--l:${l}">${img(n, 'loading="lazy"')}</li>`, rayon: ([, n, l]) => `<li class="rayon" style="--l:${l}">${img(n, 'loading="lazy"')}</li>`,
    poses: ([, n, l, k]) => `<li style="--l:${l}"><i class="poses" data-n="${n}" data-k="${k}"></i></li>`,
    fourchette: ([, , l]) => `<li style="--l:${l}"><span class="btn btn--fourchette">Commander<img src="${R}images/boutons/fourchette.webp" alt="" draggable="false"></span></li>`,
    pelle: ([, , l]) => `<li style="--l:${l}"><span class="btn btn--pelle">${img('pelle')}<b>Commander</b></span></li>`,
  };
  const matieres = p.matieres ? p.matieres.map((m, i) => `<i class="bande" data-sens="${i % 2 ? 1 : -1}" style="background-image:url(${src(m)})"></i>`).join('') : `<div class="toiles">${Array.from({ length: p.peintures ?? p.murs }, (_, i) => `<i style="background-image:url(${src((p.murs ? 'm' : 'p') + i)})"></i>`).join('')}</div>`;

  // La direction artistique a son dossier par projet : projets/<id>/direction.js pose DIRECTION = { couleurs(aide), matieres(aide), pieces(aide), vivre(section, aide) } ; ce qu'il ne pose pas garde la forme commune
  const D = typeof DIRECTION === 'undefined' ? {} : DIRECTION, aide = { p, R, src, img, calme, copier };
  async function copier(code) { try { await navigator.clipboard.writeText(code); return true; } catch { return false; } }   // presse-papiers fermé : le code reste lisible

  document.title = `${p.nom}, le projet · Charles Clément`; document.documentElement.style.setProperty('--titre', p.police); document.documentElement.style.setProperty('--accent', p.accent); document.body.classList.toggle('est-haut', !!p.haut);
  document.body.innerHTML = `<p class="droits">Propriété intellectuelle de Charles Clément</p>
  <a class="retour" href="${R}${p.id === 'cab' ? '' : `#site-${p.id}`}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H5M11 5.500 4.500 12l6.500 6.500"/></svg>Retour</a>
  <main>
  ${zone(0, 'accueil', `${p.peint ? `${img('gauche', 'class="peint peint--g"')}${img('droite', 'class="peint peint--d"')}` : ''}<h1 data-large="${p.nom.length > 11 ? .86 : .8}">${p.nom}</h1><p class="etat">${p.etat}</p>
    <div class="plateau">${(p.autour ?? []).map(([n, x, y, l, t], i) => `<i class="vole" data-p="${i % 2 ? .12 : .2}" style="left:${x}%;top:${y}%;width:${l}%;rotate:${t}deg">${img(n)}</i>`).join('')}${(p.perso ?? []).map(([n, k, c]) => k > 1 ? `<i class="poses perso perso--${c}" data-n="${n}" data-k="${k}"></i>` : img(n, `class="perso perso--${c}"`)).join('')}${mac(img('pc0', 'width="1360" height="850" fetchpriority="high"'))}</div>
    <dl class="faits">${[['Secteur', p.secteur], ['Année', '2026'], ['Mon rôle', p.role], ['Fait avec', p.avec]].map(([t, v]) => `<div><dt>${t}</dt><dd>${v}</dd></div>`).join('')}</dl>
    <a class="voir" href="${p.site}" target="_blank" rel="noopener">Ouvrir le site<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8.500 7H17v8.500"/></svg></a>`)}
  ${zone(1, 'idee', `<h2 style="--accent:${p.fort ?? p.accent}">${p.idee.map(l => `<span data-large=".8">${l}</span>`).join('')}</h2><ul>${p.phrases.map(l => `<li>${l}</li>`).join('')}</ul>`)}
  ${zone(2, 'direction', `<h2 data-large=".74">${p.direction}</h2>
    <h3>Les couleurs</h3>${D.couleurs?.(aide) ?? `<ul class="palette palette--${p.teinte}">${p.palette.map(([c, n, e], i) => `<li style="--c:${c};--e:${e}"><button type="button" data-code="${c}" aria-label="Copier ${n}, ${c}">${p.teinte === 'sauce' ? img(`bol${i}`, 'loading="lazy"') : p.teinte === 'pizza' ? img('mini', 'loading="lazy"') : ''}<i></i><span><b>${n}</b><small>${c}</small></span></button></li>`).join('')}</ul>`}
    <h3>Les lettres</h3><ul class="lettres">${p.lettres.map(([f, m, r, k]) => `<li><p data-large="${k}" style="font-family:${f.replace(/"/g, '\'')},sans-serif">${m}</p><span><b>${f.replace(/"/g, '')}</b>${r}</span></li>`).join('')}</ul>
    <h3>Les matières</h3>${D.matieres?.(aide) ?? `<div class="matieres">${matieres}</div>`}
    <h3>Les pièces</h3>${D.pieces?.(aide) ?? `<ul class="pieces">${p.pieces.map(x => PIECES[x[0]](x)).join('')}</ul>`}`)}
  ${zone(3, 'ecrans', `<div class="tenue"><div class="legendes">${p.ecrans.map(([, t, d]) => `<div><h2>${t}</h2><p>${d}</p></div>`).join('')}</div>${mac(p.ecrans.map(([n]) => img(n, 'width="1360" height="850"')).join(''))}</div>`)}
  ${zone(4, 'tels', `<h2 data-large=".7">Dans la poche aussi</h2><ul>${p.tel.map(tel).join('')}</ul>`)}
  ${zone(5, 'fait', `<h2 data-large=".6">Ce que j’ai fait</h2><ul>${p.fait.map(([s, t, d]) => `<li><img src="${R}images/stickers/${s}.webp" width="256" height="256" alt="" loading="lazy" draggable="false"><div><h3>${t}</h3><p>${d}</p></div></li>`).join('')}</ul><a class="tien" href="${R}#parler">On fait le tien ?</a>`)}
  </main>
  <a class="suite" href="../${suite.id}/" style="--fond:${suite.fonds[0]};--encre:${suite.encres[0]};--police:${suite.police.replace(/"/g, '\'')}">${bord(5)}<span>Le projet d’après</span><strong data-large=".82" class="${suite.haut ? 'est-haut' : ''}">${suite.nom}</strong><div class="suite__mac">${mac(`<img src="${R}images/projets/${suite.id}/pc0.webp" width="1360" height="850" alt="" loading="lazy" draggable="false">`)}</div></a>`;

  /* ---------- Un mot se règle à la largeur de sa place : data-large, la part qu'il en prend ---------- */
  const regler = () => { for (const e of $$('[data-large]')) { const place = e.parentNode.clientWidth - 2 * (parseFloat(getComputedStyle(e.parentNode).paddingLeft) || 0), tete = innerWidth < 760 ? Math.min(1, +e.dataset.large + .2) : +e.dataset.large; e.style.fontSize = '100px'; const l = e.scrollWidth; e.style.fontSize = `${Math.min(100 * place * tete / l, innerHeight * (e.tagName === 'H1' ? .25 : .42))}px`; } };
  addEventListener('resize', regler); document.fonts.ready.then(regler); regler();
  for (const f of new Set([p.police, suite.police, ...p.lettres.map(l => l[0])])) document.fonts.load(`40px ${f}`).then(regler);

  /* ---------- Les personnages : leurs vraies poses, une image après l'autre ---------- */
  const poses = $$('.poses'); for (const e of poses) { const i = new Image(); i.onload = () => { e.style.aspectRatio = `${i.width / e.dataset.k}/${i.height}`; e.style.backgroundImage = `url(${i.src})`; e.style.backgroundSize = `${e.dataset.k * 100}% 100%`; }; i.src = src(e.dataset.n); }
  const vus = new Set(), oeil = new IntersectionObserver(l => l.forEach(e => e.isIntersecting ? vus.add(e.target) : vus.delete(e.target)), { rootMargin: '15% 0px' }); [...poses, ...$$('.bande,.vole,.z--ecrans,.z--tels,.suite')].forEach(e => oeil.observe(e));
  if (!calme) setInterval(() => { for (const e of poses) if (vus.has(e)) { const k = +e.dataset.k, n = ((+e.dataset.i || 0) + 1) % (k * 2 - 2), q = n < k ? n : k * 2 - 2 - n; e.dataset.i = n; e.style.backgroundPosition = `${q / (k - 1) * 100}% 0`; } }, 420);

  /* ---------- Une couleur touchée se copie, sa forme rebondit ---------- */
  document.querySelector('.palette')?.addEventListener('click', async e => { const b = e.target.closest('button'); if (!b) return; const s = b.querySelector('small'); if (await copier(b.dataset.code)) s.textContent = 'Copié'; setTimeout(() => { s.textContent = b.dataset.code; }, 1100); if (!calme) b.animate([{ scale: 1 }, { scale: .93, rotate: '-1.5deg', offset: .3 }, { scale: 1.04, rotate: '1deg', offset: .65 }, { scale: 1 }], { duration: 460, easing: 'ease-out' }); });

  D.vivre?.(document.querySelector('.z--direction'), aide);

  /* ---------- Le défilement ---------- */
  const ecrans = document.querySelector('.z--ecrans'), images = $$('.mac__vue img', ecrans), legendes = $$('.legendes>div', ecrans), tels = $$('.tel'), plat = document.querySelector('.z--accueil .mac'), bandes = $$('.bande'), voles = $$('.vole'), fin = document.querySelector('.suite'), finMac = $$('.suite .mac')[0], N = images.length; let vu = -1, demande = 0, avant = 0; ecrans.style.setProperty('--n', N); images.forEach((im, i) => { im.style.visibility = i ? 'hidden' : 'visible'; }); legendes[0].classList.add('est-ici');
  function battre(t) {
    demande = 0; const dt = Math.min((t - avant) / 1000 || 0, .05), h = innerHeight; avant = t; let encore = false;
    for (const e of bandes) if (vus.has(e)) { const b = e.getBoundingClientRect(); e.style.backgroundPosition = '0 50%'; e.style.transform = `translate3d(${(e.dataset.sens * (b.top + b.height / 2 - h / 2) * .28 - innerWidth * .15).toFixed(1)}px,0,0)`; }
    for (const e of voles) if (vus.has(e)) e.style.transform = `translate3d(0,${(-scrollY * e.dataset.p).toFixed(1)}px,0)`;
    if (vus.has(ecrans)) {
      const b = ecrans.getBoundingClientRect(), but = borner(-b.top / Math.max(1, b.height - h)) * N; vu = vu < 0 || calme ? but : vu + (but - vu) * (1 - Math.exp(-10 * dt)); if (Math.abs(but - vu) > .0008) encore = true; else vu = but;
      images.forEach((im, i) => { const a = i ? doux(borner((vu - i + .2) / .4)) : 1; im.style.transform = `translate3d(0,${((1 - a) * 100).toFixed(2)}%,0)`; im.style.visibility = a > 0 ? 'visible' : 'hidden'; }); const n = Math.min(N - 1, Math.floor(vu + 0)); legendes.forEach((l, i) => { l.classList.toggle('est-ici', i === n); l.classList.toggle('est-passe', i < n); });
    }
    tels.forEach((e, i) => { const z = document.querySelector('.z--tels'); if (!vus.has(z)) return; const b = z.getBoundingClientRect(), k = borner((h - b.top) / (h + b.height)); e.style.transform = `translate3d(0,${((.5 - k) * [90, -70, 130][i]).toFixed(1)}px,0) rotate(${[-5, 0, 5][i]}deg)`; });
    if (vus.has(fin)) { const b = fin.getBoundingClientRect(); finMac.style.transform = `translate3d(0,${(borner((b.bottom - h) / h) * 34).toFixed(2)}%,0)`; }
    if (scrollY < h * 1.2) plat.style.transform = `scale(${1 + borner(scrollY / h) * .05})`;
    if (encore) suivre();
  }
  const suivre = () => { if (!demande) demande = requestAnimationFrame(battre); }; addEventListener('scroll', suivre, { passive: true }); addEventListener('resize', suivre); setTimeout(suivre, 60); suivre();
  addEventListener('dragstart', e => { if (e.target.matches('img')) e.preventDefault(); });
}
