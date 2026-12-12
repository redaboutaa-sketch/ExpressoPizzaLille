#!/usr/bin/env bash
# Export LECTURE SEULE de la base de production Replit (Neon) vers runtime/backups/replit/.
#  - l'URL est lue dans runtime/secrets/replit-prod.url (600), jamais passée en argument ni affichée
#  - pg_dump est exécuté avec la version majeure du serveur source (image postgres:<majeure>-alpine)
#  - transaction en lecture seule, instantané cohérent ; produit aussi comptages et empreintes par table
# Usage : deploy/migration/replit-export.sh [libellé]
source "$(dirname "$0")/../scripts/lib.sh"
URLFILE="$RUNTIME/secrets/replit-prod.url"
[[ -s "$URLFILE" ]] || die "renseigner $URLFILE (DATABASE_URL de production Replit), droits 600"
LABEL="${1:-export}"; TS="$(date -u +%Y%m%dT%H%M%SZ)"; DIR="$RUNTIME/backups/replit"; mkdir -p "$DIR"; chmod 700 "$DIR"
OUT="$DIR/$TS-$LABEL"
# URL transmise via un fichier d'environnement (600) : jamais dans la ligne de commande (ps) ni les logs
ENVF="$(mktemp "$RUNTIME/secrets/.pgurl.XXXXXX")"; chmod 600 "$ENVF"; trap 'rm -f "$ENVF"' EXIT
printf 'PGURL=%s\n' "$(tr -d '\r\n' < "$URLFILE")" > "$ENVF"
run_pg() { local img=$1; shift; docker run --rm -i --network bridge --env-file "$ENVF" "$img" "$@"; }
MAJOR=$(run_pg postgres:16-alpine sh -c 'psql "$PGURL" -qAt -c "SHOW server_version_num"' | cut -c1-2)
[[ "$MAJOR" =~ ^[0-9]+$ ]] || die "connexion à la base Replit impossible"
IMG="postgres:${MAJOR}-alpine"; log "Serveur source PostgreSQL $MAJOR ; client $IMG"
run_pg "$IMG" sh -c 'PGOPTIONS="-c default_transaction_read_only=on" pg_dump "$PGURL" -Fc --no-owner --no-privileges' > "$OUT.dump.part"
mv "$OUT.dump.part" "$OUT.dump"; chmod 600 "$OUT.dump"; sha256sum "$OUT.dump" > "$OUT.dump.sha256"
run_pg "$IMG" sh -c 'psql "$PGURL" -qAt -v ON_ERROR_STOP=1' < "$(dirname "$0")/table-fingerprints.sql" > "$OUT.fingerprints"
chmod 600 "$OUT.fingerprints"
log "Export : $OUT.dump ($(du -h "$OUT.dump" | cut -f1))"; cat "$OUT.fingerprints" >&2
echo "$OUT.dump"
