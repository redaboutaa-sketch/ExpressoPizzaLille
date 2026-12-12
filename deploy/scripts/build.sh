#!/usr/bin/env bash
# Construit expressopizzalille-app:<tag> et expressopizzalille-tools:<tag> depuis le commit courant.
# Usage : deploy/scripts/build.sh [--allow-dirty]
source "$(dirname "$0")/lib.sh"
cd "$EPL_ROOT"
if [[ "${1:-}" != "--allow-dirty" ]] && [[ -n "$(git status --porcelain)" ]]; then
  die "arbre Git modifié : committez avant de construire (ou --allow-dirty pour un essai)"
fi
TAG="$(git rev-parse --short=12 HEAD)"
[[ -n "$(git status --porcelain)" ]] && TAG="$TAG-dirty"
log "Construction des images, tag $TAG (sous verrou partagé, priorité basse)"
DOCKER_BUILDKIT=1 with_lock nice -n 10 ionice -c3 docker build --target app \
  --label org.opencontainers.image.revision="$(git rev-parse HEAD)" -t "expressopizzalille-app:$TAG" . >&2
DOCKER_BUILDKIT=1 with_lock nice -n 10 ionice -c3 docker build --target tools -t "expressopizzalille-tools:$TAG" . >&2
log "Images prêtes : expressopizzalille-app:$TAG expressopizzalille-tools:$TAG"
echo "$TAG"
