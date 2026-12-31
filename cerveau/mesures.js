/** Les mesures des neurones, lues par ce qui les fait pousser (neurones.mjs) et par ce qui les dessine (neurones.js) : rayon des boules, demi-largeur des branches. */
export const BOULES = { chef: .15, fonction: .062, prete: .03, dort: .02 };
export const LARGE = { fonction: .0165, tache: .009, fin: .0038 }, GROS = 2.1;   // GROS : une dendrite du chef, à sa naissance
/** La demi-largeur d'une branche à la fraction s de sa longueur, hors de l'évasement de ses boules. */
export const largeur = ( b, s ) => LARGE[ b.genre ] * ( b.gros ? GROS : 1 ) * ( 'fin' === b.genre ? 1 - s * .82 : 1 - .25 * s );
