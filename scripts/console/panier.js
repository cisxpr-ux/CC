// Le panier et le paiement de la console : ceux de Cab Store, ses boîtes en 3D (panier/, dans sa page à elle). Les deux écrans partagent ACHATS : ce qu'on met dans l'un se paie dans l'autre.
//   PANIER(e, gagner) · CAISSE(e, gagner) → { montrer, cacher }   comme les pièces (pieces.js) ; chargés la première fois qu'on les voit
window.ACHATS = (() => {
  const PRODUITS = [['iPhone 15', 480, 'iphone-15-noir', 'smartphones'], ['Switch', 170, 'nintendo-switch-bleu', 'consoles'], ['MacBook', 790, 'macbook-air-m3-argent', 'pc-portables'], ['AirPods', 150, 'airpods-pro-2-blanc', 'audio']].map(([nom, prix, image, rayon]) => ({ nom, prix, image: `${image}.webp`, rayon })), nombre = PRODUITS.map(() => 0), oreilles = [], dire = () => oreilles.forEach(f => f());
  return { PRODUITS, nombre, total: () => PRODUITS.reduce((t, p, i) => t + p.prix * nombre[i], 0), changer(i, n) { nombre[i] = Math.max(0, Math.min(9, nombre[i] + n)); dire(); }, vider() { nombre.fill(0); dire(); }, garnir() { if (nombre.some(Boolean)) return; nombre[0] = nombre[3] = 1; dire(); }, ecouter(f) { oreilles.push(f); f(); } };   // garnir : une caisse n'est jamais vide
})();
const [PANIER, CAISSE] = ['panier/', 'panier/?payer'].map(src => (e, gagner) => {
  e.innerHTML = '<div class="pce pce--panier"></div>'; const boite = e.firstElementChild; let cadre = null, vu = false; const ecran = () => cadre?.contentWindow?.ECRAN;
  function charger() {
    if (cadre) return; cadre = Object.assign(document.createElement('iframe'), { title: 'Un panier en 3D', src });
    cadre.onload = () => {
      const d = cadre.contentDocument; d.addEventListener('wheel', ev => ev.preventDefault(), { passive: false }); d.addEventListener('keydown', ev => { if (!/^(Escape|Arrow)/.test(ev.key)) return; ev.preventDefault(); document.dispatchEvent(new KeyboardEvent('keydown', { key: ev.key, bubbles: true, cancelable: true })); });   // ses touches restent celles de la console
      if (ecran()) { ecran().touche = gagner; ecran().vivre(vu); } cadre.classList.add('est-la');
    }; boite.append(cadre);
  }
  return { montrer() { vu = true; charger(); ecran()?.vivre(true); }, cacher() { vu = false; ecran()?.vivre(false); } };
});
