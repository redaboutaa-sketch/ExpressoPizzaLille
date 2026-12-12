#!/usr/bin/env bash
# Définit / réinitialise le mot de passe administrateur (saisie masquée, jamais affichée ni journalisée).
# Usage : deploy/scripts/admin-password.sh [preprod|prod] [utilisateur]
source "$(dirname "$0")/lib.sh"
ENVNAME="${1:-prod}"; USERNAME="${2:-admin}"; C="epl-app-$ENVNAME"
docker inspect "$C" >/dev/null 2>&1 || die "$C non démarré"
read -rsp "Nouveau mot de passe pour $USERNAME ($ENVNAME, 12 caractères min.) : " P1; echo >&2
read -rsp "Confirmation : " P2; echo >&2
[[ "$P1" == "$P2" ]] || die "les mots de passe diffèrent"
printf '%s' "$P1" | docker exec -i "$C" node scripts/admin-set-password.mjs "$USERNAME"
