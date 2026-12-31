// Tout ce que le site montre. Un site, un objet, une figurine ou un service de plus : une ligne ici.
// vu : le mot de bienvenue de cette maquette, écrit pour la famille du restaurant ; retenu comme lu, on arrive droit sur son loader
// police : la vraie police du site, chargée dans style.css ; taille : ce qu'elle fait à côté de la nôtre
const SITES = [
  { id: 'hashtag', bord: 'cheddar', droits: true, nom: 'Hashtag Bangers', dit: 'Site web', adresse: 'https://cisxpr-ux.github.io/Site-Hashtag/', fond: '#2a1030', accent: '#ff3f96', sur: '#17181b', police: 'Bowlby One', taille: .74, haut: true },
  { id: 'gusto', bord: 'papier', nom: 'Gusto Pizz’', dit: 'Site web', adresse: 'https://cisxpr-ux.github.io/Site-Gusto/', fond: '#7d0c15', accent: '#ffc62e', sur: '#17181b', police: 'Caprasimo', taille: 1.08 },
  { id: 'cheznous', bord: 'tomate', nom: 'Chez Nous', dit: 'Site web', adresse: 'https://cisxpr-ux.github.io/Site-SEA/maquettes/chez-nous/', fond: '#161d38', accent: '#ffc629', sur: '#17181b', police: 'Chez Nous', taille: 1.3, haut: true, vu: 'chez-nous-bienvenue' },
];
// Les poupées WoKp en figurines de collection : même socle, même cadrage, chacune ses débris (images : ChatGPT, d'après les vraies poupées).
// eclats : [image, gauche %, haut %, largeur en % de la hauteur, profondeur (1 : loin ; 3 : devant la fenêtre, floue)]
const FIGURINES = [
  { id: 'purple', nom: 'Purple', fond: '#43157d', geant: '#5c25a3', taille: [1100, 1377], corps: [480, 261], eclats: [['bouton-rose', 25, 24, 13, 1.4], ['bobine', 72, 22, 14, 1.2], ['brique', 21, 58, 12, 1.1], ['bouton-turquoise', 78, 62, 11, 1.6], ['tissu', 66, 45, 10, .8], ['chaine', 33, 42, 9, .7], ['bobine', 1, 40, 26, 3], ['bouton-rose', 99, 70, 24, 2.7]] },
  { id: 'riese', nom: 'Riese', fond: '#12403c', geant: '#1c5a54', taille: [1100, 1329], corps: [360, 399], eclats: [['os', 24, 25, 14, 1.4], ['bobine', 75, 26, 13, 1.2], ['pierre', 20, 60, 13, 1.1], ['bouton', 79, 60, 10, 1.6], ['tissu', 69, 44, 11, .8], ['menotte', 31, 43, 11, .7], ['os', 0, 66, 27, 3], ['bouton', 100, 34, 21, 2.7]] },
];

