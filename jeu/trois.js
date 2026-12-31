// Three.js, celui de la page (lib/) : une seule bibliothèque pour tout le site. Les scripts du jeu la lisent dans THREE.
import * as THREE from '../lib/three.module.js';
window.THREE = { ...THREE };
