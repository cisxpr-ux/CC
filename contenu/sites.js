// Les sites montrés, chacun sur son côté (modules/sites/). Un site de plus : une ligne ici, son bouton dans
// modules/sites/sites.js.
// adresse : où il est en ligne ; sans elle, le site est fermé : on voit sa fenêtre et sa fiche, on n'y entre pas
// police : la vraie police du site, chargée dans noyau/styles/polices.css ; taille : ce qu'elle fait à côté de la nôtre
const SITES = [
  { id: 'hashtag', bord: 'cheddar', nom: 'Hashtag Bangers', dit: 'Site web', adresse: 'https://cisxpr-ux.github.io/Site-Hashtag/', fond: '#2a1030', accent: '#ff3f96', sur: '#17181b', police: 'Bowlby One', taille: .74, haut: true },
  { id: 'gusto', bord: 'papier', nom: 'Gusto Pizz’', dit: 'Site web', adresse: 'https://cisxpr-ux.github.io/Site-Gusto/', fond: '#7d0c15', accent: '#ffc62e', sur: '#17181b', police: 'Caprasimo', taille: 1.08 },
  { id: 'cheznous', bord: 'tomate', nom: 'Chez Nous', dit: 'Site web', fond: '#161d38', accent: '#ffc629', sur: '#17181b', police: 'Chez Nous', taille: 1.3, haut: true },
];
