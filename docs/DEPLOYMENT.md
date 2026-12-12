# Déploiement

Tous les scripts sont dans `deploy/scripts/` et lisent `runtime/env/compose.env`.

## Première installation (déjà faite le 2026-12-12)
1. Secrets générés dans `runtime/env/{db,preprod,prod,compose}.env` et `runtime/secrets/db-roles.txt` (600).
2. `deploy/scripts/build.sh` → tag (sha court du commit ; arbre Git propre exigé).
3. `deploy/scripts/db-init.sh` → démarre `epl-db`, crée rôles et bases.
4. `deploy/scripts/db-schema-push.sh preprod` → schéma Drizzle.
5. Données : préprod = catalogue public capturé (`deploy/migration/catalog-from-api.py`) ; prod = export Replit (voir MIGRATION_REPLIT_HOSTINGER.md).
6. `deploy/scripts/deploy.sh <tag> preprod`.

## Mise à jour courante
```bash
cd /opt/expressopizzalille
git pull                                  # branche validée
TAG=$(deploy/scripts/build.sh)            # build sous verrou partagé, priorité basse
deploy/scripts/deploy.sh "$TAG" preprod   # recette
deploy/scripts/deploy.sh "$TAG" prod      # sauvegarde prod automatique avant déploiement
```
Si le conteneur n'est pas « healthy » en 2 min, le script revient automatiquement au tag précédent.
Historique : `runtime/deploy-history.log`.

## Changement de schéma
`deploy/scripts/db-schema-push.sh prod` (sauvegarde automatique préalable). drizzle-kit refuse en mode non interactif
toute modification destructive : traiter ces cas manuellement après sauvegarde.

## Activation de la production (bascule) — voir DNS_CONFIGURATION.md
`EPL_PROD_TRAEFIK=true` dans compose.env puis `deploy/scripts/deploy.sh <tag> prod`.
