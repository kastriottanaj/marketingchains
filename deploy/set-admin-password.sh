#!/usr/bin/env bash
# Sets the password for the admin area (https://<your-domain>/admin, where the
# leads from the contact form are). Asks for it twice with hidden input, stores
# only a scrypt hash of it in .env, and restarts the site. Run it on the server:
#   /opt/marketingchains/deploy/set-admin-password.sh
# Run it again at any time to change the password.
set -euo pipefail

cd "$(dirname "$0")/.."
[ -f .env ] || { echo ".env not found in $(pwd). Nothing was changed."; exit 1; }

read -rsp "New admin password (at least 12 characters, nothing will show on screen): " PW
echo
read -rsp "Type it again: " PW2
echo

if [ "$PW" != "$PW2" ]; then
  echo "The two passwords are different. Nothing was changed."
  exit 1
fi
unset PW2
if [ "${#PW}" -lt 12 ]; then
  echo "The password must be at least 12 characters. Nothing was changed."
  exit 1
fi

# Hash it with the same Node version the site runs on. The password goes in
# through standard input, so it never appears in the process list or on disk.
HASH="$(printf '%s\n' "$PW" | docker run --rm -i -v "$(pwd)/deploy/hash-password.mjs:/hash-password.mjs:ro" node:24-slim node /hash-password.mjs)"
unset PW

if [[ ! "$HASH" =~ ^scrypt\.[0-9]+\.[0-9]+\.[0-9]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$ ]]; then
  echo "Could not create the password hash. Nothing was changed."
  exit 1
fi

if grep -q '^ADMIN_PASSWORD_HASH=' .env; then
  tmp="$(mktemp)"
  awk -v hash="$HASH" '/^ADMIN_PASSWORD_HASH=/ { print "ADMIN_PASSWORD_HASH=" hash; next } { print }' .env > "$tmp"
  cat "$tmp" > .env
  rm -f "$tmp"
else
  printf '\n# Admin area (/admin). Change with deploy/set-admin-password.sh\nADMIN_PASSWORD_HASH=%s\n' "$HASH" >> .env
fi
chmod 600 .env

docker compose up -d
user="$(grep '^ADMIN_USER=' .env | cut -d= -f2- || true)"
echo
echo "Saved. The site was restarted."
echo "Sign in at /admin with the user name \"${user:-admin}\" and the password you just typed."
