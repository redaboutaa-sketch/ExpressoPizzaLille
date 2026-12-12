#!/usr/bin/env bash
# Démarre la base et crée (si absents) les rôles et bases epl_preprod / epl_prod.
# Idempotent. Mots de passe lus dans runtime/secrets/db-roles.txt (« rôle motdepasse » par ligne).
source "$(dirname "$0")/lib.sh"
dc up -d db
wait_healthy "$DB_CONTAINER" || die "base indisponible"
while read -r role pw; do
  [[ -z "$role" ]] && continue
  [[ "$role" =~ ^epl_[a-z0-9_]+$ ]] || die "nom de rôle invalide: $role"
  if [[ "$(db_psql postgres <<<"SELECT 1 FROM pg_roles WHERE rolname='$role'")" != 1 ]]; then
    log "Création du rôle $role"
    db_psql postgres <<<"CREATE ROLE $role LOGIN PASSWORD '$pw' NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION"
  fi
  if [[ "$(db_psql postgres <<<"SELECT 1 FROM pg_database WHERE datname='$role'")" != 1 ]]; then
    log "Création de la base $role"
    db_psql postgres <<<"CREATE DATABASE $role OWNER $role ENCODING 'UTF8' TEMPLATE template0"
    db_psql "$role" <<<"REVOKE ALL ON SCHEMA public FROM PUBLIC; ALTER SCHEMA public OWNER TO $role"
  fi
  db_psql postgres <<<"REVOKE CONNECT ON DATABASE $role FROM PUBLIC"
done < "$RUNTIME/secrets/db-roles.txt"
log "Base prête"
