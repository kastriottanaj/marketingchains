#!/usr/bin/env bash
# Prints a one-time link for choosing (or resetting) the admin password in the
# browser. The link works once and expires after 30 minutes; running this
# again replaces it. Run it on the server:
#   /opt/marketingchains/deploy/admin-setup-link.sh
# A password set in .env (ADMIN_PASSWORD_HASH) takes precedence over one set
# through the link; see src/lib/admin-auth.ts.
set -euo pipefail

cd "$(dirname "$0")/.."
domain="$(grep '^SITE_DOMAIN=' .env | cut -d= -f2- | tr -d '"'"'" || true)"
[ -n "$domain" ] || { echo "SITE_DOMAIN is not set in .env, so the link cannot be built."; exit 1; }

token="$(docker compose exec -T app node - < deploy/admin-setup-link.cjs)"
if [[ ! "$token" =~ ^[A-Za-z0-9_-]{43}$ ]]; then
  echo "Could not create the link. Is the site running? (docker compose ps)"
  exit 1
fi

echo "https://${domain}/admin/setup?token=${token}"
echo "Open it in your browser to choose the admin password. It works once and expires in 30 minutes."
