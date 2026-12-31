// La direction artistique de Gusto : une pizza qui coule en couleurs, cinq matières à prendre au doigt, huit pièces
// servies sur une roue de parts. Appelé par modules/fiche/fiche.js, dessin dans direction.css.
//   liquide.js les gouttes et la flaque      matieres.js la pâte, la sauce, le fromage, la nappe, la farine
//   pieces.js la roue et ses pièces           feuille.js la seule carte graphique de la fiche
// Les images (images/projets/gusto/da/) viennent toutes du vrai site, préparées par images.py.
const DIRECTION = (() => {
  const da = (n, plus = '') => `<img src="../../images/projets/gusto/da/${n}.webp" alt="" draggable="false" loading="lazy" ${plus}>`;

  /* ---------- Les ingrédients sur la pizza : image, couleur de la palette, place du centre et largeur en % de la
     pizza, angle ---------- */
  const INGREDIENTS = [
    ['tomate', 0, 35, 33, 20, -12], ['cheddar', 1, 63, 32, 23, 8], ['basilic', 2, 49, 53, 15, 24], ['farine', 3, 28, 57, 19, 0], ['croute', 4, 77.6, 79, 41, 136],
    ['tomate', 0, 70, 57, 18, 40], ['cheddar', 1, 40, 74, 17, -14], ['basilic', 2, 50, 21, 11, 96], ['basilic', 2, 58, 73, 12, 158],
  ];

  /* ---------- Les matières : image, nom ---------- */
  const MATIERES = [['pate', 'La pâte'], ['sauce', 'La sauce'], ['fromage', 'Le fromage'], ['nappe', 'La nappe'], ['farine', 'La farine']];

  /* ---------- Les pièces : clé, nom, ce qui la compose ; ses gestes sont dans pieces.js ---------- */
  const PIECES = ({ src }) => [
    ['pelle', 'La pelle', `<img class="pelle__bois" src="${src('pelle')}" alt="" draggable="false"><b>Commander</b>${da('cuite', 'class="pelle__pizza"')}`],
    ['carton', 'Le carton', `<i class="boite"><i class="boite__fond"></i><i class="boite__dos"></i><i class="boite__gauche"></i><i class="boite__droite"></i>${da('pizza', 'class="boite__pizza"')}<i class="boite__devant"></i><i class="boite__couvercle"><i></i><i></i><i></i></i></i>`],
    ['tiramisu', 'Les tiramisus', ['speculoos', 'oreo', 'cookies'].map(n => da(n)).join('')],
    ['roulette', 'La roulette', `${da('cuite', 'class="moitie moitie--haut"')}${da('cuite', 'class="moitie moitie--bas"')}${da('roulette', 'class="lame"')}`],
    ['four', 'Le four', `${da('four', 'class="four__briques"')}${da('four', 'class="four__feu"')}<i class="four__pizza">${da('crue')}${da('cuite')}</i>`],
    ['menu', 'Le menu', ['accueil', 'carte', 'desserts', 'venir'].map(n => `<img src="${src(`s-${n}`)}" alt="" draggable="false">`).join('')],
    ['boule', 'La boule', `${da('boule', 'class="boule__crue"')}${da('pate', 'class="boule__etalee"')}${da('rouleau', 'class="boule__rouleau"')}`],
    ['telephone', 'Le téléphone', da('telephone')],
  ];

  return {
    couleurs: ({ p }) => `<div class="coulee">${da('planche', 'class="coulee__planche"')}${da('pizza', 'class="coulee__pizza"')}<canvas aria-hidden="true"></canvas>
      <ul>${INGREDIENTS.map(([n, c, x, y, l, t], i) => `<li style="left:${x}%;top:${y}%;width:${l}%"><button type="button" data-couleur="${c}" ${i < p.palette.length ? `aria-label="${p.palette[c][1]}"` : 'tabindex="-1" aria-hidden="true"'}>${da(n, `style="rotate:${t}deg"`)}</button></li>`).join('')}</ul>
      <button type="button" class="flaque" hidden><b></b><span aria-live="polite"></span></button></div>`,
    matieres: () => `<ul class="etal">${MATIERES.map(([n, nom]) => `<li class="etal__${n}"><canvas data-matiere="${n}" aria-hidden="true"></canvas><b>${nom}</b></li>`).join('')}</ul>`,
    pieces: aide => { const l = PIECES(aide); return `<div class="service"><p class="service__nom" aria-live="polite">${l[0][1]}</p>
      <div class="service__scene">${l.map(([n, nom, dedans], i) => `<button type="button" class="piece piece--${n}${i ? '' : ' est-la'}" data-piece="${n}" data-nom="${nom}" aria-label="${nom}" ${i ? 'inert' : ''}>${dedans}</button>`).join('')}</div>
      <div class="roue">${l.map(([, nom], i) => `<button type="button" class="part${i ? '' : ' est-la'}" style="--a:${i * 360 / l.length}deg" aria-label="${nom}">${da(`part${i}`)}</button>`).join('')}</div></div>`; },
    /* Chaque scène ne se charge qu'à l'approche ; la carte graphique est rendue dès que toute la direction sort de
       l'écran */
    async vivre(section, aide) {
      const pres = (e, faire) => { const o = new IntersectionObserver(l => { if (l.some(x => x.isIntersecting)) { o.disconnect(); faire(); } }, { rootMargin: '700px 0px' }); o.observe(e); }, ici = f => new URL(f, document.baseURI).href;
      const q = s => section.querySelector(s);
      pres(q('.coulee'), async () => (await import(ici('liquide.js'))).default(q('.coulee'), aide));
      pres(q('.etal'), async () => (await import(ici('matieres.js'))).default(q('.etal'), aide));
      pres(q('.service'), async () => (await import(ici('pieces.js'))).default(q('.service'), aide));
      new IntersectionObserver(async ([e]) => { if (!e.isIntersecting) (await import(ici('feuille.js'))).rendre(); }, { rootMargin: '300px 0px' }).observe(section);
    },
  };
})();
