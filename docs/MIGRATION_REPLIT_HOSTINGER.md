# Migration Replit → Hostinger

Branche : `migration/hostinger` (non poussée, non fusionnée). Démarrée le 2026-12-12.

## Dépendances Replit remplacées
| Replit | Remplacement |
|---|---|
| `@neondatabase/serverless` + `ws` (pilote WebSocket Neon) | `pg` (node-postgres) — `server/db.ts` |
| `@replit/vite-plugin-runtime-error-modal`, `-cartographer`, `-dev-banner` | retirés (`vite.config.ts`) |
| Déploiement autoscale (`.replit`) | Docker + Compose + Traefik (`Dockerfile`, `deploy/`) |
| Secrets Replit | `runtime/env/*.env` (600, hors Git) |
| Base PostgreSQL Replit | `epl-db` (PostgreSQL 16) |
| Sessions en mémoire | sessions PostgreSQL |
| Intégration `javascript_openai` | non utilisée par le site (script facultatif `scripts/generate-images.ts`) |
Les fichiers `.replit` et `replit.md` sont conservés (exclus de l'image) tant que Replit reste actif.

## État des données
- Préprod : catalogue public de production importé **avec les identifiants d'origine** (5 catégories, 38 articles — identique à l'API de production) + compte admin de préprod. Aucune commande, aucun avis.
- Prod (`epl_prod`) : schéma vide, en attente de l'export Replit. **Le seed n'est pas utilisé pour la production.**

## Export de la base de production Replit — action du propriétaire
La base de **production** (Replit → Publishing/Deployments → *Database*, environnement *Production*) est la référence,
pas la base de développement de l'espace de travail.

### Option A (recommandée) : URL de connexion, export depuis le VPS
1. Dans Replit : outil *Database* → sélectionner **Production** → copier l'URL de connexion (`postgresql://…`).
2. Sur le VPS (session TMUX) :
   ```bash
   cd /opt/expressopizzalille && install -m 600 /dev/null runtime/secrets/replit-prod.url
   nano runtime/secrets/replit-prod.url      # coller l'URL, enregistrer
   deploy/migration/replit-export.sh initial # lecture seule : dump + empreintes par table
   ```
   Je fais ensuite l'import (`deploy/migration/import-and-verify.sh … epl_prod --replace`) et la comparaison table par table.

### Option B : export depuis le Shell Replit
```bash
export PROD_URL='postgresql://…'   # URL de la base Production
pg_dump "$PROD_URL" -Fc --no-owner --no-privileges -f expresso-prod.dump
psql "$PROD_URL" -qAt -c "SELECT 'users', count(*) FROM users UNION ALL SELECT 'menu_categories', count(*) FROM menu_categories UNION ALL SELECT 'menu_items', count(*) FROM menu_items UNION ALL SELECT 'orders', count(*) FROM orders UNION ALL SELECT 'order_items', count(*) FROM order_items UNION ALL SELECT 'reviews', count(*) FROM reviews"
psql "$PROD_URL" -qAt -c "SELECT username, is_admin FROM users"   # contrôle : comptes inconnus ?
sha256sum expresso-prod.dump
```
Télécharger `expresso-prod.dump` (arborescence Replit → clic droit → Download), puis depuis votre ordinateur :
`scp expresso-prod.dump root@76.13.44.177:/opt/expressopizzalille/runtime/backups/` et me communiquer les comptages et l'empreinte SHA-256 affichés (pas l'URL).

Ne jamais coller l'URL de connexion dans une conversation, un ticket ou un commit.

## Synchronisation finale
Voir DNS_CONFIGURATION.md (gel admin → export final → import vérifié → bascule).

## Actions côté Replit recommandées dès maintenant (sécurité, voir SECURITY.md)
Le site Replit en ligne expose une porte dérobée administrateur documentée dans un dépôt public. Options, au choix du propriétaire :
1. Fusionner/republier la correction sur Replit (compatibilité du pilote `pg` avec la base Replit à valider avant republication) ;
2. ou au minimum changer le mot de passe admin Replit et vérifier la table `users` (requête ci-dessus) ;
3. et rendre le dépôt GitHub privé.
