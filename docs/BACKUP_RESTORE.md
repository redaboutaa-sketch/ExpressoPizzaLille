# Sauvegarde et restauration

## Sauvegarde
`deploy/scripts/backup.sh prod [libellé]` → `runtime/backups/prod/<UTC>-<libellé>.dump` (pg_dump -Fc) + `.sha256` + `.fingerprints`
(comptage et empreinte MD5 du contenu de chaque table). Libellé `daily` : rotation à 14 fichiers.
Sauvegardes automatiques : avant chaque `deploy.sh … prod` et `db-schema-push.sh prod`.

Planification **installée le 2026-12-12** (heure du serveur : Europe/Paris ; testée dans un environnement type cron : sauvegarde + RESTORE-CHECK OK) — `/etc/cron.d/expressopizzalille` :
```
15 3 * * * root /opt/expressopizzalille/deploy/scripts/backup.sh prod daily >> /opt/expressopizzalille/runtime/backups/cron.log 2>&1
45 3 * * 0 root /opt/expressopizzalille/deploy/scripts/restore-check.sh prod >> /opt/expressopizzalille/runtime/backups/cron.log 2>&1
```
Copie hors VPS recommandée (les sauvegardes sont sur le même disque) : à décider par le propriétaire.

## Restauration
- Test isolé : `deploy/scripts/restore-check.sh prod` (restaure dans `epl_restoretest`, compare les empreintes, supprime la base de test).
- Vers une nouvelle base : `deploy/scripts/restore.sh <dump> epl_xxx`.
- Remplacement de la prod : `deploy/scripts/restore.sh <dump> epl_prod --replace` — l'ancienne base est **renommée** `epl_prod_before_<horodatage>`, jamais supprimée. Puis `docker restart epl-app-prod`.

## Test réalisé (2026-12-12)
Sauvegarde préprod `20261212T141439Z-migration-test.dump` (16 Ko) → restauration isolée → empreintes identiques sur les 7 tables (RESTORE-CHECK OK).
