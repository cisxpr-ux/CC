/** De dehors en dedans : rayon intérieur, rayon extérieur, demi-ouverture (radians) ; puis sa danse : inclinaison vers l'œil, son balancement, vitesse et départ du tour. */
export const COUCHES = [
	{ ri: 1.03, ro: 1.17, phi: .2, incline: 1.12, balance: .16, vit: .34, part: 1.9 },
	{ ri: .74, ro: .88, phi: .25, incline: .98, balance: .3, vit: -.5, part: .5 },
	{ ri: .45, ro: .59, phi: .33, incline: .85, balance: .4, vit: .74, part: 3.4 },
];
export const RAYON = COUCHES[ 0 ].ro;
