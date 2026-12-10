# OVH deployment

rowinbot.com runs as one Docker container on the OVH box, bound to `127.0.0.1:4210`, behind Caddy. The app is stateless: no volumes, no database.

## Environment

`/etc/rowinbot/rowinbot.env`, root only (`chmod 600`), one `NAME=value` per line:

```
SESSION_SECRET=
```

`SESSION_SECRET` signs the theme cookie. Generate a fresh value on the box with `openssl rand -hex 32`. Changing it resets every visitor's theme cookie to the default, which is harmless.

`INTERNAL_COMMAND_TOKEN` exists as a Fly secret but nothing in the codebase reads it, so it is not carried over.

## Deploy

From a checkout of `main` on the box:

```sh
docker compose -f deploy/ovh/docker-compose.yml build
docker compose -f deploy/ovh/docker-compose.yml up -d
curl -fsS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:4210/
```

Roll back by rebuilding an earlier commit, or by retagging a previous image with `ROWINBOT_TAG`.

## Caddy

Append `Caddyfile.rowinbot` to the box's Caddyfile (or import it), then `caddy validate` and `systemctl reload caddy`. If Cloudflare proxies the zone in Full (strict) mode, Caddy needs a certificate it can obtain: either DNS-01 or an origin certificate. If the port 4210 is taken on the box, change it in the compose file and the Caddyfile together.

`www.rowinbot.com` redirects to the apex. No CSP header is set: the app inlines its hydration script and a policy needs separate testing.

## Check

```sh
docker compose -f deploy/ovh/docker-compose.yml ps
docker logs --tail 50 rowinbot-com
curl -sI https://rowinbot.com/ | head
```
