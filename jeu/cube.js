/* Repris de Cab Store ; ce que le jeu y ajoute se lit dans MONDE (mondes.js) : une même planète, plusieurs mondes. */
/*
 * Le casse-tête 3 × 3, héros des Jeux : vingt-six petits cubes, un seul dessin (chacun a sa matrice, encre.js › blocs).
 *   CabCube(cote)      { corps, tourner(axe, rang, quart, vif), couronne(ciel, tours), melanger(n), resoudre(), vivre(dt), naitre(k), deplier(k, places), occupe, mele }   corps se pose où l'on veut, centré sur son milieu
 *   deplier(k, places)      ses vingt-six petits cubes quittent leur place pour d'autres : k, de 0, le cube, à 1, tous arrivés ; places : une par petit cube, dans le repère de corps, { p, q, e }
 * Sa démarche est dans marche.js.
 */
/* Six couleurs à nous, celles du papier et de l'encre : vermillon, ocre, indigo, jade, ivoire, cerisier ; la nuit, sur la neige, l'ivoire devient violet. Le cube, les carrés à trouver, le logo et les mots prennent celles-là. */
window.CabTeintes = ['#e2371f', '#f5b32a', '#2f63d6', '#2aa26c', MONDE.nuit ? '#a562f2' : '#f6eedd', '#f0839f'];
/*
 * Un petit cube (Clément, 31/12/2026, 16 h 20 : les faces « collées », les angles « un peu arrondis ») : un seul volume, aux arêtes et aux coins ronds. La couleur n'est pas posée dessus : c'est la face elle-même, jusqu'à un fin liseré noir que la matière trace au pixel (encre.js, faces).
 *   CabPetitCube(cote, teinte)   teinte(axe, sens) : la couleur de cette face, ou null, noire  →  { p, n, c, f, index } ; f : la place sur la face, de -1 à 1, puis 1 si elle est peinte
 */
