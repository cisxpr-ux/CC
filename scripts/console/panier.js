// Le panier et le paiement de la console : le vrai Cab Store, en ligne, dans le shell (Clément, 31/12/2026, 16 h 21 : « il faut que ça soit du vrai »). Rien n'est copié ici : ses fiches, son panier, son panier vide et sa commande se corrigent chez lui (dépôt CABSTORE).
//   PANIER(e, gagner) · CAISSE(e, gagner) → { montrer, cacher, preparer }   comme les pièces (pieces.js) ; les deux pages partagent le panier de Cab Store (localStorage « cabstore-panier », même adresse que nous)
// Sa version en ligne n'envoie rien et ne prend aucun paiement : elle le dit elle-même à la fin (vitrine.js de Site-CabStore).
const [PANIER, CAISSE] = (() => {
  const CAB = 'https://cisxpr-ux.github.io/Site-CabStore/', CLE = 'cabstore-panier', lire = () => { try { return localStorage.getItem(CLE); } catch { return null; } };
  let servi = false, prete = null;   // servi : le visiteur a touché au panier, on ne le remplit plus à sa place ; prete : l'article que la caisse a posé, repris quand on la quitte sans rien toucher
  // Une caisse s'ouvre avec un article : celui que la page « Panier » de Cab Store porte pour modèle, lu chez elle, tel qu'elle l'aurait gardé
  async function garnir() {
    if (prete) { localStorage.setItem(CLE, prete); return; } if (servi || JSON.parse(lire() ?? '{}').lignes?.length) return;
    const page = new DOMParser().parseFromString(await (await fetch(`${CAB}panier/`)).text(), 'text/html'), ligne = page.querySelector('.cart_item'), nombre = t => Number(t.replace(/[^\d,]/g, '').replace(',', '.')), dit = q => ligne.querySelector(q).textContent.trim();
    const lien = ligne.querySelector('.ligne__nom').href, nom = dit('.ligne__nom'), prix = nombre(dit('.ligne__prix')), fiche = new DOMParser().parseFromString(await (await fetch(lien)).text(), 'text/html');
    // Ses choix, dans l'ordre et avec les noms de sa fiche : le même article ajouté ensuite s'additionne au lieu de se répéter
    const veut = new URL(lien).searchParams, choix = [...fiche.querySelectorAll('form.cart .choix[data-pour]')].sort((a, b) => a.dataset.rang - b.dataset.rang).map(g => { const v = veut.get(g.dataset.pour); return [g.getAttribute('aria-label') ?? g.firstElementChild.textContent, g.dataset.nom ?? g.querySelector(`[data-valeur="${v}"]`)?.dataset.nom]; }).filter(c => c[1]);
    prete = JSON.stringify({ lignes: [{ nom, choix, nombre: 1, prix, avant: Number(fiche.querySelector('.recap')?.dataset.neuf) || 0, lien, visuel: ligne.querySelector('.ligne__photo').innerHTML, magasin: false, cle: JSON.stringify([nom, choix]) }], envoi: '' }); localStorage.setItem(CLE, prete);
  }
  const reprendre = () => { if (prete && !servi && lire() === prete) localStorage.removeItem(CLE); };
  return [['en-magasin/iphone/', 'Le panier de Cab Store'], ['commander/', 'Le paiement de Cab Store']].map(([page, titre], caisse) => (e, gagner) => {
    e.innerHTML = '<div class="pce pce--panier"></div>'; const boite = e.firstElementChild; let cadre = null, vu = false, connu = null, ou = 0, attente = 0;
    // Sa vraie largeur, puis la nôtre : l'ordinateur dans un shell large, son téléphone dans un shell étroit
    const mesurer = () => { const l = boite.clientWidth, h = boite.clientHeight; if (!cadre || !l) return; const large = l < 440 ? Math.max(l, 320) : 1120, k = l / large; Object.assign(cadre.style, { width: `${large}px`, height: `${Math.ceil(h / k)}px`, transform: `scale(${k})`, transformOrigin: '0 0' }); };
    new ResizeObserver(mesurer).observe(boite);
    const arrivee = () => {
      const d = cadre.contentDocument; if (!d) return; connu = lire();
      // Dans le shell, son bandeau de cookies ne s'affiche pas, et aucun choix n'est fait à la place du visiteur
      d.head.append(Object.assign(d.createElement('style'), { textContent: '#cookies{display:none}' }));
      d.addEventListener('pointerdown', () => { servi = true; prete = null; gagner(); }, { passive: true });
      d.addEventListener('keydown', ev => { if (ev.target.closest('input,select,textarea,dialog') || !/^(Escape|Arrow(Left|Right))/.test(ev.key)) return; ev.preventDefault(); document.dispatchEvent(new KeyboardEvent('keydown', { key: ev.key, bubbles: true, cancelable: true })); });   // ses touches restent celles de la console
      cadre.classList.add('est-la'); if (!vu) dormir();
    };
    async function charger() {
      clearTimeout(attente); if (cadre) return; cadre = Object.assign(document.createElement('iframe'), { title: titre }); cadre.onload = arrivee; if (caisse) await garnir().catch(() => {}); cadre.src = CAB + page; boite.append(cadre); mesurer();
    }
    // Caché, il ne s'anime plus et garde sa place ; revenu, il se remet à jour si l'autre écran a changé le panier
    const dormir = () => { if (caisse) reprendre(); if (!cadre || cadre.style.display) return; ou = cadre.contentWindow?.scrollY ?? 0; cadre.style.display = 'none'; };
    async function reveiller() {
      if (!cadre) { charger(); return; } if (!cadre.style.display) return; cadre.style.display = ''; mesurer(); const finie = caisse && !!cadre.contentDocument?.querySelector('.woocommerce-order'); if (finie) servi = false;   // la démonstration est allée au bout : la suivante repart avec un article
      if (caisse) await garnir().catch(() => {});
      const w = cadre.contentWindow; if (finie || lire() !== connu) { if (w.location.pathname.endsWith(caisse ? '/commander/' : '/panier/')) w.location.reload(); else w.location.href = CAB + (caisse ? page : 'panier/'); } else w.scrollTo({ top: ou, behavior: 'instant' });
    }
    return { preparer() { attente ||= setTimeout(caisse ? () => fetch(CAB + page).catch(() => {}) : charger, 4200 + caisse * 1400); }, montrer() { vu = true; reveiller(); }, cacher() { vu = false; dormir(); } };   // prêts d'avance, une fois la console entrée ; la caisse, elle, ne s'ouvre qu'avec un article : sa page attend en mémoire
  });
})();
