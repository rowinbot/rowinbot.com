# OVH deployment

rowinbot.com runs as a systemd service on the OVH box, listening on `127.0.0.1:4210`, behind Caddy. The app is stateless: no volumes, no database. There is no Docker on the box.

## One-time setup (root)

Node 24 lives in its own prefix so the system Node stays untouched. Pick the current 24.x linux-x64 tarball from nodejs.org, verify it against the published `SHASUMS256.txt`, then:

```sh
useradd --system --home-dir /opt/rowinbot --shell /usr/sbin/nologin rowinbot
install -d -o rowinbot -g rowinbot /opt/rowinbot
mkdir /opt/rowinbot/node
tar -xJf node-v24.X.Y-linux-x64.tar.xz -C /opt/rowinbot/node --strip-components=1
runuser -u rowinbot -- git clone https://github.com/rowinbot/rowinbot.com.git /opt/rowinbot/app

install -d -m 755 /etc/rowinbot
install -m 600 /dev/null /etc/rowinbot/rowinbot.env
install -m 644 /opt/rowinbot/app/deploy/ovh/rowinbot.service /etc/systemd/system/
systemctl daemon-reload
```

`/etc/rowinbot/rowinbot.env` holds one line, `SESSION_SECRET=<value>`, no quotes. Generate the value on the box with `openssl rand -hex 32`. Changing it resets every visitor's theme cookie, which is harmless.

`INTERNAL_COMMAND_TOKEN` exists as a Fly secret but nothing in the codebase reads it, so it is not carried over.

## Deploy

```sh
/opt/rowinbot/app/deploy/ovh/deploy.sh            # origin/main
/opt/rowinbot/app/deploy/ovh/deploy.sh <ref>      # a branch or commit
```

First run: `systemctl enable --now rowinbot.service` after the first build. Roll back by passing an earlier commit to `deploy.sh`.

## Caddy

Append `Caddyfile.rowinbot` to the box's Caddyfile, `caddy validate`, `systemctl reload caddy`. Certificates use DNS-01 through Cloudflare with `CLOUDFLARE_API_TOKEN`, as the other vhosts on the box do. If port 4210 is taken, change it in the unit and the Caddyfile together.

`www.rowinbot.com` redirects to the apex. No CSP header is set: the app inlines its hydration script and a policy needs separate testing.

## Check

```sh
systemctl status rowinbot.service
journalctl -u rowinbot.service -n 50 --no-pager
curl -sI https://rowinbot.com/ | head
```
