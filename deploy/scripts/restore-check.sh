#!/usr/bin/env bash
# Test de restauration isolé : restaure la dernière sauvegarde dans epl_restoretest,
# compare les empreintes avec celles de la sauvegarde, puis supprime la base de test.
# Usage : deploy/scripts/restore-check.sh [prod|preprod]
source "$(dirname "$0")/lib.sh"
ENVNAME="${1:-prod}"
DUMP="$(ls -1t "$RUNTIME/backups/$ENVNAME"/*.dump 2>/dev/null | head -1)"; [[ -n "$DUMP" ]] || die "aucune sauvegarde"
db_psql postgres <<<"DROP DATABASE IF EXISTS epl_restoretest" >/dev/null
"$(dirname "$0")/restore.sh" "$DUMP" epl_restoretest > /tmp/epl-restorecheck.$$ 2>/dev/null
if diff <(grep -v '^seq:' "$DUMP.fingerprints") <(grep -v '^seq:' /tmp/epl-restorecheck.$$); then
  log "RESTORE-CHECK OK : $DUMP restaurée à l'identique"; rc=0
else
  log "RESTORE-CHECK ÉCHEC : écarts ci-dessus"; rc=1
fi
rm -f /tmp/epl-restorecheck.$$
db_psql postgres <<<"DROP DATABASE IF EXISTS epl_restoretest" >/dev/null
exit $rc
