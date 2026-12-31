// Les fiches de projet (projets/<id>/) : tout ce qu'elles disent et montrent. Un projet de plus : son fichier ici, sa
// place dans PROJETS, sa ligne dans les cinq pages, ses images dans images/projets/<id>/, et une page
// projets/<id>/index.html copiée d'une autre (data-projet, le titre et sa direction artistique changent).
// Vérité d'abord : ce sont des maquettes de Charles Clément, à son initiative. Jamais un client, un chiffre, un
// résultat ou un avis inventé.
//   fonds : [accueil, idée, direction, écrans, téléphones, travail] ; encres : la couleur du texte sur chacun ;
//     bords : la matière posée entre deux sections, dans l'ordre
//   palette : [code, nom, encre] ; lettres : [police, mot écrit en grand, où elle sert, la part de la largeur qu'il
//     prend]
//   ce que seule une direction artistique lit (projets/<id>/direction.js) : objets [image, nom, matière] et pieces
//     [image, geste, taille, nom] de Chez Nous ; murs, le nombre de peintures de Cab Store
//   perso : [planche de poses, combien, côté, largeur sur hauteur d'une pose] ; autour : [image, gauche, haut,
//     largeur, penché] ; mur : leurs dessins au trait en fond ; peint : la peinture dans les coins ; haut : titres en
//     capitales
//   ecrans : [image, titre, ce qu'on y fait, où le vrai site s'arrête] ; tel : [image, couleur du haut, où il
//     s'arrête] ; « où » : { ou: la section, plus, large } (modules/fiche/vivant.js), vide = son accueil
//   vif : ce qu'on retire du site dans un appareil (son bandeau, ses cookies) ; voile : son loader, on attend qu'il
//     parte ; deja : la note qu'il garde quand son mot d'accueil a été lu
//   arete : pour chaque bord, la part de l'image au-dessus de la ligne (la moitié si rien n'est dit), ou [cette part,
//     sa taille]
//   fait : les objets de la boule ; nom : le titre ; vue : une vraie image du site, ou un film ; objets : depuis
//     images/ ; dit : trois lignes courtes, vraies, prises dans les README et METHODE de l'atelier du site
// L'ordre des fiches, partout : « Mes projets », et le projet d'après au bas de chaque fiche. Leurs fichiers se
// chargent avant celui-ci.
const PROJETS = [FICHE_HASHTAG, FICHE_GUSTO, FICHE_CHEZNOUS, FICHE_CAB];
