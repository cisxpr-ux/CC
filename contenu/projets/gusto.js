// La fiche de Gusto Pizz’ (projets/gusto/) : ce qu'elle dit et ce qu'elle montre. Ce que chaque champ veut dire :
// contenu/projets/ordre.js
const FICHE_GUSTO = {
  id: 'gusto', nom: 'Gusto Pizz’', site: 'https://cisxpr-ux.github.io/Site-Gusto/', police: 'Caprasimo',
  secteur: 'Pizzeria, Roubaix', role: 'Design, 3D et code', avec: 'JavaScript, Three.js', etat: 'Maquette, à mon initiative',
  fonds: ['#d3161f', '#fff3e8', '#ffc22e', '#1f7a45', '#fff3e8', '#2a1712'], encres: ['#fff3e8', '#1b0e0a', '#1b0e0a', '#fff3e8', '#1b0e0a', '#fff3e8'], accent: '#ffc22e', fort: '#d3161f', arete: { m0: .5, m1: .26, m2: .5, m4: .5 }, bords: ['m1', 'm0', 'm2', 'm4', 'm0', 'm1'],
  autour: [['tomate', 6, 20, 9, -12], ['basilic', 88, 15, 9, 24], ['olive', 13, 60, 6, 10], ['chorizo', 84, 52, 10, -8]],
  idee: ['Une achetée,', 'une offerte.'], phrases: ['Tout le site se fait par deux.', 'La pizza tombe, se coupe et part.', 'On suit la pâte jusqu’au carton.'],
  direction: 'Ça sent le four.', palette: [['#D3161F', 'Tomate', '#fff3e8'], ['#FFC22E', 'Fromage', '#1b0e0a'], ['#1F7A45', 'Basilic', '#fff3e8'], ['#FFF3E8', 'Farine', '#1b0e0a'], ['#2A1712', 'Four', '#fff3e8']],
  lettres: [['Caprasimo', 'C’est prêt !', 'Les titres', 1], ['Pacifico', 'Pâte maison', 'La main', .92], ['Bricolage', 'Mozzarella, olives', 'Le reste', 1]],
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
};
