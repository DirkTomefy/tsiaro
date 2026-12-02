# TODO éducatif — Application photos d'événement

Stack : **Ionic 9 + Vue 3 (TypeScript) + Capacitor 8 + Firebase (Auth anonyme + Firestore) + SQLite**
Cible : **web mobile d'abord** (Firebase Hosting), **APK Android** ensuite.
Durée : **10 jours de travail** (≈ 2 semaines). Si vous n'avez qu'une semaine, faites seulement les tâches **P1**.

Base de départ : reprenez les conventions de `ionic-code-tp/tp-partie2/app-reference`
(`services/`, `composables/`, `types/`, `views/`, `router/`). Vous les connaissez déjà : ne réinventez rien.

---

## Suivi du temps : règles

- Chaque tâche dure **30 min maximum** en théorie. Les colonnes du tableau :
  - **Théo.** : temps théorique estimé, en minutes (déjà rempli) ;
  - **Réel** : temps réellement passé, en minutes (à remplir **juste après** la tâche, pas de mémoire le soir) ;
  - **✔** : mettre `x` quand le critère de la tâche est atteint.
- Lancez un minuteur au début de chaque tâche (téléphone ou `ion-datetime`... ou simplement l'heure notée).
- **[Tous]** = les deux travaillent ensemble : le temps compte pour **chacun** des deux dans le récapitulatif.
- Pair programming : celui dont le prénom est indiqué est **pilote** (clavier), l'autre est **copilote**.
- **Règle des 45 min** : si une tâche atteint 45 min (1,5 × 30), arrêtez-vous et écrivez une ligne dans le
  *Journal des dépassements* (en bas) : ce qui bloque, ce que vous avez essayé. Puis découpez le reste en
  nouvelles tâches de 30 min max (ID `J3-07b`, `J3-07c`...). Un dépassement n'est pas une faute :
  c'est une information pour mieux estimer la suite.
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
| J3-08 | QR code du lien : `npm install qrcode @types/qrcode`, rendu dans une `<img>` | Tomefy | P1 | 30 | | |
| J3-09 | Questions du jour | Tous | P1 | 20 | | |

**Fini quand** : un événement créé apparaît aussitôt dans la liste, et sa page montre un QR code lisible par un téléphone.

**Questions** :
1. Que se passe-t-il si on oublie d'appeler la fonction de désabonnement de `onSnapshot` ?
2. Pourquoi Firestore exige-t-il un index composite pour certaines requêtes ?
3. Le QR code contient-il les données de l'événement ou seulement un lien ? Pourquoi ce choix ?

---

## Jour 4 — Fonctionnalité 3 (entrer) + mise en ligne

**À apprendre** : paramètres de route (`useRoute().params`), gardes de navigation (`router.beforeEach`),
Firebase Hosting et réécriture SPA. **La caméra du navigateur exige HTTPS** (sauf `localhost`) :
c'est pour ça qu'on déploie dès maintenant.

| ID | Tâche | Dev | Prio | Théo. | Réel | ✔ |
|---|---|---|---|---|---|---|
| J4-01 | Page `/e/:id` : charger l'événement (titre, date, type) ; message clair s'il n'existe pas | Tomefy | P1 | 30 | | |
| J4-02 | Formulaire **Nom + Prénom** avec validation | Tomefy | P1 | 20 | | |
| J4-03 | `src/services/participants.ts` : `rejoindre(evenementId, nom, prenom)` (`setDoc` sur `participants/{uid}`), `estParticipant(evenementId)` | Tsimbina | P1 | 30 | | |
| J4-04 | Garde de route : `/e/:id/photos` redirige vers `/e/:id` si pas encore rejoint | Tomefy | P1 | 25 | | |
| J4-05 | Mémoriser nom/prénom avec `@capacitor/preferences` (comme `stockage.ts`) pour pré-remplir | Tsimbina | P2 | 20 | | |
| J4-06 | Vue créateur : liste des participants en temps réel | Tsimbina | P1 | 25 | | |
| J4-07 | `firebase.json` : réécriture `"**"` vers `/index.html`, `npm run build`, `firebase deploy --only hosting` | Tsimbina | P1 | 25 | | |
| J4-08 | Test réel : Tomefy crée, Tsimbina scanne le QR avec l'appareil photo, rejoint, apparaît chez Tomefy | Tous | P1 | 30 | | |
| J4-09 | Questions du jour | Tous | P1 | 20 | | |

**Fini quand** : le test réel à deux téléphones fonctionne sur l'URL `*.web.app`.

**Questions** :
1. Pourquoi le document participant a-t-il pour ID l'`uid` au lieu d'un ID auto-généré ?
2. Pourquoi faut-il la réécriture vers `index.html` sur Firebase Hosting ?
3. Que se passe-t-il si un invité ouvre le lien deux fois ? Est-il compté deux fois ?

---

## Jour 5 — Fonctionnalité 4 (envoyer une photo)

**À apprendre** : `@capacitor/camera` (et `@ionic/pwa-elements` pour le web), redimensionnement d'image
avec un `<canvas>`, encodage base64 (+33 % de taille), **limite Firestore de 1 Mio par document**.

| ID | Tâche | Dev | Prio | Théo. | Réel | ✔ |
|---|---|---|---|---|---|---|
| J5-01 | `npm install @capacitor/camera @ionic/pwa-elements`, `defineCustomElements` dans `main.ts` | Tomefy | P1 | 20 | | |
| J5-02 | Boutons « Prendre une photo » / « Galerie » (`CameraSource.Camera` / `Photos`) + aperçu | Tomefy | P1 | 30 | | |
| J5-03 | `src/utils/image.ts` : `compresser(dataUrl, largeurMax = 1080, qualite = 0.7)` via `canvas.toDataURL('image/jpeg', qualite)` | Tomefy | P1 | 30 | | |
| J5-04 | Si résultat > 700 Ko, recommencer avec une qualité plus basse ; tester avec une grosse photo | Tomefy | P1 | 20 | | |
| J5-05 | `src/services/photos.ts` : `envoyerPhoto(evenementId, image)` avec `auteurUid`, `auteurNom`, `serverTimestamp()` | Tsimbina | P1 | 30 | | |
| J5-06 | `ecouterPhotos(evenementId, callback)` qui retourne le désabonnement | Tsimbina | P1 | 20 | | |
| J5-07 | Règles photos : auteur participant (`exists(...)`), `auteurUid == request.auth.uid`, `image.size() < 900000` + Playground | Tsimbina | P1 | 30 | | |
| J5-08 | Brancher l'envoi : `ion-loading`, toast succès / erreur | Tomefy | P1 | 25 | | |
| J5-09 | Questions du jour | Tous | P1 | 20 | | |

**Fini quand** : une photo prise sur le téléphone apparaît dans Firestore (< 700 Ko), et un non-participant ne peut pas en envoyer.

**Questions** :
1. Pourquoi une photo de 4 Mo ne peut-elle pas être stockée telle quelle dans un document Firestore ?
2. Pourquoi la taille augmente-t-elle en base64 ?
3. Pourquoi vérifier la taille **dans les règles** alors qu'on compresse déjà côté client ?

---

## Jour 6 — Galerie triée par personne

**À apprendre** : `computed` pour regrouper des données, composants Ionic de mise en page
(`ion-segment`, `ion-accordion-group`, `ion-grid`, `ion-modal`).

| ID | Tâche | Dev | Prio | Théo. | Réel | ✔ |
|---|---|---|---|---|---|---|
| J6-01 | `src/composables/usePhotos.ts` : écoute les photos d'un événement, se désabonne proprement | Tsimbina | P1 | 30 | | |
| J6-02 | `computed` `photosParPersonne` : regroupe par `auteurUid` en `{ auteurNom, photos[] }` | Tsimbina | P1 | 25 | | |
| J6-03 | Composant `GaleriePhotos.vue` : grille de miniatures (`ion-grid`, `ion-img`) | Tomefy | P1 | 30 | | |
| J6-04 | Clic sur une miniature : `ion-modal` en plein écran | Tomefy | P1 | 25 | | |
| J6-05 | Page `/e/:id/photos` : `ion-segment` « Toutes » / « Par personne » | Tomefy | P1 | 30 | | |
| J6-06 | Vue « Par personne » : un `ion-accordion` par participant + nombre de photos en `ion-badge` | Tsimbina | P1 | 30 | | |
| J6-07 | Réutiliser `GaleriePhotos.vue` dans la vue créateur (pas de copier-coller) | Tsimbina | P1 | 20 | | |
| J6-08 | Filtre « Mes photos » | Tomefy | P2 | 20 | | |
| J6-09 | Supprimer sa propre photo + règle correspondante | Tsimbina | P2 | 30 | | |
| J6-10 | Questions du jour | Tous | P1 | 15 | | |

**Fini quand** : avec 2 participants et quelques photos chacun, le regroupement est correct et une nouvelle photo apparaît sans recharger.

**Questions** :
1. Pourquoi regrouper côté client avec `computed` plutôt que faire une requête Firestore par personne ?
2. Pourquoi a-t-on dupliqué `auteurNom` dans chaque photo au lieu de le lire dans `participants` ?

---

## Jour 7 — Fonctionnalité 5 (notifier le créateur)

**À apprendre** : `docChanges()` de `onSnapshot` (types `added` / `modified` / `removed`),
état global partagé (comme `usePanier`), `ion-toast`, `@capacitor/local-notifications` (pour l'APK).

| ID | Tâche | Dev | Prio | Théo. | Réel | ✔ |
|---|---|---|---|---|---|---|
| J7-01 | `src/composables/useNotifications.ts` : état global + écoute des `participants` de mes événements créés | Tsimbina | P1 | 30 | | |
| J7-02 | Écoute des `photos` de mes événements ; ne garder que `docChanges()` de type `added` | Tsimbina | P1 | 25 | | |
| J7-03 | Ignorer le premier snapshot (sinon tous les anciens documents sont notifiés) + vérifier | Tsimbina | P1 | 20 | | |
| J7-04 | `ion-toast` « Rakoto Jean a rejoint ... » / « ... a envoyé une photo » | Tomefy | P1 | 25 | | |
| J7-05 | Compteur de nouveautés non vues + `ion-badge` sur l'événement (comme le badge du panier) | Tomefy | P1 | 30 | | |
| J7-06 | Remise à zéro du compteur à l'ouverture de l'événement | Tomefy | P1 | 15 | | |
| J7-07 | Liste « Activité récente » dans la vue créateur | Tsimbina | P2 | 30 | | |
| J7-08 | Test à 2 téléphones : toast en moins de 2 s | Tous | P1 | 20 | | |
| J7-09 | Questions du jour | Tous | P1 | 15 | | |

**Fini quand** : le créateur a l'app ouverte, un invité envoie une photo depuis un autre téléphone, le créateur voit un toast en moins de 2 s.

**Questions** :
1. Pourquoi faut-il ignorer le premier snapshot ?
2. Ce système fonctionne-t-il si l'app du créateur est fermée ? Que faudrait-il pour que oui (FCM, Cloud Functions, plan Blaze) ?

---

## Jour 8 — SQLite : stockage local

**À apprendre** : `@capacitor-community/sqlite` (version compatible Capacitor 8), différence avec
`Preferences` (clé/valeur) et avec le cache hors-ligne propre à Firestore. Sur le web, le plugin a besoin de
**jeep-sqlite** + le fichier `sql-wasm.wasm` (copié dans `public/assets/`).
Les tâches de Tsimbina dépendent de J8-03 et J8-04 : faites-les dans l'ordre.

| ID | Tâche | Dev | Prio | Théo. | Réel | ✔ |
|---|---|---|---|---|---|---|
| J8-01 | Installer `@capacitor-community/sqlite` + `jeep-sqlite`, copier `sql-wasm.wasm` dans `public/assets/` | Tomefy | P1 | 30 | | |
| J8-02 | Init web dans `main.ts` : `customElements.define('jeep-sqlite', ...)`, élément ajouté au DOM, `initWebStore()` (guide « Web usage » du plugin) | Tomefy | P1 | 30 | | |
| J8-03 | `src/services/base-locale.ts` : ouvrir la base, créer les 2 tables | Tomefy | P1 | 30 | | |
| J8-04 | `executer(sql, params)` et `requete<T>(sql, params)` avec paramètres `?` uniquement ; test rapide | Tomefy | P1 | 25 | | |
| J8-05 | Enregistrer dans `evenements_rejoints` à la création et à l'entrée dans un événement | Tsimbina | P1 | 25 | | |
| J8-06 | Accueil : afficher d'abord la liste SQLite, puis compléter avec Firestore si réseau | Tsimbina | P1 | 30 | | |
| J8-07 | Envoi photo : si `navigator.onLine` est faux ou si l'envoi échoue, insérer dans `photos_en_attente` | Tsimbina | P1 | 30 | | |
| J8-08 | Afficher « N photos en attente d'envoi » | Tsimbina | P1 | 20 | | |
| J8-09 | Test hors-ligne (DevTools « Offline ») : accueil visible, photo mise en attente | Tous | P1 | 20 | | |
| J8-10 | Questions du jour | Tous | P1 | 15 | | |

**Fini quand** : en hors-ligne, l'accueil liste les événements et une photo prise est enregistrée en attente.

**Questions** :
1. Firestore a déjà un cache hors-ligne : que vous apporte SQLite en plus dans ce projet ?
2. Pourquoi ne jamais construire une requête SQL par concaténation de chaînes ?
3. Où sont physiquement stockées les données SQLite sur le web ? Et sur Android ?

---

## Jour 9 — Synchronisation hors-ligne + APK Android

**À apprendre** : `@capacitor/network` (événement `networkStatusChange`), idempotence d'une synchro,
build Android avec Capacitor.

| ID | Tâche | Dev | Prio | Théo. | Réel | ✔ |
|---|---|---|---|---|---|---|
| J9-01 | `npm install @capacitor/network`, état réseau réactif (`networkStatusChange`) | Tsimbina | P1 | 20 | | |
| J9-02 | `src/services/synchro.ts` : envoyer chaque photo en attente, la supprimer de SQLite **seulement après** succès | Tsimbina | P1 | 30 | | |
| J9-03 | Verrou `enCours` (pas deux synchros en même temps) ; lancer au démarrage et au retour du réseau | Tsimbina | P1 | 20 | | |
| J9-04 | `ion-chip` « Hors ligne » dans l'en-tête | Tomefy | P1 | 20 | | |
| J9-05 | Test : photo hors-ligne, retour réseau, la photo arrive chez le créateur | Tous | P1 | 20 | | |
| J9-06 | `npm install @capacitor/android`, `npx cap add android`, `npm run build`, `npx cap sync` | Tomefy | P2 | 30 | | |
| J9-07 | Permissions caméra dans `AndroidManifest.xml`, générer l'APK debug dans Android Studio | Tomefy | P2 | 30 | | |
| J9-08 | Installer l'APK sur un téléphone et refaire le parcours complet | Tomefy | P2 | 30 | | |
| J9-09 | Bandeau « Installer l'application Android » sur `/e/:id` (web) avec lien vers l'APK | Tsimbina | P2 | 25 | | |
| J9-10 | Deep link : `assetlinks.json` sur Firebase Hosting | Tomefy | P3 | 30 | | |
| J9-11 | Deep link : `intent-filter` Android + `@capacitor/app` (`appUrlOpen`) vers la bonne route | Tomefy | P3 | 30 | | |
| J9-12 | Scanner de QR intégré (`@capacitor-mlkit/barcode-scanning`) : installation + permissions | Tsimbina | P3 | 30 | | |
| J9-13 | Scanner : bouton « Scanner » sur l'accueil, redirection vers `/e/:id` | Tsimbina | P3 | 25 | | |
| J9-14 | Questions du jour | Tous | P1 | 15 | | |

**Fini quand** : photo prise hors-ligne puis réseau rétabli = photo visible chez le créateur sans action. L'APK s'installe sur un vrai téléphone.

**Questions** :
1. Que se passe-t-il si le réseau coupe au milieu de la synchro ? Une photo peut-elle être envoyée deux fois ? Comment l'éviter ?
2. Quelles différences avez-vous constatées entre la version web et l'APK (caméra, SQLite, stockage) ?

---

## Jour 10 — Finitions, tests, rendu

| ID | Tâche | Dev | Prio | Théo. | Réel | ✔ |
|---|---|---|---|---|---|---|
| J10-01 | Écrire `todo/SCENARIO-TEST.md` : créer, partager QR, rejoindre, photos, notification, galerie, hors-ligne, synchro | Tous | P1 | 20 | | |
| J10-02 | Dérouler le scénario sur 2 vrais téléphones, noter chaque bug | Tous | P1 | 30 | | |
| J10-03 | Correction de bugs (bloc 1) — ajouter des blocs `J10-03b`... si besoin | Tomefy | P1 | 30 | | |
| J10-04 | Correction de bugs (bloc 1) — idem | Tsimbina | P1 | 30 | | |
| J10-05 | UI : couleurs dans `theme/variables.css`, icônes | Tomefy | P2 | 25 | | |
| J10-06 | États vides (« Aucune photo pour l'instant ») et messages d'erreur en français | Tomefy | P1 | 25 | | |
| J10-07 | `npm run build` sans erreur `vue-tsc`, aucun `any` | Tomefy | P1 | 25 | | |
| J10-08 | Relire les règles Firestore : aucune règle « mode test » restante | Tsimbina | P1 | 20 | | |
| J10-09 | README : installation, variables `.env`, commandes, URL de démo, lien APK | Tsimbina | P1 | 30 | | |
| J10-10 | README « Limites connues » : uid anonyme perdu si navigateur vidé, pas de notif app fermée, taille photo limitée | Tous | P1 | 15 | | |
| J10-11 | Répétition de la démo | Tous | P1 | 30 | | |
| J10-12 | Chacun explique le code piloté par l'autre ; se poser mutuellement les questions de `REPONSES.md` | Tous | P1 | 30 | | |

---

## Bonus (si vous êtes en avance) · P3

Découpez chaque bonus en tâches de 30 min max avant de commencer, et ajoutez-les dans un tableau `Jour 11`.

- Miniatures séparées (petit document `miniature` + document `image` HD) pour charger la galerie plus vite.
- Le créateur peut clôturer l'événement (plus d'envoi de photos après clôture, appliqué dans les règles).
- Téléchargement de toutes les photos d'un participant.
- Émulateurs Firebase (`firebase emulators:start`) pour tester sans toucher la vraie base.
- Notifications push réelles avec FCM + Cloud Functions (nécessite le plan Blaze).

---

## Récapitulatif du temps (en minutes)

Théorique = somme des tâches P1 + P2 du jour (hors P3). Une tâche **Tous** compte pour les deux.
Écart = Réel − Théo. Un écart positif répété sur un même type de tâche (règles, SQLite...) indique
une notion à retravailler.

| Jour | Tomefy théo. | Tomefy réel | Tomefy écart | Tsimbina théo. | Tsimbina réel | Tsimbina écart |
|---|---|---|---|---|---|---|
| J1 | 105 | | | 150 | | |
| J2 | 100 | | | 115 | | |
| J3 | 120 | | | 130 | | |
| J4 | 125 | | | 150 | | |
| J5 | 145 | | | 100 | | |
| J6 | 120 | | | 150 | | |
| J7 | 105 | | | 140 | | |
| J8 | 150 | | | 140 | | |
| J9 | 145 | | | 130 | | |
| J10 | 220 | | | 205 | | |
| **Total** | **1365** | | | **1410** | | |

---

## Journal des dépassements

À remplir dès qu'une tâche atteint 45 min.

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
| Tous les anciens événements notifiés au démarrage | Premier snapshot non ignoré (jour 7) |
| `Document exceeds maximum size` | Compression insuffisante : baisser largeur ou qualité |
| SQLite web : `jeep-sqlite element not present` | Élément non ajouté au DOM ou `sql-wasm.wasm` absent de `public/assets/` |
| Le créateur a « perdu » ses événements | Nouvel `uid` anonyme (navigateur vidé ou autre appareil) : limite connue |