const objet = (image, nom, phrase, famille) => ({ nom, phrase, famille, image: image.includes('/') ? image : `images/objets/${image}.webp` });
// Jamais deux fois la même chose : un seul burger, une seule pizza, une marque par canette
const OBJETS = [
  objet('burger-scandal', 'Scandal', 'Burger', 'manger'), objet('perrier', 'Perrier', 'Eau pétillante', 'boire'), objet('playstation-5', 'PlayStation 5', 'Console', 'jouer'), objet('pizza-orientale', 'Orientale', 'Pizza', 'manger'), objet('the-turc', 'Thé turc', 'Servi au verre', 'boire'), objet('cornet-frites', 'Frites', 'En cornet', 'manger'), objet('wh-1000xm4', 'Casque Sony', 'Audio', 'jouer'), objet('tiramisu', 'Tiramisu', 'Dessert', 'manger'),
  objet('coca-cola', 'Coca-Cola', 'Canette', 'boire'), objet('kebab', 'Kebab', 'Sandwich', 'manger'), objet('images/figurines/purple.webp', 'Purple', 'Figurine WoKp', 'jouer'), objet('miel', 'Miel', 'À la cuillère', 'manger'), objet('obg-pistache', 'Pistache', 'Milkshake', 'boire'), objet('nuggets', 'Nuggets', 'Poulet', 'manger'), objet('nintendo-switch', 'Nintendo Switch', 'Console', 'jouer'), objet('baklava', 'Baklava', 'Pâtisserie', 'manger'),
  objet('orangina', 'Orangina', 'Canette', 'boire'), objet('wrap', 'Wrap falafel', 'Roulé', 'manger'), objet('macbook-pro-16', 'MacBook Pro', 'Ordinateur', 'jouer'), objet('oeuf', 'Œuf', 'Au plat', 'manger'), objet('cafe', 'Café', 'En tasse', 'boire'), objet('bucket', 'Bucket', 'Poulet croustillant', 'manger'), objet('jbl-flip-6', 'JBL Flip 6', 'Enceinte', 'jouer'), objet('emmental', 'Emmental', 'Fromage', 'manger'),
  objet('pepsi', 'Pepsi', 'Canette', 'boire'), objet('tajine', 'Couscous', 'En tajine', 'manger'), objet('images/figurines/riese.webp', 'Riese', 'Figurine WoKp', 'jouer'), objet('champignons', 'Champignons', 'Garniture', 'manger'), objet('capri-sun', 'Capri-Sun', 'En poche', 'boire'), objet('onion-rings', 'Onion rings', 'Oignon frit', 'manger'), objet('xbox-series-x', 'Xbox Series X', 'Console', 'jouer'), objet('obg-fraise', 'Fraise', 'Fruit', 'manger'),
  objet('fanta', 'Fanta', 'Canette', 'boire'), objet('tacos', 'Tacos XL', 'Grillé', 'manger'), objet('ipad-air', 'iPad Air', 'Tablette', 'jouer'), objet('falafels', 'Falafels', 'Pois chiche', 'manger'), objet('obg-bueno', 'Bueno', 'Milkshake', 'boire'), objet('cordon-bleu', 'Cordon bleu', 'Pané', 'manger'), objet('apple-watch', 'Apple Watch', 'Montre', 'jouer'), objet('box', 'Box', 'Frites et viande', 'manger'),
  objet('lipton', 'Lipton', 'Thé glacé', 'boire'), objet('brochettes', 'Brochettes', 'Assiette', 'manger'), objet('airpods-pro-2', 'AirPods Pro 2', 'Écouteurs', 'jouer'), objet('jalapenos', 'Jalapeños', 'Piment', 'manger'), objet('dr-pepper', 'Dr Pepper', 'Canette', 'boire'), objet('pide-chorizo', 'Pide', 'Four turc', 'manger'), objet('iphone-15', 'iPhone 15', 'Téléphone', 'jouer'), objet('croque', 'Croque', 'Toast fondant', 'manger'),
  objet('eau', 'Eau plate', 'Bouteille', 'boire'), objet('mozza-sticks', 'Mozza sticks', 'Fromage pané', 'manger'), objet('pixel-8', 'Pixel 8', 'Téléphone', 'jouer'), objet('boule-pate', 'Pâte', 'Pétrie main', 'manger'), objet('oasis', 'Oasis', 'Canette', 'boire'), objet('obg-daim', 'Tarte au daim', 'Dessert', 'manger'), objet('galaxy-watch', 'Galaxy Watch 5', 'Montre', 'jouer'), objet('cookie-glace', 'Café glacé', 'Crème et caramel', 'boire'),
  objet('schweppes', 'Schweppes', 'Canette', 'boire'), objet('galaxy-s23', 'Galaxy S23', 'Téléphone', 'jouer'), objet('obg-exotique', 'Exotique', 'Smoothie', 'boire'),
];
const FAMILLES = { tout: 'Tout', manger: 'Manger', boire: 'Boire', jouer: 'Jouer' };

// titre : écrit avec le vrai logo, ou la police de l'application (Pacifico, celle de « Notes » sur le carnet)
// garde : le clip reste derrière un flou et le cadenas de WoKp ; deux mots, à la couleur du cœur, et rien d'autre (5 h 27) ; le cœur ouvre WhatsApp
// WHATSAPP : le numéro de Charles, au format international, sans « + » ni espace ; vide, le cœur ouvre un e-mail déjà écrit
const WHATSAPP = '';
// Les clips : filmés image par image (README), pour ne jamais ramer chez le visiteur
const APPLIS = [
  { nom: 'Dinislam', dit: 'Application', film: 'coran', accent: '#4fd0b0', titre: '<img src="images/dinislam.webp" alt="" width="520" height="215" draggable="false">DINISLAM', garde: 'Muslim only' },
  { nom: 'Le carnet', dit: 'Application', film: 'carnet', accent: '#f0a5b4', titre: '<span class="est-ecrit">Le carnet</span>' },
];

