// Le panier et le paiement de la console : le vrai Cab Store, en ligne, dans le shell (Clément, 31/12/2026, 16 h 21 : « il faut que ça soit du vrai »). Rien n'est copié ici : son panier et sa commande se corrigent chez lui (dépôt CABSTORE).
//   PANIER(e, gagner) · CAISSE(e, gagner) → { montrer, cacher }   comme les autres écrans (ecrans.js) ; les deux pages partagent le panier de Cab Store (localStorage « cabstore-panier », même adresse que nous)
// Sa version en ligne n'envoie rien et ne prend aucun paiement : elle le dit elle-même à la fin (vitrine.js de Site-CabStore).
const [PANIER, CAISSE] = (() => {
  const CAB = 'https://cisxpr-ux.github.io/Site-CabStore/', CLE = 'cabstore-panier', lire = () => { try { return localStorage.getItem(CLE); } catch { return null; } }, page = async adresse => new DOMParser().parseFromString(await (await fetch(adresse)).text(), 'text/html');
  // Les deux pages s'ouvrent toujours avec un article : celui que la page « Panier » de Cab Store porte pour modèle, lu chez elle, tel qu'elle l'aurait gardé
  let article = null; const composer = () => article ??= (async () => {
    const ligne = (await page(`${CAB}panier/`)).querySelector('.cart_item'), dit = q => ligne.querySelector(q).textContent.trim(), lien = ligne.querySelector('.ligne__nom').href, fiche = await page(lien), nom = dit('.ligne__nom');
    // Ses choix, dans l'ordre et avec les noms de sa fiche : le même article ajouté ensuite s'additionne au lieu de se répéter
    const veut = new URL(lien).searchParams, choix = [...fiche.querySelectorAll('form.cart .choix[data-pour]')].sort((a, b) => a.dataset.rang - b.dataset.rang).map(g => { const v = veut.get(g.dataset.pour); return [g.getAttribute('aria-label') ?? g.firstElementChild.textContent, g.dataset.nom ?? g.querySelector(`[data-valeur="${v}"]`)?.dataset.nom]; }).filter(c => c[1]);
    return JSON.stringify({ lignes: [{ nom, choix, nombre: 1, prix: Number(dit('.ligne__prix').replace(/[^\d,]/g, '').replace(',', '.')), avant: Number(fiche.querySelector('.recap')?.dataset.neuf) || 0, lien, visuel: ligne.querySelector('.ligne__photo').innerHTML, magasin: false, cle: JSON.stringify([nom, choix]) }], envoi: '' });
  })().catch(() => { article = null; });
  // Vide, le panier reçoit cet article ; quitté sans y avoir touché, il le rend : la boutique, elle, ne garde rien de notre exemple
  let prete = null, devant = null; const garnir = async () => { if (JSON.parse(lire() ?? '{}').lignes?.length) return; prete = await composer(); if (prete) try { localStorage.setItem(CLE, prete); } catch { /* navigation privée : la boutique dit son panier vide */ } };
  const reprendre = () => { if (!devant && prete && lire() === prete) localStorage.removeItem(CLE); };
  addEventListener('console', () => setTimeout(() => { composer(); fetch(`${CAB}commander/`).catch(() => {}); }, 4600), { once: true });   // lu d'avance, une fois la console entrée
  return [['panier/', 'Le panier de Cab Store'], ['commander/', 'Le paiement de Cab Store']].map(([chemin, titre]) => (e, gagner) => {
    e.innerHTML = '<div class="pce pce--panier"></div>'; const boite = e.firstElementChild; let cadre = null, vu = false, connu = null, ou = 0;
    // Sa vraie largeur, puis la nôtre : l'ordinateur dans un shell large (assez haut pour que la colonne de droite tienne en entier quand elle colle), sa version étroite dans un petit shell ou un shell debout
    const mesurer = () => { const l = boite.clientWidth, h = boite.clientHeight; if (!cadre || !l) return; const large = l < 440 || h > l ? Math.max(l, 320) : 1200, k = l / large; Object.assign(cadre.style, { width: `${large}px`, height: `${Math.ceil(h / k)}px`, transform: `scale(${k})`, transformOrigin: '0 0' }); };
    new ResizeObserver(mesurer).observe(boite);
    const accueillir = d => {
      // Dans le shell, son bandeau de cookies ne s'affiche pas, et aucun choix n'est fait à la place du visiteur ; arrivé au bout, son défilement ne tire pas la console
      d.head.append(Object.assign(d.createElement('style'), { textContent: '#cookies{display:none}html{overscroll-behavior:none}' }));
      d.addEventListener('pointerdown', gagner, { passive: true });
      d.addEventListener('keydown', ev => { if (ev.target.closest('input,select,textarea,dialog') || !/^(Escape|Arrow(Left|Right))/.test(ev.key)) return; ev.preventDefault(); document.dispatchEvent(new KeyboardEvent('keydown', { key: ev.key, bubbles: true, cancelable: true })); });   // ses touches restent celles de la console
      requestAnimationFrame(() => cadre?.classList.add('est-la'));
    };
    // Elle se montre dès qu'elle est lisible, sans attendre ses dernières images ; une page de plus, ouverte dedans, est accueillie pareil
    let accueilli = null; const guetter = () => { if (!cadre?.isConnected) return; const d = cadre.contentDocument; if (d && d !== accueilli && d.URL !== 'about:blank' && d.readyState !== 'loading') { accueilli = d; accueillir(d); } if (vu) requestAnimationFrame(guetter); };
    const dormir = () => { if (!cadre?.src || cadre.style.display) return; connu = lire(); reprendre(); ou = cadre.contentDocument ? cadre.contentWindow.scrollY : 0; cadre.style.display = 'none'; };
    // Caché, il ne s'anime plus et garde sa place ; revenu, il se remet à jour si l'autre écran a changé le panier, si la démonstration est allée au bout ou si l'on était parti ailleurs dans la boutique
    async function reveiller() {
      const neuf = !cadre; if (neuf) { cadre = Object.assign(document.createElement('iframe'), { title: titre }); boite.append(cadre); mesurer(); } await garnir(); if (!vu || !cadre) { reprendre(); return; }
      cadre.style.display = ''; mesurer(); const w = cadre.contentWindow, d = cadre.contentDocument; if (!cadre.src) cadre.src = CAB + chemin; else if (!d || lire() !== connu || !d.location.pathname.endsWith(`/${chemin}`)) w.location.replace(CAB + chemin); else w.scrollTo({ top: ou, behavior: 'instant' }); guetter();
    }
    return { montrer() { vu = true; devant = e; reveiller(); }, cacher() { vu = false; if (devant === e) devant = null; dormir(); } };
  });
})();
