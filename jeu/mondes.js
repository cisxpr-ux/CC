/*
 * Les mondes du jeu : la même planète et le même cube, trois pays. MONDE est celui qu'on joue, choisi par l'adresse (?m=0, 1, 2) ; il se lit avant tout le reste.
 *   carte : la couleur de sa carte, à l'accueil · nom · papier : la couleur du ciel et du lointain · nuit : les lettres y sont claires · front : la couleur du bord qui avance, en GLSL · pont : ses quatre rouges · astre, peindreAstre : le disque du ciel · ciel(p, l, H, h) : le fond, peint une fois
 *   lampe, jour : les lumières de trois.js · brin, brins, grosBrin, monte : ce qui vole · ombre : ce qui reste d'une couleur à l'ombre · trait : la force du pinceau · pics : la hauteur des montagnes · planches, gele, marches, volcan : ce que relief.js bâtit
 *   teinte(roche, haut, bord) : la couleur du sol · sol, onde : ce que la terre et l'eau font de plus, en GLSL · planter(outils) : ce qui y pousse ; sans lui, le décor d'origine (decor.js)
 *   jeu : { temps, vivants, loin: [de, à], ronge, hauts, glisse, roches }   les secondes ; combien de carrés à la fois ; à quelle distance ; la part mangée par les lettres, à la fin ; la part qui flotte ; la glace emporte ; le ciel jette une pierre toutes les tant de secondes
 */
