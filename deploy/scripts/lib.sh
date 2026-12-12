#!/usr/bin/env bash
# Fonctions communes aux scripts Expresso Pizza Lille
set -euo pipefail
EPL_ROOT="${EPL_ROOT:-/opt/expressopizzalille}"
RUNTIME="$EPL_ROOT/runtime"
COMPOSE_FILE="$EPL_ROOT/deploy/compose.yml"
COMPOSE_ENV="$RUNTIME/env/compose.env"
DB_CONTAINER=epl-db
SHARED_LOCK=/run/lock/vps-shared-infra.lock   # verrou partagé entre sessions (SONKO, JCD, Expresso…)

log() { printf '[%s] %s\n' "$(date -u +%FT%TZ)" "$*" >&2; }
die() { log "ERREUR: $*"; exit 1; }

# Exécute une commande sous le verrou partagé des opérations sensibles (Traefik, builds lourds)
with_lock() { flock -w 900 "$SHARED_LOCK" "$@"; }

# Lit une variable de compose.env sans exécuter le fichier
env_get() { { grep -E "^$1=" "$COMPOSE_ENV" 2>/dev/null || true; } | tail -1 | cut -d= -f2- | sed "s/^'//; s/'$//"; }

# Écrit/remplace une variable de compose.env (valeur sans caractère spécial)
env_set() {
  local k=$1 v=$2
  if grep -qE "^$k=" "$COMPOSE_ENV"; then sed -i "s|^$k=.*|$k=$v|" "$COMPOSE_ENV"; else echo "$k=$v" >> "$COMPOSE_ENV"; fi
}

dc() { docker compose -f "$COMPOSE_FILE" --env-file "$COMPOSE_ENV" "$@"; }

# psql en superutilisateur dans le conteneur de base : db_psql <base> <<< "SQL"
db_psql() { docker exec -i "$DB_CONTAINER" sh -c 'psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$1" -qAt' sh "${1:-postgres}"; }

wait_healthy() {
  local c=$1 s=none
  for _ in $(seq 1 60); do
    s=$(docker inspect -f '{{.State.Health.Status}}' "$c" 2>/dev/null || echo none)
    [[ "$s" == healthy ]] && return 0; sleep 2
  done
  log "$c non sain ($s)"; return 1
}

envfile_for() { case "$1" in prod) echo "$RUNTIME/env/prod.env";; preprod) echo "$RUNTIME/env/preprod.env";; *) die "environnement inconnu: $1";; esac; }
