// « On fait le tien ? » (modules/parler/) : ce qu'on y choisit, et où part le message.
// WHATSAPP : le numéro de Charles, au format international, sans « + » ni espace ; vide, le cœur ouvre un e-mail déjà
// écrit
const WHATSAPP = '', COURRIEL = 'cisxpr@gmail.com';
// « On fait le tien ? » (parler.js) : [nom, ce qui s'écrit après « J'ai », image]
const COMMERCES = [['Pizzeria', 'une pizzeria'], ['Burger', 'un burger'], ['Kebab', 'un kebab'], ['Café', 'un café'], ['Pâtisserie', 'une pâtisserie'], ['Restaurant', 'un restaurant'], ['Téléphones', 'un magasin de téléphones'], ['Épicerie', 'une épicerie']].map(([n, d]) => [n, d, n === 'Épicerie' ? 'images/stickers/commande.webp' : `images/mur/${n.normalize('NFD').replace(/[^A-Za-z]/g, '').toLowerCase()}.webp`]);
const ENVIES = [['Site animé', 'un site animé', 'animation'], ['En 3D', 'de la 3D', '3d'], ['Commande', 'une commande en ligne', 'panier'], ['Boutique', 'une boutique', 'paiement'], ['Application', 'une application', 'applis']];   // [nom, ce qui s'écrit, sticker]
// Le rendez-vous : les heures que le visiteur peut proposer ; rien n'est réservé, le message le demande
const HEURES = ['10 h', '14 h', '17 h', '20 h'];
