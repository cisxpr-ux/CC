// Ce que la console demande au cerveau : window.SEA, une fois window.PRET tenue. chemin(tâche) → [métier, fonction] ; chercher, trouver, entrer, repos : les temps d'une question.
import { monterCerveau } from './cerveau.js';

const lire = f => fetch(new URL(f, import.meta.url)).then(r => r.json());
window.PRET = (async () => {
  const [donnees, neurones] = await Promise.all([lire('metiers.json'), lire('neurones.json')]), metiers = neurones.ordre.map(id => donnees.metiers.find(m => m.id === id)), prets = metiers.flatMap(m => m.fonctions.flatMap(f => f.ids.filter((_, i) => f.pretes[i])));
  let seul = true; const vue = monterCerveau(document.querySelector('.ca'), metiers, neurones, { onChoix: c => { if (seul) return; document.querySelector('.ca').classList.remove('est-demande'); dispatchEvent(new CustomEvent('choix', { detail: c ? c.f == null ? metiers[c.m].nom : metiers[c.m].fonctions[c.f].nom : null })); } });
  const ou = id => { const m = metiers.findIndex(x => x.fonctions.some(f => f.ids.includes(id))); return { m, f: metiers[m].fonctions.findIndex(f => f.ids.includes(id)) }; }, lieu = document.querySelector('.ca'), aller = (c, id) => { seul = true; vue.choisir(c); seul = false; lieu.classList.toggle('est-demande', !!id); }, serrer = () => vue.marger({ bas: innerHeight * (innerHeight * 1.35 > innerWidth ? .22 : .26) });
  addEventListener('resize', serrer); serrer(); seul = false;
  window.SEA = {
    chemin: id => { const { m, f } = ou(id); return [metiers[m].nom, metiers[m].fonctions[f].nom]; },
    chercher() { aller(null); vue.travailler(Array.from({ length: 7 }, (_, i) => prets[Math.floor((i + Math.random()) / 7 * prets.length)])); },
    trouver(id) { aller({ m: ou(id).m }, id); vue.travailler([id]); },
    entrer(id) { aller(ou(id), id); vue.travailler([id]); },
    repos() { aller(null); vue.travailler([]); },
  };
})();
