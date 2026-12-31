// Les poupées WoKp en figurines de collection : même socle, même cadrage, chacune ses débris (images : ChatGPT, d'après les vraies poupées).
// eclats : [image, gauche %, haut %, largeur en % de la hauteur, profondeur (1 : loin ; 3 : devant la fenêtre, floue)]
const FIGURINES = [
  { id: 'purple', nom: 'Purple', fond: '#43157d', geant: '#5c25a3', taille: [1100, 1377], corps: [480, 261], eclats: [['bouton-rose', 25, 24, 13, 1.4], ['bobine', 72, 22, 14, 1.2], ['brique', 21, 58, 12, 1.1], ['bouton-turquoise', 78, 62, 11, 1.6], ['tissu', 66, 45, 10, .8], ['chaine', 33, 42, 9, .7], ['bobine', 1, 40, 26, 3], ['bouton-rose', 99, 70, 24, 2.7]] },
  { id: 'riese', nom: 'Riese', fond: '#12403c', geant: '#1c5a54', taille: [1100, 1329], corps: [360, 399], eclats: [['os', 24, 25, 14, 1.4], ['bobine', 75, 26, 13, 1.2], ['pierre', 20, 60, 13, 1.1], ['bouton', 79, 60, 10, 1.6], ['tissu', 69, 44, 11, .8], ['menotte', 31, 43, 11, .7], ['os', 0, 66, 27, 3], ['bouton', 100, 34, 21, 2.7]] },
];
