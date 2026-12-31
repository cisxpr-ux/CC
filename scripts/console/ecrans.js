// Les écrans de la console : une petite chose à toucher par thème, vivante, dans le shell de la page (.fenetre et .echelle, style.css), penché, à la couleur du thème. Jamais une maquette de client.
//   const e = ECRANS(ligne, gagner)   e.boite, à poser ; e.montrer() ; e.cacher() : rien ne tourne quand on ne le voit pas ; gagner() : le visiteur y a touché, son thème s'allume
// Les deux lignes d'un thème partagent leur état : ce qu'on met au panier se paie à la ligne d'après. Une mesure, l'em, suit la largeur du shell : couché à l'ordinateur, debout au téléphone.
const ECRANS = (() => {
  const sticker = n => `images/stickers/${n}.webp`, image = s => `<img src="${s}" alt="" draggable="false">`, objet = n => image(`images/objets/${n}.webp`), euro = v => `${v.toFixed(2).replace('.', ',')} €`, calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const photo = s => Object.assign(new Image(), { src: s });
  // Une boucle qui ne tourne que lorsqu'on la voit
  const boucle = suite => { let n = 0, avant = 0; const pas = t => { n = requestAnimationFrame(pas); suite(Math.min(.034, (t - avant) / 1000 || .016), t / 1000); avant = t; }; return { montrer() { n ||= requestAnimationFrame(pas); }, cacher() { cancelAnimationFrame(n); n = 0; } }; };
  // Une toile à la taille de sa place, et le doigt dedans, de 0 à 1, même quand le shell penche
  const toile = (hote, suivre) => {
    const c = hote.querySelector('canvas'), g = c.getContext('2d'), z = { c, g, l: 1, h: 1, em: 12, tenu: false, neuf: true }; const mesurer = () => { const f = Math.min(devicePixelRatio, 2); z.l = c.clientWidth || 1; z.h = c.clientHeight || 1; z.em = parseFloat(getComputedStyle(c).fontSize); c.width = z.l * f; c.height = z.h * f; g.setTransform(f, 0, 0, f, 0, 0); g.imageSmoothingQuality = 'high'; z.neuf = true; };
    new ResizeObserver(mesurer).observe(c); const ou = (e, genre) => suivre(e.offsetX / z.l, e.offsetY / z.h, genre); c.addEventListener('pointerdown', e => { z.tenu = true; c.setPointerCapture(e.pointerId); ou(e, 'pose'); }); c.addEventListener('pointermove', e => { if (z.tenu || e.pointerType === 'mouse') ou(e, z.tenu ? 'tire' : 'passe'); }); for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => { z.tenu = false; }); return z;
  };
  const choix = (mots, n = 0) => `<div class="dmo__choix">${mots.map((m, i) => `<button type="button" data-n="${i}"${i === n ? ' class="est-pris"' : ''}>${m}</button>`).join('')}</div>`;
  const prendre = (e, b) => { for (const x of e.querySelectorAll('.dmo__choix button')) x.classList.toggle('est-pris', x === b); };
  const rien = { montrer() {}, cacher() {} };

  /* ---------- Design : une affiche, sa police, sa couleur ---------- */
  const POLICES = [['Bowlby One', .92], ['Pacifico', 1], ['Caprasimo', 1.06], ['Anybody', 1.06], ['Instrument Sans', 1]], COULEURS = [['#ff5fa8', '#2a0f2e'], ['#ffc629', '#7a1020'], ['#3ecf7a', '#0d2a3f'], ['#6b4dff', '#ffe9c9'], ['#f4efe6', '#d3311b']], affiche = { p: 0, c: 0 }, affiches = [];
  const poser = () => affiches.forEach(e => { const [f, k] = POLICES[affiche.p], [fond, encre] = COULEURS[affiche.c]; e.style.setProperty('--fond', fond); e.style.setProperty('--encre', encre); const m = e.querySelector('strong'); m.style.fontFamily = `"${f}",sans-serif`; m.style.fontSize = `${k * 5.6}em`; });
  const design = par => (e, gagner) => {
    e.innerHTML = `<div class="dsg"><strong>Chez toi</strong><div class="dmo__choix dsg__choix">${(par === 'p' ? POLICES : COULEURS).map((v, i) => `<button type="button" data-n="${i}" aria-label="${par === 'p' ? v[0] : `Couleur ${i + 1}`}"${par === 'p' ? ` style="font-family:'${v[0]}',sans-serif">Aa` : ` style="--a:${v[0]};--b:${v[1]}"><i></i>`}</button>`).join('')}</div></div>`; affiches.push(e); poser();
    e.addEventListener('click', ev => { const b = ev.target.closest('button'); affiche[par] = b ? +b.dataset.n : (affiche[par] + 1) % 5; prendre(e, e.querySelector(`[data-n="${affiche[par]}"]`)); poser(); if (!calme) e.querySelector('strong').animate([{ scale: .82, rotate: '-3deg' }, { scale: 1.06, rotate: '1deg', offset: .55 }, { scale: 1, rotate: '0deg' }], { duration: 420, easing: 'ease-out' }); gagner(); }); prendre(e, e.querySelector(`[data-n="${affiche[par]}"]`)); return rien;
  };

  /* ---------- Animation : un ressort qu'on lance, un film qu'on tourne ---------- */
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
  const film = (e, gagner) => {
    const N = 12, ou = i => { const u = i / (N - 1); return [.1 + .8 * u, .64 - .46 * Math.sin(Math.PI * Math.min(1, u * 1.6)) * (u < .625 ? 1 : 0) - .2 * Math.sin(Math.PI * Math.max(0, (u - .625) / .375))]; }; e.innerHTML = `<canvas></canvas><div class="flm">${Array.from({ length: N }, () => '<i></i>').join('')}</div><p class="dmo__data"><small>Image</small><b></b></p>`; const im = photo(sticker('film')), cases = [...e.querySelectorAll('.flm i')], dit = e.querySelector('b'); let f = 0, tenu = 0, lue = -1;
    const z = toile(e, (x, _, genre) => { if (genre === 'passe') return; f = Math.max(0, Math.min(N - 1, (x - .1) / .8 * (N - 1))); tenu = 1.4; gagner(); });
    return boucle(dt => {
      if (z.tenu) tenu = 1.4; else if (tenu > 0) tenu -= dt; else f = (f + dt * 9) % N; const n = Math.min(N - 1, Math.floor(f + (tenu > 0 ? .5 : 0))); if (n === lue && !z.neuf) return; z.neuf = false; lue = n; dit.textContent = `${n + 1} / ${N}`; cases.forEach((c, i) => c.classList.toggle('est-ici', i === n));
      const { g, l, h, em } = z, d = em * 6.6; g.clearRect(0, 0, l, h); if (!im.naturalWidth) { lue = -1; return; } for (let i = 0; i < N; i++) { if (i === n) continue; const [x, y] = ou(i); g.globalAlpha = .13; g.drawImage(im, x * l - d / 2, y * h - d / 2, d, d); } g.globalAlpha = 1; const [x, y] = ou(n), sol = y > .6; g.save(); g.translate(x * l, y * h); g.rotate((n / N - .4) * .7); g.scale(sol ? 1.18 : .97, sol ? .82 : 1.05); g.drawImage(im, -d / 2, -d / 2, d, d); g.restore();
    });
  };

  /* ---------- 3D : une canette qu'on tourne, un jeu qu'on joue ---------- */
  const canette = (e, gagner) => {
    e.innerHTML = '<canvas></canvas><p class="dmo__data"><small>Angle</small><b></b></p>'; const W = 1200, H = 620, t = Object.assign(document.createElement('canvas'), { width: W, height: H }), p = t.getContext('2d'), dit = e.querySelector('b');
    const f = p.createLinearGradient(0, 0, 0, H); f.addColorStop(0, '#ff5ca8'); f.addColorStop(.55, '#ff8a4c'); f.addColorStop(1, '#ffc93c'); p.fillStyle = f; p.fillRect(0, 0, W, H);
    p.fillStyle = '#5a2ee0'; for (let k = 0; k < 2; k++) { p.beginPath(); p.moveTo(k * 600, H); for (let x = 0; x <= 600; x += 10) p.lineTo(k * 600 + x, 440 + 42 * Math.sin(x / 600 * Math.PI * 4)); p.lineTo(k * 600 + 600, H); p.fill(); }
    const ecrire = () => { p.fillStyle = '#fff'; p.textAlign = 'center'; p.textBaseline = 'middle'; p.font = '900 210px Anybody,Impact,sans-serif'; p.fillText('CIS', 300, 270); p.fillText('CIS', 900, 270); p.font = '800 40px ui-monospace,Menlo,monospace'; for (let i = 0; i < 40; i++) p.fillText('SEA#8B3C'[i % 8], 15 + i * 30, 555); }; document.fonts.load('900 210px Anybody').then(ecrire, ecrire); let a = .4, v = .7, x0 = 0;
    const z = toile(e, (x, _, genre) => { if (genre === 'passe') return; if (genre === 'tire') { v = (x - x0) * 60 * 4; a += (x - x0) * 4; } x0 = x; gagner(); });
    return boucle(dt => {
      if (!z.tenu) { a += v * dt; v += (.7 - v) * (1 - Math.exp(-1.6 * dt)); } dit.textContent = `${Math.round(((a * 57.296) % 360 + 360) % 360)}°`;
      const { g, l, h } = z, R = Math.min(l * .3, h * .24), haut = R * 3.3, x = l / 2, y = h * .5 - haut / 2, m = R * .2, N = 84; g.clearRect(0, 0, l, h); g.fillStyle = '#9ea3ad'; g.beginPath(); g.ellipse(x, y + haut + m * .3, R * .9, m, 0, 0, 7); g.fill();
      for (let i = 0; i < N; i++) { const u0 = i / N * 2 - 1, u1 = (i + 1) / N * 2 - 1, t0 = Math.asin(u0), t1 = Math.asin(Math.min(1, u1)), s = ((a + t0) / 6.2832 % 1 + 1) % 1 * W, w = Math.max(1, (t1 - t0) / 6.2832 * W), c = Math.sqrt(1 - ((u0 + u1) / 2) ** 2) * m, X = x + u0 * R, L = R * 2 / N + .7; g.drawImage(t, Math.min(s, W - w), 0, w, H, X, y + c, L, haut); }
      const o = g.createLinearGradient(x - R, 0, x + R, 0); for (const [p, v] of [[0, '20 6 30/.55'], [.2, '20 6 30/.05'], [.24, '255 255 255/.05'], [.33, '255 255 255/.45'], [.43, '255 255 255/.05'], [.62, '20 6 30/0'], [1, '20 6 30/.6']]) o.addColorStop(p, `rgb(${v})`); g.fillStyle = o; g.beginPath(); g.ellipse(x, y, R, m, 0, Math.PI, 0, true); g.lineTo(x + R, y + haut); g.ellipse(x, y + haut, R, m, 0, 0, Math.PI); g.closePath(); g.fill();
      const d = g.createLinearGradient(x - R, 0, x + R, 0); d.addColorStop(0, '#8d929c'); d.addColorStop(.35, '#f5f6f8'); d.addColorStop(1, '#7d828c'); g.fillStyle = d; g.beginPath(); g.ellipse(x, y, R, m, 0, 0, 7); g.fill(); g.fillStyle = '#b9bdc6'; g.beginPath(); g.ellipse(x, y + m * .06, R * .86, m * .8, 0, 0, 7); g.fill(); g.fillStyle = '#5b5f68'; g.beginPath(); g.ellipse(x, y + m * .4, R * .24, m * .24, 0, 0, 7); g.fill(); g.fillStyle = '#eceef2'; g.beginPath(); g.ellipse(x, y - m * .1, R * .2, m * .26, 0, 0, 7); g.fill();
    });
  };
  const jeu = (e, gagner) => {
    e.innerHTML = '<canvas></canvas><p class="dmo__data"><small>Attrapés</small><b>0</b></p>'; const IMS = ['tacos', 'burger-cheezy', 'cornet-frites', 'pizza-reine', 'baklava'].map(n => photo(`images/objets/${n}.webp`)), sac = photo(sticker('jeu')), dit = e.querySelector('b'), pluie = []; let x = .5, but = .5, score = 0, prochain = 0, saut = 0, seul = true, n = 0;
    const z = toile(e, nx => { but = Math.max(.1, Math.min(.9, nx)); seul = false; });
    return boucle((dt, t) => {
      const { g, l, h, em } = z, d = em * 5.2, D = em * 7.4; if ((prochain -= dt) < 0) { prochain = .85; pluie.push({ x: .14 + Math.random() * .72, y: -.12, r: Math.random() * 6, v: .34 + Math.random() * .14, i: n++ % 5 }); } if (seul) { const bas = pluie.reduce((a, o) => (o.y < .8 && o.y > (a?.y ?? -1) ? o : a), null); but = bas ? bas.x : but; }
      x += (but - x) * (1 - Math.exp(-(seul ? 4 : 16) * dt)); saut *= Math.exp(-7 * dt); g.clearRect(0, 0, l, h);
      for (let i = pluie.length - 1; i >= 0; i--) { const o = pluie[i]; o.y += o.v * dt; o.r += dt; if (o.y > .74 && o.y < .86 && Math.abs(o.x - x) * l < D * .56) { pluie.splice(i, 1); saut = 1; if (!seul) { dit.textContent = ++score; gagner(); } continue; } if (o.y > 1.15) { pluie.splice(i, 1); continue; } const im = IMS[o.i]; if (!im.naturalWidth) continue; const k = d / Math.max(im.naturalWidth, im.naturalHeight); g.save(); g.translate(o.x * l, o.y * h); g.rotate(Math.sin(o.r * 1.6) * .4); g.drawImage(im, -im.naturalWidth * k / 2, -im.naturalHeight * k / 2, im.naturalWidth * k, im.naturalHeight * k); g.restore(); }
      if (sac.naturalWidth) { g.save(); g.translate(x * l, h * .96); g.rotate((but - x) * 1.2); g.scale(1 + saut * .16, 1 - saut * .16); g.drawImage(sac, -D / 2, -D * .98, D, D); g.restore(); }
    });
  };

  /* ---------- Commande : un panier, puis on paie ---------- */
  const PLATS = [['Tacos', 'tacos', 7.5], ['Frites', 'cornet-frites', 3], ['Baklava', 'baklava', 4]], panier = [1, 0, 0], total = () => PLATS.reduce((s, p, i) => s + p[2] * panier[i], 0); let paye = false;
  const panierDe = (e, gagner) => {
    e.innerHTML = `<div class="pan"><div class="pan__plats">${PLATS.map(([nom, o, prix], i) => `<button type="button" data-n="${i}" aria-label="Ajouter : ${nom}">${objet(o)}<span>${nom}</span><b>${euro(prix)}</b><i>+</i></button>`).join('')}</div><p class="pan__total"><small>Ton panier</small><strong></strong><button type="button" data-vider>Vider</button></p></div>`; const dire = () => { e.querySelector('strong').textContent = euro(total()); e.querySelectorAll('.pan__plats i').forEach((b, i) => { b.textContent = panier[i] || '+'; b.classList.toggle('est-plein', panier[i] > 0); }); };
    e.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; paye = false; if (b.dataset.vider !== undefined) panier.fill(0); else { panier[b.dataset.n] = Math.min(9, panier[b.dataset.n] + 1); if (!calme) b.querySelector('img').animate([{ translate: '0 0', scale: 1 }, { translate: '0 -1em', scale: 1.2, offset: .4 }, { translate: '0 0', scale: 1 }], { duration: 380, easing: 'ease-out' }); } dire(); gagner(); }); return { montrer: dire, cacher() {} };
  };
  const payer = (e, gagner) => {
    e.innerHTML = '<div class="pay"><div class="pay__lignes"></div><p class="pay__total"><small>Total</small><strong></strong></p><button type="button" class="pay__bouton"><i></i><span></span></button></div>'; const b = e.querySelector('.pay__bouton'), mot = b.querySelector('span'), barre = b.querySelector('i');
    const dire = () => { if (!total()) panier[0] = 1; e.querySelector('.pay__lignes').innerHTML = PLATS.map(([nom, o, prix], i) => panier[i] ? `<p>${objet(o)}<span>${nom}</span><b>${panier[i]}</b></p>` : '').join(''); e.querySelector('strong').textContent = euro(total()); mot.textContent = paye ? 'C’est payé' : 'Payer'; b.classList.toggle('est-paye', paye); };
    b.onclick = () => { if (paye) { paye = false; return dire(); } if (b.disabled) return; b.disabled = true; mot.textContent = 'Un instant'; barre.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: calme ? 1 : 900, easing: 'cubic-bezier(.5,0,.2,1)' }).finished.then(() => { b.disabled = false; paye = true; dire(); if (!calme) b.animate([{ scale: 1 }, { scale: 1.06 }, { scale: 1 }], { duration: 320 }); gagner(); }); }; return { montrer: dire, cacher() {} };
  };

  /* ---------- Applis : une liste, puis la même sur deux écrans ---------- */
  const NOTES = [['Acheter le pain', true], ['Rappeler Papa', false], ['Changer la carte', false], ['Fermer à 22 h', false]], listes = [], noter = () => listes.forEach(e => e.querySelectorAll('[data-n]').forEach(b => { b.classList.toggle('est-fait', NOTES[b.dataset.n][1]); b.setAttribute('aria-pressed', NOTES[b.dataset.n][1]); }));
  const ligneDe = ([mot], i) => `<button type="button" data-n="${i}"><i><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3.500 8.500 3 3 6-7"/></svg></i><span>${mot}</span></button>`;
  const notes = deux => (e, gagner) => { e.innerHTML = deux ? `<div class="duo"><div class="duo__un"><small>Ordinateur</small>${NOTES.map(ligneDe).join('')}</div><div class="duo__un"><small>Téléphone</small>${NOTES.map(ligneDe).join('')}</div></div>` : `<div class="lst">${NOTES.map(ligneDe).join('')}</div>`; listes.push(e); noter(); e.addEventListener('click', ev => { const b = ev.target.closest('[data-n]'); if (!b) return; NOTES[b.dataset.n][1] = !NOTES[b.dataset.n][1]; noter(); gagner(); }); return rien; };

  /* ---------- IA : elle répond, elle fabrique ---------- */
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

  const DEMOS = { police: design('p'), couleur: design('c'), ressort, film, objet: canette, jeu, panier: panierDe, paiement: payer, carnet: notes(false), maison: notes(true), parole, magie };
  return (ligne, gagner) => {
    const boite = document.createElement('div'); boite.className = 'osc__ecran'; boite.innerHTML = `<div class="fenetre"><div class="echelle" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="fenetre__corps"><div class="fenetre__barre"><i></i><i></i><i></i><span>${ligne.barre}</span></div><div class="osc__data" data-demo="${ligne.id}"></div></div></div>`;
    const vie = DEMOS[ligne.id](boite.querySelector('.osc__data'), gagner); return { boite, montrer: vie.montrer, cacher: vie.cacher };
  };
})();
