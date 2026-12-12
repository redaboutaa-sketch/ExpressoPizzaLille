#!/usr/bin/env bash
# Applique le schéma Drizzle (shared/schema.ts) à une base, avec l'image tools.
# drizzle-kit push n'ajoute que ce qui manque ; en cas de changement destructif il demande
# confirmation et échoue en non-interactif (aucune perte silencieuse).
# Usage : deploy/scripts/db-schema-push.sh [preprod|prod] [tag]
source "$(dirname "$0")/lib.sh"
ENVNAME="${1:-preprod}"; TAG="${2:-$(env_get APP_TAG)}"
[[ "$ENVNAME" == prod ]] && { "$(dirname "$0")/backup.sh" prod "pre-schema-$TAG" >/dev/null || die "sauvegarde préalable impossible"; }
docker run --rm --network epl-internal --env-file "$(envfile_for "$ENVNAME")" \
  "expressopizzalille-tools:$TAG" npx drizzle-kit push --strict=false --verbose </dev/null
log "Schéma appliqué sur $ENVNAME"
