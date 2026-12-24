#!/bin/bash
# Runs vasya-server on loopback only. Secrets come from files, never from this script.
set -euo pipefail
HOME_DIR="$HOME/.vasya-web"
set -a
. "$HOME_DIR/env"
# Telegram api_id / api_hash live in the app's .env (not printed or copied anywhere)
[ -f "$HOME_DIR/telegram.env" ] && . "$HOME_DIR/telegram.env"
set +a
export AUTH_MODE=embedded
export VASYA_BIND=127.0.0.1:8790
export VASYA_DATA_DIR="$HOME_DIR/data"
export VASYA_CORS_ORIGIN=http://127.0.0.1:8791
export VASYA_WA_PERSONAL_URL=http://127.0.0.1:8788
# social networks only when their services are installed (install.sh)
[ -x "$HOME_DIR/bin/linkedin-automation" ] && export VASYA_LINKEDIN_URL=http://127.0.0.1:8794
[ -x "$HOME_DIR/bin/x-automation" ] && export VASYA_X_URL=http://127.0.0.1:8797
[ -x "$HOME_DIR/bin/instagram-automation" ] && export VASYA_INSTAGRAM_URL=http://127.0.0.1:8799
[ -x "$HOME_DIR/bin/pinterest-automation" ] && export VASYA_PINTEREST_URL=http://127.0.0.1:8800
[ -x "$HOME_DIR/bin/tiktok-automation" ] && export VASYA_TIKTOK_URL=http://127.0.0.1:8801
[ -x "$HOME_DIR/bin/threads-automation" ] && export VASYA_THREADS_URL=http://127.0.0.1:8798
[ -x "$HOME_DIR/bin/facebook-automation" ] && export VASYA_FACEBOOK_URL=http://127.0.0.1:8802
[ -x "$HOME_DIR/bin/youtube-automation" ] && export VASYA_YOUTUBE_URL=http://127.0.0.1:8803
exec "$HOME_DIR/bin/vasya-server"
