/**
 * La forme vivante : le contour que prennent les matières à la place d'un cercle. Il ondule sans arrêt, se soulève quand l'état change, et la
 * voix le creuse. Une seule table d'ondes sert partout : en JavaScript (contour), et dans les nuanceurs (CONTOUR).
 */
/** Nombre de lobes, hauteur, vitesse, décalage. */
const ONDES = [[2, .05, .42, .4], [3, .062, -.55, 1.9], [4, .026, .8, 4.1], [5, .02, -1.15, .7], [7, .009, 1.7, 2.6]];
const f = (x) => x.toFixed(4);
const somme = (terme) => ONDES.map(terme).join('+');

/** Le rayon à l'angle a (vers le haut), autour de 1. */
export const contour = (a, t, houle) => 1 + houle * ONDES.reduce((s, [n, h, v, d]) => s + h * Math.sin(n * a + v * t + d), 0);

/** Le même en GLSL, et sa pente. */
export const CONTOUR = `
float contour(float a,float t,float houle){return 1.+houle*(${somme(([n, h, v, d]) => `${f(h)}*sin(${f(n)}*a+${f(v)}*t+${f(d)})`)});}
float pente(float a,float t,float houle){return houle*(${somme(([n, h, v, d]) => `${f(n * h)}*cos(${f(n)}*a+${f(v)}*t+${f(d)})`)});}`;

/** Le souffle d'une forme : à chaque image, son temps et sa houle, d'après l'état et la voix. Un nouvel état la soulève peu à peu, sans saut. */
export function souffle() {
	let temps = Math.random() * 20, houle = 1, elan = 1, avant;
	return ({ etat, voix, dt }) => {
		if (etat !== avant) { elan = Math.max(elan, .6); avant = etat; }
		elan *= Math.exp(-dt * .9);
		houle += (1 + elan + voix * .5 + (etat === 'reflechit' ? .25 : 0) - houle) * (1 - Math.exp(-dt * 2.2));
		temps += dt * (.75 + voix * .3);
		return { forme: temps, houle };
	};
}