// L'agence (agence.js) : ce que Clément fait, montré par ses vrais travaux, jamais par un dessin (Clément, 31/12/2026, 5 h 02). bande : la page, en hauteur, que le défilement fait passer ; film : un clip ; etapes : les secondes où il s'arrête, une par cran de défilement, et retour, le même film à l'envers ; nom : ce qui est écrit sur la fenêtre
const METIERS = [
  { mot: 'Site web', dit: 'Ta vitrine, animée, à ton image.', nom: 'Hashtag Bangers', film: 'films/hashtag.mp4', retour: 'films/hashtag-retour.mp4', etapes: [.05, 4.25, 9.88, 15.55, 21.18], affiche: 'images/affiches/hashtag-heros.webp', accent: '#ff3f96', ancre: 'offre-1' },
  { mot: 'Boutique en ligne', dit: 'Ton stock, tes prix, la commande.', nom: 'Cab Store', film: 'films/cabstore.mp4', affiche: 'images/affiches/cabstore.webp', fond: '#f3f2ec', accent: '#b7d36b', ancre: 'offre-2' },
  { mot: 'Application', dit: 'Un outil à toi, partout avec toi.', nom: 'Le carnet', film: 'films/carnet.mp4', affiche: 'images/affiches/carnet.webp', accent: '#f0a5b4', ancre: 'offre-3' },
];
// Comment ça se passe, sur le ticket : [ligne, détail, sticker]
const ETAPES = [['On se parle', 'Ton commerce, tes envies.', 'parole'], ['Tu vois ta maquette', 'Un vrai site, à essayer.', 'design'], ['On l’ajuste', 'Jusqu’à ce qu’il te ressemble.', 'ressort'], ['Il est en ligne', 'Responsive.', 'maison']];
// « On fait le tien ? » (parler.js) : [nom, ce qui s'écrit après « J'ai », image]
const COMMERCES = [['Pizzeria', 'une pizzeria'], ['Burger', 'un burger'], ['Kebab', 'un kebab'], ['Café', 'un café'], ['Pâtisserie', 'une pâtisserie'], ['Restaurant', 'un restaurant'], ['Téléphones', 'un magasin de téléphones'], ['Épicerie', 'une épicerie']].map(([n, d]) => [n, d, n === 'Épicerie' ? 'images/stickers/commande.webp' : `images/mur/${n.normalize('NFD').replace(/[^A-Za-z]/g, '').toLowerCase()}.webp`]);
const ENVIES = [['Site animé', 'un site animé', 'animation'], ['En 3D', 'de la 3D', '3d'], ['Commande', 'une commande en ligne', 'panier'], ['Boutique', 'une boutique', 'paiement'], ['Application', 'une application', 'applis']];   // [nom, ce qui s'écrit, sticker]

