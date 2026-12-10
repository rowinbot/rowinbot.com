#!/bin/sh
# Run as root on the OVH box. Usage: deploy.sh [git-ref], default origin/main.
set -eu

REF="${1:-origin/main}"
APP=/opt/rowinbot/app
NODE_BIN=/opt/rowinbot/node/bin

cd "$APP"
runuser -u rowinbot -- git fetch --quiet origin
runuser -u rowinbot -- git checkout --quiet --detach "$REF"
runuser -u rowinbot -- env PATH="$NODE_BIN:$PATH" npm ci --no-audit --no-fund
runuser -u rowinbot -- env PATH="$NODE_BIN:$PATH" npm run build
systemctl restart rowinbot.service
sleep 3
curl -fsS -o /dev/null -w 'local health %{http_code}\n' http://127.0.0.1:4210/
