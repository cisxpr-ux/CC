# CC

Le portfolio de Charles Clément. En ligne : https://cisxpr-ux.github.io/CC/. @SU, pas encore validé.

```
index.html · style.css        la page
scripts/donnees.js            tout ce qu'on montre : sites, figurines, objets, clips, offres, menu. Un de plus = une ligne ici
scripts/ouverture.js          le chemin de l'entrée, de 0 à 1, mené par le temps : le play seul fait entrer, défiler passe devant ; dedans la page est verrouillée, on sort par EXIT ou Échap. VUE : d'où l'on regarde le Mac (38° de haut, 27° de côté) ; il se cadre seul, en entier, à chaque taille
scripts/bureau.js             l'écran du Mac : le play de Hashtag, les yeux de SEA qui descendent de l'îlot et clignent ; la projection sur la vitre, partagée avec les lettres (`carre`, `plan`) : tout ce qui est à l'écran suit la même perspective
scripts/lettres.js            la matière en lettres (peinture de Cab Store, vagues de Try) : quatre angles et l'écran ; elle remplit le play et les yeux, puis écrit CIS
scripts/console.js            la console dans l'écran : six thèmes, ce que Clément sait faire, sans maquette ni nom de client ; toucher un écran allume sa case ; ses textes : MENU, dans donnees.js ;
                              console/ecrans.js : les écrans à toucher, à droite du texte, tous montés d'avance (celui qu'on voit porte « est-la ») ; console/pieces.js : les canettes de chaque site (canettes/) et le burger en étages ; images/stickers/<id>.webp : un sticker par thème et par ligne ;
                              les autres pièces de console/ sont des copies d'OSC, Cab Store, modules/etagere : on corrige là-bas
scripts/sites.js              chaque site sur son côté, figé sur son vrai loader ; on clique, le loader part et on est dans le site, à l'échelle 1 ; sous « Visiter », « Direction artistique » mène à la fiche, écrit sur un objet du site (.fiche--<id>, style.css)
scripts/bordures.js           une matière entre deux sections (.lisiere, images/bordures/) : cheddar et papier de Hashtag, tomate et croûte de Gusto, crème de Chez Nous, carton de WoKp, carnet, lettres de SEA ; les images se raccordent
images/fonds/                 le fond de chaque site montré, pris chez lui : tags de Hashtag, nappe de Gusto, graffitis de Chez Nous
images/boutons/               les boutons « Visiter », pris chez eux : fourchette (Hashtag), pelle (Gusto), plaque de tôle émaillée (Chez Nous, chez-nous/outils/enseignes.py de SEA) ; la fourchette reste sous le rond de Hashtag, 14 px d’air, sans le toucher, comme sur leur site
scripts/wokp.js               les statues devant le shell fermé ; Riese se défait en lettres, elles emplissent la vitre, puis s'ouvrent en deux ailes sur le châssis, sans un mot, jusqu'à son pied (bande de chantier, calque, sans tampon ni bouton) ; les pochons de sa boutique choisissent la statue, chaque WoKp caché derrière le sien, à moitié dehors (images/wokp/corps-*.webp, repris de Site-WoKp) ; images/wokp/ : pochons, béton et cadenas, repris du vrai site
scripts/boule.js              Orbit & Wall : la boule et le mur (copie branchée de SEA, outils/sites/pieces/sphere), jamais deux fois le même objet ; le mode se choisit dans le titre ; les familles, en autocollants sans texte (images/choix/), sur une vraie goutte d'eau (scripts/goutte.js) ; la boîte se ferme pleine, puis se défait en lettres beiges, sur place
scripts/tete.js               la tête : la laque qui coule, l'autocollant « Charles Clément », le menu où nage la goutte (goutte.js), la bombe qui peint l'écran jusqu'à #parler ; images/enseigne/ : une planche ChatGPT, fiche Codex « cis-enseigne »
jeu/                          Rubix'Z, le jeu de la console : trois mondes (Encre, Glace, Lave), on naît petit cube et on grandit jusqu'au cube entier (repris de Cab Store, modules/quotidien/planete). mondes.js : les mondes et leur difficulté ; partie.js : la partie ; cube.js : le cube et ses couleurs (CabPetitCube, CabTeintes) ; logo/dessin.html rend chaque pièce nue (#0 à #6), logo/finir.py les ourle, les espace toutes pareil et écrit logo.webp
canettes/                     le module de canettes de chaque site (Hashtag, Gusto, Chez Nous, OBG), copié de SEA et du site bâti par canettes/monter.mjs ; ne rien corriger dans leurs dossiers, on corrige chez le site puis on relance. vitrine.css et vitrine.js : les places dans l'écran ; avance.json : ce qu'on charge d'avance
responsive/                   les vrais appareils : ipad.js (construit ici), iphone-15.glb (copie de Cab Store, CC BY 4.0 fiedleradam358), modele.js (copie de Cab Store) ; leurs écrans mac.webp (1440x898), ipad.webp (834x1170), iphone.webp (393x793) : le même site dans les trois
images/architecture/          cerveau.webp : la vue aux anneaux du cerveau de SEA, sans un mot, réduite et floutée avant d'entrer ici ; ne jamais y mettre l'original
projets/<id>/                 la fiche de chaque projet ; index.html (seul data-projet change), direction.js et direction.css : sa direction artistique à lui
scripts/projet.js             une fiche, section par section ; projet.css : le socle. Chaque section a son .js et son .css dans scripts/projet/ : accueil, idee, direction, ecrans, tels, fait, fin ; textes et images : scripts/projets-donnees.js
                              socle.js (images, bords, mots réglés, défilement) ; vivant.js (le vrai site dans les appareils) ; boule.js (la boule d'objets)
projets/hashtag/              direction.js : le mur à la bombe, les matières qui coulent et se déchirent, la rue des cagoulés ; tout en 2D ; ses images se refont par SEA, outils/3DWEB/sites/portfolio/images-hashtag
projets/gusto/                direction.js (ce qu'on voit), liquide.js (on touche un ingrédient, sa goutte s'étale et dit son code), matieres.js (cinq matières à tirer au doigt), pieces.js (la roue de huit parts et ses pièces), feuille.js (la seule carte graphique) ; images/projets/gusto/da/ : refaites par images.py depuis SEA et Site-Gusto
projets/cheznous/volumes/     les volumes de sa fiche : atelier.js (une seule carte graphique, une toile par vue), matieres.js (six objets qu'on tourne), pieces.js (la broche et ses huit pièces) ; preparer.py refait images et formes.json depuis l'atelier du vrai site ; les pots de sauce : chez-nous/outils/pots.py de SEA ; les deux boutons : chez-nous/outils/enseignes.py
projets/cab/                  direction.js, rendu.js (une seule carte graphique), telephones.js et rangee.js (cinq iPhone peints), mur.js (la peinture coule au doigt), roue.js, depliant.js, pendus.js, etagere.js ; modeles/ : leurs auteurs restent dans les Crédits d'index.html
scripts/page.js               les clips, le message, les crédits
scripts/console/              ecrans.js (les écrans, et leur menu : `choix`), pieces.js (canettes, burger, matière des palettes), splash.js (SPLASH et la sauce, derrière le burger), panier.js (le vrai Cab Store en ligne dans le shell : ses pages « Panier » et « Commander », toujours avec un article, rendu quand on part sans y toucher ; sa version en ligne n'envoie rien ; on corrige dans CABSTORE), architecture.js (le cerveau de SEA flou, en lettres, sous un cadenas « Sur demande » ; au clic il devient SEA, qui parle), responsive.js (MacBook, iPad, iPhone : toucher l'amène devant, tirer le fait tourner), cerveau.js (« Ses outils » : ceux qu'on emploie vraiment, cerveau/outils.json, refait par cerveau/releve.mjs), jeu.js (Rubix'Z)
scripts/agence.js             « Ton commerce, en grand » : trois mots géants et, à droite, le vrai travail (METIERS, donnees.js). Un clip avec `etapes` avance d'un cran de défilement à l'autre et recule par son film retourné (films/hashtag*.mp4)
scripts/mur.js                le mur de « Comment ça se passe » : quatre dessins à la craie, un par ligne du ticket, que le peintre couvre quand le ticket sort ; images/mur/ : une planche ChatGPT (fiche Codex « cis-mur »), les murs de briques (nuit, jour) et les commerces, nos objets découpés en autocollants
scripts/parler.js             « On fait le tien ? » : on touche son commerce et ses envies (COMMERCES, ENVIES, donnees.js), l'affiche s'écrit, l'enveloppe l'avale et s'envole, le message s'ouvre (WHATSAPP, sinon e-mail)
scripts/vitrine.js            « Mes projets » : quatre grandes pages, chacune dans sa robe, vers sa fiche (projets-donnees.js, une seule source)
scripts/plein.js              le plein écran : tous les boutons data-plein (devant le Mac, dans la console, dans la tête) ; caché si le navigateur ne sait pas ; le curseur, lui, n'est une main que quand on tire
scripts/vol.js                « Une idée ? » : le facteur traverse des nuages de lettres au défilement, de la nuit à l'orange (ETAPES_VOL, donnees.js)
scripts/parler.js             « On fait le tien ? » en trois pas : commerce, envies, rendez-vous proposé (HEURES) ; l'affiche s'écrit, l'enveloppe l'emporte ; WHATSAPP rempli, le message part là et le lien « Plutôt WhatsApp » s'affiche
scripts/ticket.js             « Comment ça se passe » : des lettres flottent, le bouton les fait tisser le ticket ; une fois sorti, il reste (ETAPES, donnees.js)
scripts/chargeur.js           le chargeur : deux petits traits en lettres blanches, une faille, le fond qui se consume en lettres ; le Mac s'ouvre dessous ; la page attend dessous (classes en-charge et avant-entree, posées dans index.html) ;
scripts/trace.js              SEA : le curseur à sa vraie taille, sans son nom, et un serpent de lettres qui ne se touchent jamais ; une section qui porte data-etape et data-cote est sur sa route
scripts/glyphes.js            la planche de lettres, copie du héros de Cab Store
scripts/ordinateur/           copie de SEA, outils/3DWEB/moteurs (clavier, ilot, ordinateur) : on corrige là-bas
films/                        clips filmés image par image ; le carnet vient de SEA, outils/3DWEB/livre, modèle « carnet-clip » ; toujours à 60 images par seconde, sinon Chrome ralentit toute la page à 30 ; celui du Coran est flouté dans le fichier
images/loaders/               la première image du loader de chaque site, ordinateur et téléphone : à refaire si le loader change
images/ecrans/                vrais écrans de nos sites et de « Ma carte » ; WoKp y est sans texte
polices/                      Anybody (titres), Gabarito (tous les petits textes ; licence OFL), Knewave (l'affiche), Pacifico, et celles des sites : Bowlby One, Caprasimo, Chez Nous, Ultra (WoKp)
```

