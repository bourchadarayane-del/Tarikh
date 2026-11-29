# Reste à faire — la version courte

État au 28 novembre 2026. Le détail clic par clic est dans `REPORT.md`, partie 5.

## Déjà fait (vérifié par /api/health le 29 novembre)

- Site en ligne : https://tarikh-topaz.vercel.app (accès public, 54 histoires longues dans 6 langues).
- Base Supabase `tarikh` installée, **serveur connecté à la base** (clé `service_role` reconnue, projet correct).
- **Génération de l'histoire du jour prête** : clé Anthropic et `CRON_SECRET` en place. Le cron tourne tout seul chaque jour à 8 h UTC (secours à 14 h UTC).
- **L'app iPhone compile** (test gratuit de GitHub, sans compte Apple, vérifié le 29 novembre). Relançable à tout moment : dépôt GitHub > Actions > « Compilation iOS » > Run workflow.
- Notifications push : clé REST OneSignal en place (reste la clé APNs d'Apple).
- **Pas de Mac récent ? (MacBook Air 2015)** : construction dans le nuage avec Codemagic, sans Mac : `docs/CLOUD-BUILD.md` et `codemagic.yaml`. Si vous avez accès à un Mac récent : `docs/MAC.md` et `scripts/setup-mac.sh`.

## Pour voir où on en est à tout moment

Ouvrez https://tarikh-topaz.vercel.app/api/health (après avoir fusionné la PR #3, qui contient aussi la PR #2 « diagnostic »). La page liste, fonction par fonction, ce qui est prêt et ce qui manque, sans jamais afficher une valeur. Elle signale aussi une clé Supabase qui appartiendrait à l'ancien projet.

## Dans l'ordre

**Avant tout : fusionner la PR #3** (54 histoires longues + diagnostic + tests + captures dans 6 langues), puis lancer un déploiement à la main dans Vercel (Deployments > Create Deployment, branche `main`).

| # | Action | Où | Durée |
|---|---|---|---|
| 1 | ~~Clé service_role~~ **déjà reconnue** (variable `SUPABASE_SERVICE_KEY`, projet correct) | — | fait |
| 2 | Modèle d'e-mail « Magic Link » : ajouter `Votre code Tarikh : {{ .Token }}` ; URL Configuration : Site URL `https://tarikh-topaz.vercel.app`, Redirect URLs `https://tarikh-topaz.vercel.app/**` et `capacitor://localhost` | Supabase > Authentication | 3 min |
| 3 | Vérifier le tarif Stripe `price_1TVVJRFay6MULiL0XxuPiabG` : actif, 4,99 € par mois, mode test. Sinon en créer un | Stripe > Catalogue de produits | 3 min |
| 4 | Ajouter dans Vercel : `STRIPE_PRICE_ID`, `STRIPE_SECRET_KEY` (sk_test_…), `STRIPE_WEBHOOK_SECRET` (créer d'abord le webhook : voir REPORT 5-c) | Stripe > Développeurs ; Vercel | 10 min |
| 5 | **Redéployer** : Vercel > Deployments > Redeploy (nécessaire pour que les variables soient prises en compte) | Vercel | 1 min |
| 6 | Lancer le cron une fois : Vercel > Settings > Cron Jobs > Run sur `/api/cron-daily`. Vérifier dans Supabase > Table Editor > `daily_stories` : 12 lignes | Vercel, Supabase | 2 min |
| 7 | Reconnecter GitHub à Vercel (bouton Reconnect) pour que chaque fusion déploie toute seule | Vercel > Settings > Git | 2 min |
| 8 | **S'inscrire à Apple Developer** (99 $ par an, validation 24 à 48 h) | https://developer.apple.com/programs/enroll | 10 min |

## Quand Apple a validé le compte

1. Identifiant d'app, clé APNs `.p8`, contrat « Apps payantes » : `REPORT.md` 5-e et 5-g.
2. RevenueCat, abonnement et essai de 7 jours : `appstore/iap-setup.md`. RevenueCat est gratuit jusqu'à environ 2 500 $ de revenus par mois.
3. Sur le Mac : `./scripts/build-ios.sh`, Archive, TestFlight : `appstore/checklist-soumission.md`.
4. Fiche App Store, captures, confidentialité : dossier `appstore/`.

## À décider

- **Plan Vercel Pro** (environ 20 $ par mois) avant le premier abonnement payant : le plan Hobby est non commercial.
- **Dépôt GitHub public** : le contenu Premium y est lisible. Passez-le en privé si cela vous gêne.
- **Sécurité** : vous avez photographié des clés (Anthropic, OneSignal). Quand tout fonctionne, supprimez-les dans leurs consoles et recréez-les, puis collez-les directement dans Vercel.
