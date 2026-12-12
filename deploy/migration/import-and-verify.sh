#!/usr/bin/env bash
# Importe un export Replit (produit par replit-export.sh) dans une base cible et compare
# comptages + empreintes table par table avec la source. Aucune base existante n'est supprimée.
# Usage : deploy/migration/import-and-verify.sh <export.dump> <epl_prod|epl_preprod|epl_xxx> [--replace]
source "$(dirname "$0")/../scripts/lib.sh"
DUMP="${1:?export .dump}"; TARGET="${2:?base cible}"; MODE="${3:-}"
SRC_FP="${DUMP%.dump}.fingerprints"; [[ -f "$SRC_FP" ]] || die "empreintes source absentes ($SRC_FP)"
"$(dirname "$0")/../scripts/restore.sh" "$DUMP" "$TARGET" $MODE > /tmp/epl-import.$$.fp
if diff <(grep -v '^seq:' "$SRC_FP") <(grep -v '^seq:' /tmp/epl-import.$$.fp); then
  log "IMPORT VÉRIFIÉ : comptages et empreintes identiques à la source"; rc=0
else
  log "IMPORT : ÉCARTS ci-dessus (ne pas basculer)"; rc=1
fi
cat /tmp/epl-import.$$.fp >&2; rm -f /tmp/epl-import.$$.fp
exit $rc
