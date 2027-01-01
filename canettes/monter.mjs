// Les modules de canettes de nos sites, un dossier chacun : leur vrai code, leur style et leurs images, repris de SEA et du site bâti. Rien ne se corrige dans ces dossiers : on corrige chez le site, puis on relance.
//   node canettes/monter.mjs <SEA> <dossier des dépôts : Site-Hashtag, Site-Gusto, Site-ChezNous, Site-SEA> <dossier où esbuild est installé>
// Hashtag et Gusto ont leur code dans SEA (outils/3DWEB/sites) ; Chez Nous, dans son dépôt, bâti d'abord (python3 outils/batir.py → site/en-ligne).
// Ce qui est à nous : ce fichier et vitrine.css (la section tient dans l'écran de la console, le nom au centre, le projet en bas à droite).
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ICI = dirname(fileURLToPath(import.meta.url)), [SEA, COTE, OUTILS] = process.argv.slice(2).map(d => resolve(d)), { build } = createRequire(join(OUTILS, 'x.js'))('esbuild');
const three = { name: 'three', setup(b) { b.onResolve({ filter: /^three$/ }, () => ({ path: '../../lib/three.module.js', external: true })); b.onResolve({ filter: /^\.\/scene\.js$/ }, a => a.kind === 'dynamic-import' ? { path: './scene.js', external: true } : null); } };   // celui de la page, déjà chargé
/** Un site dans son dépôt demande les outils de SEA par leur nom (« SEA/arc/arc.js ») ; son sea.json dit où ils sont. */
const outils = (src) => { let d = src; while (d !== dirname(d) && !existsSync(join(d, 'sea.json'))) d = dirname(d); return existsSync(join(d, 'sea.json')) ? JSON.parse(readFileSync(join(d, 'sea.json'), 'utf8')) : {}; };
const deSEA = (src) => ({ name: 'sea', setup(b) { const noms = outils(src); b.onResolve({ filter: /^SEA\// }, ({ path }) => { const [, nom, ...reste] = path.split('/'); if (!noms[nom]) throw new Error(`${nom} n'est pas dans sea.json`); return { path: join(SEA, noms[nom], ...reste) }; }); } });
const batir = (entree, sortie, lieu) => build({ stdin: { contents: entree, resolveDir: lieu, loader: 'js' }, bundle: true, minify: true, format: 'esm', target: 'es2022', legalComments: 'none', plugins: [three, deSEA(lieu)], outfile: sortie });
const boucle = `let avant = 0; const pas = t => { requestAnimationFrame(pas); const dt = Math.min(.05, (t - avant) / 1000); avant = t; image(t / 1000, dt); }; window.jouer = () => { window.jouer = () => {}; requestAnimationFrame(t => { avant = t; pas(t); }); }; parent.postMessage('canette-prete', location.origin);`;
/** « sea/… » : dans SEA ; « Site-Gusto/… » : dans un dépôt cloné à côté, quelle que soit la casse de son dossier. */
const lieu = (chemin) => { const [tete, ...reste] = chemin.split('/'); if (tete === 'sea') return join(SEA, ...reste); const d = readdirSync(COTE).find(x => x.toLowerCase() === tete.toLowerCase()); if (!d) throw new Error(`${tete} : le cloner dans ${COTE}`); return join(COTE, d, ...reste); };
const garder = (carte, noms) => Object.fromEntries(Object.entries(carte).filter(([n]) => noms.test(n)));

// Les places de vitrine.css, redites dans la racine d'ombre d'OBG, où notre style n'entre pas
const PLACES = '.bx{height:100%;--bx-place:148px;--bx-cote:var(--marge-v)}.bx-titre{position:absolute;left:0;right:0;top:4.4vh;width:auto;text-align:center}.bx-scene{position:absolute;left:0;right:0;top:var(--ciel);margin:0}.bx-pied{position:absolute;left:var(--marge-v);right:var(--marge-v);bottom:var(--bande);height:var(--bas);display:block;margin:0;padding:0}.bx-mots{position:absolute;inset:0 74px;display:grid;place-items:center}.bx-nom{height:auto;line-height:1}.bx-format{display:none}.bx-fleches{position:absolute;inset:0;display:flex;justify-content:center;align-items:center;gap:min(560px,100% - 148px);pointer-events:none}.bx-fleches button{pointer-events:auto}';

const PROJETS = {
  hashtag: { nom: '#Bangers', bati: 'Site-Hashtag', src: 'sea/outils/3DWEB/sites/hashtag-bangers/site/src', carte: 'HB', noms: /^(e-|v-|f-|m-couvercle|m-poche|k-(tel|ordi)-feuille|goutte$|fourchette$)/, scene: ['sea/outils/bibliotheque-3d/produits/visualiseur-3d/arc/scene3d.js', 'scene3d', 'scene3d.js'],
    entree: `import * as boissons from './modules/boissons/boissons.js'; import './animation/boissons.js'; import { souris } from './noyau/noyau.js';
      boissons.preparer(); const image = (t, dt) => { souris.sx += (souris.x - souris.sx) * (1 - Math.exp(-dt * 5)); souris.sy += (souris.y - souris.sy) * (1 - Math.exp(-dt * 5)); boissons.image(t, dt); }; ${boucle}` },
  gusto: { nom: 'Gusto Pizz’', bati: 'Site-Gusto', src: 'sea/outils/3DWEB/sites/gusto/site/src', carte: 'GUSTO_IMAGES', noms: /^(e-|v-|f-|m-|b-(pate|doree)$|s-croute$|carton-dechire$|boule-pate$|email-[cn]$)/,
    scene: ['sea/outils/3DWEB/sites/gusto/site/src/modules/boissons/scene.js', null, 'scene.js'],
    entree: `import * as boissons from './modules/boissons/boissons.js'; import { charger, ecran } from './noyau/noyau.js'; ecran.mob = innerWidth < 760; ecran.w = innerWidth; ecran.h = innerHeight;
      boissons.preparer(); await Promise.all(boissons.noms.map(charger)); await boissons.allumer(); boissons.image(performance.now() / 1000, 0); const image = boissons.image; ${boucle}` },
  cheznous: { nom: 'Chez Nous', bati: 'Site-ChezNous/site/en-ligne', src: 'Site-ChezNous/site/src', carte: 'CN', noms: /^(e-|v-|f-|m-couvercle|rideau-|lettres$|u-(ticket|scotch)$)/, scene: ['sea/outils/bibliotheque-3d/produits/visualiseur-3d/arc/scene3d.js', 'boissons3d', 'scene3d.js'],
    entree: `import * as boissons from './modules/boissons/boissons.js'; import { I } from './noyau/noyau.js'; for (const [v, n] of [['--papier', 'u-ticket'], ['--scotch', 'u-scotch']]) if (I[n]) document.documentElement.style.setProperty(v, \`url(\${new URL(I[n].u, document.baseURI)})\`);
      boissons.preparer(); const image = boissons.image; ${boucle}` },
};
const tete = (nom, style) => `<!doctype html>\n<!-- Copie du module de canettes de « ${nom} », montée par canettes/monter.mjs : ne rien corriger ici, on corrige chez le site. -->\n<html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${nom}</title>\n${style}<link rel="stylesheet" href="../vitrine.css">\n<script>{ const e = +new URLSearchParams(location.search).get('e') || 1, net = devicePixelRatio; Object.defineProperty(window, 'devicePixelRatio', { get: () => Math.max(.6, net * e) }); }   // la toile a la finesse de ce qu'on voit, pas de la page</script>\n`;

for (const [id, p] of Object.entries(PROJETS)) {
  const la = join(ICI, id), page = readFileSync(join(lieu(p.bati), 'index.html'), 'utf8'), src = lieu(p.src); rmSync(la, { recursive: true, force: true }); mkdirSync(join(la, 'i'), { recursive: true });
  const copier = u => { if (/^(data|https?):/.test(u)) return u; const n = basename(u.split(/[?#]/)[0]); copyFileSync(join(lieu(p.bati), u), join(la, 'i', n)); return `i/${n}`; };
  const debut = page.indexOf(`window.${p.carte}=`) + p.carte.length + 8; let n = 0, texte = false, fin = debut; for (; fin < page.length; fin++) { const c = page[fin]; if (texte) { if (c === '\\') fin++; else if (c === '"') texte = false; } else if (c === '"') texte = true; else if (c === '{') n++; else if (c === '}' && !--n) break; }
  const tout = JSON.parse(page.slice(debut, fin + 1)), html = readFileSync(join(src, 'modules/boissons/boissons.html'), 'utf8'), liste = await dire(p, id, src), utile = garder(tout, p.noms), carte = {};
  for (const [c, v] of Object.entries(utile)) { if (/^[ev]-/.test(c) && c !== 'e-lettrage' && !liste.ids.some(i => c.slice(2) === i || c.slice(2) === i + '-dos')) continue; if (/^f-/.test(c) && !liste.autour.has(c.slice(2))) continue; carte[c] = typeof v === 'string' ? copier(v) : v.u ? { ...v, u: copier(v.u) } : v; }
  if (p.scene[1]) carte[p.scene[1]] = p.scene[1] === 'scene3d' ? p.scene[2] : { u: p.scene[2] };
  if (carte.lettres) carte.lettres = garder(carte.lettres, /^x-/);
  await batir(p.entree, join(la, 'page.js'), src); await batir(`export * from ${JSON.stringify('./' + basename(p.scene[0]))};`, join(la, p.scene[2]), dirname(lieu(p.scene[0])));
  // Tout le style du site bâti : ses polices, ses variables, sa section
  const style = [...page.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n'); let manque = 0;
  writeFileSync(join(la, 'site.css'), style.replace(/cursor: ?(pointer|grab)(?=[;}! ])/g, 'cursor:default').replace(/url\((['"]?)(i\/[^)'"]+)\1\)/g, (t, q, u) => { try { return `url(${copier(u)})`; } catch { manque++; return t; } }));
  writeFileSync(join(la, 'index.html'), `${tete(p.nom, '<link rel="stylesheet" href="site.css">\n')}<body data-projet="${id}">\n${html.replace('monte"', 'monte vu"')}<p class="projet">${p.nom}</p>\n<script>window.${p.carte}=${JSON.stringify(carte)}</script>\n<script type="module" src="page.js"></script>\n<script src="../vitrine.js"></script>\n</html>\n`);
  console.log(id, liste.ids.length, 'boissons', Object.keys(carte).length, 'images', manque || '');
}
// Ce que la console peut aller chercher d'avance, pour que passer d'un site à l'autre soit immédiat
writeFileSync(join(ICI, 'avance.json'), JSON.stringify(Object.fromEntries([...Object.keys(PROJETS), 'obg'].map(id => [id, readdirSync(join(ICI, id), { recursive: true, withFileTypes: true }).filter(f => f.isFile()).map(f => join(f.parentPath, f.name).slice(ICI.length + 1))]))));
// Leurs boissons, lues dans leurs propres données
async function dire(p, id, src) {
  const f = { hashtag: 'contenu/boissons.js', gusto: 'donnees.js', cheznous: 'contenu/boissons.js' }[id], { outputFiles: [{ text }] } = await build({ entryPoints: [join(src, f)], bundle: true, plugins: [deSEA(src)], write: false, format: 'esm', banner: { js: 'globalThis.window??={CN:{},HB:{}};globalThis.document??={documentElement:{style:{}},querySelector(){},addEventListener(){}};' } });
  const { BOISSONS } = await import('data:text/javascript;base64,' + Buffer.from(text).toString('base64')); return { ids: BOISSONS.map(b => b.id), autour: new Set(BOISSONS.flatMap(b => b.autour ?? [])) };
}
// OBG emploie déjà le paquet de SEA : on prend le sien
{
  const la = join(ICI, 'obg'), obg = lieu('Site-SEA/maquettes/obg'); rmSync(la, { recursive: true, force: true }); mkdirSync(la); cpSync(join(obg, 'boire'), la, { recursive: true });
  const [, liste] = readFileSync(join(obg, 'donnees.js'), 'utf8').match(/canettes:\s*['"`]([^'"`]+)/), { action, rang, ...da } = JSON.parse(readFileSync(lieu('sea/outils/bibliotheque-3d/produits/visualiseur-3d/da/obg.json'), 'utf8')), boissons = liste.split(',').map(v => { const [b, , couleur] = v.trim().split(':'); return { id: b, ...(couleur && { couleur }) }; });
  // Sa DA, sans la commande ni le rang : dans la console on regarde, on n'achète pas ; ses tailles suivent l'écran de la console (vitrine.css)
  Object.assign(da, { prix: false, style: { ...da.style, zone: '0px', haut: 'var(--haut)', titre: 'var(--titre-obg)', nom: 'var(--nom-obg)' }, etroit: { ...da.etroit, zone: '0px', haut: 'var(--haut)', titre: 'var(--titre-obg)', nom: 'var(--nom-obg)' } });
  writeFileSync(join(la, 'index.html'), `${tete('OBG', '')}<body data-projet="obg">\n<div id="canettes"></div><p class="projet">OBG</p>\n<script src="boissons.js"></script>\n<script>window.jouer = () => { window.jouer = () => {}; window.arc = Boissons.injecter(document.querySelector('#canettes'), ${JSON.stringify({ boissons, da })}); arc.aller(0).then(() => { const s = document.createElement('style'); s.textContent = ${JSON.stringify(PLACES)}; document.querySelector('#canettes').shadowRoot.append(s); }); }; parent.postMessage('canette-prete', location.origin);</script>\n</html>\n`);
  console.log('obg', boissons.length, 'boissons');
}