window.CabPetitCube = (cote, teinte) => {
	const V = THREE.Vector3, d = cote / 2 * .992, r = d * .34, PLAT = 1 - .34, pas = [-1, -.92, -.82, -PLAT, PLAT, .82, .92, 1], N = pas.length - 1, p = [], n = [], c = [], f = [], index = [], NOIR = [0, 0, 0];
	for (let axe = 0; axe < 3; axe += 1) for (const s of [-1, 1]) {
		const t = teinte(axe, s), rvb = t ? new THREE.Color(t).toArray() : NOIR, a = p.length / 3, u = (axe + 1) % 3, v = (axe + 2) % 3;
		for (const x of pas) for (const y of pas) {
			const q = [0, 0, 0]; q[axe] = s * d; q[u] = x * d; q[v] = y * d;
			const dedans = q.map((k) => Math.max(r - d, Math.min(d - r, k))), m = new V(...q.map((k, i) => k - dedans[i])).normalize().toArray();
			p.push(...dedans.map((k, i) => k + m[i] * r)); n.push(...m); c.push(...rvb); f.push(x, y, t ? 1 : 0);
		}
		for (let i = 0; i < N; i += 1) for (let j = 0; j < N; j += 1) { const k = a + i * (N + 1) + j, l = k + N + 1; index.push(...(s > 0 ? [k, l, l + 1, k, l + 1, k + 1] : [k, l + 1, l, k, k + 1, l + 1])); }
	}
	return { p, n, c, f, index };
};
window.CabCube = (cote) => {
	const { maille, matiere, hasard } = CabEncre, P = cote / 3, V = THREE.Vector3, corps = new THREE.Group(), Q = () => new THREE.Object3D().quaternion;
	const [rouge, ocre, bleu, vert, clair, rose] = CabTeintes, TEINTES = { '1,0': rouge, '-1,0': rose, '1,1': clair, '-1,1': ocre, '1,2': bleu, '-1,2': vert };
	const M = corps.matrix.constructor, blocs = [], matrices = Array.from({ length: 26 }, () => new M()), tout = { p: [], n: [], c: [], f: [], b: [], i: [] };
	/* Un petit cube : CabPetitCube. Le casse-tête entier garde ses coins et ses arêtes un peu ronds : ce qui dépasse de la forme arrondie se couche dessus. */
	const ROND = cote * .1, dur = cote / 2 - ROND;
	function petit(ou) {
		const { p, n, c, f, index } = CabPetitCube(P, (axe, s) => (ou[axe] === s ? TEINTES[`${s},${axe}`] : null));
		for (let i = 0; i < p.length; i += 3) {
			const G = new V(...ou.map((x, k) => x * P + p[i + k])), dedans = new V(...G.toArray().map((x) => Math.max(-dur, Math.min(dur, x)))), v = G.clone().sub(dedans), m = new V(n[i], n[i + 1], n[i + 2]);
			if (v.length() <= ROND || v.dot(m) < v.length() * .4) continue;
			v.setLength(ROND); dedans.add(v).toArray().forEach((x, k) => { p[i + k] = x - ou[k] * P; }); v.normalize().toArray().forEach((x, k) => { n[i + k] = x; });
		}
		const base = tout.p.length / 3, rang = blocs.length;
		tout.p.push(...p); tout.n.push(...n); tout.c.push(...c); tout.f.push(...f); index.forEach((x) => tout.i.push(x + base));
		for (let i = 0; i < p.length / 3; i += 1) tout.b.push(rang);
		const o = new THREE.Object3D();
		o.position.set(...ou.map((x) => x * P));
		o.ou = new V(...ou);
		/* La face peinte qu'il montrera, s'il quitte le cube : jamais un côté noir. Un coin en a trois : chacun la sienne, les teintes se mêlent. */
		const peintes = [0, 1, 2].filter((k) => ou[k]), k = peintes[rang % peintes.length];
		o.face = new V(...[0, 1, 2].map((x) => (x === k ? ou[k] : 0)));
		blocs.push(o);
	}
	for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) if (x || y || z) petit([x, y, z]);
	const forme = maille(tout.p, tout.c, tout.i), Nombres = forme.attributes.normal.constructor;
	forme.attributes.normal.array.set(tout.n);
	forme.setAttribute('face', new Nombres(Float32Array.from(tout.f), 3));
	forme.setAttribute('bloc', new Nombres(Float32Array.from(tout.b), 1));
	const peau = new THREE.Mesh(forme, matiere({ grain: .05, clair: .4, blocs: matrices, faces: true }));
	peau.frustumCulled = false; peau.receiveShadow = true;
	/* Son ombre est celle d'un bloc plein : l'œil n'y voit pas les fentes, et l'écran a vingt-cinq dessins de moins. */
	const ombre = new THREE.Mesh(new THREE.BoxGeometry(cote * .93, cote * .93, cote * .93), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
	ombre.castShadow = true;
	corps.add(peau, ombre);
	/* ailleurs : où ils vont, quand ils ne sont plus un cube. Chacun part à son tour, passe au large, et se pose. */
	let ailleurs = null, ecart = 0;
	const brin = new THREE.Object3D(), lisse = (x) => x * x * (3 - 2 * x);
	/*
	 * Il grandit. seul() : il n'est plus qu'un petit cube, un coin ; prendre(p) : un autre arrive de p, un point du monde, et se pose sur lui ; au bout de huit il est un cube de deux, au bout de vingt-six, entier. perdre() rend celui qu'on lui arrache.
	 * T : son côté, 1 pour le cube entier · compte : combien il en a, 0 quand il n'a jamais été seul · arrive : le dernier est posé
	 */
	const grandi = { ordre: [], n: 0, g1: 0, g2: 0, T: 1, vols: new Map(), bat: 0 }, noyau = new THREE.Mesh(CabEncre.moule().pave(P * 2.1, P * 2.1, P * 2.1, 0, 0, 0, '#1c1917').fondre(), matiere({ grain: .1, franc: true })), depuis = new V();
	noyau.visible = false; corps.add(noyau);
	const bouts = (b) => [b.ou.x, b.ou.y, b.ou.z].filter((x) => Math.round(x)).length;
	function seul() { const rangs = blocs.map((b, i) => i); grandi.ordre = [3, 2, 1].flatMap((n) => { const l = rangs.filter((i) => bouts(blocs[i]) === n); for (let i = l.length - 1; i > 0; i -= 1) { const j = Math.floor(h() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }); blocs.forEach((b) => { b.position.copy(b.ou).multiplyScalar(P); b.scale.setScalar(1); }); grandi.n = 1; grandi.vols.clear(); grandi.g1 = grandi.g2 = 0; grandi.T = .56; ecrire(); }
	function prendre(p) { if (!grandi.n || grandi.n >= 26) return; const i = grandi.ordre[grandi.n]; grandi.n += 1; grandi.vols.set(i, { t: 0, de: p.clone() }); }
	function perdre() { if (grandi.n < 2) return false; grandi.n -= 1; grandi.vols.delete(grandi.ordre[grandi.n]); grandi.bat = 1; return true; }
	const vise = () => { const { n, g1, g2, bat } = grandi, T = .56 + .2 * g1 + .24 * g2; return { u: T * (1 + .1 * Math.sin(bat * Math.PI)), loin: T * (g1 * (1 - g2) * .75 + g2), gros: T * ((1 - g1) * 3 + g1 * ((1 - g2) * 1.5 + g2)) }; };
	function croitre(dt) {
		const { n, vols } = grandi, vers = (a, b) => a + (b - a) * (1 - Math.exp(-dt * 9));
		grandi.g1 = vers(grandi.g1, n > 1 ? 1 : 0); grandi.g2 = vers(grandi.g2, n > 8 ? 1 : 0); grandi.bat = Math.max(0, grandi.bat - dt * 4); grandi.T = .56 + .2 * grandi.g1 + .24 * grandi.g2;
		for (const [i, v] of vols) { v.t += dt / .46; if (v.t >= 1) { vols.delete(i); grandi.bat = 1; } }
		ecrire();
	}
	function ecrireGrandi() {
		const { u, loin, gros } = vise(), la = new Set(grandi.ordre.slice(0, grandi.n)); if (grandi.vols.size) corps.updateWorldMatrix(true, false);
		blocs.forEach((b, i) => {
			brin.position.copy(b.position).multiplyScalar(loin * (u / grandi.T) * (1 + ecart)); brin.quaternion.copy(b.quaternion); let e = la.has(i) ? gros * (u / grandi.T) : 1e-4; const v = grandi.vols.get(i);
			if (v) { const k = lisse(Math.min(1, v.t)); corps.worldToLocal(depuis.copy(v.de)); depuis.lerp(brin.position, k); brin.position.copy(depuis).addScaledVector(b.ou, Math.sin(k * Math.PI) * cote * .5); brin.rotateY((1 - k) * 7); brin.rotateX((1 - k) * 5); e *= .75 + .25 * k + .5 * Math.sin(k * Math.PI); }
			brin.scale.setScalar(e); brin.updateMatrix(); matrices[i].copy(brin.matrix);
		});
		noyau.visible = grandi.g2 > .05 && grandi.n < 26; noyau.scale.setScalar(Math.max(1e-3, grandi.g2) * (1 + ecart)); ombre.scale.setScalar(u);
	}
	const ecrire = () => (grandi.n && !ailleurs ? ecrireGrandi() : blocs.forEach((b, i) => {
		if (!ailleurs) { if (ecart) { brin.position.copy(b.position).multiplyScalar(1 + ecart); brin.quaternion.copy(b.quaternion); brin.scale.copy(b.scale); brin.updateMatrix(); matrices[i].copy(brin.matrix); return; } b.updateMatrix(); matrices[i].copy(b.matrix); return; }
		const { p, q, e } = ailleurs.places[i], k = lisse(Math.max(0, Math.min(1, ailleurs.k * 1.6 - i / 25 * .6))), large = Math.sin(k * Math.PI) * cote * .7, a = i * 2.4;
		brin.position.copy(b.position).lerp(p, k); brin.position.x += Math.cos(a) * large; brin.position.z += Math.sin(a) * large;
		brin.quaternion.copy(b.quaternion).slerp(q, k); brin.scale.setScalar(b.scale.x + (e - b.scale.x) * k); brin.updateMatrix(); matrices[i].copy(brin.matrix);
	}));
	function deplier(k, places) { if (!k && !ailleurs) return; ailleurs = k ? { k, places } : null; ombre.scale.setScalar(Math.max(1e-3, 1 - k * 1.5)); ecrire(); }
	/* En l'air, ses petits cubes s'écartent les uns des autres, puis se rassemblent. k : de combien, 0 pour un cube entier. */
	function ecarter(k) { if (k === ecart) return; ecart = k; ecrire(); }
	/* faits : les quarts de tour qui l'ont mélangé ; les défaire, à rebours, le résout. */
	const h = hasard(19), faits = [], file = [], AXES = [new V(1, 0, 0), new V(0, 1, 0), new V(0, 0, 1)], q = Q();
	let geste = null;
	const DUREE = { calme: .55, vif: .15 };
	function lancer({ axe, rang, quart, vif, defait, muet }) {
		/* Un tour complet ne mélange rien. */
		if (defait) faits.pop(); else if (!muet) faits.push({ axe, rang, quart });
		geste = { axe, quart, t: 0, duree: vif ? DUREE.vif : DUREE.calme, tranche: blocs.filter((b) => Math.round(b.ou.getComponent(axe)) === rang).map((b) => ({ b, de: b.quaternion.clone(), p: b.position.clone() })) };
	}
	function vivre(dt) {
		if (grandi.n) croitre(dt);
		if (!geste && file.length) lancer(file.shift());
		if (!geste) return;
		geste.t += dt;
		const k = Math.min(1, geste.t / geste.duree), e = k * k * (3 - 2 * k), fini = k === 1;
		q.setFromAxisAngle(AXES[geste.axe], e * geste.quart * Math.PI / 2);
		for (const { b, de, p } of geste.tranche) {
			b.quaternion.copy(q).multiply(de); b.position.copy(p).applyQuaternion(q);
			if (fini) { b.ou.copy(b.position).divideScalar(P).round(); b.position.copy(b.ou).multiplyScalar(P); }
		}
		ecrire();
		if (fini) geste = null;
	}
	const tourner = (axe, rang, quart, vif = false) => { file.push({ axe, rang, quart, vif }); };
	const auHasard = () => [Math.floor(h() * 3), Math.floor(h() * 3) - 1, h() < .5 ? -1 : 1];
	function resoudre() {
		file.length = 0;
		const suite = [...faits].reverse().map((f) => ({ ...f, quart: -f.quart, vif: true, defait: true }));
		/* Déjà résolu, il fait quand même son tour : deux gestes, puis leur contraire. */
		if (!suite.length) { const a = auHasard(), b = [(a[0] + 1) % 3, a[1], a[2]]; for (const [x, r, s] of [a, b]) suite.push({ axe: x, rang: r, quart: s, vif: true }); for (const [x, r, s] of [b, a]) suite.push({ axe: x, rang: r, quart: -s, vif: true, defait: true }); }
		file.push(...suite);
	}
	/* Content, il fait tourner sa couronne : la tranche tournée vers le ciel ; ciel : [axe, sens]. */
	const couronne = ([axe, sens], tours = 4) => { for (let i = 0; i < tours; i += 1) file.push({ axe, rang: sens, quart: sens, vif: true, muet: true }); };
	function melanger(n) { for (let i = 0; i < n; i += 1) lancer({ axe: i % 3, rang: Math.floor(h() * 3) - 1, quart: h() < .5 ? -1 : 1 }), vivre(9); }
	/* Il se matérialise : ses vingt-six blocs arrivent de loin, l'un après l'autre, et s'emboîtent. k : de 0, rien, à 1, entier. */
	function naitre(k) {
		corps.visible = k > 0;
		if (grandi.n) { const e = k < 1 ? k * k * (3 - 2 * k) * (1 + .5 * Math.sin(k * Math.PI)) : 1; ecrire(); peau.scale.setScalar(Math.max(1e-3, e)); peau.rotation.set((1 - k) * 4, (1 - k) * 6, 0); peau.position.y = (1 - k) * cote * 3; ombre.scale.setScalar(Math.max(1e-3, k * grandi.T)); return; }
		blocs.forEach((b, i) => {
			const x = Math.max(0, Math.min(1, k * 1.8 - i / blocs.length * .8)), e = 1 - (1 - x) ** 3, a = (1 - e) * 5 + i;
			/* Chacun tombe en spirale, et claque à sa place : un rien trop loin, puis juste. */
			b.scale.setScalar(Math.max(1e-3, Math.min(1, x * 2.2) * (1 + .22 * Math.sin(x * Math.PI)))); b.position.copy(b.ou).multiplyScalar(P * (1 + (1 - e) * 5));
			b.position.x += Math.cos(a) * (1 - e) * cote * 2.6; b.position.z += Math.sin(a) * (1 - e) * cote * 2.6; b.position.y += (1 - e) * cote * 3;
		});
		ombre.scale.setScalar(Math.max(1e-3, k)); ecrire();
	}
	ecrire();
	return { seul, prendre, perdre, peau, noyau, get T() { return grandi.n ? grandi.T : 1; }, get compte() { return grandi.n; }, get arrive() { return !grandi.vols.size; }, corps, blocs, deplier, ecarter, tourner, couronne, resoudre, melanger, vivre, naitre, get occupe() { return !!geste || file.length > 0; }, get reste() { return (file.length + (geste ? 1 : 0)) * DUREE.vif; }, get mele() { return faits.length; }, hasard: h };
};
