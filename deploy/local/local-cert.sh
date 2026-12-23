#!/bin/bash
# HTTPS certificate for the local page: local-cert.sh <name>.local [--no-trust]
# Browsers install a page as an app, and give it the microphone and notifications, only over HTTPS.
# The certificate comes from an authority made here that can sign for this one name only (name constraint),
# and its key is deleted right after signing, so trusting it opens nothing else.
set -euo pipefail
NAME="$1"
T="$HOME/.vasya-web/tls"
KEYCHAIN="$HOME/Library/Keychains/login.keychain-db"
umask 077
mkdir -p "$T"

trust() {
  echo "macOS asks for your password once: it lets your browsers trust the certificate of $NAME."
  security add-trusted-cert -r trustRoot -p ssl -p basic -k "$KEYCHAIN" "$1"
}
valid_for() { [ "$(cat "$T/name" 2>/dev/null)" = "$NAME" ] && openssl x509 -in "$T/cert.pem" -noout -checkend "$1" >/dev/null 2>&1; }

# without a password a certificate is only made, never renewed: the new one would not be trusted
[ "${2:-}" = "--no-trust" ] && valid_for 0 && exit 0

if ! valid_for 2592000; then
  W="$(mktemp -d)"
  trap 'rm -rf "$W"' EXIT
  cat > "$W/ca.cnf" <<EOF
[req]
prompt = no
distinguished_name = dn
x509_extensions = v3
[dn]
CN = Vasyapp local ($NAME)
[v3]
basicConstraints = critical,CA:TRUE,pathlen:0
keyUsage = critical,keyCertSign
subjectKeyIdentifier = hash
nameConstraints = critical,permitted;DNS:$NAME
EOF
  cat > "$W/leaf.cnf" <<EOF
basicConstraints = critical,CA:FALSE
keyUsage = critical,digitalSignature
extendedKeyUsage = serverAuth
subjectAltName = DNS:$NAME
authorityKeyIdentifier = keyid
EOF
  openssl ecparam -name prime256v1 -genkey -noout -out "$W/ca.key"
  openssl req -x509 -new -sha256 -days 800 -key "$W/ca.key" -config "$W/ca.cnf" -out "$W/ca.pem"
  openssl ecparam -name prime256v1 -genkey -noout -out "$W/key.pem"
  openssl req -new -key "$W/key.pem" -subj "/CN=$NAME" -out "$W/leaf.csr"
  openssl x509 -req -sha256 -days 800 -in "$W/leaf.csr" -CA "$W/ca.pem" -CAkey "$W/ca.key" \
    -set_serial "0x$(openssl rand -hex 15)" -extfile "$W/leaf.cnf" -out "$W/leaf.pem" 2>/dev/null
  # renewal: the working certificate stays until the new one is trusted
  if valid_for 0; then trust "$W/ca.pem"; fi
  cat "$W/leaf.pem" "$W/ca.pem" > "$T/cert.pem"
  mv "$W/key.pem" "$T/key.pem"
  mv "$W/ca.pem" "$T/ca.pem"
  echo "$NAME" > "$T/name"
fi

[ "${2:-}" = "--no-trust" ] && exit 0
if ! security verify-cert -c "$T/cert.pem" -p ssl -s "$NAME" >/dev/null 2>&1; then
  trust "$T/ca.pem"
fi
echo "https://$NAME is trusted on this Mac"
