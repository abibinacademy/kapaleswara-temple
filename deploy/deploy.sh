#!/usr/bin/env bash
# Ship the static site to the shared London box and swap the `current` symlink.
# Sign in first: aws login --profile abibin --region eu-west-2
set -euo pipefail
cd "$(dirname "$0")/.."

HOST="${KAPALESWARA_HOST:-abibin-eu-shared}"
APP=/srv/kapaleswara
URL=https://kapaleswara.abibinacademy.com
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"

# Only what the public site needs: no previews, README or deploy files.
tar -czf - index.html admin.html content.js favicon.ico assets \
  | ssh "$HOST" "set -e
      mkdir $APP/releases/$STAMP
      tar -C $APP/releases/$STAMP -xzf -
      chmod -R a+rX $APP/releases/$STAMP
      test -s $APP/releases/$STAMP/index.html
      ln -sfn $APP/releases/$STAMP $APP/current.new
      mv -Tf $APP/current.new $APP/current"

for p in / /content.js /assets/site.js /assets/img/og.jpg; do
  curl -fsS -o /dev/null -w "%{http_code}  $p\n" "$URL$p"
done
echo "Live: $URL ($STAMP)"
