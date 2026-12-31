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
    { id: 'police', nom: 'Les lettres', mot: 'Je les choisis', photo: s_('police'), couleur: '#c2246e', vif: '#ff8cc4' },
    { id: 'couleur', nom: 'Les couleurs', mot: 'Je les accorde', photo: s_('couleur'), couleur: '#7b2c6a', vif: '#ff6162' },
  ] },
  { id: 'animation', nom: 'Animation', dit: 'Tout à la main.', photo: s_('animation'), lignes: [
    { id: 'ressort', nom: 'Le mouvement', mot: 'Je le règle', photo: s_('ressort'), couleur: '#5b46d6', vif: '#b3a6ff' },
    { id: 'burger', nom: 'Le burger', mot: 'Étage par étage', photo: s_('objet'), couleur: '#5b46d6', vif: '#b3a6ff' },
  ] },
  { id: '3d', nom: '3D', dit: 'Ça sort de l’écran.', photo: s_('3d'), lignes: [
    { id: 'boissons', nom: 'Les canettes', mot: 'De vrais objets', photo: s_('canette'), couleur: '#b9500f', vif: '#ffb14a' },
    { id: 'jeu', nom: 'Rubix’Z', mot: 'Je l’ai codé', photo: s_('jeu'), couleur: '#b9500f', vif: '#ffb14a' },
  ] },
  { id: 'commande', nom: 'Commande', dit: 'Ça commande tout seul.', photo: s_('commande'), lignes: [
    { id: 'panier', nom: 'Le panier', mot: 'Je le fais simple', photo: s_('panier'), couleur: '#12835a', vif: '#6fe8b0' },
    { id: 'paiement', nom: 'Le paiement', mot: 'Je le fais court', photo: s_('paiement'), couleur: '#12835a', vif: '#6fe8b0' },
  ] },
  { id: 'applis', nom: 'Applis', dit: 'Je code mes outils.', photo: s_('applis'), lignes: [
    { id: 'carnet', nom: 'L’architecture', mot: 'Sur demande', photo: s_('carnet'), couleur: '#2b56c8', vif: '#8dbaff' },
    { id: 'maison', nom: 'Le responsive', mot: 'Tous les écrans', photo: s_('maison'), couleur: '#2b56c8', vif: '#8dbaff' },
  ] },
  { id: 'ia', nom: 'SEA', dit: 'SEA travaille avec moi.', photo: s_('ia'), lignes: [
    { id: 'parole', nom: 'Ses outils', mot: 'Ceux d’aujourd’hui', photo: s_('parole'), couleur: '#0f8f86', vif: '#6bebe1' },
    { id: 'magie', nom: 'Elle fabrique', mot: 'Je la dirige', photo: s_('magie'), couleur: '#0f8f86', vif: '#6bebe1' },
  ] },
];
