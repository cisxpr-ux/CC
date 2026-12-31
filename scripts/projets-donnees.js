// Les fiches de projet (projets/<id>/) : tout ce qu'elles disent et montrent. Un projet de plus = un bloc ici, ses images dans images/projets/<id>/, et une page projets/<id>/index.html copiée d'une autre (seul data-projet change).
// Vérité d'abord : ce sont des maquettes de Charles Clément, à son initiative. Jamais un client, un chiffre, un résultat ou un avis inventé.
//   fonds : [accueil, idée, direction, écrans, téléphones, travail] ; encres : la couleur du texte sur chacun ; bords : la matière posée entre deux sections, dans l'ordre
//   palette : [code, nom, encre] ; teinte : la forme que prend la palette (trait de bombe, pizza, sauce, téléphone)
//   lettres : [police, mot écrit en grand, où elle sert, sa taille] ; matieres : les bandes ; pieces : [genre, image, largeur…], à montrer en grand
//   ecrans : [image, titre, ce qu'on y fait, où le vrai site s'arrête] ; tel : [image, couleur du haut, où il s'arrête] ; « où » : { ou: la section, plus, large } (scripts/projet/vivant.js), vide = son accueil
//   vif : ce qu'on retire du site dans un appareil (son bandeau, ses cookies) ; voile : son loader, on attend qu'il parte ; deja : la note qu'il garde quand son mot d'accueil a été lu
//   arete : pour chaque bord, la part de l'image au-dessus de la ligne (la moitié si rien n'est dit), ou [cette part, sa taille]
//   fait : les objets de la boule ; nom : le titre ; vue : une vraie image du site, ou un film ; objets : depuis images/ ; dit : trois lignes courtes, vraies, prises dans les README et METHODE de l'atelier du site
const PROJETS = [
  {
    id: 'hashtag', nom: 'Hashtag Bangers', site: 'https://cisxpr-ux.github.io/Site-Hashtag/', police: '"Bowlby One"', serre: .9, haut: true,
    secteur: 'Burgers, Roubaix', role: 'Design, 3D et code', avec: 'JavaScript, Three.js', etat: 'Maquette, à mon initiative',
    fonds: ['#ec1c7b', '#120a0e', '#fff', '#a3182f', '#ec1c7b', '#120a0e'], encres: ['#fff', '#fff', '#120a0e', '#fff', '#fff', '#fff'], accent: '#ff62a8', arete: { m0: .11, m1: .5, m2: [.42, 1.35] }, bords: ['m0', 'm1', 'm2', 'm1', 'm0', 'm2'],
    perso: [['duo', 8, 'gauche'], ['boit', 4, 'droite']],
    idee: ['Pas des burgers.', 'Des bangers.'], phrases: ['Leur logo et leur rose, poussés à fond.', 'Une bande de cagoulés tient la façade.', 'Tu lances le clip, le burger s’ouvre.'],
    direction: 'Du rose, du gras, du bruit.', teinte: 'bombe', palette: [['#EC1C7B', 'Rose', '#fff'], ['#120A0E', 'Noir', '#fff'], ['#FFC4DC', 'Rose pâle', '#120a0e'], ['#F6B83C', 'Cheddar', '#120a0e'], ['#A3182F', 'Cherry', '#fff']],
    lettres: [['"Bowlby One"', 'On smashe', 'Les titres', 1], ['Knewave', 'Only you matter', 'Les tags', 1], ['Figtree', 'Potato bun, coleslaw', 'Le reste', 1]],
    matieres: ['m0', 'm1', 'm2'], pieces: [['img', 'des-bangers.svg', 30], ['poses', 'assis', 15, 4], ['img', 'indecis.svg', 27], ['poses', 'guette', 15, 4], ['fourchette', '', 30], ['poses', 'frites', 17, 7]],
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
  },
  {
    id: 'gusto', nom: 'Gusto Pizz’', site: 'https://cisxpr-ux.github.io/Site-Gusto/', police: 'Caprasimo', serre: 1.06,
    secteur: 'Pizzeria, Roubaix', role: 'Design, 3D et code', avec: 'JavaScript, Three.js', etat: 'Maquette, à mon initiative',
    fonds: ['#d3161f', '#fff3e8', '#ffc22e', '#1f7a45', '#fff3e8', '#2a1712'], encres: ['#fff3e8', '#1b0e0a', '#1b0e0a', '#fff3e8', '#1b0e0a', '#fff3e8'], accent: '#ffc22e', fort: '#d3161f', arete: { m0: .5, m1: .26, m2: .5, m4: .5 }, bords: ['m1', 'm0', 'm2', 'm4', 'm0', 'm1'],
    autour: [['tomate', 6, 20, 9, -12], ['basilic', 88, 15, 9, 24], ['olive', 13, 60, 6, 10], ['chorizo', 84, 52, 10, -8]],
    idee: ['Une achetée,', 'une offerte.'], phrases: ['Tout le site se fait par deux.', 'La pizza tombe, se coupe et part.', 'On suit la pâte jusqu’au carton.'],
    direction: 'Ça sent le four.', teinte: 'pizza', palette: [['#D3161F', 'Tomate', '#fff3e8'], ['#FFC22E', 'Fromage', '#1b0e0a'], ['#1F7A45', 'Basilic', '#fff3e8'], ['#FFF3E8', 'Farine', '#1b0e0a'], ['#2A1712', 'Four', '#fff3e8']],
    lettres: [['Caprasimo', 'C’est prêt !', 'Les titres', 1], ['Pacifico', 'Pâte maison', 'La main', .92], ['Bricolage', 'Mozzarella, olives', 'Le reste', 1]],
    matieres: ['m0', 'm1', 'm3', 'm4', 'm2'], pieces: [['img', 's-accueil', 13], ['img', 's-carte', 13], ['pelle', '', 34], ['img', 's-desserts', 13], ['img', 's-venir', 11], ['img', 'carton', 17], ['img', 'tiramisu', 15], ['img', 'boule', 13]],
    ecrans: [['pc1', 'Le voyage', 'Une pizza chasse l’autre, tu choisis.', { ou: '#voyage', plus: 1.35 }], ['pc2', 'Le duo', 'Une pour toi, une pour moi.', { ou: '#duo' }], ['pc3', 'Les desserts', 'Les tiramisus tournent sur leur planche.', { ou: '#tiramisus' }]],
    tel: [['tel0', '#d91b25', {}], ['tel1', '#e9b36a', { ou: '#duo' }], ['tel2', '#ffc22e', { ou: '#venir' }]],
    vif: { cache: '.maquette,#barre,#fromage,#main,#onglets', cacheTel: '.maquette', voile: '.attente' },
    fait: [
      { nom: 'La pizza', vue: 'f0', objets: ['objets/pizza-orientale', 'objets/pizza-reine', 'stickers/3d'], dit: ['Leur photo devient un disque parfait.', 'Le relief se lit dans la photo.', 'Six parts séparées, sans aucun jour.'] },
      { nom: 'Le voyage', vue: 'f1', objets: ['objets/pizza-spicy_thai', 'objets/pizza-biggy', 'projets/gusto/s-carte', 'stickers/animation'], dit: ['Une pizza chasse l’autre, tu choisis.', 'Un geste, une étape.', 'Le geste contraire rembobine.'] },
      { nom: 'Les tiramisus', vue: 'f2', objets: ['projets/gusto/tiramisu', 'objets/tiramisu', 'projets/gusto/s-desserts'], dit: ['Refaits d’après leurs trois photos.', 'Même coupe, mêmes couches.', 'Ils tournent sur leur planche en bois.'] },
      { nom: 'Les boissons', vue: 'f3', objets: ['objets/orangina', 'objets/lipton', 'objets/oasis', 'stickers/magie'], dit: ['Quinze boissons, celles qu’ils vendent.', 'L’étiquette est relue sans ses reflets.', 'La canette crève la pâte.'] },
      { nom: 'Le carton', vue: 'f4', objets: ['projets/gusto/carton', 'projets/gusto/boule', 'projets/gusto/s-venir'], dit: ['Une matière par rôle, partout.', 'Le bois commande, la pâte porte les prix.', 'La pizza finit dans leur vraie boîte.'] },
      { nom: 'L’identité', vue: 'f5', objets: ['projets/gusto/tomate', 'projets/gusto/basilic', 'projets/gusto/s-accueil', 'stickers/design'], dit: ['Leurs couleurs et leurs textes sont gardés.', 'Le logo est retracé en courbes.', 'Il reste net à toutes les tailles.'] },
    ],
  },
  {
    id: 'cheznous', nom: 'Chez Nous', site: 'https://cisxpr-ux.github.io/Site-SEA/maquettes/chez-nous/', police: '"Chez Nous"', serre: 1.5, haut: true,
    secteur: 'Kebab, Wambrechies', role: 'Design, 3D et code', avec: 'JavaScript, Three.js', etat: 'Maquette, à mon initiative',
    fonds: ['#d91e16', '#0d0a09', '#ffc629', '#4d7f34', '#d91e16', '#0d0a09'], encres: ['#fff6ea', '#fff6ea', '#140a07', '#fff6ea', '#fff6ea', '#fff6ea'], accent: '#ffc629', arete: {}, bords: Array(6).fill('../../bordures/creme.webp'), mur: true,
    perso: [['roule', 1, 'gauche'], ['salue', 1, 'droite']],
    idee: ['La Turquie,', 'au coin de la rue.'], phrases: ['Leur identité est gardée, puis redessinée.', 'La carte est une carte de Turquie.', 'Le livreur est partout, même à table.'],
    direction: 'Rouge braise, jaune néon.', teinte: 'sauce', palette: [['#D91E16', 'Braise', '#fff'], ['#FFC629', 'Néon', '#140a07'], ['#0D0A09', 'Charbon', '#fff'], ['#FFF6EA', 'Sauce blanche', '#140a07'], ['#4D7F34', 'Piment', '#fff']],
    lettres: [['"Chez Nous"', 'BŒUF OU POULET ?', 'Sa police, faite pour lui', 1], ['Figtree', 'Salade, tomate, oignon', 'Le reste', 1]],
    peintures: 6, pieces: [['img', 'viande-commander', 28], ['img', 'iznik', 15], ['img', 'kilim', 18], ['img', 'cuivre', 15], ['img', 'ebru', 18], ['img', 'mange', 13], ['img', 'viande-panier', 26], ['img', 'store', 19]],
    ecrans: [['pc1', 'La carte', 'Chaque rayon a sa place dans le pays.', { ou: '#carte' }], ['pc2', 'Les sauces', 'Treize bols, tu les fais défiler.', { ou: '#sauces', plus: .13 }], ['pc3', 'Les assiettes', 'Elles sortent du feu.', { ou: '#assiettes' }]],
    tel: [['tel0', '#323132', {}], ['tel1', '#0d0a09', { ou: '#assiettes' }], ['tel2', '#4d7f34', { ou: '#sauces' }]],
    vif: { cache: '.maquette,.accord,.entete,.pouce', cacheTel: '.maquette,.accord', voile: '.lancement:not(.range)', deja: 'chez-nous-bienvenue' },
    fait: [
      { nom: 'La police', vue: 'f0', objets: ['projets/cheznous/viande-commander', 'objets/tacos', 'stickers/police'], dit: ['Resserrée, puis sculptée pour eux.', 'Titres, plats et boutons sont des tracés.', '« Commander » est écrit en vraie viande.'] },
      { nom: 'La carte', vue: 'f1', objets: ['objets/kebab', 'objets/wrap', 'objets/pide', 'stickers/maison'], dit: ['La Turquie, d’après un vrai tracé.', 'Douze rayons y tournent, sans en sortir.', 'Tu en touches un, ses plats s’affichent.'] },
      { nom: 'Les sauces', vue: 'f2', objets: ['projets/cheznous/bol0', 'projets/cheznous/bol1', 'projets/cheznous/bol4', 'stickers/couleur'], dit: ['Treize sauces, vues du dessus.', 'Le bol arrive, sa sauce couvre l’écran.', 'Ton doigt la remue.'] },
      { nom: 'La façade', vue: 'f3', objets: ['projets/cheznous/salue', 'projets/cheznous/store', 'projets/cheznous/mange', 'stickers/design'], dit: ['Leur restaurant, la nuit, en Cappadoce.', 'Le ballon porte leur flamme et deux piments.', 'Touche le livreur, il fait un salto.'] },
      { nom: 'Les boissons', vue: 'f4', objets: ['objets/coca-cola', 'objets/oasis-cassis', 'objets/fanta', 'stickers/animation'], dit: ['Un rideau de fer, cogné de l’intérieur.', 'La première canette le crève.', 'Les autres tournent comme sur la broche.'] },
      { nom: 'Les objets', vue: 'f5', objets: ['projets/cheznous/iznik', 'projets/cheznous/cuivre', 'projets/cheznous/kilim', 'stickers/3d'], dit: ['Six objets de chez eux, en volume.', 'Le tapis se déroule, le cuivre roule.', 'Touche-en un, il sert son plat.'] },
    ],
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
    fait: [
      { nom: 'Le thème', vue: 'f0', objets: ['objets/macbook-pro-16', 'objets/ipad-air', 'stickers/design'], dit: ['Un thème WordPress, dessiné de zéro.', 'Soixante-trois modules, un dossier chacun.', 'La boutique tourne sur WooCommerce.'] },
      { nom: 'La reprise', vue: 'f1', objets: ['objets/pixel-8', 'objets/galaxy-s23', 'stickers/paiement'], dit: ['Quatre questions, un prix.', 'Le téléphone tourne pendant qu’on répond.', 'Prix et stocks sont encore fictifs.'] },
      { nom: 'Les usages', vue: 'f2', objets: ['objets/apple-watch', 'objets/wh-1000xm4', 'objets/jbl-flip-6', 'stickers/magie'], dit: ['Photo, jeux, études, ou juste simple.', 'Chaque usage a son décor à toucher.', 'Les bons modèles suivent dessous.'] },
      { nom: 'La console', vue: 'f3', objets: ['objets/nintendo-switch', 'objets/playstation-5', 'objets/xbox-series-x', 'stickers/jeu'], dit: ['Tout le magasin dans un menu de console.', 'Au doigt, au clavier ou à la manette.', 'Chaque appareil se regarde en 3D.'] },
      { nom: 'L’atelier', vue: 'f5', objets: ['projets/cab/cable', 'objets/galaxy-watch', 'projets/cab/ouvert', 'stickers/ressort'], dit: ['Le téléphone s’ouvre, pièce par pièce.', 'Écran, batterie, vitre : tu montres la panne.', 'Deux questions, un prix.'] },
    ],
  },
];
