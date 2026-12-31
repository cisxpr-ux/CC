// La fiche de Chez Nous (projets/cheznous/) : ce qu'elle dit et ce qu'elle montre. Ce que chaque champ veut dire :
// contenu/projets/ordre.js
const FICHE_CHEZNOUS = {
  id: 'cheznous', nom: 'Chez Nous', site: 'https://cisxpr-ux.github.io/Site-SEA/maquettes/chez-nous/', police: '"Chez Nous"', haut: true,
  secteur: 'Kebab, Wambrechies', role: 'Design, 3D et code', avec: 'JavaScript, Three.js', etat: 'Maquette, à mon initiative',
  fonds: ['#d91e16', '#0d0a09', '#ffc629', '#4d7f34', '#d91e16', '#0d0a09'], encres: ['#fff6ea', '#fff6ea', '#140a07', '#fff6ea', '#fff6ea', '#fff6ea'], accent: '#ffc629', arete: {}, bords: Array(6).fill('../../bordures/creme.webp'), mur: true,
  perso: [['roule', 1, 'gauche', 1.117], ['salue', 1, 'droite', 0.979]],
  idee: ['La Turquie,', 'au coin de la rue.'], phrases: ['Leur identité est gardée, puis redessinée.', 'La carte est une carte de Turquie.', 'Le livreur est partout, même à table.'],
  direction: 'Rouge braise, jaune néon.', palette: [['#D91E16', 'Braise', '#fff'], ['#FFC629', 'Néon', '#140a07'], ['#0D0A09', 'Charbon', '#fff'], ['#FFF6EA', 'Sauce blanche', '#140a07'], ['#4D7F34', 'Piment', '#fff']],
  lettres: [['"Chez Nous"', 'BŒUF OU POULET ?', 'Sa police, faite pour lui', 1], ['Figtree', 'Salade, tomate, oignon', 'Le reste', 1]],
  objets: [['iznik', 'L’assiette', 'Faïence d’Iznik'], ['kilim', 'Le tapis', 'Laine de kilim'], ['cuivre', 'Le plateau', 'Cuivre martelé'], ['inox', 'La plaque', 'Inox de cuisine'], ['ebru', 'Le nuage', 'Papier marbré'], ['store', 'Le store', 'Toile rayée']],
  pieces: [['commander', 'bouton', 128, 'Le bouton Commander'], ['ballon', 'envol', 58, 'La montgolfière'], ['roule', 'salto', 90, 'Le livreur'], ['tacos', 'lance', 90, 'Le tacos'], ['menu', 'feuillette', 56, 'La carte'], ['mange', 'croque', 56, 'Sur place'], ['panier', 'bouton', 128, 'Le bouton Panier'], ['emporte', 'court', 54, 'À emporter']],
  ecrans: [['pc1', 'La carte', 'Chaque rayon a sa place dans le pays.', { ou: '#carte' }], ['pc2', 'Les sauces', 'Treize bols, tu les fais défiler.', { ou: '#sauces', plus: .13 }], ['pc3', 'Les assiettes', 'Tu en choisis une, elle vient au milieu.', { ou: '#assiettes' }]],
  tel: [['tel0', '#323132', {}], ['tel1', '#0d0a09', { ou: '#assiettes' }], ['tel2', '#4d7f34', { ou: '#sauces' }]],
  vif: { cache: '.maquette,.accord,.entete,.pouce', cacheTel: '.maquette,.accord', voile: '.lancement:not(.range)', deja: 'chez-nous-bienvenue' },
  fait: [
    { nom: 'La police', vue: 'f0', objets: ['projets/cheznous/commander', 'objets/tacos', 'stickers/police'], dit: ['Resserrée, puis sculptée pour eux.', 'Titres, plats et boutons sont des tracés.', 'Un nouveau plat a ses lettres tout seul.'] },
    { nom: 'La carte', vue: 'f1', objets: ['objets/kebab', 'objets/wrap', 'objets/pide', 'stickers/maison'], dit: ['La Turquie, d’après un vrai tracé.', 'Douze rayons y tournent, sans en sortir.', 'Tu en touches un, ses plats s’affichent.'] },
    { nom: 'Les sauces', vue: 'f2', objets: ['projets/cheznous/sauce-0', 'projets/cheznous/sauce-1', 'projets/cheznous/sauce-4', 'stickers/couleur'], dit: ['Treize sauces, vues du dessus.', 'Le bol arrive, sa sauce couvre l’écran.', 'Ton doigt la remue.'] },
    { nom: 'La façade', vue: 'f3', objets: ['projets/cheznous/salue', 'projets/cheznous/ballon', 'projets/cheznous/mange', 'stickers/design'], dit: ['Leur restaurant, la nuit, en Cappadoce.', 'Le ballon porte leur flamme et deux piments.', 'Touche le livreur, il fait un salto.'] },
    { nom: 'Les boissons', vue: 'f4', objets: ['objets/coca-cola', 'objets/oasis-cassis', 'objets/fanta', 'stickers/animation'], dit: ['Un rideau de fer, cogné de l’intérieur.', 'La première canette le crève.', 'Les autres tournent comme sur la broche.'] },
    { nom: 'Les objets', vue: 'f5', objets: ['projets/cheznous/iznik', 'projets/cheznous/cuivre', 'projets/cheznous/kilim', 'stickers/3d'], dit: ['Six objets de chez eux, en volume.', 'Le tapis se déroule, le cuivre roule.', 'Touche-en un, il sert son plat.'] },
  ],
};
