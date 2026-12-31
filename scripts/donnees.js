// Tout ce que le site montre. Un site, un objet, une figurine ou un service de plus : une ligne ici.
// vu : le mot de bienvenue de cette maquette, écrit pour la famille du restaurant ; retenu comme lu, on arrive droit sur son loader
// police : la vraie police du site, chargée dans style.css ; taille : ce qu'elle fait à côté de la nôtre
const SITES = [
  { id: 'hashtag', nom: 'Hashtag Bangers', dit: 'Un burger à Roubaix, dans son quartier.', adresse: 'https://cisxpr-ux.github.io/Site-Hashtag/', fond: '#2a1030', accent: '#ff3f96', sur: '#17181b', police: 'Bowlby One', taille: .74, haut: true },
  { id: 'gusto', nom: 'Gusto Pizz’', dit: 'La pizza qui se compose devant toi.', adresse: 'https://cisxpr-ux.github.io/Site-Gusto/', fond: '#7d0c15', accent: '#ffc62e', sur: '#17181b', police: 'Caprasimo', taille: 1.08 },
  { id: 'cheznous', nom: 'Chez Nous', dit: 'Un kebab dans une nuit de Cappadoce.', adresse: 'https://cisxpr-ux.github.io/Site-SEA/maquettes/chez-nous/', fond: '#161d38', accent: '#ffc629', sur: '#17181b', police: 'Chez Nous', taille: 1.3, haut: true, vu: 'chez-nous-bienvenue' },
];
// Les poupées WoKp en figurines de collection : même socle, même cadrage, chacune ses débris (images : ChatGPT, d'après les vraies poupées).
// eclats : [image, gauche %, haut %, largeur en % de la hauteur, profondeur (1 : loin ; 3 : devant la fenêtre, floue)]
const FIGURINES = [
  { id: 'purple', nom: 'Purple', fond: '#43157d', geant: '#5c25a3', taille: [1100, 1377], eclats: [['bouton-rose', 25, 24, 13, 1.4], ['bobine', 72, 22, 14, 1.2], ['brique', 21, 58, 12, 1.1], ['bouton-turquoise', 78, 62, 11, 1.6], ['tissu', 66, 45, 10, .8], ['chaine', 33, 42, 9, .7], ['bobine', 1, 40, 26, 3], ['bouton-rose', 99, 70, 24, 2.7]] },
  { id: 'riese', nom: 'Riese', fond: '#12403c', geant: '#1c5a54', taille: [1100, 1329], eclats: [['os', 24, 25, 14, 1.4], ['bobine', 75, 26, 13, 1.2], ['pierre', 20, 60, 13, 1.1], ['bouton', 79, 60, 10, 1.6], ['tissu', 69, 44, 11, .8], ['menotte', 31, 43, 11, .7], ['os', 0, 66, 27, 3], ['bouton', 100, 34, 21, 2.7]] },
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

// garde : le clip reste derrière un flou et un cadenas ; le message est dans index.html (.respect)
// Les clips : filmés image par image (README), pour ne jamais ramer chez le visiteur
const APPLIS = [
  { nom: 'Dinislam', dit: 'Une application avec le Coran intégré et plein de belles fonctionnalités.', film: 'coran', accent: '#4fd0b0', garde: 'Propriété à respecter' },
  { nom: 'Le carnet', dit: 'Tes notes, sur du papier en 3D.', film: 'carnet', accent: '#f0a5b4' },
];

// L'agence : trois offres, montrées par de vrais écrans. ecrans : [image, forme (large ou haute)]
const OFFRES = [
  { titre: 'Un site à ton image', dit: 'Tes couleurs, tes produits, ton quartier.', faits: ['Dessiné pour toi', 'Animé et en 3D', 'Parfait au téléphone'], fond: '#ff5fa8', encre: '#17181b', accent: '#17181b', ecrans: [['m-hashtag', 'haute'], ['m-gusto', 'haute'], ['m-cheznous', 'haute']] },
  { titre: 'Ta commande, chez toi', dit: 'Le client commande sur ton site.', faits: ['Sur place', 'À emporter', 'Sur ton écran de cuisine'], fond: '#161d38', encre: '#fff', accent: '#ffc629', ecrans: [['commande', 'large'], ['m-commande', 'haute']] },
  { titre: 'Ta carte, dans ta main', dit: 'Tu changes tout, tout seul.', faits: ['Un prix', 'Une photo', 'Un plat de plus'], fond: '#d3131f', encre: '#fff', accent: '#ffc62e', ecrans: [['pizzas', 'large'], ['m-carte', 'haute']] },
];
const SAVOIR = [
  ['burger-scandal', 'Direction artistique', 'Une par maison.'],
  ['orangina', 'Vraie 3D', 'Ton produit, à tourner.'],
  ['playstation-5', 'Boutiques', 'WordPress et WooCommerce.'],
  ['iphone-15', 'Applications', 'Ordinateur et téléphone.'],
];
const ETAPES = [['On se parle', 'Ton commerce, tes envies.'], ['Tu vois ta maquette', 'Un vrai site, à essayer.'], ['On l’ajuste', 'Jusqu’à ce qu’il te ressemble.'], ['Il est en ligne', 'Et tu gardes la main.']];
const ENVIES = ['Un site animé', 'De la 3D', 'Une commande en ligne', 'Une boutique', 'Une application'];

// La console, dans l'écran du Mac (console.js) : ce que Clément sait faire, un thème par case, sans jamais montrer une maquette ni nommer un client ; il parle au visiteur (31/12/2026, 4 h 19). Les réalisations sont dans la page.
// dit : sa phrase, sous le thème ; photos : images/stickers/<id>.webp ; couleur : les rubans du fond ; vif : le cadre de l'écran ; barre : ce qu'il y a à y toucher ; la chose elle-même : console/ecrans.js, par l'id de la ligne
const s_ = n => `images/stickers/${n}.webp`;
const MENU = [
  { id: 'design', nom: 'Design', dit: 'J’ai appris seul, sur mes propres projets.', photo: s_('design'), lignes: [
    { id: 'police', nom: 'Les lettres', mot: 'Je les choisis', photo: s_('police'), couleur: '#c2246e', vif: '#ff8cc4', lien: '#offre-1', barre: 'Essaie une police' },
    { id: 'couleur', nom: 'Les couleurs', mot: 'Je les accorde', photo: s_('couleur'), couleur: '#c2246e', vif: '#ff8cc4', lien: '#offre-1', barre: 'Essaie une couleur' },
  ] },
  { id: 'animation', nom: 'Animation', dit: 'Je règle chaque mouvement à la main.', photo: s_('animation'), lignes: [
    { id: 'ressort', nom: 'Le mouvement', mot: 'Je le règle', photo: s_('ressort'), couleur: '#5b46d6', vif: '#b3a6ff', lien: '#wokp', barre: 'Touche l’écran' },
    { id: 'film', nom: 'Les films', mot: 'Image par image', photo: s_('film'), couleur: '#5b46d6', vif: '#b3a6ff', lien: '#wokp', barre: 'Glisse sur le film' },
  ] },
  { id: '3d', nom: '3D', dit: 'Je fais tourner un produit dans la page.', photo: s_('3d'), lignes: [
    { id: 'objet', nom: 'Les objets', mot: 'Je les modèle', photo: s_('objet'), couleur: '#b9500f', vif: '#ffb14a', lien: '#boule', barre: 'Fais-la tourner' },
    { id: 'jeu', nom: 'Les jeux', mot: 'J’en glisse un', photo: s_('jeu'), couleur: '#b9500f', vif: '#ffb14a', lien: '#boule', barre: 'Attrape-les' },
  ] },
  { id: 'commande', nom: 'Commande', dit: 'Ton client commande, sans t’appeler.', photo: s_('commande'), lignes: [
    { id: 'panier', nom: 'Le panier', mot: 'Je le fais simple', photo: s_('panier'), couleur: '#12835a', vif: '#6fe8b0', lien: '#offre-2', barre: 'Ajoute un plat' },
    { id: 'paiement', nom: 'Le paiement', mot: 'Je le fais court', photo: s_('paiement'), couleur: '#12835a', vif: '#6fe8b0', lien: '#offre-2', barre: 'Va jusqu’au bout' },
  ] },
  { id: 'applis', nom: 'Applis', dit: 'Je code des outils, et je m’en sers.', photo: s_('applis'), lignes: [
    { id: 'carnet', nom: 'Les outils', mot: 'Je les code', photo: s_('carnet'), couleur: '#2b56c8', vif: '#8dbaff', lien: '#applis', barre: 'Coche une ligne' },
    { id: 'maison', nom: 'Partout', mot: 'Ordi et téléphone', photo: s_('maison'), couleur: '#2b56c8', vif: '#8dbaff', lien: '#applis', barre: 'Coche d’un côté' },
  ] },
  { id: 'ia', nom: 'IA', dit: 'Je travaille avec elle, tous les jours.', photo: s_('ia'), lignes: [
    { id: 'parole', nom: 'Elle répond', mot: 'Je lui apprends', photo: s_('parole'), couleur: '#0f8f86', vif: '#6bebe1', lien: '#parler', barre: 'Pose une question' },
    { id: 'magie', nom: 'Elle fabrique', mot: 'Je la dirige', photo: s_('magie'), couleur: '#0f8f86', vif: '#6bebe1', lien: '#parler', barre: 'Choisis un métier' },
  ] },
];
