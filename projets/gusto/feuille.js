// La feuille : la seule carte graphique de la fiche. Chaque scène y peint son image, puis la recopie dans sa propre
// toile ; un téléphone ne garde que huit scènes 3D, celle-ci n'en prend qu'une.
//   outil(nom, faire)            le programme et les textures d'une scène, refaits si la carte a été rendue
//   tirer(toile, zones)          recopie la feuille dans la toile
//   rendre()                     rend la carte quand toute la direction est hors de l'écran
let feuille = null, gl = null, outils = {};
export const ppp = () => Math.min(devicePixelRatio, 1.75);

function allumer() {
  feuille = document.createElement('canvas'); gl = feuille.getContext('webgl2', { premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true });
  feuille.addEventListener('webglcontextlost', () => { gl = null; outils = {}; });
}
export function outil(nom, faire) { if (!gl) allumer(); return gl ? outils[nom] ??= faire(gl) : null; }
export function rendre() { const g = gl; gl = null; outils = {}; g?.getExtension('WEBGL_lose_context')?.loseContext(); }

/* Un plein écran et son nuanceur ; u.nom donne l'adresse de chaque réglage */
export function programme(fragment) {
  const p = gl.createProgram();
  for (const [genre, texte] of [[gl.VERTEX_SHADER, '#version 300 es\nin vec2 g; void main() { gl_Position = vec4(g, 0., 1.); }'], [gl.FRAGMENT_SHADER, `#version 300 es\nprecision highp float;\n${fragment}`]]) {
    const s = gl.createShader(genre); gl.shaderSource(s, texte); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn('Gusto', gl.getShaderInfoLog(s)); gl.attachShader(p, s);
  }
  gl.bindAttribLocation(p, 0, 'g'); gl.linkProgram(p); gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n); }
  return { gl, p, u };
}
export function texture(image) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); return t;
}

/* Peindre : la feuille s'agrandit au besoin ; zones, en pixels de la toile depuis le haut, ne repeint que ce qui
   bouge */
export function tirer(toile, { p }, zones) {
  const l = toile.width, h = toile.height; if (feuille.width < l || feuille.height < h) { feuille.width = Math.max(feuille.width, l); feuille.height = Math.max(feuille.height, h); }
  gl.useProgram(p); gl.viewport(0, 0, l, h); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, l, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  for (const [x, y, X, Y] of zones ?? [[0, 0, l, h]]) { const a = Math.max(0, Math.floor(x)), b = Math.min(h, Math.ceil(Y)); gl.scissor(a, h - b, Math.max(0, Math.min(l, Math.ceil(X)) - a), Math.max(0, b - Math.max(0, Math.floor(y)))); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  const plume = toile.getContext('2d'); plume.clearRect(0, 0, l, h); plume.drawImage(feuille, 0, feuille.height - h, l, h, 0, 0, l, h);
}
