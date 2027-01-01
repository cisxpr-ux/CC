# CC

Le portfolio de Charles Clément. En ligne : https://cisxpr-ux.github.io/CC/. @SU, pas encore validé.

Le site se sert tel quel, sans construction : ce qui est dans le dossier est ce que le visiteur reçoit. Les choix de Clément et les pièges : [METHODE.md](METHODE.md).

```
index.html                la page : son ordre, ses feuilles, ses scripts

contenu/                  tout ce qui se change sans coder, un fichier par section
├── signature.js          ce que porte la barre de chaque fenêtre
├── sites.js              les sites montrés              ├── agence.js    les métiers, les lignes du ticket
├── wokp.js               les statues et leurs débris    ├── vol.js       les phrases du facteur
├── boule.js              les objets et leurs familles   ├── parler.js    commerces, envies, heures, WHATSAPP
├── applis.js             les applications               ├── console.js   le menu (MENU) et les palettes
└── projets/              une fiche par projet ; ordre.js dit leur ordre, et ce que veut dire chaque champ

modules/                  une section, un dossier : ses scripts et sa feuille
├── chargeur/             les yeux de SEA, la faille ; la page attend dessous (en-charge, avant-entree)
├── tete/                 la laque, l'autocollant, le menu où nage la goutte, la bombe
├── ouverture/            le chemin de l'entrée ; bureau.js, l'écran du Mac ; lettres.js, la matière en lettres
├── console/              dans l'écran : osc.js où l'on est, croix.js, vagues.js, bruits.js, manette.js
│   └── ecrans/           ecrans.js les monte tous ; un fichier par écran : palettes, burger (et splash), canettes, jeu,
│                         panier, architecture, cerveau (« Ses outils »), fabrique.css ; responsive/, les trois appareils
├── sites/                chaque site sur son côté, figé sur son loader ; on clique, on est dedans
├── wokp/                 les statues devant le shell, puis dedans
├── boule/                Orbit & Wall : la boule, le mur, la boîte
├── applis/               les clips ; Dinislam est gardé
├── vitrine/              « Mes projets » : quatre pages, chacune dans sa robe, vers sa fiche
├── agence/               « Ton commerce, en grand » ; ticket.js et mur.js, « Comment ça se passe »
├── vol/                  « Une idée ? » : le facteur traverse les nuages de lettres
├── parler/               « On fait le tien ? » : commerce, envies, rendez-vous ; l'enveloppe l'emporte
├── credits/              leur fenêtre
├── trace/                SEA et sa traînée ; une section qui porte data-etape et data-cote est sur sa route
└── fiche/                une fiche de projet : accueil, idee, direction, ecrans, tels, fait, fin ; socle.js le commun,
                          vivant.js le vrai site dans les appareils, boule.js la boule d'objets

noyau/                    le commun
├── styles/               polices, commun (page et fiches), base (la page), fenetre, bordures, plein
├── detecteur/            le détecteur de bugs : guet.js en premier, veille.js ensuite
├── appareils/            le MacBook et l'iPhone de face, pour les fiches et « Mes projets » ; l'iPhone en 3D
├── ordinateur/           le Mac en 3D : clavier, îlot, ordinateur
├── porte.js              premier script après le guet : fermée, elle renvoie à entree/
└── bordures.js, plein.js, gestes.js, goutte.js, glyphes.js, carte.js, modele.js

projets/<id>/             l'adresse de chaque fiche : index.html, et sa direction artistique à elle (direction.js, .css)
├── hashtag/              le mur à la bombe, les matières, la rue des cagoulés
├── gusto/                liquide.js, matieres.js, pieces.js ; feuille.js, la seule carte graphique
├── cheznous/volumes/     les volumes ; preparer.py refait images et formes.json depuis l'atelier du vrai site
└── cab/                  telephones.js, mur.js, roue.js, depliant.js, pendus.js, etagere.js ; rendu.js, la carte graphique

entree/                   la porte : six origamis, la grue ouvre
jeu/                      Rubix'Z, une page à part : mondes.js, partie.js, cube.js ; logo/dessin.html puis finir.py font le logo
canettes/                 les canettes de chaque site, montées par monter.mjs ; vitrine.css et .js sont à nous
lib/                      Three.js, une seule fois pour tout le site
images/ films/ polices/   par sujet
coffre/                   le lien privé : fermer.mjs chiffre le site
cerveau/                  outils.json, lu par « Ses outils » ; releve.mjs le refait
```

## Essayer

`python3 -m http.server` dans ce dossier, puis ouvrir l'adresse : il faut un serveur (modules, films).

## Changer

- **Un texte, un site, un objet, une heure** : une ligne dans `contenu/`.
- **Un projet de plus** : `contenu/projets/ordre.js` dit les cinq gestes.
- **Une figurine de plus** : une image d'après la vraie poupée, même socle, même cadrage ; puis une planche de six débris, aux bords nets.
- **Retirer une section** : sa balise dans `index.html`, sa feuille et son script ; les autres tiennent debout.

## Des copies, à corriger chez elles

| Ici | Chez |
|---|---|
| `noyau/ordinateur/`, `noyau/detecteur/detecteur.js`, `modules/boule/boule.js` | SEA : `outils/studio-web/animation/moteurs`, `outils/studio-web/controle/surveillance/site`, `outils/studio-web/construction/site-vitrine/pieces/sphere` |
| `noyau/glyphes.js`, `noyau/modele.js`, `modules/console/` (osc, croix, vagues, bruits, manette), `entree/pliage.js`, `entree/origamis.js`, `projets/cab/matiere.js` | Cab Store |
| `canettes/<site>/` | chaque site, puis `node canettes/monter.mjs <SEA> <dossier des dépôts> <dossier où esbuild est installé>` ; Chez Nous se bâtit d'abord dans son dépôt (`Site-ChezNous`). Remontées le 1er janvier 2027 : OBG a le vrai logo Pepsi d'aujourd'hui |
| `images/responsive/`, les écrans Mac, iPad, iPhone (1440 × 898, 834 × 1170, 393 × 793) | Chez Nous, le même site dans les trois |

## Les images

- `images/fonds/`, `images/boutons/`, `images/loaders/`, `images/ecrans/`, `images/bordures/` : pris chez les vrais sites ; le loader se refait s'il change chez eux. Les bordures se raccordent.
- `images/enseigne/`, `images/mur/` : des planches faites avec ChatGPT. `images/projets/gusto/da/` : refaites par `images.py` ; les tenders de Hashtag : `tenders.py`.
- `images/architecture/cerveau.webp` : une vue de SEA réduite et floutée avant d'entrer ici ; jamais l'original.
- `films/` : filmés image par image, à 60 images par seconde, sinon Chrome ralentit toute la page ; celui du Coran est flouté dans le fichier.
- `noyau/appareils/iphone-15.glb` : fiedleradam358, CC BY 4.0. Les auteurs des modèles sont dans les Crédits d'`index.html`.

Les sites montrés sont des maquettes : les Crédits le disent. Inspirations : SEA, `outils/studio-web/construction/inspirations/`.
