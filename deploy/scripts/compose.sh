#!/usr/bin/env bash
# Enveloppe docker compose : deploy/scripts/compose.sh ps | logs -f app-preprod | ...
source "$(dirname "$0")/lib.sh"
dc "$@"
