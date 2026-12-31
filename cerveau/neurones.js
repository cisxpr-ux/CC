/**
 * Les neurones du cerveau, en matière (neurones.json, que neurones.mjs fait pousser) : le chef, ses fonctions, leurs tâches.
 * Une seule pièce : chaque branche s'évase dans sa boule, et sa surface y prend la courbure de la boule ; on ne voit aucune jointure.
 * Du volume poli, éclairé par le studio des anneaux ; aucune lueur (Clément, 31/12/2026, 3 H 40 : « je veux pas de luminescence […] une belle matière »).
 * Un agent au travail se voit dans la matière : un renflement part du chef, avance dans la branche, et la tâche change de matière le temps du travail : or sur la porcelaine, ivoire dans le noir.
 */
import * as THREE from 'three';
import { STUDIO } from './anneaux.js';
import { largeur } from './mesures.js';

const V = THREE.Vector3, C = ( h ) => new THREE.Color( h ), MAX = 12;
/** La teinte d'un métier en laque : celle du catalogue, dense ; les gris deviennent un acier bleuté. */
const laque = ( hex ) => { const c = C( hex ), t = c.getHSL( {} ); return t.s < .2 ? C( '#8f9ad6' ) : c.setHSL( t.h, Math.min( .92, t.s * 1.1 ), .5 ); };
const COTES = { fonction: 12, tache: 8, fin: 5 };
const COMMUN = `uniform sampler2D uTravail; uniform float uPale[ ${ MAX } ], uCoeur, uTete, uPousse; uniform vec2 uAxe;
	vec4 travail( float i ){ return i < -.5 ? vec4( 0. ) : texelFetch( uTravail, ivec2( int( i + .5 ), 0 ), 0 ); }
	/* devant les anneaux, tout s'efface */
	float voir( vec3 p, float m ){ return uPale[ int( m + .5 ) ] * ( 1. - uCoeur * .95 * smoothstep( -.1, .5, p.z + uTete ) * ( 1. - smoothstep( 1.1, 1.5, length( p.xy - uAxe ) ) ) ); }`;
/* La matière : un métal laqué dans le noir, une porcelaine nacrée sur le violet ; or ou ivoire là où l'on travaille. f : le flou du reflet, plus large sur un fil fin */
const MATIERE = `vec3 matiere( vec3 n, vec3 v, vec3 teint, float f, float dort, float fin, float or, float loin ){
	float co = max( dot( n, v ), 0. ), d = dot( n, normalize( vec3( -.4, .85, .5 ) ) ) * .5 + .5; vec3 r = studio( reflect( -v, n ), f );
	vec3 dore = mix( vec3( 1., .74, .3 ), vec3( 1., .95, .86 ), uVif ), base = mix( mix( teint, vec3( 1. ), .06 ), vec3( .2, .19, .26 ) + teint * .12, dort * .85 ), nacre = mix( mix( vec3( .96, .93, 1. ), vec3( .74, .66, .98 ), fin ), vec3( .45, .35, .8 ), dort );
	vec3 mb = mix( base, dore, or ), F = irise( mb, co * .8 ) + ( 1. - mb ) * pow( 1. - co, 5. ) * .8;
	vec3 metal = r * F * .95 + mb * ( .05 + .3 * d * d );
	vec3 mn = mix( nacre, dore * vec3( 1., .98, .9 ), or ), porcelaine = mn * ( .34 + .62 * d ) + r * ( .1 + .5 * pow( 1. - co, 4. ) ) * mix( vec3( 1. ), dore, or ) + mix( vec3( .1, .02, .16 ), vec3( 0. ), or ) * ( 1. - d );
	vec3 c = mix( porcelaine * 1.75, metal * ( 1.5 + .5 * or ), uVif ); c = pow( 1. - exp( -c * 1.25 ), vec3( .8 ) );
	return mix( c, c * mix( .62, .42, uVif ), loin ); }`;

