/**
 * Ce que toutes les matières partagent : les couleurs (les jetons --cis-sea et --cis-sea-clair, ou --cis-principal et --cis-accent), la voix simulée selon l'état, et
 * le peintre d'une matière écrite en nuanceur plein cadre.
 */
import { CONTOUR } from './forme.js';

const racine = document.documentElement;

/** Une couleur de CIS en [r, v, b], de 0 à 1 : écrite « #6e40c9 », ou « rgb(110, 64, 201) » quand le jeton est une couleur déclarée (@property). */
export const jeton = (nom) => { const h = getComputedStyle(racine).getPropertyValue(nom).trim(); return h[0] === '#' ? [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) : h.match(/[\d.]+/g).slice(0, 3).map((v) => v / 255); };
/** Les deux couleurs d'une matière : celles de SEA quand la page les donne (l'OSP, dont l'accent peut changer), sinon l'accent de la page. */
const couleurs = () => { const sea = getComputedStyle(racine).getPropertyValue('--cis-sea').trim(); return { principal: jeton(sea ? '--cis-sea' : '--cis-principal'), accent: jeton(sea ? '--cis-sea-clair' : '--cis-accent') }; };
export const css = (c, a = 1) => `rgba(${c.map((v) => Math.round(v * 255)).join(',')},${a})`;
export const meler = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const vers = (a, b, t) => a + (b - a) * t;

/** Le volume d'une voix, de 0 à 1 : des syllabes quand elle parle ou écoute, un souffle quand elle réfléchit. */
export function voix(etat, t) {
	const syllabes = Math.abs(Math.sin(t * 5.3) * Math.sin(t * 2.1 + 1) + .35 * Math.sin(t * 11.7));
	return { ecoute: .12 + .3 * syllabes, reflechit: .12 + .05 * Math.sin(t * 2), repond: .3 + .65 * syllabes }[etat];
}

/** Ajuste une toile à sa taille à l'écran ; rend son côté en pixels réels. */
export function ajuster(toile) {
	const cote = Math.max(16, Math.round(toile.clientWidth * Math.min(devicePixelRatio || 1, 2)));
	if (toile.width !== cote) toile.width = toile.height = cote;
	return cote;
}

/**
 * Une matière en nuanceur : `corps` définit vec4 matiere(vec2 p), p de -1 à 1 dans la forme vivante (forme.js :
 * `forme` et `houle` viennent de son souffle), couleur non prémultipliée.
 * Rend image(uniformes) ; chaque uniforme est un nombre ou un tableau de trois.
 */
export function nuanceur(toile, corps, texture) {
	const gl = toile.getContext('webgl2', { premultipliedAlpha: true });
	if (!gl) return () => {};
	const prog = gl.createProgram();
	for (const [type, source] of [[gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 a=vec2(gl_VertexID&1,gl_VertexID>>1);gl_Position=vec4(a*2.-1.,0.,1.);}'],
		[gl.FRAGMENT_SHADER, `#version 300 es\nprecision highp float;uniform float cote,t,voix,anime,forme,houle;uniform vec3 principal,accent;uniform sampler2D grain;out vec4 sortie;${CONTOUR}\n${corps}\nvoid main(){vec2 p=gl_FragCoord.xy/cote*2.-1.;p/=.88*contour(atan(p.y,p.x),forme,houle);vec4 c=matiere(p);sortie=vec4(c.rgb*c.a,c.a);}`]]) {
		const s = gl.createShader(type);
		gl.shaderSource(s, source);
		gl.compileShader(s);
		if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
		gl.attachShader(prog, s);
	}
	gl.linkProgram(prog);
	gl.useProgram(prog);
	gl.bindVertexArray(gl.createVertexArray());
	if (texture) {
		gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
		gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, texture);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
	}
	return (u) => {
		const cote = ajuster(toile);
		gl.viewport(0, 0, cote, cote);
		for (const [nom, v] of Object.entries({ ...u, cote, ...couleurs() })) {
			const ou = gl.getUniformLocation(prog, nom);
			if (Array.isArray(v)) gl.uniform3f(ou, ...v); else gl.uniform1f(ou, v);
		}
		gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
	};
}

/** Une matière dessinée en 2D : `dessiner(ctx, cote)` dans un carré de 300, quelle que soit la taille de la toile. */
export function dessin(toile, dessiner) {
	const ctx = toile.getContext('2d');
	return (u) => {
		const cote = ajuster(toile);
		ctx.setTransform(cote / 300, 0, 0, cote / 300, 0, 0);
		ctx.clearRect(0, 0, 300, 300);
		dessiner(ctx, { ...u, ...couleurs() });
		ctx.globalAlpha = 1;
		ctx.globalCompositeOperation = 'source-over';
	};
}
