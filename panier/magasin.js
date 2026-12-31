/*
 * Le magasin et la caisse. ACHATS (scripts/console/panier.js) tient ce qu'il y a dans le panier, le même pour les deux écrans : { PRODUITS, nombre: [], changer(i, n), vider(), ecouter(f) }
 *   ECRAN.vivre(oui)   on le voit, ou plus · ECRAN.touche : appelée dès qu'on y touche. Sans personne, le magasin emballe seul son premier produit.
 */
window.ECRAN = (() => {
  const $ = (q, d = document) => d.querySelector(q), calme = matchMedia('(prefers-reduced-motion: reduce)').matches, payer = location.search === '?payer', { ACHATS } = parent, { PRODUITS, nombre } = ACHATS;
  const euro = n => `${n.toLocaleString('fr-FR')} €`, zone = $(payer ? '.caisse' : '.magasin'), ecran = { touche: null, vivre() {} }; zone.hidden = false;
  const icone = d => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`, MOINS = icone('M5 12h14'), PLUS = icone('M12 5v14M5 12h14'), lignes = $('.lignes', zone), total = $('.total b', zone); let montre = 0, compte = 0;
  // Le total compte jusqu'à sa valeur
  function compter() { cancelAnimationFrame(compte); const de = montre, a = ACHATS.total(), t0 = performance.now(); const pas = t => { const k = calme ? 1 : Math.min(1, (t - t0) / 420), v = Math.round(de + (a - de) * (1 - (1 - k) ** 3)); montre = v; total.textContent = euro(v); if (k < 1) compte = requestAnimationFrame(pas); }; pas(t0); }
  let ordre = [];
  function lister() {
    ordre = [...ordre.filter(i => nombre[i]), ...PRODUITS.map((_, i) => i).filter(i => nombre[i] && !ordre.includes(i))]; const avant = new Set([...lignes.children].map(l => +l.dataset.i));
    lignes.innerHTML = ordre.map(i => `<li class="ligne" data-i="${i}"><img src="${PRODUITS[i].image}" alt=""><span>${PRODUITS[i].nom}</span><strong class="prix">${euro(PRODUITS[i].prix * nombre[i])}</strong>${payer ? '' : `<div class="pas"><button type="button" data-pas="-1" aria-label="Un de moins">${MOINS}</button><span>${nombre[i]}</span><button type="button" data-pas="1" aria-label="Un de plus">${PLUS}</button></div>`}</li>`).join('');
    if (!calme) for (const l of lignes.children) if (!avant.has(+l.dataset.i)) l.animate([{ translate: '40% 0', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,1,.3,1)' }); compter();
  }
  ACHATS.ecouter(lister);

  /* --- Le magasin : on touche, le produit s'emballe et part au panier. --- */
  if (!payer) {
    const rayon = $('.rayon'), compteur = $('.barre__compteur'); let occupe = false, seul = 0;
    rayon.innerHTML = PRODUITS.map((p, i) => `<button type="button" class="produit" data-i="${i}" aria-label="Ajouter : ${p.nom}, ${euro(p.prix)}"><img src="${p.image}" alt=""><p><span>${p.nom}</span><b>${euro(p.prix)}</b></p><i class="plus">${PLUS}</i></button>`).join('');
    ACHATS.ecouter(() => { compteur.textContent = nombre.reduce((a, b) => a + b, 0); });
    async function ajouter(i) { if (occupe) return; occupe = true; await CabEmballer({ image: rayon.children[i].querySelector('img'), rayon: PRODUITS[i].rayon }); ACHATS.changer(i, 1); occupe = false; }
    rayon.onclick = e => { const b = e.target.closest('.produit'); if (!b) return; clearTimeout(seul); seul = -1; ecran.touche?.(); setTimeout(ajouter, 0, +b.dataset.i); };   // toucher pendant l'emballage le termine d'abord
    lignes.onclick = e => { const b = e.target.closest('[data-pas]'); if (b) { seul = -1; ACHATS.changer(+b.closest('.ligne').dataset.i, +b.dataset.pas); ecran.touche?.(); } }; $('.barre__bouton').onclick = () => { clearTimeout(seul); seul = -1; ACHATS.vider(); };
    ecran.vivre = oui => { if (!oui) { if (seul > 0) { clearTimeout(seul); seul = 0; } return; } for (const p of PRODUITS) CabEmballer.preparer(p.rayon); if (!seul && !nombre.some(Boolean)) seul = setTimeout(ajouter, 1500, 0); };
    return ecran;
  }

  /* --- La caisse : la boîte est ouverte sur ce qu'on achète ; on paie, elle se ferme, la bande la scelle, elle part et arrive chez toi. --- */
  const quai = $('.quai'), etapes = [...quai.querySelectorAll('li')], bouton = $('.payer'), borne = x => Math.min(1, Math.max(0, x)), entre = (t, a, b) => borne((t - a) / (b - a)), doux = k => k * k * k * (k * (k * 6 - 15) + 10), pose = k => 1 - (1 - k) ** 4, FIN = 5200;
  let vu = false, image = 0, avant = 0, t = -1, temps = 0, s = null, sale = true; const doigt = { x: 0, y: 0, vx: 0, vy: 0 };
  const ecrire = src => new Promise((oui, non) => document.head.append(Object.assign(document.createElement('script'), { src, onload: oui, onerror: non }))), charger = async src => { const i = Object.assign(new Image(), { src }); await i.decode(); return i; };
  async function monter() {
    for (const f of ['../jeu/trois.js', 'volumes.js', 'carton.js']) await ecrire(f); const [kraft, tranche, matiere] = await Promise.all(['kraft.webp', 'tranche.webp', 'rayon-smartphones.webp'].map(charger)); await document.fonts.load('72px Pacifico', 'Merci').catch(() => {});
    const toile = document.createElement('canvas'), rendu = new THREE.WebGLRenderer({ canvas: toile, antialias: true, alpha: true }), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(24, 1, 60, 4000), lampe = new THREE.DirectionalLight('#fff6ea', 2.3), contre = new THREE.DirectionalLight('#cbbcff', .7); quai.prepend(toile); toile.setAttribute('aria-hidden', 'true');
    rendu.toneMapping = THREE.NeutralToneMapping; rendu.toneMappingExposure = 1.08; camera.position.z = 1500; lampe.position.set(-5, 8, 7); contre.position.set(7, 2, -3); scene.add(new THREE.HemisphereLight('#ffffff', '#c9bfb2', 1.5), lampe, contre);
    const c = CabCarton({ s: 1, teinte: '#d8efe4' }), marque = Object.assign(document.createElement('canvas'), { width: 512, height: Math.round(1024 * c.demi / c.larg) }), p = marque.getContext('2d'); for (let y = 0; y < marque.height; y += 355) p.drawImage(kraft, 0, y, 512, 355); p.fillStyle = 'rgb(255 255 255/.34)'; p.fillRect(0, 0, 512, marque.height); p.font = '168px Pacifico,cursive'; p.textAlign = 'center'; p.textBaseline = 'middle'; p.fillStyle = '#12835a'; p.fillText('Merci', 256, marque.height / 2);
    c.habiller({ kraft, tranche, matiere, marque }); c.tout.position.y = c.H / 2; const axe = new THREE.Group(), dedans = new THREE.Group(); axe.add(c.tout); scene.add(axe); c.tout.add(dedans); c.feuilles.forEach((f, i) => { f.mesh.visible = true; f.mesh.position.y = -c.H * (.86 - i * .05); f.mesh.rotation.y = [-.03, .04, 0][i]; });
    s = { toile, rendu, scene, camera, c, axe, dedans }; new ResizeObserver(cadrer).observe(quai); cadrer(); toile.onclick = regler;
  }
  function cadrer() { if (!s) return; const { toile, rendu, camera } = s, l = toile.clientWidth, h = toile.clientHeight; if (!l) return; rendu.setPixelRatio(Math.min(2, devicePixelRatio || 1)); rendu.setSize(l, h, false); camera.aspect = l / h; camera.fov = 2 * Math.atan(Math.max(camera.aspect < 1.35 ? 262 : 350, 236 / camera.aspect) / 1500) * 180 / Math.PI; camera.updateProjectionMatrix(); if (!image) dessiner(0); }
  // Ce qu'on achète, couché sur la soie, deux ou trois photos au plus
  function garnir() {
    sale = false; const { c, dedans } = s; dedans.clear(); const choix = ordre.slice(0, 3), n = choix.length, l = c.L * .86 / Math.max(n, 1.5);
    choix.forEach((i, k) => { charger(PRODUITS[i].image).then(im => { const m = new THREE.Texture(im); m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 8; m.needsUpdate = true; const f = im.width / im.height, h = Math.min(c.P * .8, l / f), o = new THREE.Mesh(new THREE.PlaneGeometry(h * f, h), new THREE.MeshBasicMaterial({ map: m, transparent: true, toneMapped: false, alphaTest: .02 })); o.rotation.x = -Math.PI / 2; o.position.set((k - (n - 1) / 2) * l * 1.02, -c.H * .62, 0); dedans.add(o); if (!image) dessiner(0); }); });
  }
  ACHATS.ecouter(() => { sale = true; });
  function dessiner(dt) {
    temps += dt; if (t >= 0) t += dt * 1000; if (sale && t < 0) garnir(); const { c, axe, rendu, scene, camera } = s, k = t < 0 ? 0 : t; doigt.x += (doigt.vx - doigt.x) * Math.min(1, dt * 6); doigt.y += (doigt.vy - doigt.y) * Math.min(1, dt * 6);
    // fermer, sceller, sauter en tournant hors du quai, puis revenir se poser
    const ferme = doux(entre(k, 60, 620)), o = 1 - ferme, part = entre(k, 1080, 1900), loin = part * part * (2.4 * part - 1.4), retour = pose(entre(k, 2700, 3500)), la = k > 2700; if (!calme || t < 0) c.couvercle.position.set(0, o * 128 + Math.sin(ferme * Math.PI) * 26, -Math.min(1, o * 1.25) * 176); c.couvercle.rotation.x = -Math.min(1, o * 1.3) * .95;
    c.fermer(doux(entre(k, 640, 960))); axe.position.set(la ? (1 - retour) * -620 : loin * 640, (camera.aspect < 1.35 ? -46 : -20) + (la ? Math.sin(retour * Math.PI) * 90 : Math.sin(part * Math.PI) * 60) + Math.sin(temps * 1.5) * 4, 0); axe.rotation.set(.6 + doigt.y * .25, -.44 + doigt.x * .5 + (la ? (1 - retour) * -2.4 : part * 2.4) + Math.sin(temps * .7) * .05, 0); const saut = k > 3500 ? Math.exp(-(k - 3500) / 160) * Math.sin((k - 3500) / 60) * .06 : 0; axe.scale.set(1 + saut, 1 - saut, 1 + saut);
    etapes.forEach((e, i) => e.classList.toggle('est-fait', k > [620, 1500, 3400][i])); rendu.render(scene, camera); if (t > FIN) { t = -1; zone.classList.remove('est-payee'); ACHATS.vider(); ACHATS.garnir(); }
  }
  function battre(m) { image = 0; if (!vu || !s) return; dessiner(Math.min(.05, (m - avant) / 1000 || 0)); avant = m; if (!calme || t >= 0 || sale) image = requestAnimationFrame(battre); }
  const suivre = () => { if (vu && s && !image) { avant = performance.now(); image = requestAnimationFrame(battre); } };
  function regler() { if (t >= 0 || !s) return; t = 0; zone.classList.add('est-payee'); ecran.touche?.(); suivre(); } bouton.onclick = regler;
  zone.addEventListener('pointermove', e => { doigt.vx = e.clientX / innerWidth - .4; doigt.vy = e.clientY / innerHeight - .5; });
  let pret = null; ecran.vivre = oui => { vu = oui; if (!oui) return; ACHATS.garnir(); pret ??= monter().catch(() => {}); pret.then(suivre); }; ecran.figer = x => { vu = false; t = x; dessiner(0); t = x; };
  return ecran;
})();
