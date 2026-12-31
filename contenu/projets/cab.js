// La fiche de Cab Store (projets/cab/) : ce qu'elle dit et ce qu'elle montre. Ce que chaque champ veut dire :
// contenu/projets/ordre.js
const FICHE_CAB = {
  id: 'cab', nom: 'Cab Store', site: 'https://cisxpr-ux.github.io/Site-CabStore/', police: 'Pacifico',
  secteur: 'Téléphones, Wambrechies', role: 'Design, thème et 3D', avec: 'WordPress, WooCommerce', etat: 'En chantier : prix et stocks fictifs',
  fonds: ['#ffffff', '#333c18', '#eeebe3', '#2a2825', '#f3f6e6', '#4f5d27'], encres: ['#17181b', '#f3f6e6', '#17181b', '#f3f6e6', '#17181b', '#fff'], accent: '#b7d36b', arete: {}, bords: ['v', 'v', 'v', 'v', 'v', 'v'], peint: true,
  idee: ['La tech repart', 'pour un tour.'], phrases: ['Tu achètes, tu vends, tu répares.', 'Tout le magasin tient dans un écran.', 'Chaque téléphone se regarde en 3D.'],
  direction: 'Du calme, et de la peinture.', palette: [['#333C18', 'Kaki', '#fff'], ['#4F5D27', 'Olive', '#fff'], ['#B7D36B', 'Pousse', '#17181b'], ['#EEEBE3', 'Papier', '#17181b'], ['#2A2825', 'Encre', '#fff']],
  lettres: [['"Funnel Display"', 'Le prix, tout de suite', 'Les titres', 1], ['Pacifico', 'Cab Store', 'Le nom', .8], ['Geist', '128 Go, comme neuf', 'Le reste', 1]],
  ecrans: [['pc1', 'La reprise', 'Quatre questions, et ton prix s’affiche.', { ou: '[data-zone="accueil.outils"]' }], ['pc2', 'Les usages', 'Tu choisis pour la photo, le jeu ou l’école.', { ou: '[data-zone="accueil.quotidien"]', large: 1530 }], ['pc3', 'La console', 'Tu fouilles le magasin à la manette.', { ou: '.etagere' }]],
  tel: [['tel0', '#ffffff', {}], ['tel1', '#f4f2ec', { ou: '[data-zone="accueil.outils"]' }], ['tel2', '#f4f2ec', { ou: '[data-zone="accueil.quotidien"]' }]],
  vif: { cache: '.barre,.compagnon,#cookies,#partage', cacheTel: '.compagnon,#cookies,#partage' },
  fait: [
    { nom: 'Le thème', vue: 'f0', objets: ['objets/macbook-pro-16', 'objets/ipad-air', 'stickers/design'], dit: ['Un thème WordPress, dessiné de zéro.', 'Soixante-trois modules, un dossier chacun.', 'La boutique tourne sur WooCommerce.'] },
    { nom: 'La reprise', vue: 'f1', objets: ['objets/pixel-8', 'objets/galaxy-s23', 'stickers/paiement'], dit: ['Quatre questions, un prix.', 'Le téléphone tourne pendant qu’on répond.', 'Prix et stocks sont encore fictifs.'] },
    { nom: 'Les usages', vue: 'f2', objets: ['objets/apple-watch', 'objets/wh-1000xm4', 'objets/jbl-flip-6', 'stickers/magie'], dit: ['Photo, jeux, études, ou juste simple.', 'Chaque usage a son décor à toucher.', 'Les bons modèles suivent dessous.'] },
    { nom: 'La console', vue: 'f3', objets: ['objets/nintendo-switch', 'objets/playstation-5', 'objets/xbox-series-x', 'stickers/jeu'], dit: ['Tout le magasin dans un menu de console.', 'Au doigt, au clavier ou à la manette.', 'Chaque appareil se regarde en 3D.'] },
    { nom: 'L’atelier', vue: 'f5', objets: ['projets/cab/cable', 'objets/galaxy-watch', 'projets/cab/ouvert', 'stickers/ressort'], dit: ['Le téléphone s’ouvre, pièce par pièce.', 'Écran, batterie, vitre : tu montres la panne.', 'Deux questions, un prix.'] },
  ],
};