// La console, dans l'écran du Mac (console.js) : ce que Clément sait faire, un thème par case, sans jamais montrer une maquette ni nommer un client ; il parle au visiteur (31/12/2026, 4 h 19). Les réalisations sont dans la page.
// dit : sa phrase, sous le thème, toujours sur une ligne (5 h 35) ; photos : images/stickers/<id>.webp ; couleur : les rubans du fond ; vif : le cadre de l'écran ; barre : ce qu'il y a à y toucher ; la chose elle-même : console/ecrans.js, par l'id de la ligne
// Les palettes de l'écran « Les couleurs », de haut en bas : envoyées par Clément (31/12/2026, 5 h 29), relevées aux pixels ; leurs images : SEA, plan/design/inspirations/palettes-13
const PALETTES = [
  ['#0e0b20', '#271a4c', '#5d398a', '#9280cc', '#c5bce6', '#424063'],   // Améthyste
  ['#1c1412', '#342017', '#734021', '#ad8058', '#d6bca3', '#4a453f'],   // Noisette
  ['#0b1711', '#182f25', '#445b3a', '#7b886b', '#cecdaf', '#404139'],   // Sous-bois
  ['#000e28', '#112142', '#344d6e', '#73acd1', '#f4d1a6', '#c66303'],   // Crépuscule
  ['#0e0d14', '#241d50', '#5d449f', '#b276bb', '#f6d6ab', '#fca520'],   // Lampion
  ['#10071a', '#381243', '#7b2c6a', '#d55a8f', '#f8d9d6', '#ff6162'],   // Corail
  ['#060a10', '#083036', '#316a6f', '#8abcbe', '#efddc5', '#c75614'],   // Récif
  ['#080a09', '#1d2a1e', '#455c42', '#97b494', '#e2c9a1', '#b38244'],   // Sauge
  ['#0c0d12', '#1a2537', '#3e4f69', '#7d8daa', '#ebeef5', '#eb438f'],   // Néon
  ['#010a12', '#0c2134', '#2b3f52', '#52677c', '#a5b4bc', '#dcdcdd'],   // Ardoise
  ['#030e23', '#012c71', '#5288c6', '#6495cd', '#84aee0', '#c1e6ff'],   // Azur
  ['#0f0313', '#2a0a4e', '#622c5e', '#965679', '#e9bdba', '#ffe4db'],   // Prune
  ['#c8abad', '#ddd3d2', '#f2fdfe', '#d3e8eb', '#b8dbdf', '#5e6c6d'],   // Dragée
];
const s_ = n => `images/stickers/${n}.webp`;
const MENU = [
  { id: 'design', nom: 'Design', dit: 'Je dessine tout.', photo: s_('design'), lignes: [
    { id: 'police', nom: 'Les lettres', mot: 'Je les choisis', photo: s_('police'), couleur: '#c2246e', vif: '#ff8cc4', barre: 'Essaie une police' },
    { id: 'couleur', nom: 'Les couleurs', mot: 'Je les accorde', photo: s_('couleur'), couleur: '#7b2c6a', vif: '#ff6162', barre: 'Touche la matière' },
  ] },
  { id: 'animation', nom: 'Animation', dit: 'Tout à la main.', photo: s_('animation'), lignes: [
    { id: 'ressort', nom: 'Le mouvement', mot: 'Je le règle', photo: s_('ressort'), couleur: '#5b46d6', vif: '#b3a6ff', barre: 'Touche l’écran' },
    { id: 'burger', nom: 'Le burger', mot: 'Étage par étage', photo: s_('objet'), couleur: '#5b46d6', vif: '#b3a6ff', barre: 'Touche le burger' },
  ] },
  { id: '3d', nom: '3D', dit: 'Ça sort de l’écran.', photo: s_('3d'), lignes: [
    { id: 'boissons', nom: 'Les canettes', mot: 'De vrais objets', photo: s_('canette'), couleur: '#b9500f', vif: '#ffb14a', barre: 'Interagis avec l’objet' },
    { id: 'jeu', nom: 'Le jeu', mot: 'Je l’ai codé', photo: s_('jeu'), couleur: '#b9500f', vif: '#ffb14a', barre: 'Interagis' },
  ] },
  { id: 'commande', nom: 'Commande', dit: 'Ça commande tout seul.', photo: s_('commande'), lignes: [
    { id: 'panier', nom: 'Le panier', mot: 'Je le fais simple', photo: s_('panier'), couleur: '#12835a', vif: '#6fe8b0', barre: 'Interagis' },
    { id: 'paiement', nom: 'Le paiement', mot: 'Je le fais court', photo: s_('paiement'), couleur: '#12835a', vif: '#6fe8b0', barre: 'Interagis' },
  ] },
  { id: 'applis', nom: 'Applis', dit: 'Je code mes outils.', photo: s_('applis'), lignes: [
    { id: 'carnet', nom: 'L’architecture', mot: 'SEA et ses bras', photo: s_('carnet'), couleur: '#2b56c8', vif: '#8dbaff', barre: 'Architecture' },
    { id: 'maison', nom: 'Le responsive', mot: 'Tous les écrans', photo: s_('maison'), couleur: '#2b56c8', vif: '#8dbaff', barre: 'Responsive' },
  ] },
  { id: 'ia', nom: 'SEA', dit: 'SEA travaille avec moi.', photo: s_('ia'), lignes: [
    { id: 'parole', nom: 'Son cerveau', mot: 'Pose une question', photo: s_('parole'), couleur: '#0f8f86', vif: '#6bebe1', barre: 'Cerveau' },
    { id: 'magie', nom: 'Elle fabrique', mot: 'Je la dirige', photo: s_('magie'), couleur: '#0f8f86', vif: '#6bebe1', barre: 'Choisis un métier' },
  ] },
];

// Le vol (scripts/vol.js) : [la phrase, une ligne dessous]
const ETAPES_VOL = [['Une idée ?', 'Même à moitié prête.'], ['Je la dessine.', 'Tu vois ta maquette.'], ['Elle décolle.', 'Ton site est en ligne.']];
// Le rendez-vous : les heures que le visiteur peut proposer ; rien n'est réservé, le message le demande
const HEURES = ['10 h', '14 h', '17 h', '20 h'];
