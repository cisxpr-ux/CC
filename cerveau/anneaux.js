/**
 * Le centre : trois anneaux l'un dans l'autre, qui tournent comme une planète sans jamais se toucher.
 * Chacun est une bande taillée dans sa propre couche de sphère (COUCHES) : aucune rotation ne peut l'en faire sortir, ils ne se touchent donc jamais.
 * Leur matière est du métal poli, éclairé comme en studio (des panneaux de lumière), et chaque anneau reflète vraiment les deux autres : le rayon est suivi dans le shader.
 */
import * as THREE from 'three';
import { COUCHES } from './couches.js';

const TOUR = 320, N = COUCHES.length;

function geometrieAnneau( { ri, ro, phi } ) {
	// Le profil : un rectangle aux coins ronds, courbé sur la sphère, avec une gorge au milieu de la face du dehors
	const rm = ( ri + ro ) / 2, h = rm * phi, e = ( ro - ri ) / 2, c = .034, profil = [];
	const coin = ( sx, sy, a0 ) => { for ( let i = 0; i <= 9; i++ ) { const a = a0 + i / 9 * Math.PI / 2; profil.push( [ sx * ( e - c ) + c * Math.cos( a ), sy * ( h - c ) + c * Math.sin( a ) ] ); } };
	coin( 1, -1, -Math.PI / 2 );
	for ( let i = 1; i < 60; i++ ) { const y = -( h - c ) + i / 60 * 2 * ( h - c ), g = THREE.MathUtils.smoothstep( Math.abs( y ), .013, .021 ); profil.push( [ e - .02 * ( 1 - g ), y ] ); }
	coin( 1, 1, 0 ); for ( let i = 1; i < 8; i++ ) profil.push( [ ( e - c ) * ( 1 - i / 4 ), h ] );
	coin( -1, 1, Math.PI / 2 ); for ( let i = 1; i < 24; i++ ) profil.push( [ -e, ( h - c ) * ( 1 - i / 12 ) ] );
	coin( -1, -1, Math.PI ); for ( let i = 1; i < 8; i++ ) profil.push( [ -( e - c ) * ( 1 - i / 4 ), -h ] );
	const pos = [], infos = [], index = [], P = profil.length;
	for ( let i = 0; i <= TOUR; i++ ) { const a = i / TOUR * Math.PI * 2; for ( const [ x, y ] of profil ) { const r = rm + x, f = y / rm; pos.push( r * Math.cos( f ) * Math.cos( a ), r * Math.sin( f ), r * Math.cos( f ) * Math.sin( a ) ); infos.push( i / TOUR, y, x / e ); } }
	for ( let i = 0; i < TOUR; i++ ) for ( let j = 0; j < P; j++ ) { const a = i * P + j, b = i * P + ( j + 1 ) % P; index.push( a, b, a + P, b, b + P, a + P ); }
	const g = new THREE.BufferGeometry(); g.setAttribute( 'position', new THREE.Float32BufferAttribute( pos, 3 ) ); g.setAttribute( 'infos', new THREE.Float32BufferAttribute( infos, 3 ) ); g.setIndex( index ); g.computeVertexNormals();
	const n = g.attributes.normal; for ( let j = 0; j < P; j++ ) n.setXYZ( TOUR * P + j, n.getX( j ), n.getY( j ), n.getZ( j ) );   // la couture : même normale des deux côtés
	return g;
}

