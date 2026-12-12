#!/usr/bin/env bash
# Déploie un tag d'image en préproduction (défaut) ou en production.
# Usage : deploy/scripts/deploy.sh <tag> [preprod|prod]
# Le tag précédent est mémorisé dans runtime/deploy-history.log pour le retour arrière.
source "$(dirname "$0")/lib.sh"
TAG="${1:?usage: $0 <tag> [preprod|prod]}"; ENVNAME="${2:-preprod}"
docker image inspect "expressopizzalille-app:$TAG" >/dev/null || die "image absente pour $TAG (lancer build.sh)"
if [[ "$ENVNAME" == prod ]]; then
  [[ -f "$RUNTIME/env/prod.env" ]] || die "prod.env absent"
  PREV="$(env_get APP_TAG_PROD)"
  "$(dirname "$0")/backup.sh" prod "pre-deploy-$TAG" >/dev/null || die "sauvegarde préalable impossible"
  env_set APP_TAG_PROD "$TAG"
  with_lock docker compose -f "$COMPOSE_FILE" --env-file "$COMPOSE_ENV" --profile prod up -d --no-deps app-prod
  c=epl-app-prod; KEY=APP_TAG_PROD
else
  PREV="$(env_get APP_TAG)"
  env_set APP_TAG "$TAG"
  with_lock docker compose -f "$COMPOSE_FILE" --env-file "$COMPOSE_ENV" up -d db app-preprod
  c=epl-app-preprod; KEY=APP_TAG
fi
if ! wait_healthy "$c"; then
  log "Échec : retour au tag ${PREV:-aucun}"; env_set "$KEY" "$PREV"
  [[ -n "$PREV" ]] && "$0" "$PREV" "$ENVNAME" || true
  die "déploiement échoué"
fi
echo "$(date -u +%FT%TZ) $ENVNAME ${PREV:-none} -> $TAG" >> "$RUNTIME/deploy-history.log"
log "Déploiement $ENVNAME OK : $TAG (précédent : ${PREV:-aucun})"
