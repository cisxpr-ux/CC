// La direction artistique de Cab Store : du calme, et de la peinture. Appelé par modules/fiche/fiche.js, dessin dans
// direction.css.
//   couleurs : cinq vrais iPhone 15, un par couleur (telephones.js)   matières : le mur peint, la peinture suivante
//     coule où l'on passe (mur.js)
//   pièces : l'éventail de l'accueil (roue.js), le dépliant des rayons (depliant.js), le clou de la porte (pendus.js)
//     et l'étagère (etagere.js)
// Tout ce qui est en 3D partage une seule scène de la carte graphique (rendu.js). Sans WebGL, chaque pièce garde sa
// version à plat.
const DIRECTION = (() => {
  const PORTES = [['acheter', 'Acheter', 'Trop cher ?', 'Pas ici.', '#5d6442'], ['vendre', 'Vendre', 'Vos tiroirs ?', 'De l’or.', '#d9b25a'], ['reparer', 'Réparer', 'Cassé ?', 'Pas pour longtemps.', '#b4b8bd'], ['venir', 'Venir au magasin', 'Un doute ?', 'Poussez la porte.', '#33353b']];
  const RAYONS = ['Smartphones', 'Ordinateurs', 'Tablettes', 'Consoles', 'Montres', 'Audio', 'Accessoires'];
  const OBJETS = [['airpods-pro-2', 'AirPods Pro'], ['nintendo-switch', 'Nintendo Switch'], ['playstation-5', 'PlayStation 5'], ['wh-1000xm4', 'Casque Sony'], ['apple-watch-se-2', 'Apple Watch']];

  return {
    couleurs: ({ p }) => `<div class="telephones"><canvas aria-hidden="true"></canvas><ul>${p.palette.map(([c, n, e]) => `<li style="--c:${c};--e:${e}"><button type="button" aria-label="${n}, ${c}" aria-expanded="false"><b>${n}</b><small>${c}</small></button></li>`).join('')}</ul><p class="telephones__dit" role="status"></p></div>`,
    matieres: ({ src }) => `<div class="mur-peint"><canvas aria-hidden="true"></canvas><button type="button" style="--mur:url(${src('m0')})" aria-label="Faire couler la peinture suivante"></button></div>`,
    pieces: ({ src, img }) => `<div class="eventail"><canvas aria-hidden="true"></canvas><p class="eventail__titre">Vous venez pour quoi ?</p><ul>${PORTES.map(([n, nom, dit, main, metal]) => `<li style="--metal:${metal}"><button type="button" aria-expanded="false" aria-label="${nom}">${img(`e-${n}`, 'width="480" height="768"')}</button><p><span>${dit}</span> <em>${main}</em></p></li>`).join('')}</ul></div>
      <div class="depliant"><canvas aria-hidden="true"></canvas><ul>${RAYONS.map(n => `<li><button type="button" aria-label="${n}">${img(`h-${n.toLowerCase()}`, 'width="700" height="920"')}</button><b aria-hidden="true">${n}</b></li>`).join('')}</ul></div>
      <div class="pendus"><button type="button" class="pendu pendu--pancarte" aria-label="Retourner la pancarte">${img('ouvert', 'width="700" height="637"')}${img('absent', 'width="700" height="637"')}</button><button type="button" class="osc" aria-label="Lancer la console OSC">${img('osc', 'width="800" height="304"')}</button><div class="cable"><button type="button" class="pendu pendu--cable" aria-label="Faire tourner le câble">${img('cable', 'width="480" height="480"')}</button>${img('clou', 'class="cable__clou" width="80" height="80"')}</div></div>
      <div class="etagere"><canvas aria-hidden="true"></canvas><ul>${OBJETS.map(([n, nom]) => `<li><button type="button" data-modele="${n}" aria-label="${nom}"></button></li>`).join('')}</ul></div>`,

    /* Chaque pièce arrive avec son module ; une qui échoue garde sa version à plat, sans gêner les autres */
    vivre(section, aide) {
      const q = s => section.querySelector(s), dire = nom => e => console.warn('Cab Store,', nom, e);
      import('./depliant.js').then(m => m.deplier(q('.depliant'), aide)).catch(dire('le dépliant'));
      const etagere = import('./etagere.js').then(m => m.etagere(q('.etagere'), aide));
      etagere.catch(dire('l’étagère'));
      import('./pendus.js').then(m => m.pendre(q('.pendus'), aide, () => etagere.then(e => e.onde()))).catch(dire('la porte'));
      import('./telephones.js').then(m => m.telephones(q('.telephones'), aide)).catch(dire('les iPhone'));
      import('./mur.js').then(m => m.mur(q('.mur-peint'), aide)).catch(dire('le mur'));
      import('./roue.js').then(m => m.roue(q('.eventail'), aide)).catch(dire('l’éventail'));
    },
  };
})();
