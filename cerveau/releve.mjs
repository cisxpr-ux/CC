#!/usr/bin/env node
// Recompte les nombres de « Ses outils » (outils.json) dans une copie de SEA, et les date du jour. Rien n'est estimé.
//   node cerveau/releve.mjs <la copie de SEA>
// Les outils, eux, se relisent à la main : un outil n'y est que s'il a servi dans la semaine, avec une preuve (un commit, un journal du Mac). « vu » : ce dernier usage ; « fond » : il tourne sans qu'on le lance.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const sea = process.argv[2], ou = new URL('outils.json', import.meta.url), donnees = JSON.parse(readFileSync(ou, 'utf8')), MOIS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
if (!sea || !existsSync(join(sea, 'skills'))) { console.error('Usage : node cerveau/releve.mjs <la copie de SEA>'); process.exit(1); }
const git = (...a) => execFileSync('git', ['-C', sea, ...a], { encoding: 'utf8' }).trim();
if (git('rev-parse', '--is-shallow-repository') === 'true') { console.error('Copie incomplète : les envois seraient faux. D’abord git fetch --unshallow.'); process.exit(1); }
const jour = new Date(), mois = MOIS[jour.getMonth()], debut = `${jour.getFullYear()}-${String(jour.getMonth() + 1).padStart(2, '0')}-01`;
donnees.au = `${jour.getDate()} ${mois} ${jour.getFullYear()}`;
donnees.nombres = [
  ['Compétences', readdirSync(join(sea, 'skills')).filter(n => existsSync(join(sea, 'skills', n, 'SKILL.md'))).length],
  ['Fiches du cerveau', Number(readFileSync(join(sea, 'cerveau/RAPPORT-GRAPHE.md'), 'utf8').match(/(\d+) fiches/)[1])],
  ['Essais écrits', readdirSync(join(sea, 'test')).filter(n => n.endsWith('.test.js')).reduce((n, f) => n + (readFileSync(join(sea, 'test', f), 'utf8').match(/^\s*test\(/gm) ?? []).length, 0)],
  [`Envois en ${mois}`, Number(git('rev-list', '--count', `--since=${debut}T00:00:00`, 'HEAD'))],
];
writeFileSync(ou, `{\n  "au": ${JSON.stringify(donnees.au)},\n  "nombres": ${JSON.stringify(donnees.nombres)},\n  "outils": [\n${donnees.outils.map(o => `    ${JSON.stringify(o)}`).join(',\n')}\n  ]\n}\n`);
console.log(donnees.au, donnees.nombres);
