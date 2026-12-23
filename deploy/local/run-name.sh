#!/bin/bash
# https://vasyapp.local for the page that run-web.sh serves. install.sh picks the name (VASYA_LOCAL_NAME)
# and local-cert.sh keeps it beside the certificate.
set -euo pipefail
HOME_DIR="$HOME/.vasya-web"
exec /usr/bin/python3 -I "$HOME_DIR/bin/local-name.py" "$(cat "$HOME_DIR/tls/name")" 8795
