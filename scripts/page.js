// La page : la barre, les applis, l'agence, le message, les crédits.
{
  const $ = (q, d = document) => d.querySelector(q), $$ = (q, d = document) => [...d.querySelectorAll(q)];
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  addEventListener('dragstart', e => { if (e.target.matches('img, video')) e.preventDefault(); });

  /* La barre se range quand on descend, revient quand on remonte. */
  const barre = $('.barre'); let avant = 0;
  addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - avant) > 6) { barre.classList.toggle('est-rangee', y > avant && y > 120); avant = y; } }, { passive: true });
  addEventListener('entree', () => barre.classList.remove('est-rangee'));   // sorti du menu : la barre arrive

  /* Les applis : des clips dans des fenêtres ; ils jouent seulement à l'écran. */
  const cadre = (dedans, nom, classe = '') => `<div class="fenetre fenetre--fixe ${classe}"><div class="echelle" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="fenetre__corps"><div class="fenetre__barre"><i></i><i></i><i></i><span>${nom}</span></div>${dedans}</div></div>`;
  $('.applis__pages').innerHTML = APPLIS.map(a => `<figure class="page" style="--accent:${a.accent}">${cadre(`<video src="films/${a.film}.mp4" poster="images/affiches/${a.film}.webp" width="1280" height="800" muted loop playsinline preload="metadata"></video>${a.garde ? `<button class="garde" type="button" aria-haspopup="dialog"><svg class="cadenas" viewBox="0 0 120 132" aria-hidden="true"><use href="#cadenas"/></svg><b>${a.garde}</b><span>Pourquoi ?</span></button>` : ''}`, a.nom)}<figcaption><h3>${a.nom}</h3><p>${a.dit}</p></figcaption></figure>`).join('');
  const films = new IntersectionObserver(l => l.forEach(({ target, isIntersecting }) => { if (isIntersecting && !calme) target.play().catch(() => {}); else target.pause(); })); $$('.page video').forEach(v => films.observe(v));

  /* L'agence : trois grandes cartes qui s'empilent en défilant, avec de vrais écrans. */
  $('.offres').innerHTML = OFFRES.map((o, i) => `<article class="offre" id="offre-${i + 1}" style="--i:${i};--fond:${o.fond};--encre-ici:${o.encre};--accent:${o.accent}"><div class="offre__dit"><b class="offre__rang">${i + 1}</b><h3>${o.titre}</h3><p>${o.dit}</p><ul>${o.faits.map(f => `<li>${f}</li>`).join('')}</ul></div>
    <div class="offre__ecrans offre__ecrans--${o.ecrans.length}">${o.ecrans.map(([s, f]) => `<div class="mini mini--${f}"><div class="mini__barre"><i></i><i></i><i></i></div><img src="images/ecrans/${s}.webp" alt="" width="${f === 'haute' ? 585 : 1440}" height="${f === 'haute' ? 1170 : 900}" loading="lazy" draggable="false"></div>`).join('')}</div></article>`).join('');
  $('.savoir').innerHTML = SAVOIR.map(([i, t, d]) => `<div><img src="images/objets/${i}.webp" alt="" width="560" height="560" loading="lazy" draggable="false"><dt>${t}</dt><dd>${d}</dd></div>`).join('');
  $('.etapes').innerHTML = ETAPES.map(([t, d], i) => `<li><b>${i + 1}</b><h3>${t}</h3><p>${d}</p></li>`).join('');
  const cartes = $$('.offre'), empiler = () => cartes.forEach((c, i) => { const n = cartes[i + 1]; if (!n) return; const b = c.getBoundingClientRect(), k = Math.min(1, Math.max(0, 1 - (n.getBoundingClientRect().top - b.top) / b.height)); c.style.scale = 1 - k * .05; });
  if (!calme) addEventListener('scroll', empiler, { passive: true });

  /* Le message s'écrit avec ce qu'on choisit. */
  const metier = $('#metier'), choix = $('.choix'), envoi = $('#envoi'), copie = $('#copie');
  choix.innerHTML = ENVIES.map(e => `<button type="button" aria-pressed="false">${e}</button>`).join('');
  const message = () => { const v = $$('[aria-pressed=true]', choix).map(b => b.textContent.toLowerCase()); return ['Bonjour Charles,', '', metier.value.trim() ? `Mon activité : ${metier.value.trim()}.` : '', v.length ? `J'aimerais : ${v.join(', ')}.` : '', '', 'On en parle ?'].filter((l, i, t) => l || t[i - 1]).join('\n'); };
  const ecrire = () => { envoi.href = `mailto:cisxpr@gmail.com?subject=${encodeURIComponent('Mon site')}&body=${encodeURIComponent(message())}`; };
  choix.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); ecrire(); } });
  metier.addEventListener('input', ecrire); $('.parler form').addEventListener('submit', e => e.preventDefault()); ecrire();
  copie.onclick = async () => { let dit = 'Message copié'; try { await navigator.clipboard.writeText(message()); } catch { dit = 'Copie refusée'; } copie.textContent = dit; setTimeout(() => { copie.textContent = 'Copier le message'; }, 1800); };

  /* Dinislam est gardé : le cadenas ouvre un mot, et une demande par e-mail. */
  const respect = $('.respect'), fermer = () => respect.close(); $('.garde').onclick = () => respect.showModal(); $('.respect__fermer').onclick = fermer; respect.onclick = e => { if (e.target === respect) fermer(); };
  $('.respect .appel').href = `${envoi.href.split('?')[0]}?subject=${encodeURIComponent('Découvrir Dinislam')}&body=${encodeURIComponent('Bonjour Charles,\n\nJ’aimerais découvrir Dinislam.\n\nPourquoi : ')}`;

  const credits = $('.credits'); $('#credits-ouvrir').onclick = () => credits.showModal(); $('button', credits).onclick = () => credits.close();
}