/** Le studio de lumière, partagé avec les chefs, les colliers et les bourgeons des arbres. */
export const STUDIO = `
uniform float uVif, uTemps;
vec3 teinte( float i ){ return i < .5 ? vec3( .98, .8, .76 ) : i < 1.5 ? vec3( .97, .34, .66 ) : vec3( .47, .27, .98 ); }
vec3 irise( vec3 f0, float co ){ return f0 * ( 1. + .2 * cos( 6.2832 * ( co * 1.15 + vec3( 0., .33, .62 ) ) ) ); }
float panneau( vec2 q, vec2 c, vec2 t, float f ){ vec2 d = abs( q - c ) - t; return ( 1. - smoothstep( -f, f, d.x ) ) * ( 1. - smoothstep( -f, f, d.y ) ); }
/* Le studio : ce que voit un reflet qui part dans la direction d ; f, le flou du métal */
vec3 studio( vec3 d, float f ){
	vec3 c = mix( vec3( .012, .006, .04 ), vec3( .11, .05, .3 ), smoothstep( -1., 1., d.y ) ) + vec3( .1, .05, .34 ) * ( 1. - uVif ) * ( .6 + .4 * d.y );
	c += vec3( .5, .06, .34 ) * exp( -pow( ( d.y + .12 ) * 4., 2. ) ) * ( .5 + .5 * d.x );
	if( d.y > .02 ){ vec2 q = d.xz / d.y; c += vec3( 1., .96, .93 ) * 3.4 * panneau( q, vec2( -.35, .35 ), vec2( 1.15, .55 ), .1 + f ) * ( .75 + .25 * smoothstep( 1., -1., q.x ) ); }
	if( d.x > .02 ){ vec2 q = d.yz / d.x; c += vec3( 1., .36, .68 ) * 2.6 * panneau( q, vec2( .1, .35 ), vec2( 1.3, .26 ), .07 + f ); }
	if( d.x < -.02 ){ vec2 q = d.yz / -d.x; c += vec3( .36, .34, 1. ) * 2.7 * panneau( q, vec2( 0., .1 ), vec2( 1.5, .34 ), .09 + f ); }
	if( d.z > .02 ){ vec2 q = d.xy / d.z; c += vec3( 1., .93, .9 ) * 1.25 * panneau( q, vec2( -.75, .75 ), vec2( .34, .62 ), .08 + f ); c += vec3( .75, .6, 1. ) * .5 * panneau( q, vec2( 1.1, -.3 ), vec2( .2, .9 ), .1 + f ); }
	if( d.y < -.05 ){ vec2 q = d.xz / -d.y; c += vec3( .4, .12, .8 ) * .55 * exp( -dot( q, q ) * .5 ); }
	return c; }
`;
const SUIVRE = `uniform mat3 uM[ ${ N } ]; uniform vec4 uC[ ${ N } ]; uniform vec3 uOeil;
/* Le rayon qui part de o vers d rencontre-t-il un anneau ? Rend la distance, la normale et l'anneau. */
float suivre( vec3 o, vec3 d, out vec3 n, out float qui ){
	float mieux = 99.; n = vec3( 0. ); qui = -1.; float b = dot( o, d ), oo = dot( o, o );
	for( int i = 0; i < ${ N }; i++ ){
		vec3 a = uM[ i ][ 1 ]; vec4 c = uC[ i ]; float oa = dot( o, a ), da = dot( d, a );
		for( int k = 0; k < 2; k++ ){ float r = k == 0 ? c.x : c.y, D = b * b - oo + r * r; if( D < 0. ) continue; D = sqrt( D );
			for( int s = 0; s < 2; s++ ){ float t = s == 0 ? -b - D : -b + D; if( t > .02 && t < mieux && abs( oa + da * t ) < c.z ){ mieux = t; n = ( o + d * t ) / r * ( k == 0 ? -1. : 1. ); qui = float( i ); } } }
		for( int s = 0; s < 2; s++ ){ float h = s == 0 ? c.z : -c.z, t = ( h - oa ) / da; if( t > .02 && t < mieux ){ float r = length( o + d * t ); if( r > c.x && r < c.y ){ mieux = t; n = a * sign( h ); qui = float( i ); } } }
	}
	return mieux; }
vec3 refleter( vec3 p, vec3 n, vec3 v, float f ){
	vec3 r = reflect( -v, n ), m; float q, t = suivre( p + n * .004, r, m, q );
	if( q < -.5 ) return studio( r, f );
	vec3 r2 = reflect( r, m ); if( dot( r, m ) > 0. ) r2 = r;
	float co = max( dot( -r, m ), 0. ); vec3 f2 = irise( teinte( q ), co );
	return f2 * studio( r2, .22 + f ) * .82 * mix( .55, 1., smoothstep( .0, .35, t ) ); }
`;