window.MONDES = (() => {
	const DEUX = 2 * Math.PI, melange = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
	const rond = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * DEUX, i));
	/* Un fût à pans, du pied à la pointe : crans, [hauteur, rayon] ; sa cime se ferme en pointe ou à plat. */
	function fut(m, cx, cz, pans, crans, teinte, { penche = [0, 0], tourne = 0, plat = false } = {}) {
		const a = crans.map(([y, r]) => rond(pans, (w) => [cx + penche[0] * y + Math.cos(w + tourne) * r, y, cz + penche[1] * y + Math.sin(w + tourne) * r]));
		for (let e = 1; e < a.length; e += 1) for (let i = 0; i < pans; i += 1) { const n = (i + 1) % pans; m.quad(a[e - 1][i], a[e][i], a[e][n], a[e - 1][n], teinte(e / (a.length - 1), i)); }
		const [y, r] = crans.at(-1), cime = y + (plat ? 0 : r * .8), haut = [cx + penche[0] * cime, cime, cz + penche[1] * cime];
		for (let i = 0; i < pans; i += 1) m.tri(a.at(-1)[i], haut, a.at(-1)[(i + 1) % pans], teinte(1.15, i));
	}
	/* Semer au hasard sur toute la boule, sans jamais se gêner ; garde(p) dit où. */
	function semeur(h) {
		const { LIEUX, LARGE, chemin, eau, jardin, JARDIN, volcan } = CabRelief, V = THREE.Vector3, pris = [{ p: LIEUX.naissance, r: .14 }];
		return (n, essais, r, bord, garde, faire) => {
			const s = [];
			for (let i = 0; i < essais && s.length < n; i += 1) {
				const z = 2 * h() - 1, a = h() * DEUX, w = Math.sqrt(1 - z * z), p = new V(w * Math.cos(a), w * Math.sin(a), z);
				if (!garde(p) || chemin(p).d < LARGE + bord || eau(p) < bord + .01 || jardin(p) < JARDIN * .6 + bord || (volcan && p.distanceTo(volcan.p) < volcan.r * .93) || pris.some((q) => q.p.distanceTo(p) < q.r + r)) continue;
				pris.push({ p, r }); s.push(faire(p));
			}
			return s;
		};
	}

	/* --- L'encre : la planète d'origine. --- */
	const ENCRE = { nom: 'Encre', carte: '#f6eedd', papier: '#efe5d2', front: '.42, .16, .95', pont: ['#cf2a17', '#e23a22', '#8d1a10', '#bd2413'], astre: '#d5321b', lampe: ['#fffaf0', 2.35], jour: ['#ffffff', '#b9b0a2', 1], brin: '#d9341d', brins: 14, grosBrin: 1, oiseaux: true, ombre: '.2, .185, .18', trait: .5, pics: 1, planches: true,
		jeu: { temps: 75, vivants: 10, loin: [.32, .9], ronge: .62, hauts: .16 } };

	/* --- La glace : la nuit, une lune, des cristaux ; la rivière et l'étang sont pris, on y glisse. --- */
	const GLACE = { nom: 'Glace', carte: '#a9dcff', papier: '#1f3a63', nuit: true, front: '.35, 1., .85', pont: ENCRE.pont, astre: '#e9f4ff', lampe: ['#eaf4ff', 2.5], jour: ['#b8d4ff', '#4a5f96', 1.25], brin: '#ffffff', brins: 46, grosBrin: .5, oiseaux: false, ombre: '.26, .4, .66', trait: .12, pics: .8, gele: true,
		jeu: { temps: 75, vivants: 8, loin: [.36, 1], ronge: .74, hauts: .22, glisse: 1 },
		peindreAstre(p, l) { p.fillStyle = 'rgb(168 194 226 / .55)'; for (const [x, y, r] of [[.34, .36, .12], [.62, .3, .07], [.58, .6, .16], [.3, .66, .08], [.76, .52, .06]]) { p.beginPath(); p.arc(x * l, y * l, r * l, 0, 7); p.fill(); } },
		ciel(p, l, H, h) {
			const g = p.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a1630'); g.addColorStop(.5, '#1f3a63'); g.addColorStop(1, '#1f3a63'); p.fillStyle = g; p.fillRect(0, 0, l, H);
			for (let i = 0; i < 420; i += 1) { p.fillStyle = `rgb(255 255 255 / ${.2 + h() * .8})`; p.beginPath(); p.arc(h() * l, h() * H * .62, .5 + h() ** 4 * 1.8, 0, 7); p.fill(); }
			/* Une aurore : des rideaux dressés le long d'une vague. */
			for (const [y0, t, a] of [[.3, '92 255 190', .9], [.24, '120 150 255', 2.4], [.36, '70 235 230', 4.1]]) for (let x = 0; x < l; x += 3) {
				const y = H * (y0 + .07 * Math.sin(x * .008 + a) + .03 * Math.sin(x * .021 + a * 2)), long = H * (.12 + .09 * Math.sin(x * .013 + a) + h() * .05), f = p.createLinearGradient(0, y - long, 0, y);
				f.addColorStop(0, `rgb(${t} / 0)`); f.addColorStop(1, `rgb(${t} / ${.16 + .12 * Math.sin(x * .017 + a)})`); p.fillStyle = f; p.fillRect(x, y - long, 3.4, long);
			}
		},
		teinte: (roche, haut, b) => melange(melange([.9, .95, 1], [.3, .5, .78], roche), [.45, .72, .88], b),
		sol: '\nfloat eclat = step(.982, cabH(floor(vLieu * 150.))); recu += .1 + eclat * .7 * (.5 + .5 * sin(cabTemps * 2.4 + vLieu.x * 90. + vLieu.y * 70.));',
		onde: `
			float f1 = abs(cabB(vLieu * 9.) - .5), f2 = abs(cabB(vLieu * 21. + 4.) - .5), fente = max(smoothstep(.02, .006, f1), smoothstep(.016, .004, f2) * .6), profond = cabB(vLieu * 5.);
			diffuseColor.rgb = mix(mix(vec3(.10, .34, .55), vec3(.38, .72, .86), profond), vec3(.93, .98, 1.), min(1., fente * .85 + smoothstep(.72, .98, abs(vColor.g)) * .8));`,
		*planter({ planete, tas, semer, h }) {
			const { hasard, moule, matiere } = CabEncre, { massif, gener } = CabRelief, sem = semeur(h), glace = matiere({ grain: .12, clair: .16 });
			/* Des cristaux : une gerbe de fûts à six pans, bleus au pied, blancs à la pointe. */
			const cristal = (graine) => {
				const g = hasard(graine), m = moule();
				for (let i = 0; i < 6; i += 1) { const a = i * 1.1 + g(), d = i ? .16 + g() * .16 : 0, haut = i ? .4 + g() * .45 : 1.05, r = i ? .09 + g() * .05 : .16; fut(m, Math.cos(a) * d, Math.sin(a) * d, 6, [[-.25, r * .8], [haut * .72, r * 1.15], [haut, r * .12]], (k, n) => melange([.1, .32, .72], [.75, .95, 1], Math.min(1, k * .7 + (n % 3) * .16)), { penche: [Math.cos(a) * d * 1.6, Math.sin(a) * d * 1.6], tourne: g() }); }
				return m;
			};
			/* Un sapin sous la neige : des jupes blanches dessus, bleu nuit dessous. */
			const sapin = () => {
				const m = moule(); m.tube([[0, -.15, 0], [0, .3, 0]], .035, '#2b3350');
				for (let e = 0; e < 4; e += 1) { const y = .16 + e * .19, r = .3 - e * .065, n = 9, c = [0, y + .3, 0], p = (k, q, z) => { const a = k / n * DEUX, s = q * (k % 1 ? 1.12 : .9); return [Math.cos(a) * s, z, Math.sin(a) * s]; }; for (let i = 0; i < n; i += 1) m.tri(p(i, r, y), c, p(i + .5, r, y - .035), [.93, .97, 1]).tri(p(i + .5, r, y - .035), c, p(i + 1, r, y), [.62, .78, .95]).tri(p(i + 1, r, y), [0, y - .02, 0], p(i, r, y), '#16294a'); }
				return m;
			};
			/* Une maison de neige : des briques en rangs, et son entrée. */
			const maison = () => {
				const m = moule(), n = 12, R = .5, q = (a, e) => [Math.cos(a) * Math.cos(e) * R, Math.sin(e) * R - .03, Math.sin(a) * Math.cos(e) * R], w = (k, z, r) => [z, Math.sin(k) * r - .02, Math.cos(k) * r];
				for (let e = 0; e < 5; e += 1) for (let i = 0; i < n; i += 1) { const a = (i + (e % 2) / 2) / n * DEUX, b = a + DEUX / n * .93, u = e / 5 * 1.5, v = u + .28; m.quad(q(a, u), q(a, v), q(b, v), q(b, u), melange([.72, .85, .98], [.97, .99, 1], ((i * 7 + e * 3) % 5) / 4)); }
				fut(m, 0, 0, 12, [[-.1, R * .96], [.2, R * .86], [.4, R * .5]], () => [.36, .52, .78]);
				for (let i = 0; i < 6; i += 1) { const a = i / 6 * Math.PI, b = (i + 1) / 6 * Math.PI; m.quad(w(a, .4, .2), w(b, .4, .2), w(b, .74, .2), w(a, .74, .2), [.9, .95, 1]).quad(w(a, .74, .2), w(b, .74, .2), w(b, .74, .13), w(a, .74, .13), [.8, .9, 1]).tri(w(a, .73, .13), w(b, .73, .13), [.73, 0, 0], '#0e1b36'); }
				return m;
			};
			const maisons = sem(7, 2500, .16, .07, (p) => massif(p) < .05, (p) => ({ p, taille: .2, cap: h() * 6.3 })); maisons.forEach(({ p }) => gener({ p, r: .11, haut: .1 }));
			tas.push(semer(planete, maison(), maisons, matiere({ grain: .12, clair: .16, double: true }))); yield;
			const sapins = sem(70, 5000, .09, .05, (p) => massif(p) < .55, (p) => ({ p, taille: .2 + h() * .16, cap: h() * 6.3, penche: (h() - .5) * .12 })); sapins.forEach(({ p, taille }) => gener({ p, r: .13 * taille, haut: .4 }));
			tas.push(semer(planete, sapin(), sapins, matiere({ grain: .16, clair: .1, double: true }))); yield;
			const gerbes = [...sem(110, 9000, .036, .05, (p) => massif(p) > .2, (p) => ({ p, taille: .13 + h() * .12 + .12 * massif(p), cap: h() * 6.3, penche: (h() - .5) * .4, fond: .015 })), ...sem(38, 2500, .08, .035, (p) => massif(p) < .1, (p) => ({ p, taille: .07 + h() * .1, cap: h() * 6.3, penche: (h() - .5) * .3, fond: .006 }))]; gerbes.forEach(({ p, taille }) => gener({ p, r: .34 * taille, haut: taille }));
			for (const g of [0, 1, 2]) { tas.push(semer(planete, cristal(5 + g), gerbes.filter((_, i) => i % 3 === g), glace)); yield; }
		} };

	/* --- La lave : une terre noire qui se fend, un volcan, des orgues de basalte ; le ciel jette des pierres. --- */
	const LAVE = { nom: 'Lave', carte: '#ff8a3c', papier: '#4a1a14', nuit: true, front: '1., .62, .1', pont: ['#5a4a48', '#6f5d58', '#2b2224', '#4c3e3e'], astre: '#ffb02e', lampe: ['#ffc09a', 2.5], jour: ['#ff9d78', '#3a1a20', 1.05], brin: '#ff8a1f', brins: 54, grosBrin: .34, monte: true, oiseaux: false, ombre: '.3, .15, .16', trait: .3, pics: .75, marches: true, volcan: true,
		jeu: { temps: 75, vivants: 7, loin: [.38, 1.05], ronge: .86, hauts: .26, roches: 2.6 },
		peindreAstre(p, l) { for (const [y, e] of [[.52, .035], [.62, .05], [.73, .065], [.85, .08]]) p.clearRect(0, y * l, l, e * l); },
		ciel(p, l, H, h) {
			const g = p.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#16070c'); g.addColorStop(.34, '#4a1a14'); g.addColorStop(.5, '#8a2c14'); g.addColorStop(.62, '#4a1a14'); g.addColorStop(1, '#4a1a14'); p.fillStyle = g; p.fillRect(0, 0, l, H);
			/* De la fumée, en nappes. */
			for (let i = 0; i < 130; i += 1) { const x = h() * l, y = h() * H * .5, r = 30 + h() * 130, f = p.createRadialGradient(0, 0, 0, 0, 0, 1); f.addColorStop(0, `rgb(${h() < .6 ? '14 6 10' : '150 52 22'} / ${.06 + h() * .16})`); f.addColorStop(1, 'rgb(14 6 10 / 0)'); p.save(); p.translate(x, y); p.scale(r * 1.8, r * .5); p.fillStyle = f; p.fillRect(-1, -1, 2, 2); p.restore(); }
		},
		teinte: (roche, haut, b) => melange(melange([.135, .1, .105], [.07, .05, .06], roche), [.16, .05, .03], b),
		get sol() {
			const v = CabRelief.volcan, coup = v ? `float cone = distance(normalize(vLieu), vec3(${v.p.toArray().map((x) => x.toFixed(4)).join(',')})) / ${v.r.toFixed(4)}; chaud = max(chaud, smoothstep(.3, .16, cone)); chaud = max(chaud, smoothstep(.035, .0, abs(cabB(normalize(vLieu) * 11.) - .5)) * smoothstep(1., .25, cone));` : '';
			return `
				float braise = abs(cabB(vLieu * 6.5) * .65 + cabB(vLieu * 15.) * .35 - .5), chaud = smoothstep(.026, .004, braise) * smoothstep(.42, .62, cabB(vLieu * 3. + 2.)); ${coup}
				chaud *= .78 + .22 * sin(cabTemps * 1.7 + vLieu.x * 12. + vLieu.z * 9.); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.95, .13, .01), vec3(1., .62, .1), chaud), chaud); recu = mix(recu, 1.5, chaud);`;
		},
		onde: `
			float s = vColor.r, t = cabTemps, croute = cabB(vec3(s * 8. - t * .32, vColor.g * 3.2, t * .06)) * .62 + cabB(vLieu * 26. - t * .12) * .38, vif = smoothstep(.62, .4, croute);
			diffuseColor.rgb = mix(mix(vec3(.17, .035, .02), vec3(.95, .16, .012), smoothstep(.0, .55, vif)), vec3(1., .72, .16), smoothstep(.55, 1., vif));`,
		*planter({ planete, tas, semer, h, pierre }) {
			const { hasard, moule, matiere } = CabEncre, { massif, gener } = CabRelief, sem = semeur(h), nu = matiere({ grain: .3 });
			/* Des orgues : des colonnes à six pans, serrées, coupées net. */
			const orgue = (graine) => {
				const g = hasard(graine), m = moule();
				for (const [x, z] of [[0, 0], [1, 0], [.5, .866], [-.5, .866], [-1, 0], [-.5, -.866], [.5, -.866]]) { const haut = (x || z ? .35 + g() * .5 : 1), k0 = .75 + g() * .5; fut(m, x * .27, z * .27, 6, [[-.25, .15], [haut - .02, .15], [haut, .135]], (k, i) => (k > 1 ? [.34, .29, .29] : [.11, .09, .1]).map((c) => c * k0 * (1 + (i % 3) * .22)), { tourne: Math.PI / 6, plat: true }); }
				return m;
			};
			/* Un arbre brûlé : le tronc et ses bras, rien d'autre ; une braise dans une fente. */
			const mort = (graine) => {
				const g = hasard(graine), m = moule(), N = '#171013'; m.tube([[0, -.15, 0], [.04, .2, .02], [-.03, .45, .03], [.05, .72, -.02], [.02, .98, .04]], [.075, .055, .042, .028, .006], N, 6);
				for (let i = 0; i < 6; i += 1) { const a = i * 1.9 + g(), y = .32 + i * .1, l = .34 - i * .03; m.tube([[0, y, 0], [Math.cos(a) * l * .6, y + .08, Math.sin(a) * l * .6], [Math.cos(a) * l, y + .24, Math.sin(a) * l]], [.024, .015, .003], N, 4); }
				return m.tube([[.055, .1, .02], [.03, .32, .045]], [.018, .006], '#ff6a14', 4);
			};
			/* Une bouche : un petit cône, son cœur en feu. */
			const bouche = () => {
				const m = moule(), n = 9; fut(m, 0, 0, n, [[-.1, .5], [.18, .34], [.36, .2], [.4, .15]], (k, i) => [.15, .115, .12].map((c) => c * (1 + (i % 2) * .35)), { plat: true });
				for (let i = 0; i < n; i += 1) { const a = i / n * DEUX, b = (i + 1) / n * DEUX; m.tri([Math.cos(a) * .14, .402, Math.sin(a) * .14], [0, .41, 0], [Math.cos(b) * .14, .402, Math.sin(b) * .14], '#ffb02e'); }
				return m;
			};
			const bouches = sem(16, 3000, .1, .05, (p) => massif(p) < .2, (p) => ({ p, taille: .14 + h() * .08, cap: h() * 6.3 })); bouches.forEach(({ p, taille }) => gener({ p, r: .44 * taille, haut: .06 }));
			tas.push(semer(planete, bouche(), bouches, matiere({ grain: .2, clair: .12 }))); yield;
			const troncs = sem(44, 4000, .1, .05, (p) => massif(p) < .5, (p) => ({ p, taille: .24 + h() * .16, cap: h() * 6.3, penche: (h() - .5) * .4 })); troncs.forEach(({ p, taille }) => gener({ p, r: .08 * taille, haut: .4 }));
			for (const g of [0, 1]) tas.push(semer(planete, mort(3 + g), troncs.filter((_, i) => i % 2 === g), nu)); yield;
			const orgues = [...sem(120, 9000, .036, .05, (p) => massif(p) > .2, (p) => ({ p, taille: .12 + h() * .1 + .14 * massif(p), cap: h() * 6.3, penche: (h() - .5) * .1, fond: .02 })), ...sem(40, 2500, .08, .035, (p) => massif(p) < .1, (p) => ({ p, taille: .07 + h() * .1, cap: h() * 6.3, penche: (h() - .5) * .08, fond: .006 }))]; orgues.forEach(({ p, taille }) => gener({ p, r: .42 * taille, haut: taille }));
			for (const g of [0, 1, 2]) { tas.push(semer(planete, orgue(9 + g), orgues.filter((_, i) => i % 3 === g), pierre)); yield; }
		} };
	return [ENCRE, GLACE, LAVE];
})();
window.MONDE = MONDES[Math.max(0, Math.min(MONDES.length - 1, +new URLSearchParams(location.search).get('m') || 0))];

