#!/bin/bash
# Runs the <network>-automation service (unofficial: the network can restrict the account). Loopback only.
set -euo pipefail
NETWORK="${1:-}"
case "$NETWORK" in
  linkedin) NAME=LINKEDIN PORT=8794 ;;
  x) NAME=X PORT=8797 ;;
  instagram) NAME=INSTAGRAM PORT=8799 ;;
  pinterest) NAME=PINTEREST PORT=8800 ;;
  tiktok) NAME=TIKTOK PORT=8801 ;;
  threads) NAME=THREADS PORT=8798 ;;
  facebook) NAME=FACEBOOK PORT=8802 ;;
  youtube) NAME=YOUTUBE PORT=8803 ;;
  *) echo "usage: run-automation.sh linkedin|x|instagram|pinterest|tiktok|threads|facebook|youtube" >&2; exit 2 ;;
esac
HOME_DIR="$HOME/.vasya-web"
# read without exporting: the service gets its own token and none of the other secrets
. "$HOME_DIR/env"
TOKEN="VASYA_${NAME}_TOKEN"
export "${NAME}_AUTOMATION_TOKEN=${!TOKEN}"
export "${NAME}_AUTOMATION_STATE_DIR=$HOME_DIR/$NETWORK"
exec "$HOME_DIR/bin/$NETWORK-automation" serve --port "$PORT"
