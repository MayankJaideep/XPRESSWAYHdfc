#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
set -a
[[ -f .env ]] && . ./.env
set +a
exec mvn spring-boot:run