/** uVif : 1 dans le noir de la version hardcore. */
export function monterAnneaux() {
	const groupe = new THREE.Group(), M = COUCHES.map( () => new THREE.Matrix3() ), Y = new THREE.Vector3( 0, 1, 0 ), A = new THREE.Vector3(), q = new THREE.Quaternion(), m4 = new THREE.Matrix4();
	const communs = { uM: { value: M }, uC: { value: COUCHES.map( ( c ) => new THREE.Vector4( c.ri, c.ro, Math.sin( c.phi ) * ( c.ri + c.ro ) / 2, 0 ) ) }, uOeil: { value: new THREE.Vector3( 0, 0, 9 ) }, uVif: { value: 0 }, uTemps: { value: 0 }, uForce: { value: 1 }, uTrace: { value: 1 } };
	const formes = COUCHES.map( geometrieAnneau );
	formes.forEach( ( g, i ) => {
		const o = new THREE.Mesh( g, new THREE.ShaderMaterial( { uniforms: { ...communs, uI: { value: i } }, transparent: true,
			vertexShader: `attribute vec3 infos; uniform mat3 uM[ ${ N } ]; uniform float uI; varying vec3 vP, vN, vI;
				void main(){ mat3 m = uM[ int( uI + .5 ) ]; vP = m * position; vN = m * normal; vI = infos; gl_Position = projectionMatrix * modelViewMatrix * vec4( vP, 1. ); }`,
			fragmentShader: `${ STUDIO }${ SUIVRE } uniform float uI, uForce, uTrace; varying vec3 vP, vN, vI;
				void main(){
					float reste = uTrace * 1.25 - uI * .1 - vI.x; if( reste < 0. ) discard;   // à l'arrivée, chaque anneau se dessine
					vec3 n = normalize( vN ), v = normalize( uOeil - vP ), a = uM[ int( uI + .5 ) ][ 1 ]; if( dot( n, v ) < 0. ) n = normalize( n - 1.02 * dot( n, v ) * v );
					float gorge = vI.z > .5 ? 1. - smoothstep( .012, .019, abs( vI.y ) ) : 0., tranche = smoothstep( .8, .96, abs( dot( n, a ) ) );
					float brosse = sin( length( vP ) * 900. ) * .5 + .5;   // la tranche est brossée en cercles fins, comme une pièce d'horlogerie
					float co = max( dot( n, v ), 0. ), f = .02 + tranche * .16; vec3 f0 = irise( teinte( uI ), co ), F = f0 + ( 1. - f0 ) * pow( 1. - co, 5. );
					vec3 dx = dFdx( n ) * .33, dy = dFdy( n ) * .33;
					vec3 c = ( refleter( vP, normalize( n + dx + dy ), v, f ) + refleter( vP, normalize( n - dx - dy ), v, f ) ) * .5 * F;   // deux rayons par pixel : des reflets sans escalier
					c *= 1. - tranche * .12 * brosse; c += F * vec3( .03, .012, .07 );
					vec3 filet = mix( teinte( uI ), vec3( 1. ), .55 ) * ( .34 + .5 * max( dot( n, normalize( vec3( -.4, .8, .5 ) ) ), 0. ) );   // la gorge : un filet de matière claire, mate
					c = mix( c, filet, gorge * .85 ); c = pow( 1. - exp( -c * 1.25 ), vec3( .74 ) );
					gl_FragColor = vec4( c, uForce ); }` } ) );
		o.frustumCulled = false; groupe.add( o );
	} );
	return {
		groupe, communs, M,
		/** `main` : la rotation du geste, la même que celle du cerveau ; les anneaux la suivent en entier, par-dessus leur danse. Au repos, la vue la défait doucement : on ne les laisse pas de profil. */
		tourner( t, main, oeil ) {
			COUCHES.forEach( ( c, i ) => { const a = c.part + t * c.vit, b = c.incline + c.balance * Math.sin( t * .43 + i * 2.1 ); q.setFromUnitVectors( Y, A.set( Math.cos( a ) * Math.sin( b ), Math.sin( a ) * Math.sin( b ), Math.cos( b ) ) ).premultiply( main ); M[ i ].setFromMatrix4( m4.makeRotationFromQuaternion( q ) ); } );
			communs.uTemps.value = t; communs.uOeil.value.copy( oeil ).divideScalar( groupe.scale.x );
		},
	};
}
