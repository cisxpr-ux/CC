// Le guet : le tout premier script de chaque page. Les sections se montent avant le détecteur, qui est un module ; ce
// qui casse d'ici là, il le retient, puis le lui rend (veille.js).
{
  const vus = [], retenir = e => vus.push(e); addEventListener('error', retenir, true);
  // Une image absente, le détecteur la retrouve seul ; un script ou une feuille, non
  window.GUET = () => {
    removeEventListener('error', retenir, true);
    for (const e of vus.splice(0)) if (e.target === window) dispatchEvent(new ErrorEvent('error', { message: e.message, filename: e.filename, lineno: e.lineno, colno: e.colno, error: e.error })); else if (/^(SCRIPT|LINK)$/.test(e.target.tagName)) e.target.dispatchEvent(new Event('error'));
  };
}