- **Essayer** : `python3 -m http.server` dans ce dossier, puis ouvrir l'adresse. Il faut un serveur (modules, films).
- **Les sites montrés** : Hashtag Bangers, Gusto Pizz', Chez Nous, et WoKp par ses figurines. Ce sont des maquettes : les Crédits le disent.
- **Visiter** agrandit la fenêtre du vrai site sans le recharger ; si le navigateur l'interdit, un nouvel onglet.
- **Dinislam est gardé** : flou, le cadenas de WoKp, « Muslim only », à la couleur du cœur (Clément, 31/12/2026, 5 h 27). Le cœur ouvre WhatsApp avec un message prêt : mettre son numéro dans `WHATSAPP`, donnees.js ; vide, il ouvre un e-mail déjà écrit.
- **WoKp ne se dévoile pas** : châssis seul, aucun texte, aucun lien vers la maquette (Clément, 31/12/2026, 2 h 43).
- **Une figurine de plus** : une image par ChatGPT (Codex du Mac, fiche `figurine-purple`), d'après la vraie poupée, avec le même socle et le même cadrage ; puis une planche de six débris. Les bords se nettoient avant (un alpha net, la couleur du dedans).
- **Inspirations** : SEA, `outils/3DWEB/inspirations.md` (masolide, builtbyruturaj, Dishop).

