// La porte : le site ne s'ouvre qu'avec le code de Charles (Clément, 31/12/2026, 6 h 09 : « il y a que moi qui l'active »). Premier script de chaque page ; sans code, elle renvoie à entree/.
// Ouverte pour cet onglet seulement : fermé, le site se referme. Ce n'est qu'une porte : les fichiers, eux, restent publics (dépôt et GitHub Pages).
{
  let ouverte = false; try { ouverte = sessionStorage.getItem('cis-porte') === 'ouverte'; } catch { /* navigation bloquée : la porte reste fermée */ }
  if (!ouverte) { document.documentElement.style.display = 'none'; const racine = new URL('../', document.currentScript.src); location.replace(`${new URL('entree/', racine)}?vers=${encodeURIComponent(location.href.slice(racine.href.length))}`); }
}
