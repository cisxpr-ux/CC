/** Les deux fonds : indigo et magenta (simple), noir et nuage calme (hardcore). Aucun point : rien n'y brille. */
import * as THREE from 'three';

/** Un fond plein écran, derrière tout. `couleur` : le corps d'une fonction GLSL vec3 fond( vec2 uv, float t ). */
export function faireFond( glsl ) {
	const m = new THREE.ShaderMaterial( { uniforms: { uTemps: { value: 0 }, uForce: { value: 1 }, uRatio: { value: 1 }, uTour: { value: 0 } }, depthTest: false, depthWrite: false,
		vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4( position.xy, 1., 1. ); }',
		fragmentShader: `uniform float uTemps, uForce, uRatio, uTour; varying vec2 vU;
			float hh( vec2 p ){ return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
			float bruit( vec2 p ){ vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3. - 2. * f ); return mix( mix( hh( i ), hh( i + vec2( 1., 0. ) ), f.x ), mix( hh( i + vec2( 0., 1. ) ), hh( i + 1. ), f.x ), f.y ); }
			float nuage( vec2 p ){ float s = 0., a = .5; for( int i = 0; i < 5; i++ ){ s += a * bruit( p ); p = mat2( 1.6, 1.2, -1.2, 1.6 ) * p; a *= .5; } return s; }
			${ glsl }
			void main(){ vec3 c = fond( vU, uTemps ) * uForce; gl_FragColor = vec4( c + ( hh( gl_FragCoord.xy ) - .5 ) / 160., 1. ); }` } );
	const o = new THREE.Mesh( new THREE.PlaneGeometry( 2, 2 ), m ); o.frustumCulled = false; o.renderOrder = -10; return o;
}

export const fondSimple = () => faireFond( `vec3 fond( vec2 u, float t ){
	float x = u.x + ( nuage( u * 1.4 + t * .02 ) - .5 ) * .3; vec3 c = mix( vec3( .2, .11, .66 ), vec3( .32, .14, .74 ), smoothstep( .1, .5, x ) );
	c = mix( c, vec3( .5, .08, .58 ), smoothstep( .48, .8, x ) ); c = mix( c, vec3( .64, .07, .4 ), smoothstep( .66, 1.1, x + ( u.y - .5 ) * .5 ) );
	return c * mix( .55, 1., smoothstep( -.15, .55, u.y ) ); }` );
export const fondHardcore = () => faireFond( `vec3 fond( vec2 u, float t ){ vec2 p = ( u - .5 ) * vec2( uRatio, 1. ) * 1.7; p.x += uTour * .22;
	float n = nuage( p * 1.1 + vec2( t * .012, 3. ) ), k = nuage( p * 1.9 - vec2( 5., t * .016 ) + n * 1.4 ), v = smoothstep( .4, .95, n * .62 + k * .5 );
	vec3 c = mix( vec3( .05, .04, .26 ), vec3( .3, .04, .42 ), smoothstep( .35, .7, k ) );
	return vec3( .007, .006, .013 ) + c * v * .85 * smoothstep( 1.5, .1, length( p ) ); }` );