export function monterNeurones( metiers, donnees ) {
	const groupe = new THREE.Group(), { boules, branches } = donnees, couleurs = metiers.map( ( m ) => laque( m.couleur ) ), n = branches.length + metiers.length;
	const etat = new Float32Array( n * 4 ), carte = new THREE.DataTexture( etat, n, 1, THREE.RGBAFormat, THREE.FloatType );
	const uniforms = { uTemps: { value: 0 }, uPousse: { value: 1 }, uForce: { value: 1 }, uTravail: { value: carte }, uPale: { value: new Array( MAX ).fill( 1 ) }, uCoeur: { value: 1 }, uTete: { value: 9 }, uAxe: { value: new THREE.Vector2() }, uVif: { value: 0 } };
	const lire = ( a, i = 0 ) => new V( a[ i ], a[ i + 1 ], a[ i + 2 ] ), prete = ( b ) => metiers[ b.m ].fonctions[ b.f ]?.pretes[ b.n ] ?? true;
	boules.forEach( ( b ) => { b.v = lire( b.p ); } );
	const vers = new Map( branches.map( ( b, i ) => [ b.vers, i ] ).filter( ( [ v ] ) => v >= 0 ) );   // la branche qui mène à chaque boule

	/* Les branches : des tubes dont le rayon s'ouvre vers leurs boules. Le trajet d'un agent : 0 au chef, .5 à la fonction, 1 à la tâche */
	const pos = [], nor = [], cen = [], inf = [], suite = [], ind = [], t = new V(), u = new V(), w = new V(), q = new V(), e = new V(), nb = new V();
	branches.forEach( ( b, i ) => {
		const pts = []; for ( let k = 0; k < b.p.length; k += 3 ) pts.push( lire( b.p, k ) );
		const p = new THREE.CatmullRomCurve3( pts ).getPoints( ( pts.length - 1 ) * 2 ), N = p.length - 1, A = b.sur == null ? boules[ b.de ] : null, B = b.vers >= 0 ? boules[ b.vers ] : null, K = COTES[ b.genre ], base = pos.length / 3, dort = prete( b ) ? 0 : 1, fin = 'fin' === b.genre ? 1 : 0;
		// L'évasement : le rayon grandit en approchant de la boule, jusqu'à l'épouser ; pli, combien la surface suit déjà la boule
		const evase = ( x, o, k ) => { if ( ! o ) return [ 0, 0 ]; const d = x.distanceTo( o.v ) / o.R; return [ o.R * k * Math.exp( - Math.max( 0, d - .7 ) * 2.4 ), 1 - THREE.MathUtils.smoothstep( d, .86, 1.75 ) ]; };
		const de = 'fonction' === b.genre ? [ 0, .5 ] : 'tache' === b.genre ? [ .5, 1 ] : [ 1, 1 ], age = 'fonction' === b.genre ? [ .1, .42 ] : 'tache' === b.genre ? [ .42, .8 ] : b.f == null ? [ .1, .5 ] : b.n == null ? [ .45, .7 ] : [ .8, 1 ];
		const suivi = 'fin' !== b.genre ? i : b.n != null ? vers.get( b.de ) : -1; u.set( .31, .87, -.39 );
		for ( let k = 0; k <= N; k++ ) {
			const s = k / N, [ ra, fa ] = evase( p[ k ], A, fin ? ( b.gros ? .3 : .34 ) : .62 ), [ rb, fb ] = evase( p[ k ], B, .72 ), R = largeur( b, s ) + ra + rb, o = fa > fb ? A : B, f = Math.max( fa, fb );
			t.subVectors( p[ Math.min( N, k + 1 ) ], p[ Math.max( 0, k - 1 ) ] ).normalize(); u.addScaledVector( t, -u.dot( t ) ).normalize(); w.crossVectors( t, u );
			for ( let c = 0; c < K; c++ ) {
				const g = c / K * Math.PI * 2; e.copy( u ).multiplyScalar( Math.cos( g ) ).addScaledVector( w, Math.sin( g ) ); q.copy( p[ k ] ).addScaledVector( e, R ); nb.copy( e );
				if ( o && f > 0 ) nb.lerp( q.clone().sub( o.v ).normalize(), f ).normalize();
				pos.push( q.x, q.y, q.z ); nor.push( nb.x, nb.y, nb.z ); cen.push( p[ k ].x, p[ k ].y, p[ k ].z ); inf.push( de[ 0 ] + ( de[ 1 ] - de[ 0 ] ) * s, age[ 0 ] + ( age[ 1 ] - age[ 0 ] ) * s, suivi, b.m ); suite.push( dort, fin * ( 1 - f ), f, fin );
				if ( k < N ) { const x = base + k * K + c, y = base + k * K + ( c + 1 ) % K; ind.push( x, y, x + K, y, y + K, x + K ); }
			}
		}
	} );
	const gb = new THREE.BufferGeometry(); for ( const [ nom, l, k ] of [ [ 'position', pos, 3 ], [ 'normal', nor, 3 ], [ 'aC', cen, 3 ], [ 'aI', inf, 4 ], [ 'aS', suite, 4 ] ] ) gb.setAttribute( nom, new THREE.Float32BufferAttribute( l, k ) ); gb.setIndex( ind );
	const teintes = { uC: { value: couleurs } }, Nm = metiers.length, FS = `${ STUDIO } ${ MATIERE } uniform float uForce, uTete; varying vec3 vN, vV, vC; varying vec4 vI; varying float vO; `;
	const tubes = new THREE.Mesh( gb, new THREE.ShaderMaterial( { uniforms: { ...uniforms, ...teintes }, transparent: true,
		vertexShader: `attribute vec3 aC; attribute vec4 aI, aS; uniform vec3 uC[ ${ Nm } ]; ${ COMMUN } varying vec3 vN, vV, vC; varying vec4 vI; varying float vO, vG;
			void main(){ vec4 w = travail( aI.z ); float d = aI.x - w.y, renfle = aS.w > .5 ? 0. : exp( -d * d * 1100. ) * w.x * ( 1. - aS.z ), dore = aS.w > .5 ? w.z : w.x * smoothstep( .02, -.03, d ) * smoothstep( .02, .1, aI.x );
				vec4 p = modelViewMatrix * vec4( mix( aC, position, 1. + renfle * 1.25 ), 1. ); vN = normalMatrix * normal; vV = -p.xyz; vC = uC[ int( aI.w + .5 ) ]; vI = vec4( aS.x, aS.y, dore, aS.z ); vG = uPousse - aI.y; vO = voir( p.xyz, aI.w ); gl_Position = projectionMatrix * p; }`,
		fragmentShader: `varying float vG; ${ FS } void main(){ if( vG < 0. || vO * uForce < .015 ) discard; vec3 n = normalize( vN ), v = normalize( vV ); gl_FragColor = vec4( matiere( n, v, vC, mix( .4, .13, vI.w ), vI.x, vI.y, vI.z, smoothstep( .5, 4.5, vV.z - uTete ) ), vO * uForce ); }` } ) );

	/* Les boules : la même matière */
	const gs = new THREE.SphereGeometry( 1, 40, 28 ), rondes = new THREE.InstancedMesh( gs, new THREE.ShaderMaterial( { uniforms: { ...uniforms, ...teintes }, transparent: true,
		vertexShader: `attribute vec4 aE; uniform vec3 uC[ ${ Nm } ]; ${ COMMUN } varying vec3 vN, vV, vC; varying vec4 vI; varying float vO;
			void main(){ float ne = smoothstep( aE.z, aE.z + .08, uPousse ), or = travail( aE.y ).z; vec4 p = modelViewMatrix * instanceMatrix * vec4( position * ne * ( 1. + or * .16 ), 1. ); vN = normalMatrix * normal; vV = -p.xyz; vC = uC[ int( aE.x + .5 ) ]; vI = vec4( aE.w, 0., or, 1. ); vO = ne * voir( p.xyz, aE.x ); gl_Position = projectionMatrix * p; }`,
		fragmentShader: `${ FS } void main(){ if( vO * uForce < .015 ) discard; vec3 n = normalize( vN ), v = normalize( vV ); gl_FragColor = vec4( matiere( n, v, vC, .05, vI.x, 0., vI.z, smoothstep( .5, 4.5, vV.z - uTete ) ), vO * uForce ); }` } ), boules.length );
	const E = new Float32Array( boules.length * 4 ); boules.forEach( ( b, i ) => { rondes.setMatrixAt( i, new THREE.Matrix4().makeScale( b.R, b.R, b.R ).setPosition( b.v ) ); E.set( [ b.m, 'chef' === b.genre ? branches.length + b.m : vers.get( i ), 'chef' === b.genre ? 0 : 'fonction' === b.genre ? .38 : .74, 'tache' === b.genre && ! prete( b ) ? 1 : 0 ], i * 4 ); } );
	gs.setAttribute( 'aE', new THREE.InstancedBufferAttribute( E, 4 ) ); for ( const o of [ tubes, rondes ] ) { o.frustumCulled = false; o.renderOrder = 1; groupe.add( o ); }

	/* ——— Les agents au travail ——— */
	const taches = boules.map( ( b, i ) => ( { ...b, i } ) ).filter( ( b ) => 'tache' === b.genre ).map( ( b ) => { const f = metiers[ b.m ].fonctions[ b.f ], brin = vers.get( b.i ); return { ...b, id: f.ids[ b.n ], nom: f.noms[ b.n ], prete: f.pretes[ b.n ], p: b.v, ta: b.R, brin, tige: vers.get( branches[ brin ].de ) }; } );
	const agents = new Map(), ALLER = 1.7, RETOUR = 1.5, S = ( x ) => { x = Math.min( 1, Math.max( 0, x ) ); return x * x * ( 3 - 2 * x ); }, chaleur = new Float32Array( n );
	return {
		groupe, uniforms, taches,
		chefs: boules.filter( ( b ) => 'chef' === b.genre ).map( ( b ) => ( { m: b.m, p: b.v, d: b.v.clone().normalize(), ta: b.R * 1.15 } ) ),
		fonctions: boules.filter( ( b ) => 'fonction' === b.genre ).map( ( b ) => ( { m: b.m, f: b.f, p: b.v, ta: b.R * 1.15 } ) ),
		/** Ceux qui travaillent maintenant : [ id de tâche ]. Un nouveau part de son chef ; un qui a fini y revient. */
		travailler( ids ) {
			const veut = new Set( ids ); for ( const [ t, a ] of agents ) if ( ! veut.has( t.id ) && a.fin == null ) a.fin = Math.max( a.t, ALLER );
			for ( const t of taches ) if ( veut.has( t.id ) && ( ! agents.has( t ) || agents.get( t ).fin != null ) ) agents.set( t, { t: 0, fin: null } );
		},
		avancer( dt, temps ) {
			etat.fill( 0 ); const but = new Float32Array( n );
			for ( const [ t, a ] of agents ) {
				a.t += dt; const retour = a.fin != null && a.t > a.fin, k = retour ? ( a.t - a.fin ) / RETOUR : 0; if ( k >= 1 ) { agents.delete( t ); continue; }
				const tete = retour ? 1 - S( k ) : S( a.t / ALLER ), la = tete > .985, force = ( retour ? 1 - k * .35 : Math.min( 1, a.t * 4 ) ) * ( la ? .8 + .2 * Math.sin( temps * 2.6 + t.i ) : 1 ), bouge = la ? 0 : 1;
				etat.set( [ force, tete, 0, 0 ], t.brin * 4 ); if ( ( etat[ t.tige * 4 + 3 ] || 0 ) <= bouge ) etat.set( [ force, tete, 0, bouge + .001 ], t.tige * 4 );   // une fonction partagée montre d'abord celui qui passe
				if ( la ) but[ t.brin ] = force; if ( tete > .45 ) but[ t.tige ] = Math.max( but[ t.tige ], force * .8 );
			}
			for ( let i = 0; i < n; i++ ) { chaleur[ i ] += ( but[ i ] - chaleur[ i ] ) * Math.min( 1, dt * 5 ); etat[ i * 4 + 2 ] = chaleur[ i ]; }
			carte.needsUpdate = true; uniforms.uTemps.value = temps;
		},
	};
}
