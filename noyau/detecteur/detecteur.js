// Copie de SEA, outils/detecteur/site/detecteur.js : on corrige là-bas, puis on recopie.
/**
 * Le détecteur : il note les bugs que rencontre la page, et se tait.
 * Un site l'importe EN PREMIER, avant tous ses modules, et monte chaque section dans `garder` : si la carte casse,
 * c'est noté, et les autres sections vivent.
 *
 * Les robots lisent `window.detecteur.releve()`. Rien ne sort de la page, sauf si elle porte une balise meta
 * « detecteur » avec une adresse : le relevé part alors quand la page se cache.
 * Jamais d'adresse IP, de texte saisi, ni de paramètre d'une URL.
 */
// au-delà de trente bugs différents, le trente et unième n'apprend plus rien
const LIGNES = 30, LONG = 160, FIGEE = 1000;
const bugs = new Map();
let perdus = 0;

/* ——— Ce qui ne doit jamais sortir ——— */

/** Une adresse sans ses paramètres : le chemin chez nous, le domaine et le chemin ailleurs. */
function lieu(url) {
	if (/^(data|blob):/.test(url)) return url.split(':')[0];
	try { const u = new URL(url, location.href); return (u.origin === location.origin ? '' : u.host) + u.pathname; } catch { return ''; }
}

