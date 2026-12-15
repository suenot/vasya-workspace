#!/bin/bash
# WhatsApp personal-number sidecar (unofficial client, the number can be banned). Loopback only.
set -euo pipefail
HOME_DIR="$HOME/.vasya-web"
set -a
. "$HOME_DIR/env"
set +a
export VASYA_WA_PERSONAL_DIR="$HOME_DIR/wa-personal"
export VASYA_WA_PERSONAL_PORT=8788
export VASYA_SERVER_URL=http://127.0.0.1:8790
exec "$HOME_DIR/bin/vasya-whatsapp-personal"
