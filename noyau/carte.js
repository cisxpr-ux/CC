// La carte graphique : un navigateur ne garde que huit scènes 3D sur un téléphone, seize sur un ordinateur ; au-delà,
// il éteint les plus anciennes sans prévenir. Chaque pièce rend donc la sienne en partant.
//   CARTE.eteindre(toile)            lui rend sa carte     CARTE.rendre(toile) → une toile neuve, à la même place,
//     prête à se rallumer
const CARTE = { eteindre(c) { (c.getContext('webgl2') ?? c.getContext('webgl'))?.getExtension('WEBGL_lose_context')?.loseContext(); }, rendre(c) { CARTE.eteindre(c); const n = c.cloneNode(); c.replaceWith(n); return n; } };
