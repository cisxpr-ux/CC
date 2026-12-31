// Met le portfolio sous clé : chaque fichier du site est chiffré (AES-256-GCM) sous un nom calculé, dans un dossier à poser sur GitHub Pages.
//   node coffre/fermer.mjs <dossier de sortie>     écrit porte.html (index.html), gardien.js et f/ ; dit la clé du lien
// La clé : coffre/cle.txt, dans ce dépôt privé seulement. La changer coupe tous les anciens liens. Un fichier qui n'a pas bougé garde son chiffré : l'envoi reste petit.
import { execFileSync as sh } from 'node:child_process'; import { readFileSync as lire, writeFileSync as ecrire, existsSync as la, mkdirSync, rmSync, readdirSync } from 'node:fs'; import { randomBytes, hkdfSync, createHmac, createCipheriv, createDecipheriv } from 'node:crypto'; import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const ICI = dirname(fileURLToPath(import.meta.url)), SITE = join(ICI, '..'), vers = process.argv[2]; if (!vers) throw new Error('Où ? node coffre/fermer.mjs <dossier>');
const CLE = join(ICI, 'cle.txt'); if (!la(CLE)) ecrire(CLE, `${randomBytes(32).toString('base64url')}\n`); const lien = lire(CLE, 'utf8').trim(), brut = Buffer.from(lien, 'base64url'), tirer = info => Buffer.from(hkdfSync('sha256', brut, Buffer.alloc(32), info, 32)), contenu = tirer('contenu'), noms = tirer('noms');
const fichiers = sh('git', ['-C', SITE, 'ls-files', '-z'], { maxBuffer: 1e8 }).toString().split('\0').filter(f => f && !/^(coffre\/|README|METHODE|AGENTS|\.)|\.(py|mjs)$/.test(f) && f !== 'jeu/logo/dessin.html'), f = join(vers, 'f'); mkdirSync(f, { recursive: true });
const gardes = new Set(); let neufs = 0;
for (const c of fichiers) {
  const nom = createHmac('sha256', noms).update(c).digest().subarray(0, 16).toString('hex'), ou = join(f, nom), clair = lire(join(SITE, c)); gardes.add(nom);
  if (la(ou)) { const b = lire(ou); try { const d = createDecipheriv('aes-256-gcm', contenu, b.subarray(0, 12)); d.setAAD(Buffer.from(c)); d.setAuthTag(b.subarray(-16)); if (Buffer.concat([d.update(b.subarray(12, -16)), d.final()]).equals(clair)) continue; } catch { /* autre clé : on refait */ } }
  const iv = randomBytes(12), k = createCipheriv('aes-256-gcm', contenu, iv); k.setAAD(Buffer.from(c)); ecrire(ou, Buffer.concat([iv, k.update(clair), k.final(), k.getAuthTag()])); neufs++;
}
for (const n of readdirSync(f)) if (!gardes.has(n)) rmSync(join(f, n));
ecrire(join(vers, 'index.html'), lire(join(ICI, 'porte.html'))); ecrire(join(vers, 'gardien.js'), lire(join(ICI, 'gardien.js')));
console.log(`${fichiers.length} fichiers sous clé, ${neufs} neufs`);
