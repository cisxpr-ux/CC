# CC

Le portfolio de Charles Clément. En ligne : https://cisxpr-ux.github.io/CC/. @SU, pas encore validé.

```
index.html · style.css        la page
scripts/donnees.js            tout ce qu'on montre : sites, figurines, objets, savoir-faire. Un de plus = une ligne ici
scripts/ouverture.js          le Mac vide au centre ; on entre, les fiches se battent, l'anneau s'ouvre, on passe au travers
scripts/lettres.js            les objets en lettres autour du Mac ; le curseur les écarte (glyphes.js : copie du héros de Cab Store)
scripts/sites.js              chaque site sur son côté, le vrai site dans une fenêtre penchée ; on entre dedans pour le défiler
scripts/trace.js              le curseur de CIS et sa traînée ; une section qui porte data-etape et data-cote est sur sa route
scripts/figurines.js          les poupées WoKp en figurines : l'une pousse l'autre, ses débris jaillissent
scripts/boule.js              la boule et le mur d'objets (copie branchée de SEA, outils/sites/pieces/sphere)
scripts/page.js               les applis, le message, la barre, les crédits
scripts/ordinateur/           copie de SEA, outils/3DWEB/moteurs (clavier, ilot, ordinateur) : on corrige là-bas
applis/carnet.html            monté par SEA, outils/3DWEB/livre/livre.mjs (modèle « carnet »)
films/ · images/ · polices/   film du Coran de Dinislam ; images (fiches/ : l'anneau, lettres/ : les objets en lettres) ; Anybody, Instrument Sans, Pacifico (OFL)
```

- **Essayer** : `python3 -m http.server` dans ce dossier, puis ouvrir l'adresse. Il faut un serveur (modules, films).
- **Les sites montrés** : Hashtag Bangers, Gusto Pizz', Chez Nous, et WoKp par ses figurines. Ce sont des maquettes : les Crédits le disent.
- **Entrer dedans** agrandit la fenêtre du vrai site sans le recharger ; si le navigateur l'interdit, un nouvel onglet.
- **Le déroulé de l'ouverture** est en secondes dans `ouverture.js` (`anneau(s)`), relevé sur le film de Clément du 31/12/2026, 2 h 17 ; le défilement le presse, il ne le casse pas.
- **Une figurine de plus** : une image par ChatGPT (Codex du Mac, fiche `figurine-purple`), d'après la vraie poupée, avec le même socle et le même cadrage ; puis une planche de six débris. Les bords se nettoient avant (un alpha net, la couleur du dedans).
- **Inspirations** : SEA, `outils/3DWEB/inspirations.md` (masolide, builtbyruturaj, Dishop).
