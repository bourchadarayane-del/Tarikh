#!/usr/bin/env bash
# Prépare un Mac neuf pour construire l'application iOS de Tarikh, puis ouvre Xcode.
# Usage, dans le dossier du projet :   bash scripts/setup-mac.sh
# Sûr à relancer : chaque étape vérifie d'abord si elle est déjà faite.
set -euo pipefail
cd "$(dirname "$0")/.."

say() { printf '\n\033[1;33m== %s\033[0m\n' "$1"; }
fail() { printf '\n\033[1;31mERREUR : %s\033[0m\n' "$1"; exit 1; }

[ "$(uname)" = "Darwin" ] || fail "Ce script doit être lancé sur un Mac."

say "1/6 Xcode"
if ! command -v xcodebuild >/dev/null 2>&1 || ! xcodebuild -version >/dev/null 2>&1; then
  fail "Xcode n'est pas installé (ou pas encore ouvert une première fois). Installez-le depuis le Mac App Store (gratuit, environ 10 Go), ouvrez-le une fois, acceptez la licence, puis relancez ce script."
fi
xcodebuild -version | head -1
if ! xcodebuild -checkFirstLaunchStatus >/dev/null 2>&1; then
  echo "Xcode a besoin d'une configuration initiale (mot de passe du Mac demandé)."
  sudo xcodebuild -runFirstLaunch || true
fi

say "2/6 Homebrew, Node.js, CocoaPods"
if ! command -v brew >/dev/null 2>&1; then
  echo "Installation de Homebrew (le gestionnaire de programmes du Mac)…"
  /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
  [ -x /opt/homebrew/bin/brew ] && eval "$(/opt/homebrew/bin/brew shellenv)"
  [ -x /usr/local/bin/brew ] && eval "$(/usr/local/bin/brew shellenv)"
fi
command -v node >/dev/null 2>&1 || brew install node
command -v pod >/dev/null 2>&1 || brew install cocoapods
node -v; pod --version
NODE_MAJOR=$(node -p "process.versions.node.split('.')[0]")
[ "$NODE_MAJOR" -ge 20 ] || fail "Node.js $NODE_MAJOR est trop ancien : lancez « brew upgrade node »."

say "3/6 Dépendances du projet"
npm ci --no-audit --no-fund

say "4/6 Configuration publique (aucun secret)"
node scripts/pull-public-config.mjs
echo "Si vous avez déjà la clé publique RevenueCat (commence par appl_), ouvrez .env.local et collez-la après REVENUECAT_IOS_PUBLIC_KEY=, puis relancez ce script."

say "5/6 Construction de l'application et du projet iOS"
npm run build
node scripts/configure-ios.mjs
npx cap sync ios

say "6/6 Ouverture dans Xcode"
cat <<'MSG'

Tout est prêt. Dans Xcode (qui va s'ouvrir) :
  1. Panneau de gauche : cliquez sur « App » (l'icône bleue tout en haut), puis la cible « App ».
  2. Onglet « Signing & Capabilities » : cochez « Automatically manage signing » et choisissez votre « Team »
     (votre compte Apple Developer : Xcode > Settings > Accounts pour l'ajouter).
  3. Branchez votre iPhone, choisissez-le en haut de la fenêtre, puis cliquez sur le bouton ▶.
Le détail complet, avec l'envoi à TestFlight, est dans docs/MAC.md.
MSG
npx cap open ios
