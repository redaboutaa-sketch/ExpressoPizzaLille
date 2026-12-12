#!/usr/bin/env bash
# Restaure une sauvegarde (.dump pg_dump -Fc) dans une base CIBLE.
#   - cible neuve (ex. epl_restoretest) : créée puis remplie ; rien d'autre n'est touché.
#   - cible existante : refusé sauf --replace (la base est RENOMMÉE <cible>_before_<horodatage>, jamais supprimée).
# Usage : deploy/scripts/restore.sh <fichier.dump> <base_cible> [--replace]
source "$(dirname "$0")/lib.sh"
DUMP="${1:?fichier .dump}"; TARGET="${2:?base cible}"; MODE="${3:-}"
[[ "$TARGET" =~ ^epl_[a-z0-9_]+$ ]] || die "nom de base invalide"
[[ -f "$DUMP" ]] || die "fichier introuvable"
if [[ -f "$DUMP.sha256" ]]; then (cd "$(dirname "$DUMP")" && sha256sum -c --quiet "$(basename "$DUMP").sha256") || die "empreinte invalide"; else log "pas d'empreinte à vérifier"; fi
OWNER="$TARGET"; [[ "$TARGET" =~ ^epl_(prod|preprod)$ ]] || OWNER=epl_preprod
if [[ "$(db_psql postgres <<<"SELECT 1 FROM pg_database WHERE datname='$TARGET'")" == 1 ]]; then
  [[ "$MODE" == --replace ]] || die "$TARGET existe : utiliser --replace (l'ancienne base sera conservée sous un autre nom)"
  KEEP="${TARGET}_before_$(date -u +%Y%m%d%H%M%S)"
  log "Déconnexion des sessions et renommage $TARGET -> $KEEP"
  db_psql postgres <<<"SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname='$TARGET' AND pid<>pg_backend_pid(); ALTER DATABASE $TARGET RENAME TO $KEEP" >/dev/null
fi
db_psql postgres <<<"CREATE DATABASE $TARGET OWNER $OWNER ENCODING 'UTF8' TEMPLATE template0"
db_psql postgres <<<"REVOKE CONNECT ON DATABASE $TARGET FROM PUBLIC"
db_psql "$TARGET" <<<"ALTER SCHEMA public OWNER TO $OWNER; REVOKE ALL ON SCHEMA public FROM PUBLIC"
docker exec -i "$DB_CONTAINER" sh -c "pg_restore -U \"\$POSTGRES_USER\" -d $TARGET --no-owner --no-privileges --role=$OWNER --exit-on-error" < "$DUMP"
log "Restauration terminée dans $TARGET"
db_psql "$TARGET" < "$EPL_ROOT/deploy/migration/table-fingerprints.sql"
