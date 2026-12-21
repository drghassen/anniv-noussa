# Project Nouss

Un cadeau d’anniversaire en neuf chapitres. Un avion de papier quitte Monastir et dépose un parchemin scellé. Il ouvre le chemin vers un album, une fête, un ciel de vœux et deux lettres personnelles. Le voyage se termine sur la Méditerranée.

## Démarrer en local

Utiliser Node.js 20.9 ou plus récent avec npm. Le projet a été testé sous Windows avec Node.js 22.14 et Chrome. Dans ce dossier, ouvrir PowerShell et lancer les commandes suivantes pour une copie neuve.

```powershell
npm.cmd ci
npm.cmd run setup
npm.cmd run dev -- --port 3210
```

Ouvrir [la première scène](http://127.0.0.1:3210/). Le serveur écoute uniquement sur cette machine. Si les dépendances et le dossier privé sont déjà présents, seule la dernière commande est nécessaire. Pour arrêter le serveur lancé depuis le terminal, utiliser Ctrl+C.

- `npm run setup` crée les fichiers privés manquants sans écraser les fichiers existants. Une copie Git neuve contient des textes d’exemple et reçoit un nouveau code local.
- Le fichier `private/code.txt` contient exactement quatre chiffres. Conserver les zéros initiaux. Consulter le fichier en privé. Le clavier accepte aussi les chiffres physiques, Retour arrière et Suppr.
- Le son est coupé à l’arrivée. Le bouton haut-parleur active une courte mélodie instrumentale synthétisée en local, ou la musique configurée. Le microphone reste facultatif.
- En développement, naviguer directement avec les liens ci-dessous. En production, le parcours démarre toujours au début.

| Chapitre | Aperçu local | Interaction |
| --- | --- | --- |
| 1 | [Voyage](http://127.0.0.1:3210/?scene=voyage) | Démarrer, passer ou rejouer le vol |
| 2 | [Parchemin scellé](http://127.0.0.1:3210/?scene=secret) | Saisir le code, effacer, afficher l’indice |
| 3 | [Révélation](http://127.0.0.1:3210/?scene=revelation) | Lire la dédicace |
| 4 | [Album](http://127.0.0.1:3210/?scene=album) | Balayer, utiliser les flèches, ouvrir la grille, zoomer, lancer le diaporama |
| 5 | [Gâteau](http://127.0.0.1:3210/?scene=gateau) | Toucher le gâteau ou autoriser le micro et souffler |
| 6 | [Étoiles](http://127.0.0.1:3210/?scene=etoiles) | Découvrir des souhaits ou poursuivre directement |
| 7 | [Amitié](http://127.0.0.1:3210/?scene=amitie) | Lire à son rythme |
| 8 | [Distance](http://127.0.0.1:3210/?scene=distance) | Revenir à la première lettre ou avancer |
| 9 | [Final](http://127.0.0.1:3210/?scene=final) | Écouter le vocal disponible, revoir l’album ou recommencer |

Les flèches gauche et droite font défiler les souvenirs. Échap ferme les dialogues. Les touches Tab et Maj+Tab parcourent les commandes. Le réglage système de réduction des animations raccourcit le parcours. Le diaporama reste volontaire. La position dans l’album est gardée pendant la visite, jusqu’au rechargement de la page.

## Personnaliser le cadeau

Tous les contenus personnels se trouvent dans `private/`, ignoré par Git. En conserver une sauvegarde séparée. Garder les noms de fichiers simples, sans sous-dossiers ni chemins absolus. Enregistrer les fichiers JSON en UTF-8, puis actualiser la page.

### Photos

1. Placer les images originales destinées au cadeau dans `private/media/`. Formats acceptés par la route locale — JPG, JPEG, PNG, WebP et AVIF. Préparer les orientations et retirer les métadonnées de localisation avant tout partage.
2. Remplir `private/album.json` avec un tableau d’objets suivant [le manifeste d’exemple](album.example.json). Conserver `[]` en attendant les photos.
3. Donner à chaque entrée un `id` unique stable, un nom de fichier `src`, une description accessible `alt` et un nombre `order`. Le tri s’effectue par ordre croissant. Les champs `title`, `caption` et `date` sont facultatifs. La date s’affiche telle quelle.
4. Pour les grandes collections, ajouter `thumb` avec le nom d’une miniature légère. `focus: [50, 35]` place le point important à 50 % sur l’axe horizontal et à 35 % sur l’axe vertical pour les aperçus recadrés. La photo principale et le lecteur agrandi conservent le cadre complet.
5. Reporter un `id` dans `finalMemory` de `private/gift.json` pour la photographie du final. Un identifiant vide ou inconnu laisse le ciel visible.

Le moteur accepte une liste de longueur variable. Il garde autour du souvenir sélectionné deux voisins et jusqu’à cinq miniatures. La grille complète charge les images à la demande. Les entrées absentes, les doublons et les images illisibles sont écartés.

Sans photo réelle, le développement affiche dix cartes marines originales. [Essayer 80 cartes](http://127.0.0.1:3210/?scene=album&demo=80) ou [couper les illustrations](http://127.0.0.1:3210/?scene=album&demo=0). Les valeurs 1 à 500 servent au générateur de test uniquement. Avec un manifeste vide, la production affiche une dédicace et le passage au gâteau.

### Textes, voix et signature

La structure de [gift.example.json](gift.example.json) décrit `private/gift.json`. Modifier les champs voulus en gardant la même structure.

| Champs | Usage |
| --- | --- |
| `recipient`, `name`, `sender` | Nom, surnom et signature manuscrite |
| `from`, `to` | Libellés courts du voyage symbolique |
| `hint` | Indice qui garde les quatre chiffres secrets |
| `intro`, `wish`, `wishSign` | Dédicace, vœu du gâteau et sa signature |
| `wishes`, `motto` | Six couples de titre et texte, puis la phrase surprise |
| `chapters`, `letters` | Deux titres et deux listes de paragraphes |
| `closing`, `greeting` | Dernières phrases et salut |
| `signature` | Nom facultatif d’une image de signature |
| `voice`, `transcript` | Fichier du véritable message parlé et transcription facultative |
| `music` | Fichier musical distinct du vocal |
| `approvedUrl` | Laisser vide tant que l’URL définitive n’a pas été validée |

Déposer la voix et la musique dans `private/media/`, par exemple `message.m4a` et `musique.mp3`. Renseigner uniquement les noms dans `voice` et `music`. Les formats audio servis sont MP3, M4A, WAV et OGG. Vérifier le codec réel sur les appareils destinataires. Le lecteur utilise la durée du fichier et une barre de progression. Le vocal interrompt la musique et le replay coupe les deux. L’absence du vocal masque le lecteur.

Le micro est ouvert à la demande. Web Audio mesure le niveau sonore local pendant 15 secondes au maximum. Un bruit soutenu peut aussi déclencher l’extinction. Les pistes sont arrêtées dès la détection, l’annulation, le changement de scène ou la mise en arrière-plan. Aucun enregistrement ni envoi du signal. Pour le jeu sans micro, toucher le gâteau ou activer le bouton.

### Collection de parchemins

Le sceau de cire porte l’initiale N dans `public/art/rouleau.webp`. La feuille ouverte, `public/art/parchemin.webp`, est découpée par CSS en neuf zones. Les enroulements restent de taille stable et le corps de la lettre suit la hauteur des paragraphes. La dédicace, le vœu et les petits billets utilisent ce même papier. Les ornements, le Ribat et le voilier sont dessinés en SVG dans `src/components/Manuscript.tsx`. Les mouvements sont définis dans `src/styles/manuscript.css`.

Conserver les messages dans les champs de `private/gift.json`. Les modifications du texte n’exigent aucune intervention sur les images. Le message final reste directement sur la mer et le ciel.

## Confidentialité

- Le serveur de développement accepte les aperçus directs et les médias locaux. Le garder sur `127.0.0.1`. Ne jamais partager un tunnel vers ce serveur.
- Le mode production envoie d’abord la couverture et l’indice. La validation du jeu se fait sur le serveur. Les lettres et le manifeste sont retournés après ouverture. Un cookie HttpOnly limite la lecture aux fichiers déclarés pour deux heures dans ce processus Node. Redémarrer le serveur invalide les accès existants.
- Les quatre chiffres représentent un jeu. Avant tout hébergement, prévoir un véritable contrôle d’accès, HTTPS, une protection contre les tentatives répétées et un stockage privé adapté au serveur. Les fichiers locaux, captures et journaux peuvent contenir des données personnelles. Vérifier les droits de partage de chaque média.
- Aucune URL publique ou image QR n’est intégrée. `approvedUrl` est une réserve de configuration. La création du QR attendra une validation indépendante de l’adresse finale.

## Vérifier

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
npm.cmd run build
npm.cmd run start -- --port 3211
```

Les tests Playwright utilisent Chrome installé et démarrent le serveur de développement sur le port 3210 si nécessaire. Ils utilisent les illustrations de test. Les scénarios éditoriaux supposent un album privé vide. Exécuter ces scénarios sur une copie de test avant d’intégrer les fichiers définitifs. Ne jamais effacer une collection personnelle pour lancer les tests.

Pour vérifier le build en local, ouvrir [la version de production](http://127.0.0.1:3211/) après la dernière commande. Les deux serveurs peuvent coexister sur leurs ports respectifs.

## Organisation

- `src/app` contient le point d’entrée Next.js et les routes de lecture.
- `src/components` regroupe la navigation, les dialogues, les contrôles sonores et le micro.
- `src/scenes` contient le vol, le parchemin scellé, la révélation, l’album, le gâteau, les étoiles, les lettres et le final.
- `src/lib` rassemble les types, le chargement local, les sessions temporaires et le générateur de démonstration.
- `src/styles` définit la palette, les échelles de taille, la typographie, les animations et les ajustements des écrans courts.
- `public/art` contient les illustrations originales du Ribat, du gâteau et des deux parchemins ainsi que les lumières en SVG. Conserver le ratio et les points de repère si ces images changent.
- `tests` regroupe les scénarios de navigation, de géométrie du vol, de galerie, de micro simulé et d’affichage responsive.
