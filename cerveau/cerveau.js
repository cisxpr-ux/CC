/**
 * Le cerveau aux anneaux : une vue, deux versions (« simple » et « hardcore »), les mêmes anneaux au centre et les mêmes données.
 * monterCerveau( conteneur, metiers, neurones, reactions ) ; metiers : ceux de ../neurones/neurones.json, rangés dans l'ordre de neurones.json.
 */
import * as THREE from 'three';
import { monterAnneaux } from './anneaux.js';
import { RAYON } from './couches.js';
import { monterNeurones } from './neurones.js';
import { fondSimple, fondHardcore } from './fond.js';

const borne = ( x, a, b ) => Math.min( b, Math.max( a, x ) ), doux = ( a, b, x ) => { const t = borne( ( x - a ) / ( b - a ), 0, 1 ); return t * t * ( 3 - 2 * t ); };
const CHAMP = 38, PENTE = Math.tan( CHAMP * Math.PI / 360 ), PRES = 1.1;   // PRES : au plus près d'une boule

export function monterCerveau( conteneur, metiers, neurones, { onChoix = () => {}, onVersion = () => {}, onCinema = () => {} } = {} ) {
	const calme = matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
	const rendu = new THREE.WebGLRenderer( { antialias: true, powerPreference: 'high-performance' } ); rendu.outputColorSpace = THREE.LinearSRGBColorSpace; THREE.ColorManagement.enabled = false;
	rendu.domElement.className = 'ca__toile'; const noms = Object.assign( document.createElement( 'div' ), { className: 'ca__noms' } ); conteneur.append( rendu.domElement, noms );
	const camera = new THREE.PerspectiveCamera( CHAMP, 1, .05, 60 );

	const scene = new THREE.Scene(), anneaux = monterAnneaux(), corps = monterNeurones( metiers, neurones ), fonds = { simple: fondSimple(), hardcore: fondHardcore() };
	anneaux.groupe.children.forEach( ( o ) => { o.renderOrder = -1; } ); scene.add( fonds.simple, fonds.hardcore, corps.groupe, anneaux.groupe );

	/* ——— L'état ——— */
	let version = 'simple', suivante = null, presence = 0, heure = 0, choix = null, cinema = false, L = 1, H = 1, prise = null, repos = 9, arrete = false, dessin = 0, elan = { x: 0, y: 0 }, allure = 4;
	/* La caméra : q, comment le cerveau est tourné ; r, le point qu'on regarde, dans le repère du cerveau (on tourne donc toujours autour de lui) ; d, sa distance. `but` : où elle va. */
	const vue = { q: new THREE.Quaternion().setFromEuler( new THREE.Euler( .1, -.35, 0 ) ), r: new THREE.Vector3(), d: 30 }, but = { q: vue.q.clone(), r: new THREE.Vector3(), d: 20 }, main = new THREE.Quaternion();
	const marge = { droite: 0, bas: 0 }, decale = { x: 0, y: 0 }, pale = metiers.map( () => 1 ), tourne = new THREE.Quaternion(), X = new THREE.Vector3( 1, 0, 0 ), Y = new THREE.Vector3( 0, 1, 0 ); let coeur = 1;

	/* ——— Les noms ——— */
	const etiquettes = [];
	const nommer = ( texte, compte, genre, m, f, p ) => {
		const e = document.createElement( 'span' ); e.className = `ca__nom ca__nom--${ genre }`; e.append( texte );
		if ( compte != null ) { const i = document.createElement( 'i' ); i.textContent = `\u00a0: ${ compte }\u00a0tâche${ compte > 1 ? 's' : '' }`; e.append( i ); }
		if ( 'tache' === genre && ! p.prete ) e.classList.add( 'ca__nom--dort' );
		noms.append( e ); etiquettes.push( { e, genre, m, f, p, vu: false, cote: -1, l: 0, h: 0 } );
	};
	metiers.forEach( ( m, i ) => nommer( m.nom, m.taches, 'metier', i, undefined, corps.chefs[ i ] ) );
	corps.fonctions.forEach( ( c ) => { const f = metiers[ c.m ].fonctions[ c.f ]; nommer( f.nom, f.taches, 'fonction', c.m, c.f, c ); } );
	corps.taches.forEach( ( b ) => nommer( b.nom, null, 'tache', b.m, b.f, b ) );
	const mesurer = () => etiquettes.forEach( ( t ) => { t.l = t.e.offsetWidth; t.h = t.e.offsetHeight; } );
	const RANG = { metier: 0, fonction: 1, tache: 2 }, w = new THREE.Vector3();
	/** Où une boule se voit à l'écran : t.x, t.y, sa profondeur t.z, son rayon t.r. */
	const situer = ( t ) => { w.copy( t.p.p ).applyQuaternion( vue.q ); t.z = w.z; t.r = t.p.ta * echelle( w.z ); t.derriere = w.z > camera.position.z - .1; w.project( camera ); t.x = ( w.x * .5 + .5 ) * L; t.y = ( -w.y * .5 + .5 ) * H; return t; };
	/**
	 * Les noms (d'après Madani : de loin, aucun mot ; dedans, chaque nom à sa place). Rien tant qu'on n'a pas touché la boule centrale d'un métier ; puis le métier et ses fonctions ; puis une fonction et ses tâches.
	 * Un nom est figé : il choisit son côté une fois, à l'arrivée, et le garde ; il suit sa boule sans jamais sauter. Deux qui se croiseraient : le moins important s'efface, sans bouger.
	 */
	function placerNoms() {
		const la = choix && ! suivante && arrivee, poses = [], liste = [];
		for ( const t of etiquettes ) {
			const va = la && t.m === choix.m && ( choix.f == null ? 'tache' !== t.genre : t.f === choix.f );
			if ( ! va ) { montrer( t, false ); if ( ! choix || t.m !== choix.m ) t.cote = -1; continue; }
			situer( t ); if ( t.derriere ) montrer( t, false ); else liste.push( t );
		}
		liste.sort( ( a, b ) => RANG[ a.genre ] - RANG[ b.genre ] || ( b.cote >= 0 ) - ( a.cote >= 0 ) || a.y - b.y );
		const choque = ( x, y, t ) => poses.some( ( o ) => x < o.x + o.l + 6 && x + t.l + 6 > o.x && y < o.y + o.h + 3 && y + t.h + 3 > o.y ), sousPanneau = ( x, y, t ) => x + t.l > L - marge.droite - 4 || y + t.h > H - Math.max( marge.bas, 70 ) - 4 || y < 62 || x < 4;
		for ( const t of liste ) {
			const r = t.r * 1.05 + 6, places = [ [ t.x - t.l / 2, t.y + r ], [ t.x - t.l / 2, t.y - r - t.h ], [ t.x + r, t.y - t.h / 2 ], [ t.x - r - t.l, t.y - t.h / 2 ] ];
			if ( t.cote < 0 ) t.cote = places.findIndex( ( [ x, y ] ) => ! choque( x, y, t ) && ! sousPanneau( x, y, t ) && ! liste.some( ( o ) => o !== t && x < o.x + o.r && x + t.l > o.x - o.r && y < o.y + o.r && y + t.h > o.y - o.r ) );
			if ( t.cote < 0 ) { montrer( t, false ); continue; }
			const [ x, y ] = places[ t.cote ]; t.e.style.transform = `translate3d(${ x.toFixed( 2 ) }px,${ y.toFixed( 2 ) }px,0)`; t.nx = x; t.ny = y;
			if ( choque( x, y, t ) || sousPanneau( x, y, t ) ) { montrer( t, false ); continue; }
			poses.push( { x, y, l: t.l, h: t.h } ); montrer( t, true, 1 );
		}
	}
	const montrer = ( t, vu, o = 0 ) => { o = Math.round( o * 20 ) / 20; if ( t.vu === vu && t.o === o ) return; t.vu = vu; t.o = o; t.e.style.opacity = o; };
	const echelle = ( z ) => H / 2 / PENTE / Math.max( .2, camera.position.z - z );

	/* ——— Choisir, changer de version ——— */
	let arrivee = false;   // la caméra est-elle posée devant ce qu'on a choisi ?
	function choisir( c, deLui = false ) {
		if ( suivante ) return; if ( ! deLui && cinema ) filmer( false );
		const avant = choix; choix = c ? { m: c.m, f: c.f } : null; arrivee = false; etiquettes.forEach( ( t ) => { t.cote = -1; } ); onChoix( choix ); viser( ! avant || ! choix || avant.m !== choix.m );
	}
	/** De loin : tout le cerveau, avec de l'air autour. Un métier : il se dresse, son chef en bas. Une fonction : on avance, sans tourner. */
	const tenir = ( x, y ) => Math.max( x / ( Math.max( .4, L - marge.droite ) / H ), y / ( 1 - ( marge.bas + 40 ) / H ) ) / PENTE, deLoin = () => tenir( L < H ? 3.5 : 5.4, 4.7 );
	function viser( tourner = false ) {
		elan.x = elan.y = 0; allure = cinema ? 1.4 : 4;
		if ( ! choix ) { but.r.set( 0, 0, 0 ); but.d = deLoin(); but.q.copy( vue.q ); return; }
		const c = corps.chefs[ choix.m ]; if ( tourner ) but.q.setFromUnitVectors( c.d, new THREE.Vector3( .22, .9, .36 ).normalize() );
		if ( choix.f == null ) { but.r.copy( c.p ).addScaledVector( c.d, .95 ); but.d = tenir( 1.4, 1.6 ); }
		else { but.r.copy( corps.fonctions.find( ( x ) => x.m === choix.m && x.f === choix.f ).p ).addScaledVector( c.d, .22 ); but.d = tenir( .85, .95 ); }
	}
	function passer( v ) { if ( v === version && ! suivante ) return; if ( cinema ) filmer( false ); choix = null; onChoix( null ); viser(); suivante = v; onVersion( v ); if ( calme ) presence = 0; }
	function filmer( oui ) { cinema = oui; plan = -1; prochaine = 0; onCinema( oui ); if ( ! oui ) choisir( null, true ); }
	let plan = -1, prochaine = 0;

	/* ——— Les gestes : une main qui attrape ——— */
	const doigts = new Map(), surface = conteneur, rayonTenu = () => choix || but.d < deLoin() * .6 ? 1.1 : 2.4;
	/** Tourne le cerveau de dx, dy pixels : ce qu'on tient reste sous la main, un peu plus vite qu'elle. Les anneaux tournent du même geste. */
	function rouler( dx, dy ) {
		const k = 1.45 / ( echelle( w.copy( vue.r ).applyQuaternion( vue.q ).z ) * rayonTenu() ), a = borne( k, .0025, .012 );
		tourne.setFromAxisAngle( Y, dx * a ).multiply( new THREE.Quaternion().setFromAxisAngle( X, dy * a ) );
		vue.q.premultiply( tourne ).normalize(); but.q.copy( vue.q ); main.premultiply( tourne ).normalize(); repos = 0;
	}
	/** Déplace la caméra de dx, dy pixels, le cerveau sous les doigts. */
	function glisser( dx, dy ) { const e = echelle( w.copy( vue.r ).applyQuaternion( vue.q ).z ); w.set( -dx / e, dy / e, 0 ).applyQuaternion( vue.q.clone().invert() ); vue.r.add( w ).clampLength( 0, 4.6 ); but.r.copy( vue.r ); repos = 0; }
	/** Zoome vers ce que montre le pointeur : il reste sous lui. En reculant, on revient doucement au cerveau entier. */
	function zoomer( f, x, y ) {
		const loin = deLoin(), d = borne( but.d * f, PRES, loin * 1.5 ), R = but.r.clone().applyQuaternion( vue.q ); allure = 11; repos = 0;
		if ( d < but.d ) {
			const e = H / 2 / PENTE / but.d, P = new THREE.Vector3( R.x + ( x - L / 2 + decale.x ) / e, R.y - ( y - H / 2 + decale.y ) / e, R.z ); let mieux = 70;
			for ( const t of etiquettes ) { situer( t ); const q = Math.hypot( t.x - x, t.y - y ); if ( ! t.derriere && q < mieux && t.z > R.z - 2.5 ) { mieux = q; P.z = t.z; } }   // une boule sous le pointeur : on va jusqu'à sa profondeur
			R.lerp( P, 1 - d / but.d );
		} else R.multiplyScalar( 1 - borne( ( d - but.d ) / Math.max( .01, loin - but.d ), 0, 1 ) );
		but.r.copy( R.applyQuaternion( vue.q.clone().invert() ) ).clampLength( 0, 4.6 ); but.d = d;
		if ( choix && d > loin * .8 ) { const g = but.d; choisir( null ); but.d = g; allure = 11; }   // assez loin : on a quitté la zone, ses mots aussi
	}
	const ici = ( e ) => { const b = conteneur.getBoundingClientRect(); return [ e.clientX - b.left, e.clientY - b.top ]; };
	/** La boule sous le pointeur : de loin, seulement la boule centrale d'un métier ; dedans, aussi les fonctions du métier ouvert. Un nom vaut sa boule. */
	function sous( x, y, large = 14 ) {
		let mieux = null, d0 = large;
		for ( const t of etiquettes ) {
			if ( 'metier' !== t.genre && ! ( choix && 'fonction' === t.genre && t.m === choix.m ) ) continue;
			if ( t.vu && x > t.nx && x < t.nx + t.l && y > t.ny && y < t.ny + t.h ) return t;
			situer( t ); const d = Math.hypot( t.x - x, t.y - y ) - t.r; if ( ! t.derriere && d < d0 ) { d0 = d; mieux = t; }
		}
		return mieux;
	}
	surface.addEventListener( 'pointerdown', ( e ) => {
		surface.setPointerCapture( e.pointerId ); doigts.set( e.pointerId, ici( e ) ); elan.x = elan.y = 0; but.q.copy( vue.q );
		prise = { bouge: doigts.size > 1 ? 99 : 0, quand: e.timeStamp, deplace: 2 === e.button || 1 === e.button || e.shiftKey, ecart: 0, milieu: null };
	} );
	surface.addEventListener( 'contextmenu', ( e ) => e.preventDefault() );
	surface.addEventListener( 'pointermove', ( e ) => {
		const [ nx, ny ] = ici( e ); if ( ! prise || ! doigts.has( e.pointerId ) ) return;
		const [ x, y ] = doigts.get( e.pointerId ), dx = nx - x, dy = ny - y; doigts.set( e.pointerId, [ nx, ny ] );
		if ( 2 === doigts.size ) {   // deux doigts : ils pincent et déplacent à la fois
			const [ a, b ] = [ ...doigts.values() ], g = Math.hypot( a[ 0 ] - b[ 0 ], a[ 1 ] - b[ 1 ] ), mi = [ ( a[ 0 ] + b[ 0 ] ) / 2, ( a[ 1 ] + b[ 1 ] ) / 2 ];
			if ( prise.milieu ) { glisser( mi[ 0 ] - prise.milieu[ 0 ], mi[ 1 ] - prise.milieu[ 1 ] ); if ( g > 10 ) zoomer( prise.ecart / g, ...mi ); } prise.ecart = Math.max( 10, g ); prise.milieu = mi; prise.bouge = 99; return;
		}
		prise.bouge += Math.abs( dx ) + Math.abs( dy ); if ( prise.bouge < 5 ) return; surface.dataset.main = 'fermee';   // la main ne se montre que pendant le glissé
		if ( prise.deplace ) return glisser( dx, dy );
		rouler( dx, dy ); const dt = Math.max( 4, e.timeStamp - prise.quand ) / 1000, k = Math.min( 1, dt * 18 ); prise.quand = e.timeStamp; elan.x += ( dx / dt - elan.x ) * k; elan.y += ( dy / dt - elan.y ) * k;
	} );
	const lacher = ( e ) => {
		if ( ! doigts.delete( e.pointerId ) || ! prise ) return; const [ x, y ] = ici( e ); if ( doigts.size ) { prise.milieu = null; prise.quand = e.timeStamp; return; }
		if ( 'pointerup' === e.type && prise.bouge < 5 ) toucher( x, y ); if ( prise.deplace || e.timeStamp - prise.quand > 90 || calme ) elan.x = elan.y = 0;   // arrêtée avant de lâcher : pas d'élan
		prise = null; delete surface.dataset.main;
	};
	surface.addEventListener( 'pointerup', lacher ); surface.addEventListener( 'pointercancel', lacher );
	surface.addEventListener( 'wheel', ( e ) => { e.preventDefault(); if ( cinema ) filmer( false ); const pas = borne( e.deltaY * ( e.deltaMode ? 16 : 1 ), -90, 90 ); zoomer( Math.exp( pas * ( e.ctrlKey ? .012 : .0032 ) ), ...ici( e ) ); }, { passive: false } );
	function toucher( x, y ) {
		if ( cinema ) return filmer( false ); const t = sous( x, y, 24 );
		if ( t ) choisir( 'metier' === t.genre ? { m: t.m } : { m: t.m, f: t.f } ); else if ( choix ) choisir( choix.f == null ? null : { m: choix.m } );
	}

	/* ——— La boucle ——— */
	function tailler() {
		L = conteneur.clientWidth || 1; H = conteneur.clientHeight || 1; const dpr = Math.min( devicePixelRatio || 1, 2 ) * finesse;
		rendu.setPixelRatio( dpr ); rendu.setSize( L, H, false ); camera.aspect = L / H; camera.updateProjectionMatrix(); mesurer(); viser();
		for ( const f of Object.values( fonds ) ) f.material.uniforms.uRatio.value = L / H;
	}
	let finesse = 1, lentes = 0, avant = 0;
	function image( ms ) {
		if ( arrete ) return; dessin = requestAnimationFrame( image ); if ( document.hidden || ! conteneur.offsetParent && 'fixed' !== getComputedStyle( conteneur ).position ) { avant = 0; return; }
		const brut = avant ? ( ms - avant ) / 1000 : .016, dt = Math.min( .05, brut ); avant = ms;
		lentes = brut > .034 && brut < .5 ? lentes + 1 : Math.max( 0, lentes - .5 ); if ( lentes > 45 && finesse > .6 ) { finesse *= .82; lentes = 0; tailler(); }   // trop lent : moins de pixels, jamais moins de fluidité
		avancer( dt, ms / 1000 );
	}
	function avancer( dt, t ) {
		if ( suivante ) { presence = Math.max( 0, presence - dt * 1.9 ); if ( ! presence ) { version = suivante; suivante = null; heure = calme ? 9 : 0; decor(); tailler(); } }
		else { presence = Math.min( 1, presence + dt * ( calme ? 99 : 3 ) ); heure += dt; }
		if ( cinema && t > prochaine ) { prochaine = t + ( plan < 0 ? 1.5 : 6.5 ); if ( plan >= 0 ) choisir( plan % 9 === 8 ? null : { m: plan % 9 }, true ); plan++; }   // il suit le cycle, métier après métier
		const vif = 'hardcore' === version ? 1 : 0, k = 1 - Math.exp( -dt * allure ), lent = 1 - Math.exp( -dt * 4 ), A = anneaux.communs, B = corps.uniforms, e = doux( 0, 1, presence );
		// L'élan du geste, puis, de loin et au repos, une rotation très lente
		if ( ! prise && Math.hypot( elan.x, elan.y ) > 3 ) { rouler( elan.x * dt, elan.y * dt ); const f = Math.exp( -dt * 2.7 ); elan.x *= f; elan.y *= f; }
		else if ( ! prise ) { repos += dt; if ( ! choix && ! calme && repos > 1.2 && but.d > deLoin() * .7 ) { tourne.setFromAxisAngle( Y, dt * ( cinema ? .14 : .07 ) * doux( 1.2, 3, repos ) ); vue.q.premultiply( tourne ); but.q.copy( vue.q ); } }
		if ( vue.q.angleTo( but.q ) > .0005 ) { const avant = vue.q.clone().invert(); vue.q.slerp( but.q, k ); main.premultiply( tourne.copy( vue.q ).multiply( avant ) ).normalize(); }
		if ( repos > 1.2 ) main.slerp( new THREE.Quaternion(), 1 - Math.exp( -dt * .5 ) );   // au repos, les anneaux retrouvent doucement leur meilleur profil
		vue.r.lerp( but.r, k ); vue.d *= Math.exp( Math.log( but.d / vue.d ) * k );
		if ( choix && ! arrivee && vue.q.angleTo( but.q ) < .04 && vue.r.distanceTo( but.r ) < .06 && Math.abs( Math.log( vue.d / but.d ) ) < .04 ) arrivee = true;
		corps.groupe.quaternion.copy( vue.q ); corps.groupe.updateMatrixWorld();
		decale.x += ( marge.droite / 2 - decale.x ) * lent; decale.y += ( ( marge.bas ? marge.bas - 30 : cinema ? 0 : 34 ) / 2 - decale.y ) * lent;
		const R = w.copy( vue.r ).applyQuaternion( vue.q ); camera.position.set( R.x, R.y, R.z + vue.d ); camera.setViewOffset( L, H, decale.x, decale.y, L, H ); camera.updateMatrixWorld();
		// Les anneaux d'abord, puis les neurones ; en partant, tout s'éteint
		const trace = doux( .1, 1.7, heure ), croissance = doux( .9, vif ? 4.2 : 3.2, heure );
		coeur += ( ( choix ? 0 : doux( .4, .75, vue.d / deLoin() ) ) - coeur ) * lent; metiers.forEach( ( _, i ) => { pale[ i ] += ( ( ! choix || choix.m === i ? 1 : .12 ) - pale[ i ] ) * lent; B.uPale.value[ i ] = pale[ i ]; } );
		A.uVif.value = B.uVif.value = vif; A.uTrace.value = trace; A.uForce.value = e; B.uPousse.value = croissance * 1.1; B.uForce.value = e; B.uCoeur.value = coeur; B.uTete.value = camera.position.z; B.uAxe.value.set( -camera.position.x, -camera.position.y );
		anneaux.tourner( calme ? 0 : t, main, camera.position ); corps.avancer( croissance > .98 ? dt : 0, t );
		for ( const n in fonds ) { const U = fonds[ n ].material.uniforms; fonds[ n ].visible = n === version; U.uTemps.value = t; U.uForce.value = e; U.uTour.value = main.y; }
		rendu.render( scene, camera );
		placerNoms();
	}
	const decor = () => { conteneur.dataset.version = version; };
	const guetteur = new ResizeObserver( tailler ); guetteur.observe( conteneur ); decor(); tailler(); vue.d = deLoin() * 1.45; if ( calme ) { presence = 1; heure = 9; }
	document.fonts?.ready.then( mesurer ); dessin = requestAnimationFrame( image );

	return {
		choisir, passer, travailler: corps.travailler, cinema: ( oui = ! cinema ) => filmer( oui ), rejouer: () => { heure = 0; },
		/** La place prise par le panneau : la scène se recentre dans ce qui reste. */
		marger: ( m ) => { const n = { droite: 0, bas: 0, ...m }; if ( n.droite === marge.droite && n.bas === marge.bas ) return; Object.assign( marge, n ); if ( choix ) viser(); },
		etat: () => ( { version: suivante ?? version, choix, cinema } ), avancer,
		detruire: () => { arrete = true; cancelAnimationFrame( dessin ); guetteur.disconnect(); rendu.dispose(); conteneur.replaceChildren(); },
	};
}
