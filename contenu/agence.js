// L'agence (agence.js) : ce que Clément fait, montré par ses vrais travaux, jamais par un dessin (Clément, 31/12/2026, 5 h 02). bande : la page, en hauteur, que le défilement fait passer ; film : un clip ; etapes : les secondes où il s'arrête, une par cran de défilement, et retour, le même film à l'envers ; nom : ce qui est écrit sur la fenêtre
const METIERS = [
  { mot: 'Site web', dit: 'Ta vitrine, animée, à ton image.', nom: 'Hashtag Bangers', film: 'films/hashtag.mp4', retour: 'films/hashtag-retour.mp4', etapes: [.05, 4.25, 9.88, 15.55, 21.18], affiche: 'images/affiches/hashtag-heros.webp', accent: '#ff3f96', ancre: 'offre-1' },
  { mot: 'Boutique en ligne', dit: 'Ton stock, tes prix, la commande.', nom: 'Cab Store', film: 'films/cabstore.mp4', affiche: 'images/affiches/cabstore.webp', fond: '#f3f2ec', accent: '#b7d36b', ancre: 'offre-2' },
  { mot: 'Application', dit: 'Un outil à toi, partout avec toi.', nom: 'Le carnet', film: 'films/carnet.mp4', affiche: 'images/affiches/carnet.webp', accent: '#f0a5b4', ancre: 'offre-3' },
];
// Comment ça se passe, sur le ticket : [ligne, détail, sticker]
const ETAPES = [['On se parle', 'Ton commerce, tes envies.', 'parole'], ['Tu vois ta maquette', 'Un vrai site, à essayer.', 'design'], ['On l’ajuste', 'Jusqu’à ce qu’il te ressemble.', 'ressort'], ['Il est en ligne', 'Responsive.', 'maison']];