Sous chaque nom : « Site web » ou « Application », rien de plus (Clément, 31/12/2026, 5 h 17).

**La porte** (entree/, scripts/porte.js) : pas de code. Six origamis en vrais plis ; ils bougent au survol ou sous le doigt, un seul ouvre : la grue violette. Elle vole au centre, se déplie, et sa feuille devient le fond du chargeur. Une fois par onglet. Aucune consigne écrite : le nom de Charles Clément suffit. Changer celui qui ouvre : `cle: true` dans `entree/porte.js` ; le déroulé est réglé pour une feuille posée sur la pointe (grue, baleine, bateau). pliage.js et origamis.js : copies de Cab Store, on corrige là-bas. Sans WebGL, ils sont dessinés à plat et la grue ouvre quand même. Le dépôt est public : la porte arrête un visiteur, pas quelqu'un qui va lire les fichiers.

**Le lien privé** (coffre/) : le site en ligne est chiffré, dans `Site-SEA/maquettes/cc/` ; la clé est dans le lien, après le `#`, et ne part jamais sur le réseau. L'appareil qui a ouvert le lien une fois la garde. Publier : `node coffre/fermer.mjs <Site-SEA>/maquettes/cc`, puis commit et push de Site-SEA. `coffre/cle.txt` : à garder dans ce dépôt seulement s'il est privé ; la changer coupe tous les anciens liens. porte.html : la page « Page privée » ; gardien.js : il déchiffre, sur l'appareil.

