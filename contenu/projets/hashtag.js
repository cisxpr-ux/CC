// La fiche de Hashtag Bangers (projets/hashtag/) : ce qu'elle dit et ce qu'elle montre. Ce que chaque champ veut
// dire : contenu/projets/ordre.js
const FICHE_HASHTAG = {
  id: 'hashtag', nom: 'Hashtag Bangers', site: 'https://cisxpr-ux.github.io/Site-Hashtag/', police: '"Bowlby One"', haut: true,
  secteur: 'Burgers, Roubaix', role: 'Design, 3D et code', avec: 'JavaScript, Three.js', etat: 'Maquette, à mon initiative',
  fonds: ['#ec1c7b', '#120a0e', '#fff', '#a3182f', '#ec1c7b', '#120a0e'], encres: ['#fff', '#fff', '#120a0e', '#fff', '#fff', '#fff'], accent: '#ff62a8', arete: { m0: .11, m1: .5, m2: [.42, 1.35] }, bords: ['m0', 'm1', 'm2', 'm1', 'm0', 'm2'],
  perso: [['duo', 8, 'gauche', 1.217], ['boit', 4, 'droite', 0.831]],
  idee: ['Pas des burgers.', 'Des bangers.'], phrases: ['Leur logo et leur rose, poussés à fond.', 'Une bande de cagoulés tient la façade.', 'Tu lances le clip, le burger s’ouvre.'],
  direction: 'Du rose, du gras, du bruit.', palette: [['#EC1C7B', 'Rose', '#fff'], ['#120A0E', 'Noir', '#fff'], ['#FFC4DC', 'Rose pâle', '#120a0e'], ['#F6B83C', 'Cheddar', '#120a0e'], ['#A3182F', 'Cherry', '#fff']],
  lettres: [['"Bowlby One"', 'On smashe', 'Les titres', 1], ['Knewave', 'Only you matter', 'Les tags', 1], ['Figtree', 'Potato bun, coleslaw', 'Le reste', 1]],
  ecrans: [['pc1', 'Tout y est', 'La carte tourne en boule, tu attrapes ce qui te plaît.', { ou: '#boule' }], ['pc2', 'La box', 'Elle s’ouvre, le combo est dedans.', { ou: '#combo' }], ['pc3', 'Les canettes', 'De la vraie 3D, tu les fais tourner.', { ou: '#boissons', plus: .06, large: 1280 }]],
  tel: [['tel0', '#2c214e', {}], ['tel1', '#ec1c7b', { ou: '#indecis' }], ['tel2', '#d6377d', { ou: '#combo' }]],
  vif: { cache: '.maquette,.barre,.pouce', cacheTel: '.maquette', voile: '.ouverture' },
  fait: [
    { nom: 'La façade', vue: 'f0', objets: ['projets/hashtag/o-croque', 'projets/hashtag/o-planche', 'projets/hashtag/o-sac', 'stickers/design'], dit: ['Leur vraie devanture, en dessin animé.', 'Des cagoulés l’habitent : ils mangent, ils boivent.', 'Vise le # de leur front, ils réagissent.'] },
    { nom: 'Le burger', vue: 'films/hashtag.mp4', objets: ['projets/hashtag/o-bigbang', 'projets/hashtag/o-steak', 'projets/hashtag/o-salade', 'stickers/objet'], dit: ['Dix étages, un seul ingrédient par étage.', 'Fermé, c’est leur vraie photo.', 'Tu lances le clip, il s’ouvre.'] },
    { nom: 'La boule', vue: 'f2', objets: ['objets/burger-grrrr', 'objets/frites-hashtag', 'objets/burger-cheezy', 'stickers/3d'], dit: ['Toute leur carte, chaque produit une seule fois.', 'La forme suit le nombre de plats.', '« Le mur » range tout à plat.'] },
    { nom: 'Les canettes', vue: 'f3', objets: ['objets/dr-pepper', 'objets/pepsi', 'objets/capri-sun', 'stickers/animation'], dit: ['De vrais volumes, aux cotes du fabricant.', 'L’étiquette vient de la photo, déroulée.', 'Elles se tournent, même de dos.'] },
    { nom: 'Le lettrage', vue: 'f4', objets: ['projets/hashtag/o-tag-bangers', 'projets/hashtag/o-tag-drinks', 'stickers/police'], dit: ['Leurs lettres, suivies depuis leurs reels.', '44 polices comparées : aucune n’était la leur.', 'Chaque nouveau titre se compose avec.'] },
    { nom: 'L’indécis', vue: 'f5', objets: ['projets/hashtag/o-boeuf', 'projets/hashtag/o-bacon', 'projets/hashtag/o-fromage', 'stickers/commande'], dit: ['Deux questions : ta viande, ton envie.', 'Le vrai steak touché devient un autocollant.', 'Un burger sort, avec son prix.'] },
  ],
};
