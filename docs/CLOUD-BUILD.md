# Fabriquer l'app iPhone sans Mac récent (votre MacBook Air 2015)

## Le problème, en deux phrases

Un MacBook Air de 2015 ne peut pas installer un macOS assez récent pour la version de Xcode qu'Apple exige aujourd'hui pour envoyer une app sur l'App Store. Vous ne pourrez donc pas construire l'app iPhone sur cette machine (même si Xcode s'y installait, Apple refuserait un build fait avec une version trop ancienne). Je n'ai pas pu tester ce point sur votre machine : vérifiez-le en 30 secondes dans le menu Pomme > À propos de ce Mac, puis en cherchant « Xcode » dans le Mac App Store (s'il refuse de l'installer, c'est confirmé).

## La solution : un Mac dans le nuage (recommandé)

**Codemagic** est un service qui prête un Mac récent à la minute, spécialisé dans ce genre d'app. Il construit l'app, la signe tout seul et l'envoie à TestFlight. Vous n'avez rien à installer : tout se fait dans le navigateur de votre PC Windows.

- Gratuit : environ 500 minutes de Mac par mois (un build prend 10 à 20 minutes). Ensuite environ 0,10 $ la minute. Vérifiez les tarifs actuels sur https://codemagic.io/pricing.
- Le fichier de configuration est déjà dans le dépôt : `codemagic.yaml`.
- Pour tester sur votre iPhone, vous passez par **TestFlight** (une app Apple gratuite) : pas besoin de brancher l'iPhone à un Mac.

**Ce qu'il faut avant** : le compte **Apple Developer** (99 $ par an, validation 24 à 48 h) et l'app créée dans App Store Connect (`appstore/iap-setup.md` partie A, étape 4 de `REPORT.md` 5-g). Sans compte payant, Apple ne permet pas TestFlight ni l'App Store.

---

## Mise en place pas à pas (sur votre PC)

### 1. Créer la clé d'accès Apple pour Codemagic
1. https://appstoreconnect.apple.com > **Utilisateurs et accès** > onglet **Intégrations** > **API App Store Connect** (« Clés d'équipe »).
2. **Générer une clé API** (ou « + ») : nom `Codemagic`, accès **Admin** (ou « Gestionnaire d'apps »).
3. Téléchargez le fichier **.p8** (une seule fois ! gardez-le en lieu sûr, ne le mettez jamais dans le dépôt) et notez **l'Issuer ID** (en haut de la page) et le **Key ID**.

### 2. Créer le compte Codemagic
1. https://codemagic.io > **Sign up with GitHub** (votre compte `bourchadarayane-del`).
2. Autorisez l'accès au dépôt **Tarikh** (tous les dépôts ou seulement celui-là).
3. **Add application** > choisissez `Tarikh` > type de projet : **Other** (le fichier `codemagic.yaml` du dépôt sera détecté).

### 3. Brancher la clé Apple
1. Codemagic > **Teams** > **Personal account** > **Integrations** > **App Store Connect** > **Connect**.
2. Nom de la clé : **`tarikh-asc`** (exactement, c'est le nom attendu par `codemagic.yaml`).
3. Collez l'**Issuer ID**, le **Key ID**, et envoyez le fichier **.p8**. Enregistrez.

### 4. Variables publiques (peut rester vide au début)
1. Dans l'application Tarikh de Codemagic > **Environment variables** > créez un groupe nommé **`tarikh_public`**.
2. Plus tard, quand vous les aurez, ajoutez dedans :
   - `REVENUECAT_IOS_PUBLIC_KEY` (clé publique RevenueCat, commence par `appl_`) ;
   - `ONESIGNAL_APP_ID` et `PUSH_ENABLED` = `1` (seulement quand la clé APNs est ajoutée dans OneSignal).
   Ces valeurs ne sont pas secrètes (elles sont embarquées dans l'app).

### 5. Lancer le premier build
1. Codemagic > l'application Tarikh > **Start new build** > workflow **Tarikh iOS (TestFlight)** > branche `main` > **Start new build**.
2. Suivez l'avancement (10 à 20 minutes). Les étapes : dépendances, construction de l'appli web, projet iOS, signature automatique, fabrication, envoi à TestFlight.
3. En cas d'échec, ouvrez l'étape en rouge et envoyez-moi les 30 dernières lignes : je corrige.

### 6. Tester sur l'iPhone
1. iPhone : installez **TestFlight** (App Store, gratuit) et connectez-vous avec le même identifiant Apple que votre compte développeur.
2. App Store Connect > votre app > **TestFlight** > **Tests internes** > créez un groupe, ajoutez-vous, activez le build.
3. Ouvrez TestFlight sur l'iPhone, installez Tarikh. Parcourez la checklist de test de `REPORT.md` (partie 6).

### 7. Soumettre à l'App Store
Même procédure que `appstore/checklist-soumission.md`, à partir de la partie 6 (fiche) : le build est déjà dans App Store Connect.

---

## Déjà vérifié (gratuit, sans compte Apple)

Un test sur un Mac prêté par GitHub (`.github/workflows/ios-build.yml`) a compilé l'app pour le simulateur et pour un vrai iPhone : `BUILD SUCCEEDED` deux fois. Vous pouvez le relancer vous-même : dépôt GitHub > onglet **Actions** > **Compilation iOS** > **Run workflow**. Il a aussi trouvé et fait corriger un défaut (plugin RevenueCat 15.0.0 incompatible avec le registre CocoaPods, fixé à 14.2.0). Ce que ce test ne couvre pas : la signature, l'archive TestFlight et le comportement réel sur un iPhone.

## Ce que je n'ai pas pu vérifier

Je n'ai accès ni à Codemagic ni à un Mac : la configuration `codemagic.yaml` suit la documentation du service mais **n'a jamais été exécutée**. Le premier build peut échouer sur un détail (nom de l'intégration, identifiant d'app, version de Xcode…). C'est normal et rapide à corriger si vous m'envoyez le message d'erreur.

## Autres possibilités

| Option | Coût | Remarque |
|---|---|---|
| **Codemagic** (ci-dessus) | Gratuit au départ | Le plus simple, rien à installer |
| **Louer un Mac à distance** (MacinCloud, etc.) | Environ 1 $ de l'heure ou un forfait mensuel | Vous pilotez un vrai Mac depuis votre PC avec `docs/MAC.md` : plus lent à l'écran, mais identique à un Mac à vous |
| **Emprunter un Mac récent** (Apple Silicon) | 0 | Suivre `docs/MAC.md` : une heure suffit |
| **Mettre à jour le MacBook Air 2015 avec des outils non officiels** | 0 | Déconseillé : non supporté par Apple, lent, risqué |
