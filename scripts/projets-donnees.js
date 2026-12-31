// Les fiches de projet (projets/<id>/) : tout ce qu'elles disent et montrent. Un projet de plus = un bloc ici, ses images dans images/projets/<id>/, et une page projets/<id>/index.html copiée d'une autre (seul data-projet change).
// Vérité d'abord : ce sont des maquettes de Charles Clément, à son initiative. Jamais un client, un chiffre, un résultat ou un avis inventé.
//   fonds : [accueil, idée, direction, écrans, téléphones, travail] ; encres : la couleur du texte sur chacun ; bords : la matière posée entre deux sections, dans l'ordre
//   palette : [code, nom, encre] ; teinte : la forme que prend la palette (trait de bombe, pizza, sauce, téléphone)
//   lettres : [police, mot écrit en grand, où elle sert, sa taille] ; matieres : les bandes ; pieces : [genre, image, largeur…], à montrer en grand
//   ecrans : [image, titre, ce qu'on y fait] ; tel : [image, couleur du haut] ; fait : [sticker, titre, détail]
const PROJETS = [
  {
    id: 'hashtag', nom: 'Hashtag Bangers', site: 'https://cisxpr-ux.github.io/Site-Hashtag/', police: '"Bowlby One"', serre: .9, haut: true,
    secteur: 'Burgers, Roubaix', role: 'Design, 3D et code', avec: 'JavaScript, Three.js', etat: 'Maquette, à mon initiative',
    fonds: ['#ec1c7b', '#120a0e', '#fff', '#a3182f', '#ec1c7b', '#120a0e'], encres: ['#fff', '#fff', '#120a0e', '#fff', '#fff', '#fff'], accent: '#ff62a8', arete: { m0: .12, m1: .5, m2: .5 }, bords: ['m0', 'm1', 'm2', 'm1', 'm0', 'm2'],
    perso: [['duo', 8, 'gauche'], ['boit', 4, 'droite']],
    idee: ['Pas des burgers.', 'Des bangers.'], phrases: ['Leur logo et leur rose, poussés à fond.', 'Une bande de cagoulés tient la façade.', 'Tu lances le clip, le burger s’ouvre.'],
    direction: 'Du rose, du gras, du bruit.', teinte: 'bombe', palette: [['#EC1C7B', 'Rose', '#fff'], ['#120A0E', 'Noir', '#fff'], ['#FFC4DC', 'Rose pâle', '#120a0e'], ['#F6B83C', 'Cheddar', '#120a0e'], ['#A3182F', 'Cherry', '#fff']],
    lettres: [['"Bowlby One"', 'On smashe', 'Les titres', 1], ['Knewave', 'Only you matter', 'Les tags', 1], ['Figtree', 'Potato bun, coleslaw', 'Le reste', 1]],
    matieres: ['m0', 'm1', 'm2'], pieces: [['img', 'des-bangers.svg', 30], ['poses', 'assis', 15, 4], ['img', 'indecis.svg', 27], ['poses', 'guette', 15, 4], ['fourchette', '', 30], ['poses', 'frites', 17, 7]],
    ecrans: [['pc1', 'Tout y est', 'La carte tourne en boule, tu attrapes ce qui te plaît.', { ou: '#boule' }], ['pc2', 'La box', 'Elle s’ouvre, le combo est dedans.', { ou: '#combo' }], ['pc3', 'Les canettes', 'De la vraie 3D, tu les fais tourner.', { ou: '#boissons' }]],
    tel: [['tel0', '#2c214e', {}], ['tel1', '#ec1c7b', { ou: '#indecis' }], ['tel2', '#d6377d', { ou: '#combo' }]],
    vif: { cache: '.maquette,.barre,.pouce', cacheTel: '.maquette' },
    fait: [['design', 'La direction', 'Façade, cagoulés, lettrages.'], ['3d', 'Les boissons', 'Modelées et animées en 3D.'], ['animation', 'Le clip', 'Le burger, étage par étage.'], ['commande', 'L’indécis', 'Deux questions, un burger.']],
  },
  {
    id: 'gusto', nom: 'Gusto Pizz’', site: 'https://cisxpr-ux.github.io/Site-Gusto/', police: 'Caprasimo', serre: 1.06,
    secteur: 'Pizzeria, Roubaix', role: 'Design, 3D et code', avec: 'JavaScript, Three.js', etat: 'Maquette, à mon initiative',
    fonds: ['#d3161f', '#fff3e8', '#ffc22e', '#1f7a45', '#fff3e8', '#2a1712'], encres: ['#fff3e8', '#1b0e0a', '#1b0e0a', '#fff3e8', '#1b0e0a', '#fff3e8'], accent: '#ffc22e', fort: '#d3161f', arete: { m0: .1, m1: .3, m2: .3, m4: .3 }, bords: ['m1', 'm0', 'm2', 'm4', 'm0', 'm1'],
    autour: [['tomate', 6, 20, 9, -12], ['basilic', 88, 15, 9, 24], ['olive', 13, 60, 6, 10], ['chorizo', 84, 52, 10, -8]],
    idee: ['Une achetée,', 'une offerte.'], phrases: ['Tout le site se fait par deux.', 'La pizza tombe, se coupe et part.', 'On suit la pâte jusqu’au carton.'],
    direction: 'Ça sent le four.', teinte: 'pizza', palette: [['#D3161F', 'Tomate', '#fff3e8'], ['#FFC22E', 'Fromage', '#1b0e0a'], ['#1F7A45', 'Basilic', '#fff3e8'], ['#FFF3E8', 'Farine', '#1b0e0a'], ['#2A1712', 'Four', '#fff3e8']],
    lettres: [['Caprasimo', 'C’est prêt !', 'Les titres', 1], ['Pacifico', 'Pâte maison', 'La main', .92], ['Bricolage', 'Mozzarella, olives', 'Le reste', 1]],
    matieres: ['m0', 'm1', 'm3', 'm4', 'm2'], pieces: [['img', 's-accueil', 13], ['img', 's-carte', 13], ['pelle', '', 34], ['img', 's-desserts', 13], ['img', 's-venir', 11], ['img', 'carton', 17], ['img', 'tiramisu', 15], ['img', 'boule', 13]],
    ecrans: [['pc1', 'Le voyage', 'Une pizza chasse l’autre, tu choisis.', { ou: '#voyage', plus: 1.35 }], ['pc2', 'Le duo', 'Une pour toi, une pour moi.', { ou: '#duo' }], ['pc3', 'Les desserts', 'Les tiramisus tournent sur leur planche.', { ou: '#tiramisus' }]],
    tel: [['tel0', '#d91b25', {}], ['tel1', '#e9b36a', { ou: '#duo' }], ['tel2', '#ffc22e', { ou: '#venir' }]],
    vif: { cache: '.maquette,#barre,#fromage,#main,#onglets', cacheTel: '.maquette' },
    fait: [['design', 'La direction', 'Matières, icônes, menu.'], ['animation', 'Le voyage', 'La pizza suit ton doigt.'], ['3d', 'La 3D', 'Boissons et tiramisus.'], ['panier', 'La carte', 'Tout se choisit par deux.']],
  },
  {
    id: 'cheznous', nom: 'Chez Nous', site: 'https://cisxpr-ux.github.io/Site-SEA/maquettes/chez-nous/', police: '"Chez Nous"', serre: 1.5, haut: true,
    secteur: 'Kebab, Wambrechies', role: 'Design, 3D et code', avec: 'JavaScript, Three.js', etat: 'Maquette, à mon initiative',
    fonds: ['#d91e16', '#0d0a09', '#ffc629', '#4d7f34', '#d91e16', '#0d0a09'], encres: ['#fff6ea', '#fff6ea', '#140a07', '#fff6ea', '#fff6ea', '#fff6ea'], accent: '#ffc629', arete: { m0: .5 }, bords: ['m0', 'm0', 'm0', 'm0', 'm0', 'm0'], mur: true,
    perso: [['roule', 1, 'gauche'], ['salue', 1, 'droite']],
    idee: ['La Turquie,', 'au coin de la rue.'], phrases: ['Leur identité est gardée, puis redessinée.', 'La carte est une carte de Turquie.', 'Le livreur est partout, même à table.'],
    direction: 'Rouge braise, jaune néon.', teinte: 'sauce', palette: [['#D91E16', 'Braise', '#fff'], ['#FFC629', 'Néon', '#140a07'], ['#0D0A09', 'Charbon', '#fff'], ['#FFF6EA', 'Sauce blanche', '#140a07'], ['#4D7F34', 'Piment', '#fff']],
    lettres: [['"Chez Nous"', 'BŒUF OU POULET ?', 'Sa police, faite pour lui', 1], ['Figtree', 'Salade, tomate, oignon', 'Le reste', 1]],
    peintures: 6, pieces: [['img', 'viande-commander', 28], ['img', 'iznik', 15], ['img', 'kilim', 18], ['img', 'cuivre', 15], ['img', 'ebru', 18], ['img', 'mange', 13], ['img', 'viande-panier', 26], ['img', 'store', 19]],
    ecrans: [['pc1', 'La carte', 'Chaque rayon a sa place dans le pays.', { ou: '#carte' }], ['pc2', 'Les sauces', 'Treize bols, tu les fais défiler.', { ou: '#sauces', plus: .19 }], ['pc3', 'Les assiettes', 'Elles sortent du feu.', { ou: '#assiettes' }]],
    tel: [['tel0', '#323132', {}], ['tel1', '#0d0a09', { ou: '#assiettes' }], ['tel2', '#4d7f34', { ou: '#sauces' }]],
    vif: { cache: '.maquette,.accord,.entete,.pouce', cacheTel: '.maquette,.accord', deja: 'chez-nous-bienvenue' },
    fait: [['design', 'Le logo', 'La maison et la broche.'], ['police', 'La police', 'Resserrée et sculptée.'], ['couleur', 'Le décor', 'Façade, livreur, plaques.'], ['3d', 'Les boissons', 'Secoue-les, elles moussent.']],
  },
  {
    id: 'cab', nom: 'Cab Store', site: 'https://cisxpr-ux.github.io/Site-CabStore/', police: 'Pacifico', serre: 1.12,
    secteur: 'Téléphones, Wambrechies', role: 'Design, thème et 3D', avec: 'WordPress, WooCommerce', etat: 'En chantier : prix et stocks fictifs',
    fonds: ['#ffffff', '#333c18', '#eeebe3', '#2a2825', '#f3f6e6', '#4f5d27'], encres: ['#17181b', '#f3f6e6', '#17181b', '#f3f6e6', '#17181b', '#fff'], accent: '#b7d36b', arete: {}, bords: ['v', 'v', 'v', 'v', 'v', 'v'], peint: true,
    idee: ['La tech repart', 'pour un tour.'], phrases: ['Tu achètes, tu vends, tu répares.', 'Tout le magasin tient dans un écran.', 'Chaque téléphone se regarde en 3D.'],
    direction: 'Du calme, et de la peinture.', teinte: 'telephone', palette: [['#333C18', 'Kaki', '#fff'], ['#4F5D27', 'Olive', '#fff'], ['#B7D36B', 'Pousse', '#17181b'], ['#EEEBE3', 'Papier', '#17181b'], ['#2A2825', 'Encre', '#fff']],
    lettres: [['"Funnel Display"', 'Le prix, tout de suite', 'Les titres', 1], ['Pacifico', 'Cab Store', 'Le nom', .8], ['Geist', '128 Go, comme neuf', 'Le reste', 1]],
    murs: 5, pieces: [['img', 'ouvert', 17], ['rayon', 'r0', 30], ['rayon', 'r2', 20], ['img', 'cable', 15], ['rayon', 'r1', 30], ['img', 'ferme', 17], ['rayon', 'r3', 20]],
    ecrans: [['pc1', 'La reprise', 'Quatre questions, et ton prix s’affiche.', { ou: '[data-zone="accueil.outils"]' }], ['pc2', 'Les usages', 'Tu choisis pour la photo, le jeu ou l’école.', { ou: '[data-zone="accueil.quotidien"]', large: 1530 }], ['pc3', 'La console', 'Tu fouilles le magasin à la manette.', { ou: '.etagere' }]],
    tel: [['tel0', '#ffffff', {}], ['tel1', '#f4f2ec', { ou: '[data-zone="accueil.outils"]' }], ['tel2', '#f4f2ec', { ou: '[data-zone="accueil.quotidien"]' }]],
    vif: { cache: '.barre,.compagnon,#cookies,#partage', cacheTel: '.compagnon,#cookies,#partage' },
    fait: [['design', 'Le thème', 'WordPress, dessiné de zéro.'], ['applis', 'La 3D', 'Les téléphones tournent.'], ['jeu', 'La console', 'Un vrai menu de console.'], ['paiement', 'La reprise', 'Le prix, question par question.']],
  },
];
