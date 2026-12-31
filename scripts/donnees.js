// Tout ce que le site montre. Un site, un objet ou une figurine de plus : une ligne ici.
const SITES = [
  { id: 'hashtag', nom: 'Hashtag Bangers', dit: 'Un burger à Roubaix, dans son quartier.', adresse: 'https://cisxpr-ux.github.io/Site-Hashtag/', fond: '#2a1030', accent: '#ff3f96', sur: '#17181b' },
  { id: 'gusto', nom: 'Gusto Pizz’', dit: 'La pizza qui se compose devant toi.', adresse: 'https://cisxpr-ux.github.io/Site-Gusto/', fond: '#7d0c15', accent: '#ffc62e', sur: '#17181b' },
  { id: 'cheznous', nom: 'Chez Nous', dit: 'Un kebab dans une nuit de Cappadoce.', adresse: 'https://cisxpr-ux.github.io/Site-SEA/maquettes/chez-nous/', fond: '#161d38', accent: '#ffc629', sur: '#17181b' },
];
// Les poupées WoKp en figurines de collection : même socle, même cadrage, chacune ses débris (images : ChatGPT, d'après les vraies poupées).
// eclats : [image, gauche %, haut %, largeur en vh, profondeur (1 : loin ; 3 : tout devant, floue)]
const FIGURINES = [
  { id: 'purple', nom: 'Purple', dit: 'Elle a dormi pendant sa propre évasion.', fond: '#43157d', fonce: '#35106a', geant: '#6a2fb3', accent: '#ff8fb8', sur: '#17181b',
    faits: [['Truc préféré', 'Les pauses entre deux pauses'], ['Signe particulier', 'De petites ailes, contre la flemme'], ['Collection', 'WoKp, numéro 003']],
    eclats: [['bouton-rose', 30, 13, 11, 1.4], ['bobine', 68, 12, 12, 1.2], ['brique', 28, 44, 10, 1.1], ['bouton-turquoise', 71, 60, 8, 1.6], ['tissu', 64, 34, 9, .8], ['chaine', 35, 36, 8, .7], ['bobine', 3, 36, 24, 3], ['bouton-rose', 97, 30, 21, 2.7]] },
];

const MOTS = [
  { mot: 'faim', image: 'burger-scandal', couleur: '#ff5fa8' },
  { mot: 'soif', image: 'orangina', couleur: '#ffb52e' },
  { mot: 'envie', image: 'nintendo-switch', couleur: '#4fd0ee' },
];

const objet = (image, nom, phrase, famille) => ({ nom, phrase, famille, image: `images/objets/${image}.webp` });
const OBJETS = [
  objet('burger-scandal', 'Scandal', 'Hashtag Bangers', 'manger'), objet('pizza-orientale', 'Orientale', 'Gusto Pizz’', 'manger'), objet('coca-cola', 'Coca-Cola', 'Une canette en 3D', 'boire'),
  objet('kebab', 'Sandwich kebab', 'Chez Nous', 'manger'), objet('iphone-15', 'iPhone 15', 'Un modèle en 3D', 'jouer'), objet('burger-grrrr', 'Grrrr', 'Hashtag Bangers', 'manger'),
  objet('orangina', 'Orangina', 'Une canette en 3D', 'boire'), objet('pizza-reine', 'Reine', 'Gusto Pizz’', 'manger'), objet('playstation-5', 'PlayStation 5', 'Un modèle en 3D', 'jouer'),
  objet('pide', 'Pide', 'Chez Nous', 'manger'), objet('the', 'Thé turc', 'Chez Nous', 'boire'), objet('burger-cheezy', 'Cheezy', 'Hashtag Bangers', 'manger'),
  objet('nintendo-switch', 'Nintendo Switch', 'Un modèle en 3D', 'jouer'), objet('pizza-spicy_thai', 'Spicy Thaï', 'Gusto Pizz’', 'manger'), objet('fanta-orange', 'Fanta', 'Une canette en 3D', 'boire'),
  objet('tacos', 'Tacos XL', 'Chez Nous', 'manger'), objet('frites-hashtag', 'Frites', 'Hashtag Bangers', 'manger'), objet('wh-1000xm4', 'Casque Sony', 'Un modèle en 3D', 'jouer'),
  objet('oasis-cassis', 'Oasis', 'Une canette en 3D', 'boire'), objet('pizza-chevre_miel', 'Chèvre miel', 'Gusto Pizz’', 'manger'), objet('baklava', 'Baklava', 'Chez Nous', 'manger'),
  objet('burger-secret', 'Secret', 'Hashtag Bangers', 'manger'), objet('schweppes-agrum', 'Schweppes', 'Une canette en 3D', 'boire'), objet('airpods-pro-2', 'AirPods Pro 2', 'Un modèle en 3D', 'jouer'),
  objet('grill-mix', 'Grill mix', 'Chez Nous', 'manger'), objet('pizza-biggy', 'Biggy', 'Gusto Pizz’', 'manger'),
];
const FAMILLES = { tout: 'Tout', manger: 'Manger', boire: 'Boire', jouer: 'Jouer' };

const SAVOIR = [
  ['burger-scandal', 'Direction artistique', 'Une par maison.'],
  ['pizza-orientale', 'Sites animés', 'Tout bouge, tout est fluide.'],
  ['orangina', 'Vraie 3D', 'Ton produit, à tourner.'],
  ['kebab', 'Commande en ligne', 'Sur place ou à emporter.'],
  ['playstation-5', 'Boutiques', 'WordPress et WooCommerce.'],
  ['nintendo-switch', 'Applications', 'Sur le web ou sur Mac.'],
];
const ENVIES = ['Un site animé', 'De la 3D', 'Une commande en ligne', 'Une boutique', 'Une application'];
