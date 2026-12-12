# Retour arrière

## Application (sans effet sur les données)
`deploy/scripts/rollback.sh prod` (tag précédent de runtime/deploy-history.log) ou `deploy/scripts/rollback.sh prod <tag>`.

## Données
`deploy/scripts/restore.sh <dump> epl_prod --replace` (l'ancienne base est conservée sous un autre nom).

## Bascule DNS (retour vers Replit)
Replit n'est pas arrêté pendant la migration et reste opérationnel.
1. hPanel Hostinger → Domaines → expressopizzalille.com → DNS : remettre `A @ 34.111.179.208` (TTL 300) et `CNAME www expressopizzalille.replit.app`.
2. `EPL_PROD_TRAEFIK=false` dans `runtime/env/compose.env` puis `deploy/scripts/compose.sh --profile prod up -d app-prod` (désactive le routage).
3. **Réconciliation des données** écrites sur Hostinger après la bascule (commandes, avis, modifications du catalogue) :
   ```bash
   docker exec epl-db psql -U postgres -d epl_prod -c "\copy (SELECT * FROM orders WHERE created_at > '<HEURE_BASCULE_UTC>') TO STDOUT CSV HEADER" > runtime/backups/orders-after-cutover.csv
   docker exec epl-db psql -U postgres -d epl_prod -c "\copy (SELECT * FROM reviews WHERE created_at > '<HEURE_BASCULE_UTC>') TO STDOUT CSV HEADER" > runtime/backups/reviews-after-cutover.csv
   ```
   Catalogue : comparer `deploy/migration/table-fingerprints.sql` (empreintes) entre la sauvegarde de bascule et l'état courant ;
   reporter manuellement dans l'admin Replit les modifications listées. Aucune réécriture automatique de la base Replit.
