// La page : le mot qui change, les pages penchées, les savoir-faire, le message, l'entrée dans un vrai site, les crédits.
{
  const $ = (q, d = document) => d.querySelector(q), $$ = (q, d = document) => [...d.querySelectorAll(q)];
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  addEventListener('dragstart', e => { if (e.target.matches('img, video')) e.preventDefault(); });

  /* Le mot du titre : son image, sa couleur. Toutes les images sont prêtes avant de tourner. */
  const mot = $('.mot'), image = $('img', mot), texte = $('b', mot);
  let rang = 0;
  const prets = Promise.all(MOTS.map(m => { const i = new Image(); i.src = `images/objets/${m.image}.webp`; return i.decode().catch(() => {}); }));
  async function tourner() {
    const m = MOTS[rang = (rang + 1) % MOTS.length], large = mot.offsetWidth;
    await Promise.all([image, texte].map(e => e.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-60%)', opacity: 0 }], { duration: 190, easing: 'ease-in', fill: 'forwards' }).finished));
    image.src = `images/objets/${m.image}.webp`; texte.textContent = m.mot; mot.style.setProperty('--c', m.couleur);
    mot.animate([{ width: `${large}px` }, { width: `${mot.offsetWidth}px` }], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' });
    [image, texte].forEach((e, i) => { e.getAnimations().forEach(a => a.cancel()); e.animate([{ transform: 'translateY(60%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 460, delay: i * 50, easing: 'cubic-bezier(.2,.9,.3,1.3)', fill: 'backwards' }); });
  }
  if (!calme) prets.then(() => setInterval(() => { if (scrollY < innerHeight * .8 && !document.hidden) tourner(); }, 2400));

  /* La barre se range quand on descend, revient quand on remonte. */
  const barre = $('.barre'); let avant = 0;
  addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - avant) > 6) { barre.classList.toggle('est-rangee', y > avant && y > 120); avant = y; } }, { passive: true });

  /* Les applications se redressent en arrivant au milieu de l'écran ; les films jouent seulement à l'écran. */
  const pages = $$('.page'), redresser = () => pages.forEach(p => { const b = p.getBoundingClientRect(), m = (b.top + b.height / 2) / innerHeight - .5; p.style.setProperty('--penche', Math.min(1.5, .55 + Math.abs(m) * 1.3).toFixed(3)); });
  if (!calme) addEventListener('scroll', redresser, { passive: true }); redresser();
  new IntersectionObserver(l => l.forEach(({ target, isIntersecting }) => { if (isIntersecting && !calme) target.play().catch(() => {}); else target.pause(); })).observe($('.page video'));
  const carnet = $('iframe[data-src]');
  new IntersectionObserver(([e], g) => { if (e.isIntersecting) { g.disconnect(); carnet.src = carnet.dataset.src; } }, { rootMargin: '900px' }).observe(carnet);

  $('.savoir dl').innerHTML = SAVOIR.map(([i, t, d]) => `<div><img src="images/objets/${i}.webp" alt="" width="560" height="560" loading="lazy" draggable="false"><dt>${t}</dt><dd>${d}</dd></div>`).join('');

  /* Le message s'écrit avec ce qu'on choisit. */
  const metier = $('#metier'), choix = $('.choix'), envoi = $('#envoi'), copie = $('#copie');
  choix.innerHTML = ENVIES.map(e => `<button type="button" aria-pressed="false">${e}</button>`).join('');
  const message = () => { const v = $$('[aria-pressed=true]', choix).map(b => b.textContent.toLowerCase()); return ['Bonjour Charles,', '', metier.value.trim() ? `Mon activité : ${metier.value.trim()}.` : '', v.length ? `J'aimerais : ${v.join(', ')}.` : '', '', 'On en parle ?'].filter((l, i, t) => l || t[i - 1]).join('\n'); };
  const ecrire = () => { envoi.href = `mailto:cisxpr@gmail.com?subject=${encodeURIComponent('Mon site')}&body=${encodeURIComponent(message())}`; };
  choix.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); ecrire(); } });
  metier.addEventListener('input', ecrire); $('.parler form').addEventListener('submit', e => e.preventDefault()); ecrire();
  copie.onclick = async () => { let dit = 'Message copié'; try { await navigator.clipboard.writeText(message()); } catch { dit = 'Copie refusée'; } copie.textContent = dit; setTimeout(() => { copie.textContent = 'Copier le message'; }, 1800); };

  /* Entrer dans un vrai site : dans la page si le navigateur l'accepte, sinon dans un onglet (le lien garde son rôle). */
  const entree = $('.entree'), cadre = $('iframe', entree); let permis = false, depuis = null;
  const sonde = document.createElement('iframe'); sonde.hidden = true;
  let refuse = false; document.addEventListener('securitypolicyviolation', e => { if (/frame|child/.test(e.effectiveDirective)) { refuse = true; permis = false; } });
  sonde.onload = () => setTimeout(() => { permis = !refuse; sonde.remove(); }, 300);
  addEventListener('load', () => { sonde.src = SITES[0].adresse + 'robots.txt'; document.body.append(sonde); });
  addEventListener('click', e => {
    const lien = e.target.closest('[data-entrer]'); if (!lien || !permis || e.metaKey || e.ctrlKey) return;
    e.preventDefault(); depuis = lien; cadre.src = lien.href; $('span', entree).textContent = lien.dataset.entrer; entree.hidden = false; document.documentElement.style.overflow = 'hidden'; $('button', entree).focus();
    if (!calme) entree.animate([{ transform: 'scale(.86)', opacity: 0, borderRadius: '30px' }, { transform: 'none', opacity: 1, borderRadius: 0 }], { duration: 520, easing: 'cubic-bezier(.22,1,.36,1)' });
  });
  const sortir = () => { if (entree.hidden) return; entree.hidden = true; cadre.src = 'about:blank'; document.documentElement.style.overflow = ''; depuis?.focus({ preventScroll: true }); };
  $('button', entree).onclick = sortir; addEventListener('keydown', e => { if (e.key === 'Escape') sortir(); });

  const credits = $('.credits'); $('#credits-ouvrir').onclick = () => credits.showModal(); $('button', credits).onclick = () => credits.close();
}