**Les fiches, le vrai site vivant** (scripts/projet/vivant.js) : dans les MacBook et l'iPhone de devant, c'est le site en ligne, dans un iframe de la même adresse. On attend qu'il soit peint, on cale la section (« où », projets-donnees.js), on retire son bandeau ; la capture reste dessous. Un seul site chargé pour les trois MacBook : il va de l'un à l'autre. Un vivant à la fois au téléphone, deux à l'ordinateur ; loin du regard, ses scènes 3D sont éteintes et l'iframe retiré. Sur une autre adresse (localhost), seules les captures s'affichent. Le lien privé ne gêne pas : le gardien ne touche que ses propres fichiers. La molette et le doigt vertical font défiler la page, cliquer et glisser de côté agissent dans le site. Pas de `scroll-snap` : à la molette, il ramenait toujours au même écran ; la page se recentre seule si on s'arrête à moins d'un dixième d'écran.

**Les fiches, « Ce que j'ai fait »** : chaque dessin et chaque objet une fois dans la boule (champ `fait`) ; on en touche un, sa feuille s'ouvre dans la robe du projet (variables `--pli-…`, fait.css). Les trois lignes sont des faits, pris dans les README et METHODE de l'atelier du site. Les images f0 à f5 sont de vraies captures du site.

**Les bords des fiches** (`bords`, `arete`) : la matière couvre toute la ligne, se répète un nombre entier de fois, et aucune section ne la rogne (jamais `overflow: clip` en hauteur sur une section). Les tenders : `images/projets/hashtag/tenders.py`, refaits depuis la photo de l'atelier.

**La fin** (fin.js) : chaque fiche mène à la suivante ; la dernière de PROJETS s'arrête sur « On fait le tien ? ».

**La carte graphique** (scripts/carte.js) : un téléphone ne garde que huit scènes 3D. Les pièces lourdes de la console (LOURDS, console/ecrans.js) se montent quand on les regarde et se démontent après : une à la fois au téléphone, trois à l'ordinateur ; les deux gouttes partagent une seule scène (EAU, goutte.js).

**Une page dans un écran de la console** : la fenêtre (.osc__ecran .fenetre) reste à plat dans sa perspective, jamais `preserve-3d` ; sinon Chrome vise à côté de l'iframe, et ni la molette ni le clic ne l'atteignent.

**L'ouverture** : la faille s'ouvre en entier, puis le Mac arrive et se lève, puis les lettres poussent dans les quatre angles ; CIS s'écrit dans l'écran du Mac. Tant qu'on n'est pas entré une fois dans le Mac, la page ne défile pas (classe `devant-mac`, sessionStorage `cis-mac`).

**La barre d'une fenêtre** porte toujours « Propriété intellectuelle de Charles Clément », au milieu (SIGNE, donnees.js), jamais une consigne. **Les menus de la console** ont la forme de la laque (images/boutons/menu.svg : les deux bouts gardent leur dessin, le milieu s'étire).
