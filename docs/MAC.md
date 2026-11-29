# Construire l'application iOS sur votre Mac — guide pour débutant

> **Votre MacBook Air 2015 ne convient pas** : il ne peut pas installer un macOS assez récent pour le Xcode qu'Apple exige. Utilisez plutôt le build dans le nuage : [`docs/CLOUD-BUILD.md`](CLOUD-BUILD.md). Ce guide-ci sert si vous empruntez ou louez un Mac récent.

Vous travaillez sur Windows, mais l'application iPhone ne peut se fabriquer que sur un Mac. Ce guide vous mène de « Mac neuf » à « application sur mon iPhone », puis à TestFlight et à l'App Store. Comptez une heure pour la première fois (le plus long est le téléchargement de Xcode).

**Ce dont vous avez besoin**
- Votre Mac (macOS récent) connecté à Internet.
- Votre iPhone et son câble.
- Un identifiant Apple. Le compte **Apple Developer** (99 $ par an) est nécessaire pour TestFlight et l'App Store ; pour un simple test sur votre propre iPhone, un identifiant Apple gratuit suffit.

---

## Étape 1 — Installer Xcode (le plus long)

1. Sur le Mac, ouvrez **App Store**, cherchez **Xcode**, cliquez sur **Obtenir**. C'est gratuit, environ 10 Go.
2. Une fois installé, **ouvrez Xcode une fois**. Acceptez la licence (**Agree**) et laissez-le installer ses composants (mot de passe du Mac demandé).
3. Quand Xcode affiche sa fenêtre d'accueil, vous pouvez le fermer.

## Étape 2 — Récupérer le projet

1. Ouvrez l'application **Terminal** (Cmd + Espace, tapez « Terminal »).
2. Copiez-collez ces deux commandes, une à la fois, avec Entrée :

```bash
git clone https://github.com/bourchadarayane-del/Tarikh.git
```

```bash
cd Tarikh
```

Si le Mac propose d'installer les « outils de ligne de commande » (Command Line Developer Tools), acceptez, attendez la fin, puis recommencez la commande.

## Étape 3 — Tout installer et configurer en une commande

```bash
bash scripts/setup-mac.sh
```

Ce script fait tout seul :
1. il vérifie Xcode ;
2. il installe Homebrew, Node.js et CocoaPods s'ils manquent (le mot de passe du Mac peut être demandé) ;
3. il installe les dépendances du projet ;
4. il récupère la configuration publique depuis le site en ligne (aucun secret à copier) ;
5. il construit l'application et le projet iPhone ;
6. il ouvre Xcode.

S'il s'arrête avec « ERREUR », lisez la phrase en rouge : elle dit quoi faire. Corrigez, puis relancez la même commande (le script reprend sans rien refaire d'inutile).

## Étape 4 — Choisir votre compte dans Xcode

Dans Xcode, qui vient de s'ouvrir :

1. **Ajouter votre compte Apple** : menu **Xcode > Settings… > Accounts > +** > Apple ID. Connectez-vous.
2. Dans le panneau de gauche, cliquez sur l'icône bleue **App** tout en haut, puis sur la cible **App** (sous « TARGETS »).
3. Onglet **Signing & Capabilities** :
   - cochez **Automatically manage signing** ;
   - **Team** : choisissez votre compte ;
   - **Bundle Identifier** : laissez `com.bourchadarayane.tarikh`. S'il est déjà pris, ajoutez un mot à la fin (par exemple `com.bourchadarayane.tarikh1`) : il faudra alors utiliser le même identifiant partout (App Store Connect, RevenueCat, OneSignal).
4. Vérifiez la présence des capacités **Push Notifications** et **In-App Purchase**. S'il en manque une : bouton **+ Capability**, double-cliquez sur son nom.

## Étape 5 — Essayer sur votre iPhone

1. Branchez l'iPhone au Mac. Sur l'iPhone, touchez **Faire confiance** si demandé.
2. iPhone > **Réglages > Confidentialité et sécurité > Mode développeur** : activez-le (l'iPhone redémarre).
3. En haut de la fenêtre Xcode, choisissez votre iPhone dans la liste des appareils, puis cliquez sur le bouton **▶**.
4. Au premier lancement, l'iPhone peut refuser : **Réglages > Général > VPN et gestion de l'appareil > votre compte > Faire confiance**, puis relancez ▶.

Si la construction échoue, copiez les 30 dernières lignes rouges de Xcode (onglet **Report navigator**, à gauche, tout à droite) et envoyez-les-moi : c'est la seule partie que je n'ai pas pu tester moi-même.

## Étape 6 — Les clés qui s'ajoutent plus tard

Ouvrez le fichier `.env.local` (dans le dossier `Tarikh`, fichier caché : dans le Finder, Cmd + Maj + point pour les voir) et complétez au fur et à mesure :

| Ligne | Quand | D'où ça vient |
|---|---|---|
| `REVENUECAT_IOS_PUBLIC_KEY=` | Après la création du projet RevenueCat | RevenueCat > API keys (commence par `appl_`) |
| `ONESIGNAL_APP_ID=` et `PUSH_ENABLED=1` | Après avoir ajouté la clé APNs dans OneSignal | OneSignal > Settings > Keys & IDs |

Puis relancez `bash scripts/setup-mac.sh` pour reconstruire l'application avec ces valeurs. Tant que `REVENUECAT_IOS_PUBLIC_KEY` est vide, l'écran d'abonnement affiche « achats indisponibles » (c'est normal, rien n'est cassé).

## Étape 7 — Envoyer à TestFlight, puis à l'App Store

Prérequis : compte Apple Developer actif, application créée dans App Store Connect, abonnement créé (voir `appstore/iap-setup.md`).

1. Dans Xcode, en haut, choisissez la destination **Any iOS Device (arm64)** (au lieu de votre iPhone).
2. Menu **Product > Archive** (5 à 10 minutes). La fenêtre **Organizer** s'ouvre.
3. **Distribute App > App Store Connect > Upload**, gardez les options par défaut.
4. Attendez l'e-mail d'Apple « build processed » (10 à 30 minutes).
5. Le reste (tests TestFlight, fiche, soumission) : `appstore/checklist-soumission.md`.

## En cas de problème

| Message | Que faire |
|---|---|
| « Xcode n'est pas installé » | Étape 1, puis ouvrir Xcode une fois |
| « No such module » ou erreur de Pods | `cd ios/App && pod install --repo-update`, puis relancer le script |
| « Signing requires a development team » | Étape 4 : choisir la Team |
| « Bundle identifier is not available » | Changer l'identifiant (étape 4, point 3) |
| L'app s'ouvre mais reste noire | Relancer `bash scripts/setup-mac.sh` pour reconstruire |
| Le script dit que le site n'a pas de configuration Supabase | Les variables Vercel manquent : voir `docs/DEMAIN.md` |

## Votre PC Windows

Il sert pour tout le reste : Vercel, Supabase, Stripe, RevenueCat, OneSignal, App Store Connect (dans le navigateur) et l'inscription Apple Developer. Seules la compilation et l'envoi à TestFlight demandent le Mac.