/** Un message peut citer ce qu'une personne a écrit : e-mails, numéros et textes relus en JSON sont masqués. */
const propre = (texte) => String(texte)
	.replace(/(https?:\/\/[^\s?#"')]+)[?#][^\s"')]*/g, '$1')
	.replace(/[^\s@"'(]+@[^\s@"')]+/g, '…')
	.replace(/\+?\d(?:[ .-]?\d){5,}/g, '…')
	.replace(/^(?=.*JSON)([^"']*)["'].*["']/s, '$1…')
	.replace(/\s+/g, ' ').trim().slice(0, LONG);

/* ——— Le carnet ——— */

/** Une extension du navigateur n'est pas le site ; une animation ou une requête arrêtée exprès n'est pas un bug. */
const etranger = (texte) => /-extension:|webkit-masked-url:|ResizeObserver loop|^AbortError/.test(texte);

/** Même message, même endroit, même section : une seule ligne, et son compte. */
function noter(genre, quoi, ou, section = '') {
	const cle = [quoi, ou, section].join('|'), connu = bugs.get(cle);
	if (connu) connu.fois++;
	else if (bugs.size < LIGNES) bugs.set(cle, { genre, quoi, ou, section, fois: 1, partis: 0 });
	else perdus++;
}

/** Une erreur de code : son nom, son message, et la première ligne de sa pile. */
function noterErreur(genre, e, section, repli = '') {
	const nom = e?.name && e.message !== undefined ? `${e.name}: ${e.message}` : String(e ?? 'Erreur sans message');
	const pile = String(e?.stack ?? ''), [, url, ligne] = pile.match(/((?:https?|file):\/\/[^\s)]+?)(:\d+:\d+)/) ?? [];
	if (!etranger(nom) && !etranger(pile)) noter(genre, propre(nom), url ? lieu(url) + ligne : repli, section);
}

/* ——— Un module qui casse laisse vivre les autres ——— */

/**
 * @param {string} nom la section
 * @param {Function} faire ce qui la monte ; une promesse est suivie aussi
 * @returns ce que rend `faire`, ou rien si elle casse
 */
export function garder(nom, faire) {
	const casse = (e) => noterErreur('module', e, nom);
	try { const r = faire(); return typeof r?.then === 'function' ? r.then(undefined, casse) : r; } catch (e) { casse(e); }
}

/* ——— Ce qu'on écoute ——— */

const FICHIERS = { IMG: 'Image absente', SCRIPT: 'Script absent', LINK: 'Feuille de style absente', VIDEO: 'Vidéo absente', AUDIO: 'Son absent', SOURCE: 'Vidéo absente' };

function fichierAbsent(el) {
	// le navigateur essaie la source suivante
	if (!FICHIERS[el.tagName] || (el.tagName === 'SOURCE' && el.nextElementSibling?.tagName === 'SOURCE')) return;
	const url = el.currentSrc || el.src || el.href || '', chez = el.closest('[data-section],section,header,footer,main');
	if (!etranger(url)) noter('fichier', FICHIERS[el.tagName], lieu(url), chez ? chez.dataset.section || chez.id || chez.classList[0] || chez.localName : '');
}

// En capture : l'erreur d'une image ne remonte pas jusqu'à la fenêtre
addEventListener('error', (e) => {
	if (e.target !== window) fichierAbsent(e.target);
	// sans fichier ni erreur : « Script error. », le script d'un autre site
	else if ((e.filename || e.error) && !etranger(e.filename)) noterErreur('erreur', e.error ?? e.message, '', e.filename ? `${lieu(e.filename)}:${e.lineno}:${e.colno}` : '');
}, true);
addEventListener('unhandledrejection', (e) => noterErreur('promesse', e.reason, ''));
const policeAbsente = (f) => noter('fichier', 'Police absente', f.family.replace(/["']/g, ''));
document.fonts?.addEventListener?.('loadingerror', (e) => e.fontfaces.forEach(policeAbsente));

// Un module s'exécute après la lecture de la page : ce qui a déjà raté ne préviendra plus
document.fonts?.forEach((f) => { if (f.status === 'error') policeAbsente(f); });
document.querySelectorAll('img,video,audio').forEach((el) => { if (el.error) fichierAbsent(el); else if (el.complete && !el.naturalWidth && el.src) el.decode().catch(() => fichierAbsent(el)); });

if (window.PerformanceObserver?.supportedEntryTypes?.includes('longtask'))
	new PerformanceObserver((l) => l.getEntries().forEach((t) => { if (t.duration > FIGEE) noter('figee', 'La page se fige plus d\'une seconde', lieu(location.href)); })).observe({ type: 'longtask', buffered: true });

/* ——— Le relevé ——— */

/**
 * « Safari iPhone », jamais la version ni le modèle : assez pour refaire le bug, trop peu pour reconnaître
 * quelqu'un.
 */
function navigateur() {
	const lire = (noms) => noms.find(([motif]) => motif.test(navigator.userAgent))?.[1] ?? 'Autre';
	return `${lire([[/Edg/, 'Edge'], [/Firefox|FxiOS/, 'Firefox'], [/Chrome|CriOS/, 'Chrome'], [/Safari/, 'Safari']])} ${lire([[/iPhone/, 'iPhone'], [/iPad/, 'iPad'], [/Android/, 'Android'], [/Mac/, 'Mac'], [/Windows/, 'Windows'], [/Linux/, 'Linux']])}`;
}
const ligne = ({ partis, ...bug }) => bug;
const entete = () => ({ page: lieu(location.href), navigateur: navigateur(), largeur: Math.round(innerWidth / 100) * 100 });

/**
 * @returns {{page: string, navigateur: string, largeur: number, perdus: number, bugs: {genre: string, quoi:
 * string, ou: string, section: string, fois: number}[]}}
 */
export const releve = () => ({ ...entete(), perdus, bugs: [...bugs.values()].map(ligne) });
window.detecteur = { releve };

/** Seulement si le site a donné une adresse, et seulement ce qui n'est pas encore parti. */
addEventListener('visibilitychange', () => {
	const adresse = document.querySelector('meta[name="detecteur"]')?.content, neufs = [...bugs.values()].filter((b) => b.fois > b.partis);
	if (document.visibilityState !== 'hidden' || !adresse || !neufs.length) return;
	if (navigator.sendBeacon(adresse, JSON.stringify({ ...entete(), bugs: neufs.map((b) => ({ ...ligne(b), fois: b.fois - b.partis })) }))) neufs.forEach((b) => { b.partis = b.fois; });
});
