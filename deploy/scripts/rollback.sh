#!/usr/bin/env bash
# Revient au tag d'image précédent (ou au tag donné) pour un environnement.
# Usage : deploy/scripts/rollback.sh [preprod|prod] [tag]
# N'affecte PAS les données (voir docs/ROLLBACK.md pour la restauration de base).
source "$(dirname "$0")/lib.sh"
ENVNAME="${1:-preprod}"
TAG="${2:-$(grep " $ENVNAME " "$RUNTIME/deploy-history.log" 2>/dev/null | tail -1 | awk '{print $3}')}"
[[ -n "$TAG" && "$TAG" != none ]] || die "aucun tag précédent connu ; préciser le tag (docker images expressopizzalille-app)"
log "Retour arrière $ENVNAME vers $TAG"
exec "$(dirname "$0")/deploy.sh" "$TAG" "$ENVNAME"