/* Les lieux d'un monde nu : rien à y trouver que les carrés ; des éclats à sa couleur se soulèvent. La même forme que lieux.js, pour planete.js. */
window.CabLieuxNus = ({ planete, marche }) => {
	const { moule, matiere, hasard } = CabEncre, { autour, hauteur, pays } = CabRelief, V = THREE.Vector3, h = hasard(12), N = 150, une = moule(), pose = new THREE.Object3D();
	une.quad([-.5, 0, -.5], [-.5, 0, .5], [.5, 0, .5], [.5, 0, -.5], MONDE.brin);
	const vol = new THREE.InstancedMesh(une.fondre(), matiere({ grain: .05, clair: .5, double: true }), N), brins = Array.from({ length: N }, () => ({ p: new V(0, 1, 0), v: new V(), t: 9, vie: 1, taille: 0, r: 0 })); vol.frustumCulled = false; planete.add(vol);
	let suivant = 0, volent = true;
	function fete(p, n, force = 1) {
		for (let i = 0; i < n; i += 1) {
			const b = brins[suivant = (suivant + 1) % N], c = autour(p, .01, h() * 6.283).sub(p).normalize(); b.p.copy(p).multiplyScalar(1 + hauteur(p) + .02).addScaledVector(c, h() * .05); b.v.copy(p).multiplyScalar((.3 + h() * .6) * force).addScaledVector(c, (.05 + h() * .34) * force);
			b.t = 0; b.vie = .9 + h(); b.taille = .007 + h() * .011; b.r = h() * 6;
		}
		volent = true;
	}
	function vivre(dt) {
		if (!volent) return; volent = false;
		brins.forEach((b, i) => {
			b.t += dt; const k = b.t / b.vie;
			if (k < 1) { volent = true; const r = b.p.length(), bas = 1 + pays(b.p.clone().divideScalar(r)) + .006; b.v.addScaledVector(b.p, -1.1 * dt / r).multiplyScalar(Math.exp(-dt)); b.p.addScaledVector(b.v, dt); if (r < bas) { b.p.setLength(bas); b.v.multiplyScalar(.3); } b.r += dt * 6; }
			pose.position.copy(b.p); pose.rotation.set(b.r, b.r * .6, b.r * 1.3); pose.scale.setScalar(k < 1 ? b.taille * Math.min(1, (1 - k) * 4) : 1e-5); pose.updateMatrix(); vol.setMatrixAt(i, pose.matrix);
		});
		vol.instanceMatrix.needsUpdate = true;
	}
	return { vivre, arrive(quoi) { if (quoi === 'touche') fete(marche.p, 6, .6); }, fete, cadrer: null, visite: null, pret: null, holo: null, ecrire() {}, nom: '' };
};
