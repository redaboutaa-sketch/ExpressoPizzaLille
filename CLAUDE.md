# Expresso Pizza Lille — consignes de maintenance (Claude Code)

Site vitrine + menu + panier/commande + administration du catalogue d'Expresso Pizza Lille.
Hébergé sur le VPS Hostinger (migré depuis Replit). Domaine officiel : https://expressopizzalille.com

## Règles impératives
- Ne jamais modifier prix, produits, coordonnées ou contenus commerciaux sans accord explicite du propriétaire.
- Ne jamais réinitialiser / remplacer la base de production ; toujours `deploy/scripts/backup.sh prod` avant une opération sur les données.
- Aucun secret dans Git (dépôt GitHub PUBLIC). Secrets : `runtime/` (hors Git, 600).
- Ne pas toucher aux autres applications du VPS, ni à `/opt/traefik`, ni `docker system prune`.
- Opérations partagées (build lourd, `compose up` routé par Traefik) : sous `flock /run/lock/vps-shared-infra.lock` (fait par les scripts).
- Préfixe de toutes les ressources Docker : `epl-` / `epl_` / `expressopizzalille-`. Sous-réseau réservé : 10.248.102.0/24 (10.248.103.0/24 en réserve).
- Pas de push sur `main` sans validation du propriétaire.

## Pile
React 18 + Vite 5 + Tailwind/shadcn (client/), Express 4 + Passport (server/), Drizzle ORM + PostgreSQL 16 (shared/schema.ts),
Node 22, npm (package-lock.json). Image Docker unique `expressopizzalille-app` (API + statique sur :5000).

## Commandes
- Dev local : `npm run dev` (DATABASE_URL requis) — typecheck : `npm run check`
- Construire : `deploy/scripts/build.sh` → affiche le tag
- Déployer : `deploy/scripts/deploy.sh <tag> preprod|prod` — retour arrière : `deploy/scripts/rollback.sh preprod|prod`
- État / logs : `deploy/scripts/compose.sh ps` / `deploy/scripts/compose.sh logs -f app-preprod`
- Sauvegarde : `deploy/scripts/backup.sh prod` — test de restauration : `deploy/scripts/restore-check.sh prod`
- Schéma : `deploy/scripts/db-schema-push.sh preprod|prod`
- Mot de passe admin : `deploy/scripts/admin-password.sh prod`

Documentation détaillée : `docs/` (commencer par docs/OPERATIONS.md et docs/MIGRATION_REPLIT_HOSTINGER.md).
