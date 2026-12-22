# Project Noussa

Un cadeau d’anniversaire en neuf chapitres. Un avion de papier quitte Monastir et dépose un parchemin scellé. Il ouvre le chemin vers un album, une fête, un ciel de vœux et deux lettres personnelles. Le voyage se termine sur la Méditerranée.

## Démarrer en local

Utiliser Node.js 20.9 ou plus récent avec npm. Le projet a été testé sous Windows avec Node.js 22.14 et Chrome. Dans ce dossier, ouvrir PowerShell et lancer les commandes suivantes pour une copie neuve.

```powershell
npm.cmd ci
npm.cmd run setup
npm.cmd run dev -- --port 3210
```

Ouvrir [la première scène](http://127.0.0.1:3210/). Le serveur écoute uniquement sur cette machine. Si les dépendances sont déjà installées, seule la dernière commande est nécessaire. Pour arrêter le serveur lancé depuis le terminal, utiliser Ctrl+C.

- `npm run setup` vérifie la présence des médias et la cohérence du manifeste avant chaque build.
- Les quatre chiffres du jeu sont `2312` (23 décembre). La réponse figure dans [code.json](public/cadeau/code.json). Le clavier accepte aussi les chiffres physiques, Retour arrière et Suppr.
- La mélodie instrumentale ou la musique configurée démarre à l’ouverture du voyage si le navigateur l’autorise. Sinon, elle démarre au premier toucher, au premier clic ou à la première pression sur une touche d’action. Le bouton haut-parleur permet de la couper et de la relancer. Le tempo, le registre et l’accompagnement de la mélodie instrumentale évoluent avec chaque chapitre. Le microphone reste facultatif.
- Le lien principal commence par le voyage. Les liens directs vers les chapitres fonctionnent en local et en production, par exemple `/?scene=album` et `/?scene=final`.

| Chapitre | Aperçu local | Interaction |
| --- | --- | --- |
| 1 | [Voyage](http://127.0.0.1:3210/?scene=voyage) | Survoler la carte, passer le vol ou parcourir le tracé avec le curseur à l’arrivée |
| 2 | [Parchemin scellé](http://127.0.0.1:3210/?scene=secret) | Briser le sceau pour l’indice, saisir le code et corriger les chiffres |
| 3 | [Révélation](http://127.0.0.1:3210/?scene=revelation) | Lire la dédicace et manipuler le rouleau par son bord inférieur |
| 4 | [Album](http://127.0.0.1:3210/?scene=album) | Faire défiler les images, lancer le diaporama ou déplacer et retourner les cartes de la galaxie |
| 5 | [Gâteau](http://127.0.0.1:3210/?scene=gateau) | Toucher le gâteau ou autoriser le micro et souffler |
| 6 | [Étoiles](http://127.0.0.1:3210/?scene=etoiles) | Relier les étoiles, lire les vœux et essayer le défi de l’ingénieure |
| 7 | [Amitié](http://127.0.0.1:3210/?scene=amitie) | Lire à son rythme |
| 8 | [Distance](http://127.0.0.1:3210/?scene=distance) | Revenir à la première lettre ou avancer |
| 9 | [Final](http://127.0.0.1:3210/?scene=final) | Rejouer la constellation, ouvrir les lettres pour plus tard ou revoir l’album |

Les flèches gauche et droite font défiler les souvenirs. Échap ferme les dialogues. Les touches Tab et Maj+Tab parcourent les commandes. Le réglage système de réduction des animations raccourcit le parcours. Le diaporama reste volontaire. La position dans l’album est gardée pendant la visite, jusqu’au rechargement de la page.

Après une courte pause, une petite main indique où toucher, glisser ou tracer. Elle s’efface au premier geste. Le bouton en forme de main, en haut à droite, masque ou réactive les indices pour la visite. Si la réduction des animations est activée, le geste reste fixe.

Les vidéos démarrent sans son dès leur arrivée au centre de l’album. On peut les mettre en pause, les agrandir et, si elles ont une piste audio, activer le son. Le diaporama attend la fin d’une vidéo avant de passer au souvenir suivant. Si le navigateur bloque la lecture automatique, toucher le bouton de lecture sur la vidéo.

### Sur iPhone

Une fenêtre explique l’ajout à l’écran d’accueil lors de la première visite sur iPhone. « Installer sur mon iPhone » permet de la rouvrir. Depuis une messagerie, copier le lien pour l’ouvrir dans Safari. En développement, [simuler le guide sur ordinateur](http://127.0.0.1:3210/?iphone=1).

1. Ouvrir le site en HTTPS sur l’iPhone. Dans Safari, choisir « Partager » puis « Sur l’écran d’accueil ». Si l’option « Ouvrir comme app web » apparaît, l’activer et toucher « Ajouter ».
2. Toucher l’icône « Mon cadeau » pour ouvrir l’app web. Une connexion Internet est nécessaire pour accéder au cadeau, saisir le code et consulter les souvenirs.

### Les surprises

- Dans la galaxie, déplacer une carte pour changer sa place ou l’ouvrir pour découvrir le mot au dos. Le curseur parcourt toute la collection. Les dates s’affichent si elles sont renseignées. L’ordre suit le manifeste.
- Toucher ou relier deux étoiles différentes révèle une étoile secrète. Le défi de l’ingénieure se retrouve également au final. Relier les quatre contacts dans l’ordre, par glissement, au clavier ou en les touchant. Un lien donne directement accès au diplôme. Le navigateur dessine et exporte le PNG de 2 200 × 1 550 pixels localement.
- Au final, toucher le prénom dans les étoiles pour rejouer son apparition. Si un véritable vocal est configuré, son démarrage relance aussi le dessin. En mode de réduction des animations, le prénom apparaît immédiatement.
- Après une première visite aux lettres pour plus tard, un raccourci apparaît à l’accueil du même navigateur. Le stockage local ne conserve que le drapeau `lettres-ouvertes`. L’ouverture demande toujours le code. Si le stockage est bloqué, les enveloppes restent accessibles au final.

## Personnaliser le cadeau

Les textes et le manifeste se trouvent dans `public/cadeau/`. Enregistrer les fichiers JSON en UTF-8 et garder les noms de fichiers simples. Vérifier que chaque nouveau média est suivi dans Git en ajoutant son chemin aux exceptions de `.gitignore`.

### Photos et vidéos

1. Placer les souvenirs dans `public/souvenir/`. Utiliser des images JPG, JPEG, PNG, WebP ou AVIF et des vidéos MP4. Pour une vidéo, ajouter une image d’aperçu dans `thumb` et préciser `"hasAudio": false` si le clip est muet. Préparer les orientations et retirer les métadonnées de localisation avant tout partage.
2. Remplir `public/cadeau/album.json` avec un tableau d’objets suivant [le manifeste d’exemple](album.example.json). Conserver `[]` en attendant les photos.
3. Donner à chaque entrée un `id` unique stable, un nom de fichier `src`, une description accessible `alt` et un nombre `order`. Le tri s’effectue par ordre croissant. Les champs `title`, `caption`, `note` et `date` sont facultatifs. La date s’affiche telle quelle. Une `note` remplace le message au verso de cette photo et ajoute « Lire le mot » sous le souvenir. « Toutes les cartes » ouvre la collection.
4. Pour les grandes collections, ajouter `thumb` avec le nom d’une miniature légère. `focus: [50, 35]` place le point important à 50 % sur l’axe horizontal et à 35 % sur l’axe vertical pour les aperçus recadrés. La photo principale et le lecteur agrandi conservent le cadre complet.
5. Reporter un `id` dans `finalMemory` de `public/cadeau/gift.json` pour la photographie du final. Un identifiant vide ou inconnu laisse le ciel visible.

Le moteur accepte une liste de longueur variable. Il garde autour du souvenir sélectionné deux voisins et jusqu’à cinq miniatures. La grille complète charge les images à la demande. La préparation du build signale les fichiers manquants et les identifiants en double.

Sans photo réelle, le développement affiche dix cartes marines originales. [Essayer 80 cartes](http://127.0.0.1:3210/?scene=album&demo=80) ou [couper les illustrations](http://127.0.0.1:3210/?scene=album&demo=0). Les valeurs 1 à 500 servent au générateur de test uniquement. Avec un manifeste vide, la production affiche une dédicace, les cartes de la galaxie sans images et le passage au gâteau.

### Textes, voix et signature

La structure de [gift.example.json](gift.example.json) décrit `public/cadeau/gift.json`. Modifier les champs voulus en gardant la même structure.

| Champs | Usage |
| --- | --- |
| `recipient`, `name`, `sender` | Nom, surnom et signature manuscrite |
| `from`, `to` | Libellés courts du voyage symbolique |
| `hint`, `retryHint` | Indice du sceau et deuxième indice facultatif après une erreur. Ces textes sont accessibles avant l’ouverture. |
| `intro`, `wish`, `wishSign` | Dédicace, vœu du gâteau et sa signature |
| `albumReply`, `capsuleIntro` | Libellé facultatif du bouton qui ouvre l’album et introduction facultative aux enveloppes |
| `lastReply` | Échange facultatif au final. L’objet contient `button` pour la réplique à toucher, `answer` pour la réponse et `aside` pour sa chute. Sans cet objet, aucun bouton de réponse ne s’affiche. |
| `wishes`, `secretWish`, `motto` | Six couples de titre et texte. L’étoile secrète affiche `secretWish` si ce champ est rempli, sinon la devise `motto`. |
| `chapters`, `letters` | Deux titres et deux listes de paragraphes |
| `verse`, `postcards` | Texte sans photo et messages des cartes. Les messages se répètent si les photos sans mot personnalisé dépassent la collection. |
| `capsule` | Enveloppes avec titre `title`, formule d’ouverture `salute` et paragraphes `lines` |
| `certificate`, `certificateSign`, `circuitNote` | Dédicace, validation du diplôme et mot sur le circuit |
| `closing`, `greeting` | Dernières phrases et salut |
| `signature` | Nom facultatif d’une image de signature |
| `voice`, `transcript` | Fichier du véritable message parlé et transcription facultative |
| `music` | Fichier musical distinct du vocal |
| `approvedUrl` | Laisser vide tant que l’URL définitive n’a pas été validée |

Déposer la voix et la musique dans `public/souvenir/`, par exemple `message.m4a` et `musique.mp3`. Renseigner uniquement les noms dans `voice` et `music`. Les formats audio servis sont MP3, M4A, WAV et OGG. Vérifier le codec réel sur les appareils destinataires. Le lecteur utilise la durée du fichier et une barre de progression. Le vocal et la demande du micro interrompent la musique et le replay coupe les deux. L’absence du vocal masque le lecteur.

Le micro est ouvert à la demande. Web Audio mesure le niveau sonore local pendant 15 secondes au maximum. Un bruit soutenu peut aussi déclencher l’extinction. Les pistes sont arrêtées dès la détection, l’annulation, le changement de scène ou la mise en arrière-plan. Aucun enregistrement ni envoi du signal. Pour le jeu sans micro, toucher le gâteau ou activer le bouton.

### Collection de parchemins

Le sceau de cire porte l’initiale N dans `public/art/rouleau.webp`. La feuille ouverte, `public/art/parchemin.webp`, est découpée par CSS en neuf zones. Les enroulements restent de taille stable et le corps de la lettre suit la hauteur des paragraphes. La dédicace, le vœu et les petits billets utilisent ce même papier. Les ornements, le Ribat et le voilier sont dessinés en SVG dans `src/components/Manuscript.tsx`. Les mouvements sont définis dans `src/styles/manuscript.css`.

Conserver les messages dans les champs de `public/cadeau/gift.json`. Les modifications du texte n’exigent aucune intervention sur les images. Le message final reste directement sur la mer et le ciel. La carte est une interprétation stylisée de la traversée. Le N du circuit et le tracé de NOUSSA dans le ciel sont spécifiques à ce cadeau. Un autre surnom au final utilise des lettres typographiques.

## Accès public

Les lettres, les indices, les photos et les vidéos sont accessibles directement depuis le site et le dépôt GitHub. Le navigateur vérifie la date du jeu sur place. Aucune session, aucun cookie d’accès et aucune variable de configuration ne sont nécessaires. Les directives `noindex` demandent aux moteurs de recherche de ne pas répertorier le site. Toute personne ayant le lien peut consulter et télécharger les fichiers.

## Vérifier

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
npm.cmd run build
npm.cmd run start -- --port 3211
```

Les tests Playwright utilisent Chrome installé et démarrent le serveur de développement sur le port 3210 si nécessaire. Les scénarios à taille fixe demandent explicitement les illustrations de démonstration. Le test des répliques utilise la configuration publiée et ouvre le premier mot si le premier souvenir en contient un.

Pour vérifier le build en local, ouvrir [la version de production](http://127.0.0.1:3211/) après la dernière commande. Les deux serveurs peuvent coexister sur leurs ports respectifs.

## Organisation

- `src/app` contient le point d’entrée Next.js, le manifeste et les illustrations de démonstration.
- `src/components` regroupe la navigation, les dialogues, les contrôles sonores et le micro.
- `src/scenes` contient le vol, le parchemin scellé, la révélation, l’album, le gâteau, les étoiles, les lettres et le final.
- `src/lib` rassemble les types, le chargement du contenu public et le générateur de démonstration.
- `src/styles` définit la palette, les échelles de taille, la typographie, les animations et les ajustements des écrans courts.
- `public/art` contient les illustrations originales du Ribat, du gâteau et des deux parchemins ainsi que les lumières en SVG. Conserver le ratio et les points de repère si ces images changent.
- `tests` regroupe les scénarios de navigation, de géométrie du vol, de galerie, de micro simulé, de musique, de diplôme, de lettres et d’affichage responsive.
