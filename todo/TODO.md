# TODO éducatif — Application photos d'événement

Stack : **Ionic 9 + Vue 3 (TypeScript) + Capacitor 8 + Firebase (Auth anonyme + Firestore) + SQLite**
Cible : **web mobile d'abord** (Firebase Hosting), **APK Android** ensuite.
Durée : jours 1-3 faits, puis **2 jours de 4 h de dev maximum par personne** (jours 4 et 5).
Si vous prenez du retard, faites seulement les tâches **P1**.

Base de départ : reprenez les conventions de `ionic-code-tp/tp-partie2/app-reference`
(`services/`, `composables/`, `types/`, `views/`, `router/`). Vous les connaissez déjà : ne réinventez rien.

---

## Suivi du temps : règles

- Chaque tâche dure **entre 5 et 30 min** en théorie, estimée au plus juste (ajouter un `v-model` = 5 min).
  Les colonnes du tableau :
  - **Théo.** : temps théorique estimé, en minutes (déjà rempli) ;
  - **Réel** : temps réellement passé, en minutes (à remplir **juste après** la tâche, pas de mémoire le soir) ;
  - **✔** : mettre `x` quand le critère de la tâche est atteint.
- Lancez un minuteur au début de chaque tâche (téléphone ou `ion-datetime`... ou simplement l'heure notée).
- **[Tous]** = les deux travaillent ensemble : le temps compte pour **chacun** des deux dans le récapitulatif.
- Pair programming : celui dont le prénom est indiqué est **pilote** (clavier), l'autre est **copilote**.
- **Règle du 1,5 ×** : si une tâche atteint 1,5 × son temps théorique (et au moins 15 min), arrêtez-vous et
  écrivez une ligne dans le *Journal des dépassements* (en bas) : ce qui bloque, ce que vous avez essayé.
  Puis découpez le reste en nouvelles tâches (ID `J4-07b`, `J4-07c`...). Un dépassement n'est pas une
  faute : c'est une information pour mieux estimer la suite.
- **Capacité** : 4 h (240 min) de dev par jour et par personne au maximum ; le planning en remplit
  environ 200 pour laisser de la marge aux bugs.
- Le soir : reportez les totaux du jour dans le **Récapitulatif** et commitez (`git commit -m "jour N: ..."`).
- Priorités : **P1** = obligatoire pour le CDC · **P2** = important · **P3** = bonus.
- Questions de compréhension : répondez par écrit dans `todo/REPONSES.md`, chacun à votre tour.

---

## Modèle de données (référence pour tous les jours)

```
evenements/{evenementId}
  titre: string
  type: 'anniversaire' | 'mariage' | 'bapteme' | 'soiree' | 'autre'
  date: Timestamp
  description: string
  createurUid: string          // uid Firebase anonyme du créateur
  createurNom: string
  creeLe: Timestamp            // serverTimestamp()

evenements/{evenementId}/participants/{uid}
  nom: string
  prenom: string
  rejointLe: Timestamp

evenements/{evenementId}/photos/{photoId}
  auteurUid: string
  auteurNom: string            // "Prénom Nom", dupliqué exprès (pas de jointure en NoSQL)
  image: string                // data URL JPEG base64, < 700 Ko
  creeLe: Timestamp
```

SQLite (sur le téléphone) :

```
evenements_rejoints(id TEXT PK, titre TEXT, date TEXT, role TEXT)   -- 'createur' | 'invite'
photos_en_attente(id INTEGER PK AUTOINCREMENT, evenement_id TEXT, image TEXT, cree_le TEXT)
```

---

## Jour 1 — Mise en place et premiers pas Firebase

**À apprendre** : différence SQL / NoSQL, collection / document / sous-collection, ce qu'est un `uid`,
pourquoi une clé API Firebase n'est pas un secret (la sécurité vient des règles).
Docs : Firestore « Data model », Auth « Anonymous authentication ».

| ID | Tâche | Dev | Prio | Théo. | Réel | ✔ |
|---|---|---|---|---|---|---|
| J1-01 | Créer le projet Ionic Vue TS (copie de la structure de `app-reference`), `npm run dev` fonctionne | Tomefy | P1 | 20 | 10 | ✔ |
| J1-02 | Alias `@/`, `.gitignore` (`node_modules`, `dist`, `.env`), premier commit | Tomefy | P1 | 15 | 5 | ✔ |
| J1-03 | Routes + pages vides : `/accueil`, `/evenements/nouveau`, `/evenements/:id`, `/e/:id`, `/e/:id/photos` | Tomefy | P1 | 20 | 20 | ✔ |
| J1-04 | Console Firebase : projet (plan **Spark**), ajouter une app **Web** | Tsimbina | P1 | 15 | | ✔ |
| J1-05 | Activer **Firestore** (mode test) et **Authentication > Anonyme** | Tsimbina | P1 | 10 | | ✔ |
| J1-06 | `npm install firebase`, `src/services/firebase.ts` exporte `app`, `db`, `auth` ; config dans `.env` (`VITE_FIREBASE_...`) | Tsimbina | P1 | 30 | | ✔ |
| J1-07 | Exercice jetable : bouton qui écrit `test/ping` (`setDoc`) puis le relit (`getDoc`), vérifier dans la console, puis supprimer | Tous | P1 | 30 | | ✔ |
| J1-08 | `src/services/auth.ts` : `connexionAnonyme()` (`signInAnonymously`) + `onAuthStateChanged` | Tsimbina | P1 | 30 | | ✔ |
| J1-09 | Appeler la connexion dans `main.ts` **avant** `app.mount` (comme `restaurerPanier()`), afficher l'`uid` | Tsimbina | P1 | 15 | | |
| J1-10 | Questions du jour dans `REPONSES.md` | Tous | P1 | 20 | | ✔ |

**Fini quand** : l'app se connecte en anonyme, l'`uid` s'affiche dans la console, et recharger donne **le même** `uid`.

**Questions** :
1. Pourquoi l'`uid` anonyme reste le même après rechargement ? Que se passe-t-il si on vide les données du navigateur ?
- Car elle est stocké dans le LocalStorage. Lorsque les données du navigateur sont vidées , firestore recrée un autre utilisateur

2. Quelle est la différence entre `setDoc` et `addDoc` ?
- `setDoc` agit comme un update et `addDoc` comme un insert

3. Pourquoi peut-on publier la config Firebase dans le code client sans danger, à condition d'avoir des règles ?
- La sécurité réelle des données repose entièrement sur les règles de sécurité côté serveur et sur l'authentification des utilisateurs
---

## Jour 2 — Types, règles de sécurité, formulaire de création

**À apprendre** : règles de sécurité Firestore (`request.auth.uid`, `resource.data`, `request.resource.data`),
`Timestamp` vs `Date`, `serverTimestamp()`.

| ID | Tâche | Dev | Prio | Théo. | Réel | ✔ |
|---|---|---|---|---|---|---|
| J2-01 | `src/types/evenement.ts` : `Evenement`, `NouvelEvenement`, `Participant`, `Photo`, type union `TypeFete` | Tomefy | P1 | 20 | | ✔ |
| J2-02 | `NouvelEvenementPage.vue` : `ion-input` (titre, nom créateur), `ion-select` (type), `ion-datetime`, `ion-textarea` | Tomefy | P1 | 30 | | ✔ |
| J2-03 | Validation : champs obligatoires, date non passée, messages d'erreur sous le+ | Tomefy | P1 | 30 | | |
| J2-04 | `npm i -g firebase-tools`, `firebase login`, `firebase init` (Firestore + Hosting) | Tsimbina | P1 | 20 | | |
| J2-05 | `firestore.rules` pour `evenements` : lecture si connecté, création si `createurUid == request.auth.uid`, modif/suppression par le créateur | Tsimbina | P1 | 30 | | |
| J2-06 | Règles `participants/{uid}` : chacun n'écrit **que** son propre document | Tsimbina | P1 | 20 | | |
| J2-07 | `firebase deploy --only firestore:rules` + Rules Playground : 1 cas autorisé, 1 cas refusé | Tsimbina | P1 | 25 | | |
| J2-08 | Questions du jour | Tous | P1 | 20 | | |

> **Reporté** : J2-04 → J4-11 ; J2-05 + J2-06 + J2-07 → J4-12 (pas encore de `firebase.json` dans le projet).

**Fini quand** : le formulaire valide (sans enregistrer) et les règles refusent un `createurUid` qui n'est pas le sien.

**Questions** :
1. Pourquoi `serverTimestamp()` plutôt que `new Date()` pour `creeLe` ?
- Car la création de l'evenement dépend du serveur et chaque appareil peuvent avoir leur propres dates .

2. Sans règles, que pourrait faire un invité malveillant avec l'ID d'un événement ?
- Il pourra changé les informations d'un événement d'une autre personne 

3. Dans les règles, quelle est la différence entre `resource.data` et `request.resource.data` ?
| Critère | `resource.data` | `request.resource.data` |
|---|---|---|
| Signification | Données actuelles du document | Nouvelles données demandées |
| État | Ancien état (BEFORE) | Nouvel état (AFTER) |
| `get` | Contient les données du document | Non pertinent |
| `create` | Document inexistant | Contient les données à créer |
| `update` | Contient les anciennes données | Contient les données après modification |
| `delete` | Contient les données à supprimer | Document inexistant |
| Utilisation | Vérifier les valeurs existantes | Vérifier les valeurs que le client veut enregistrer |

**Autrement dit :**
- `resource.data` = ce qui existe déjà dans Firestore.
- `request.resource.data` = ce que le client veut enregistrer dans Firestore.
---

## Jour 3 — Fonctionnalité 1 (créer) et 2 (partager)

**À apprendre** : `addDoc`, `query` + `where` + `orderBy`, `onSnapshot` (temps réel) et **désabonnement**.
Rappel fiche 02 : une page Ionic reste en cache, `onUnmounted` n'est pas appelé à chaque navigation ;
utilisez `onIonViewWillEnter` / `onIonViewWillLeave`.

| ID | Tâche | Dev | Prio | Théo. | Réel | ✔ |
|---|---|---|---|---|---|---|
| J3-01 | `src/services/evenements.ts` : `creerEvenement(data)`, `getEvenement(id)` (les pages n'appellent jamais Firestore directement) | Tsimbina | P1 | 30 | | ✔ |
| J3-02 | `ecouterMesEvenements(uid, callback)` qui retourne la fonction de désabonnement | Tsimbina | P1 | 25 | | ✔ |
| J3-03 | Brancher le formulaire : `ion-loading`, `ion-toast` en cas d'erreur, redirection vers `/evenements/:id` | Tomefy | P1 | 30 | | ✔ |
| J3-04 | Accueil : liste « Mes événements » en temps réel, abonnement dans `onIonViewWillEnter`, désabonnement dans `onIonViewWillLeave` | Tomefy | P1 | 30 | | ✔ |
| J3-05 | Erreur « requires an index » : créer l'index via le lien, comprendre pourquoi | Tomefy | P1 | 10 | | |
| J3-06 | Page `/evenements/:id` (vue créateur) : afficher titre, type, date, description | Tsimbina | P1 | 25 | | ✔ |
| J3-07 | Section Partager : lien `<origin>/e/<id>`, bouton Copier (`navigator.clipboard`), bouton Partager (`@capacitor/share`) | Tsimbina | P1 | 30 | | ✔ |
| J3-08 | QR code du lien : `npm install qrcode @types/qrcode`, rendu dans une `<img>` | Tomefy | P1 | 30 | | ✔ |
| J3-09 | Questions du jour | Tous | P1 | 20 | | |

> **Reporté** : J3-05 → bonus P3 (tri fait côté client pour l'instant) ; J3-09 → avec les questions du jour 4 (J4-21).

**Fini quand** : un événement créé apparaît aussitôt dans la liste, et sa page montre un QR code lisible par un téléphone.

**Questions** :
1. Que se passe-t-il si on oublie d'appeler la fonction de désabonnement de `onSnapshot` ?
2. Pourquoi Firestore exige-t-il un index composite pour certaines requêtes ?
3. Le QR code contient-il les données de l'événement ou seulement un lien ? Pourquoi ce choix ?

---

## Jour 4 — Règles + entrer dans l'événement (3) + envoyer une photo (4) + mise en ligne

**À apprendre** : règles de sécurité Firestore (`request.auth.uid`, `exists()`), gardes de route
(`beforeEnter`), `@capacitor/camera` (+ `@ionic/pwa-elements` sur le web), redimensionnement avec un
`<canvas>`, base64 (+33 %), **limite de 1 Mio par document Firestore**, Firebase Hosting.
**La caméra du navigateur exige HTTPS** (sauf `localhost`) : c'est pour ça qu'on déploie aujourd'hui.

**Ordre / dépendances** : Tsimbina fait d'abord J4-13 (`rejoindre`) puis J4-16 (`envoyerPhoto`) :
Tomefy en a besoin pour J4-03 et J4-08. En attendant, Tomefy avance sur la caméra (J4-05 à J4-07).
Rappel : page → composable → service ; CSS de page > 10 lignes dans `src/theme/views/`.

| ID | Tâche | Dev | Prio | Théo. | Réel | ✔ |
|---|---|---|---|---|---|---|
| J4-01 | Page `/e/:id` : réutiliser `useEvenement` pour afficher titre, date, type ; message clair s'il n'existe pas | Tomefy | P1 | 15 | | |
| J4-02 | Formulaire **Nom + Prénom** (`v-model` + validation champs obligatoires) | Tomefy | P1 | 15 | | |
| J4-03 | Brancher « Rejoindre » : `ion-loading`, alerte d'erreur, redirection vers `/e/:id/photos` | Tomefy | P1 | 10 | | |
| J4-04 | Garde de route : `/e/:id/photos` redirige vers `/e/:id` si pas encore rejoint (`estParticipant`) | Tomefy | P1 | 15 | | |
| J4-05 | `npm install @capacitor/camera @ionic/pwa-elements`, `defineCustomElements` dans `main.ts` | Tomefy | P1 | 10 | | |
| J4-06 | Page photos : boutons « Prendre une photo » / « Galerie » (`CameraSource.Camera` / `Photos`) + aperçu | Tomefy | P1 | 20 | | |
| J4-07 | `src/utils/image.ts` : `compresser(dataUrl, largeurMax = 1080, qualite = 0.7)` ; si > 700 Ko, recommencer plus bas ; tester avec une grosse photo | Tomefy | P1 | 30 | | |
| J4-08 | Brancher l'envoi : `ion-loading`, alerte succès / erreur | Tomefy | P1 | 10 | | |
| J4-09 | SQLite (préparation du jour 5) : installer `@capacitor-community/sqlite` + `jeep-sqlite`, copier `sql-wasm.wasm` dans `public/assets/` | Tomefy | P1 | 15 | | |
| J4-10 | Init web SQLite dans `main.ts` (`jeep-sqlite` dans le DOM, `initWebStore()`) + `src/services/base-locale.ts` : ouvrir la base, créer `evenements_rejoints` | Tomefy | P1 | 30 | | |
| J4-11 | `npm i -g firebase-tools`, `firebase login`, `firebase init` (Firestore + Hosting) ; garder `firestore.indexes.json` | Tsimbina | P1 | 15 | | |
| J4-12 | `firestore.rules` : `evenements` (lecture si connecté, écriture par le créateur) + `participants/{uid}` (chacun n'écrit que le sien) ; déployer + Playground : 1 cas autorisé, 1 refusé | Tsimbina | P1 | 25 | | |
| J4-13 | `src/services/participants.ts` : `rejoindre(evenementId, nom, prenom)` (`setDoc` sur `participants/{uid}`), `estParticipant(evenementId)` | Tsimbina | P1 | 15 | | |
| J4-14 | `ecouterParticipants` + composable `useParticipants` ; liste des participants en temps réel dans la page détail | Tsimbina | P1 | 20 | | |
| J4-15 | `firebase.json` : réécriture `"**"` vers `/index.html`, `npm run build`, `firebase deploy --only hosting` | Tsimbina | P1 | 15 | | |
| J4-16 | `src/services/photos.ts` : `envoyerPhoto(evenementId, image)` avec `auteurUid`, `auteurNom`, `serverTimestamp()` | Tsimbina | P1 | 10 | | |
| J4-17 | Règles photos : auteur participant (`exists(...)`), `auteurUid == request.auth.uid`, `image.size() < 900000` + Playground | Tsimbina | P1 | 20 | | |
| J4-18 | Mémoriser nom/prénom avec `@capacitor/preferences` (`stockage.ts`) pour pré-remplir le formulaire | Tsimbina | P2 | 10 | | |
| J4-19 | README : installation, variables `.env`, commandes, URL de démo + « Limites connues » (uid anonyme perdu si navigateur vidé, pas de notif app fermée, taille photo limitée) | Tsimbina | P1 | 25 | | |
| J4-20 | Test réel sur l'URL `*.web.app` : Tomefy crée, Tsimbina scanne le QR, rejoint, envoie une photo ; il apparaît chez Tomefy | Tous | P1 | 20 | | |
| J4-21 | Questions du jour (+ celles du jour 3 si pas encore faites) | Tous | P1 | 10 | | |

**Fini quand** : sur l'URL `*.web.app`, un invité scanne le QR, rejoint, envoie une photo (< 700 Ko dans
Firestore), et un non-participant ne peut ni ouvrir `/e/:id/photos` ni envoyer de photo.

**Questions** :
1. Pourquoi le document participant a-t-il pour ID l'`uid` au lieu d'un ID auto-généré ?
2. Pourquoi une photo de 4 Mo ne peut-elle pas être stockée telle quelle dans un document Firestore ?
3. Pourquoi vérifier la taille **dans les règles** alors qu'on compresse déjà côté client ?

---

## Jour 5 — Galerie par personne (4) + notifier le créateur (5) + SQLite + rendu

**À apprendre** : `computed` pour regrouper, `ion-segment` / `ion-accordion-group` / `ion-modal`,
`docChanges()` de `onSnapshot` (type `added`), état global partagé, SQLite (`jeep-sqlite` sur le web,
paramètres `?`).

**Ordre / dépendances** : Tsimbina fait J5-08 (`usePhotos`) en premier : Tomefy en a besoin pour la
galerie. J5-13 (Tsimbina) utilise `base-locale.ts` (J4-10, fait par Tomefy la veille) et J5-06.

| ID | Tâche | Dev | Prio | Théo. | Réel | ✔ |
|---|---|---|---|---|---|---|
| J5-01 | Composant `GaleriePhotos.vue` : grille de miniatures (`ion-grid`, `ion-img`) | Tomefy | P1 | 20 | | |
| J5-02 | Clic sur une miniature : `ion-modal` en plein écran | Tomefy | P1 | 15 | | |
| J5-03 | Page `/e/:id/photos` : `ion-segment` « Toutes » / « Par personne » | Tomefy | P1 | 15 | | |
| J5-04 | Vue « Par personne » : un `ion-accordion` par participant + nombre de photos en `ion-badge` | Tomefy | P1 | 20 | | |
| J5-05 | Réutiliser `GaleriePhotos.vue` dans la page détail (créateur), pas de copier-coller | Tomefy | P1 | 10 | | |
| J5-06 | `executer(sql, params)` et `requete<T>(sql, params)` avec paramètres `?` uniquement ; test rapide | Tomefy | P1 | 15 | | |
| J5-07 | Alerte « Rakoto Jean a rejoint … » / « … a envoyé une photo » (`afficherAlerte`) | Tomefy | P1 | 10 | | |
| J5-08 | `ecouterPhotos(evenementId, callback)` + composable `usePhotos` (écoute, désabonnement) | Tsimbina | P1 | 20 | | |
| J5-09 | `computed` `photosParPersonne` : regroupe par `auteurUid` en `{ auteurNom, photos[] }` | Tsimbina | P1 | 15 | | |
| J5-10 | `src/composables/useNotifications.ts` : état global + écoute des `participants` de mes événements ; garder `docChanges()` `added` | Tsimbina | P1 | 25 | | |
| J5-11 | Même chose pour les `photos` de mes événements | Tsimbina | P1 | 15 | | |
| J5-12 | Ignorer le premier snapshot (sinon tous les anciens documents sont notifiés) + vérifier | Tsimbina | P1 | 10 | | |
| J5-13 | Enregistrer dans `evenements_rejoints` à la création et en rejoignant ; accueil : afficher d'abord la liste SQLite, puis Firestore | Tsimbina | P1 | 25 | | |
| J5-14 | Scénario de test (`todo/SCENARIO-TEST.md`) puis le dérouler sur 2 vrais téléphones, noter les bugs | Tous | P1 | 25 | | |
| J5-15 | Correction de bugs (un bloc chacun ; `J5-15b`… si besoin) | Tous | P1 | 25 | | |
| J5-16 | `npm run build` sans erreur `vue-tsc` ; règles Firestore : aucune règle « mode test » restante | Tous | P1 | 10 | | |
| J5-17 | Répétition de la démo + chacun explique le code piloté par l'autre | Tous | P1 | 15 | | |
| J5-18 | Questions du jour | Tous | P1 | 10 | | |

**Fini quand** : avec 2 participants et quelques photos chacun, le regroupement est correct et une
nouvelle photo apparaît sans recharger ; le créateur, app ouverte, voit une alerte en moins de 2 s ;
en hors-ligne, l'accueil liste encore les événements (SQLite).

**Questions** :
1. Pourquoi regrouper côté client avec `computed` plutôt que faire une requête Firestore par personne ?
2. Pourquoi faut-il ignorer le premier snapshot ?
3. Firestore a déjà un cache hors-ligne : que vous apporte SQLite en plus ? Pourquoi ne jamais concaténer du SQL ?

---

## Bonus (si vous êtes en avance) · P3

Coupé faute de temps (2 jours × 4 h). Découpez chaque bonus en tâches de 5 à 30 min avant de commencer,
et ajoutez-les dans un tableau `Jour 6`.

- Index composite + tri `orderBy("date", "desc")` côté Firestore (ancienne J3-05, aujourd'hui tri côté client).
- Photos hors-ligne : table `photos_en_attente`, `@capacitor/network`, `synchro.ts` avec verrou, `ion-chip` « Hors ligne ».
- Compteur de nouveautés non vues + `ion-badge` sur l'événement, remise à zéro à l'ouverture.
- Liste « Activité récente » dans la vue créateur.
- Filtre « Mes photos » et suppression de sa propre photo (+ règle).
- APK Android : `npx cap add android`, permissions caméra, APK debug, test sur téléphone, bandeau « Installer l'app ».
- Deep links (`assetlinks.json`, `intent-filter`, `appUrlOpen`) et scanner QR intégré (`@capacitor-mlkit/barcode-scanning`).
- Miniatures séparées pour charger la galerie plus vite ; clôture d'un événement ; émulateurs Firebase ; push FCM (plan Blaze).

---

## Récapitulatif du temps (en minutes)

Théorique = somme des tâches P1 + P2 du jour (hors P3). Une tâche **Tous** compte pour les deux.
Écart = Réel − Théo. Jours 1-3 : ancienne estimation (30 min par défaut). Jours 4-5 : capacité
**240 min/dev**, cible ≤ 205 min pour garder une marge.

| Jour | Tomefy théo. | Tomefy réel | Tomefy écart | Tsimbina théo. | Tsimbina réel | Tsimbina écart |
|---|---|---|---|---|---|---|
| J1 | 105 | | | 150 | | |
| J2 | 100 | | | 115 | | |
| J3 | 120 | | | 130 | | |
| J4 | 200 | | | 185 | | |
| J5 | 190 | | | 195 | | |
| **Total** | **715** | | | **775** | | |

---

## Journal des dépassements

À remplir dès qu'une tâche atteint 1,5 × son temps théorique.

| ID | Dev | Temps passé | Ce qui bloquait | Ce qui a débloqué / nouvelle découpe |
|---|---|---|---|---|
| | | | | |

---

## Pièges fréquents (à relire quand ça bloque)

| Symptôme | Cause probable |
|---|---|
| `Missing or insufficient permissions` | Règles Firestore : vérifier dans le Rules Playground avec le même `uid` |
| La caméra ne s'ouvre pas sur le téléphone | Page servie en HTTP sur l'IP du PC : utiliser l'URL Firebase Hosting (HTTPS) |
| 404 en ouvrant `/e/abc` en ligne | Réécriture `index.html` manquante dans `firebase.json` |
| `The query requires an index` | Cliquer le lien de l'erreur pour créer l'index composite |
| Les toasts arrivent en double | `onSnapshot` jamais désabonné : la page s'est abonnée plusieurs fois |
| Tous les anciens événements notifiés au démarrage | Premier snapshot non ignoré (J5-12) |
| `Document exceeds maximum size` | Compression insuffisante : baisser largeur ou qualité |
| SQLite web : `jeep-sqlite element not present` | Élément non ajouté au DOM ou `sql-wasm.wasm` absent de `public/assets/` |
| Le créateur a « perdu » ses événements | Nouvel `uid` anonyme (navigateur vidé ou autre appareil) : limite connue |
