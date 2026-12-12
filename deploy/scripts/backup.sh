#!/usr/bin/env bash
# Sauvegarde logique (pg_dump -Fc) d'une base + empreinte SHA-256 + comptages/empreintes par table.
# Usage : deploy/scripts/backup.sh [prod|preprod] [libellé]
# Rotation : conserve les 14 dernières sauvegardes « daily » (les autres libellés sont conservés).
source "$(dirname "$0")/lib.sh"
ENVNAME="${1:-prod}"; LABEL="${2:-daily}"; DB="epl_$ENVNAME"
[[ "$ENVNAME" =~ ^(prod|preprod)$ ]] || die "environnement inconnu"
TS="$(date -u +%Y%m%dT%H%M%SZ)"; DIR="$RUNTIME/backups/$ENVNAME"; mkdir -p "$DIR"; chmod 700 "$DIR"
OUT="$DIR/$TS-$LABEL.dump"
docker exec "$DB_CONTAINER" sh -c "pg_dump -U \"\$POSTGRES_USER\" -d $DB -Fc --no-owner --no-privileges" > "$OUT.part"
[[ -s "$OUT.part" ]] || die "sauvegarde vide"
mv "$OUT.part" "$OUT"; chmod 600 "$OUT"
(cd "$DIR" && sha256sum "$(basename "$OUT")" > "$(basename "$OUT").sha256")
db_psql "$DB" < "$EPL_ROOT/deploy/migration/table-fingerprints.sql" > "$OUT.fingerprints"; chmod 600 "$OUT.fingerprints"
log "Sauvegarde $DB -> $OUT ($(du -h "$OUT" | cut -f1))"
if [[ "$LABEL" == daily ]]; then
  ls -1t "$DIR"/*-daily.dump 2>/dev/null | tail -n +15 | while read -r f; do rm -f "$f" "$f.sha256" "$f.fingerprints"; done
fi
echo "$OUT"
