// Les écrans de la console : une petite chose à toucher par thème, vivante, dans le shell de la page (.fenetre et .echelle, style.css), penché, à la couleur du thème. Jamais une maquette de client.
//   const e = ECRANS(ligne, gagner, teinter)   e.boite, à poser ; e.montrer() ; e.cacher() : rien ne tourne quand on ne le voit pas ; e.preparer?.() : charger d'avance ce qui est lourd ; gagner() : le visiteur y a touché, son thème s'allume ; teinter({ couleur, vif }) : l'écran change les rubans et le cadre
// Une mesure, l'em, suit la largeur du shell : couché à l'ordinateur, debout au téléphone.
const ECRANS = (() => {
  const sticker = n => `images/stickers/${n}.webp`, image = s => `<img src="${s}" alt="" draggable="false">`, objet = n => image(`images/objets/${n}.webp`), calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const photo = s => Object.assign(new Image(), { src: s });
  // Une boucle qui ne tourne que lorsqu'on la voit
  const boucle = suite => { let n = 0, avant = 0; const pas = t => { n = requestAnimationFrame(pas); suite(Math.min(.034, (t - avant) / 1000 || .016), t / 1000); avant = t; }; return { montrer() { n ||= requestAnimationFrame(pas); }, cacher() { cancelAnimationFrame(n); n = 0; } }; };
  // Une toile à la taille de sa place, et le doigt dedans, de 0 à 1, même quand le shell penche
  const toile = (hote, suivre) => {
    const c = hote.querySelector('canvas'), g = c.getContext('2d'), z = { c, g, l: 1, h: 1, em: 12, tenu: false, neuf: true }; const mesurer = () => { const f = Math.min(devicePixelRatio, 2); z.l = c.clientWidth || 1; z.h = c.clientHeight || 1; z.em = parseFloat(getComputedStyle(c).fontSize); c.width = z.l * f; c.height = z.h * f; g.setTransform(f, 0, 0, f, 0, 0); g.imageSmoothingQuality = 'high'; z.neuf = true; };
    new ResizeObserver(mesurer).observe(c); const ou = (e, genre) => suivre(e.offsetX / z.l, e.offsetY / z.h, genre); c.addEventListener('pointerdown', e => { z.tenu = true; c.setPointerCapture(e.pointerId); ou(e, 'pose'); }); c.addEventListener('pointermove', e => { if (z.tenu || e.pointerType === 'mouse') ou(e, z.tenu ? 'tire' : 'passe'); }); for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => { z.tenu = false; }); return z;
  };
  // Un seul menu, d'un bloc ; une goutte y nage d'un mot à l'autre : la tête part, la queue suit, elles se refondent (Clément, 31/12/2026, 5 h 31)
  const choix = (mots, n = 0) => `<div class="dmo__choix dmo__menu"><span class="dmo__eau" aria-hidden="true"><i></i><i></i></span>${mots.map((m, i) => `<button type="button" data-n="${i}"${i === n ? ' class="est-pris"' : ''}>${m}</button>`).join('')}</div>`;
  const mouiller = (m, net) => { const b = m.querySelector('.est-pris'); if (!b?.offsetWidth) return; m.classList.toggle('est-net', !!net); for (const [n, v] of [['x', b.offsetLeft], ['y', b.offsetTop], ['l', b.offsetWidth], ['h', b.offsetHeight]]) m.style.setProperty(`--${n}`, `${v}px`); if (net) { void m.offsetWidth; m.classList.remove('est-net'); } };
  const nager = new ResizeObserver(l => l.forEach(({ target }) => mouiller(target, true)));
  const prendre = (e, b) => { for (const x of e.querySelectorAll('.dmo__choix button')) x.classList.toggle('est-pris', x === b); const m = b?.closest('.dmo__menu'); if (m) mouiller(m); };
  const rien = { montrer() {}, cacher() {} };

  /* ---------- Design : une affiche et sa police, à la palette choisie à la ligne d'après ; la matière des palettes est dans pieces.js ---------- */
  const POLICES = [['Bowlby One', .92], ['Pacifico', 1], ['Caprasimo', 1.06], ['Anybody', 1.06], ['Instrument Sans', 1]];
  const police = (e, gagner) => {
    e.innerHTML = `<div class="dsg"><strong>Chez toi</strong><div class="dmo__choix dsg__choix">${POLICES.map(([f], i) => `<button type="button" data-n="${i}" aria-label="${f}" style="font-family:'${f}',sans-serif">Aa</button>`).join('')}</div></div>`; let p = 0; const m = e.querySelector('strong');
    const poser = () => { const [f, k] = POLICES[p], { vif, nuit } = PIECES.accord.ton(); e.style.setProperty('--fond', vif); e.style.setProperty('--encre', nuit); m.style.fontFamily = `"${f}",sans-serif`; m.style.fontSize = `${k * 5.6}em`; prendre(e, e.querySelector(`[data-n="${p}"]`)); }; poser(); PIECES.accord.suivre(poser);
    e.addEventListener('click', ev => { const b = ev.target.closest('button'); p = b ? +b.dataset.n : (p + 1) % POLICES.length; poser(); if (!calme) m.animate([{ scale: .82, rotate: '-3deg' }, { scale: 1.06, rotate: '1deg', offset: .55 }, { scale: 1, rotate: '0deg' }], { duration: 420, easing: 'ease-out' }); gagner(); }); return rien;
  };

  /* ---------- Animation : un ressort qu'on lance ; le burger qui s'ouvre est dans pieces.js ---------- */
  const TEINTES = ['#8f6bff', '#c45cf6', '#ff5ca8', '#ff8a4c', '#ffc93c', '#36d3d6'];
  const ressort = (e, gagner) => {
    e.innerHTML = `<canvas></canvas>${choix(['Souple', 'Vif', 'Sec'])}<p class="dmo__data"><small>Raideur</small><b></b></p>`; const R = [[70, 5], [190, 11], [420, 38]], dit = e.querySelector('b'), im = photo(sticker('ressort')); let r = 0, but = { x: .5, y: .42 }, seul = 0; const b = { x: .5, y: .42, vx: 0, vy: 0 }, file = [];
    const z = toile(e, (x, y, genre) => { if (genre === 'passe') return; but = { x: Math.max(.1, Math.min(.9, x)), y: Math.max(.14, Math.min(.72, y)) }; seul = -1; gagner(); }); dit.textContent = R[0][0];
    e.querySelector('.dmo__choix').onclick = ev => { const n = ev.target.closest('button'); if (!n) return; r = +n.dataset.n; prendre(e, n); dit.textContent = R[r][0]; but = { x: but.x > .5 ? .22 : .78, y: .42 }; seul = -1; gagner(); };
    return boucle((dt, t) => {
      if (seul >= 0 && (seul += dt) > 1.6) { seul = .001; but = { x: but.x > .5 ? .25 : .75, y: .3 + .3 * Math.abs(Math.sin(t)) }; }
      const [k, c] = R[r]; for (let i = 0; i < 4; i++) { const p = dt / 4; b.vx += (k * (but.x - b.x) - c * b.vx) * p; b.vy += (k * (but.y - b.y) - c * b.vy) * p; b.x += b.vx * p; b.y += b.vy * p; } file.unshift([b.x, b.y]); file.length = Math.min(file.length, 34);
      const { g, l, h, em } = z, d = em * 7.4, v = Math.hypot(b.vx * l, b.vy * h) / 1400, a = Math.atan2(b.vy * h, b.vx * l), s = Math.min(.24, v * .16); g.clearRect(0, 0, l, h); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${em * 1.25}px ui-monospace,Menlo,monospace`;
      for (let i = 4; i < file.length; i += 2) { g.globalAlpha = (1 - i / file.length) * .9; g.fillStyle = TEINTES[(i >> 1) % 6]; g.fillText('SEA#8B3C'[(i >> 1) % 8], file[i][0] * l, file[i][1] * h); } g.globalAlpha = 1;
      g.save(); g.translate(b.x * l, b.y * h); g.rotate(a); g.scale(1 + s, 1 - s); g.rotate(-a); if (im.naturalWidth) g.drawImage(im, -d / 2, -d / 2, d, d); g.restore();
    });
  };

  /* ---------- Applis : un vrai outil (outil.js), puis une liste sur deux écrans ---------- */
  const NOTES = [['Acheter le pain', true], ['Rappeler Papa', false], ['Changer la carte', false], ['Fermer à 22 h', false]], listes = [], noter = () => listes.forEach(e => e.querySelectorAll('[data-n]').forEach(b => { b.classList.toggle('est-fait', NOTES[b.dataset.n][1]); b.setAttribute('aria-pressed', NOTES[b.dataset.n][1]); }));
  const ligneDe = ([mot], i) => `<button type="button" data-n="${i}"><i><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3.500 8.500 3 3 6-7"/></svg></i><span>${mot}</span></button>`;
  const notes = (e, gagner) => { e.innerHTML = `<div class="duo"><div class="duo__un"><small>Ordinateur</small>${NOTES.map(ligneDe).join('')}</div><div class="duo__un"><small>Téléphone</small>${NOTES.map(ligneDe).join('')}</div></div>`; listes.push(e); noter(); e.addEventListener('click', ev => { const b = ev.target.closest('[data-n]'); if (!b) return; NOTES[b.dataset.n][1] = !NOTES[b.dataset.n][1]; noter(); gagner(); }); return rien; };

  /* ---------- SEA : elle répond, elle fabrique ---------- */
  const REPONSES = [['Tu es ouvert ?', 'Oui, jusqu’à 22 h.'], ['C’est piquant ?', 'Non, sauf si tu veux.'], ['Je viens à 8 ?', 'Parfait, table pour 8.']];
  const parole = (e, gagner) => {
    e.innerHTML = `<div class="ia"><div class="ia__yeux" aria-hidden="true"><i></i><i></i></div><p class="ia__dit" aria-live="polite">Demande-moi.</p>${choix(REPONSES.map(r => r[0]), -1)}</div>`; const dit = e.querySelector('.ia__dit'), yeux = e.querySelector('.ia__yeux'); let n = 0;
    e.querySelector('.dmo__choix').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; prendre(e, b); clearInterval(n); const mot = REPONSES[b.dataset.n][1]; let i = 0; if (calme) dit.textContent = mot; else { dit.textContent = '\u00a0'; yeux.classList.remove('parle'); void yeux.offsetWidth; yeux.classList.add('parle'); n = setInterval(() => { dit.textContent = mot.slice(0, ++i); if (i >= mot.length) { clearInterval(n); yeux.classList.remove('parle'); } }, 34); } gagner(); }; return { montrer() {}, cacher() { clearInterval(n); } };
  };
  const METIERS = [['Une pizzeria', 'La pâte du matin', '#8f0d17', '#fff', 'Caprasimo', 'pizza-reine'], ['Un café', 'Le premier du jour', '#ffc629', '#2b1a10', 'Pacifico', 'cafe'], ['Un burger', 'Bien grillé, minute', '#ff5fa8', '#2a0f2e', 'Bowlby One', 'burger-cheezy']];
  const magie = (e, gagner) => {
    e.innerHTML = `<div class="mag"><div class="mag__page"></div>${choix(METIERS.map(m => m[0]))}</div>`; const page = e.querySelector('.mag__page'); let ici = 0; const faire = () => { const [, dit, fond, encre, police, o] = METIERS[ici]; page.innerHTML = `<div style="--fond:${fond};--encre:${encre}"><strong style="font-family:'${police}',sans-serif">${dit}</strong><b>Commander</b>${objet(o)}</div>`; };
    e.querySelector('.dmo__choix').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; ici = +b.dataset.n; prendre(e, b); faire(); gagner(); }; return { montrer: faire, cacher() {} };
  };

  const DEMOS = { police, couleur: PIECES.matiere, ressort, burger: PIECES.burger, boissons: PIECES.boissons, jeu: JEU_CONSOLE, panier: PANIER, paiement: CAISSE, carnet: (e, gagner) => OUTIL(e, gagner, choix, prendre), maison: notes, parole, magie };
  return (ligne, gagner, teinter) => {
    const boite = document.createElement('div'); boite.className = 'osc__ecran'; boite.innerHTML = `<div class="fenetre"><div class="echelle" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="fenetre__corps"><div class="fenetre__barre"><i></i><i></i><i></i><span>${ligne.barre}</span></div><div class="osc__data" data-demo="${ligne.id}"></div></div></div>`;
    const vie = DEMOS[ligne.id](boite.querySelector('.osc__data'), gagner, teinter); boite.querySelectorAll('.dmo__menu').forEach(m => nager.observe(m)); return { boite, montrer: vie.montrer, cacher: vie.cacher, preparer: vie.preparer };
  };
})();
