#!/bin/bash
# linkedin-automation service (unofficial, LinkedIn can restrict the account). Loopback only.
set -euo pipefail
HOME_DIR="$HOME/.vasya-web"
set -a
. "$HOME_DIR/env"
set +a
export LINKEDIN_AUTOMATION_TOKEN="$VASYA_LINKEDIN_TOKEN"
export LINKEDIN_AUTOMATION_STATE_DIR="$HOME_DIR/linkedin"
# the service needs none of the other secrets
unset SESSION_MASTER_KEY VASYA_LOCAL_TOKEN VASYA_WA_PERSONAL_TOKEN VASYA_LINKEDIN_TOKEN
exec "$HOME_DIR/bin/linkedin-automation" serve --port 8794
