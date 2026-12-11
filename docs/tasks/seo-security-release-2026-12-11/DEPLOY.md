# 09ee78b production deployment — 2026-12-11/12

**DEPLOYED** to VM `3531996634123212598` (`vympel-staging`, `me-central1-b`), serving `https://vympel.kz`.

## Contents (cab9d81 → 09ee78b)

- `efb591e` SEO: RU/KZ home title/description and RU about title lead with «Вымпел (Vympel)»; home `Organization` + `WebSite` JSON-LD.
- `6e9d466` security: storefront/CRM `next` + `eslint-config-next` 16.5.1 and `npm audit fix`; backend runtime `libc6`/`libc-bin`/`locales` ≥ 2.35-0ubuntu3.19.
- `8782a27` lockfiles regenerated with npm 10 (npm 11 dropped bundled `@emnapi/*`, CI `npm ci` failed).
- `09ee78b` storefront/CRM runtime `apk upgrade` busybox/busybox-binsh/ssl_client (CVE-2026-140044).

## Release

[Release Images 48855137662](https://github.com/ZxZxZ143/vympel/actions/runs/48855137662) (`deployment_environment=production`, `storefront_site_url=https://vympel.kz`, `site_indexing_enabled=true`, `publish_images=true`): green after two reruns of failed jobs for transient Maven Central 429 and a GHCR `EOF`. Earlier dispatches 48847436874, 48850958165, 48853015765 failed on the security/lockfile issues above.

## Rollout

- Temporary OS Login key (`--ttl=1h`), IAP tunnel 127.0.0.1:22341 with pinned host key; key removed and tunnel closed afterwards.
- Backup `/var/backups/vympel/releases/20261211-efb591e` (859 MB, 4799 MinIO files):
```
c46f19bdff35ba51ca254e1cac92dcd2dda17a4189332c5653c93a5c8a745838  staging.env
29574d6cd339a26548ba779d78d623527daca55c23918d9895f729cf9391f6a9  postgres.dump
ea833f28537ec94ed1cd2455e1535c9c0b945c13baa9808f3d9dff6ba9772200  minio-data.tar
```
- Only `RELEASE_TAG` / `NEXT_PUBLIC_APP_RELEASE` changed in `/etc/vympel/staging.env`; backend, storefront, CRM recreated with `--no-deps --no-build --pull never --wait`. Migrations 93 before and after; postgres/redis/minio/media-gateway container IDs unchanged; host Nginx untouched.
- First attempt auto-rolled back to `cab9d81`: the post-deploy check `curl | grep -q` under `set -o pipefail` failed on curl SIGPIPE although the new title was served. Fixed by capturing the page first; second run succeeded.

## Verification (external)

`/ru`, `/kz`, `/en`, `/ru/catalog`, `/ru/product/99`, sitemap, robots: 200. `/ru` title «Вымпел (Vympel) — официальный дистрибьютор премиальных часов», `Organization` and `WebSite` JSON-LD present, no `X-Robots-Tag`. `verify-public-indexing.sh https://vympel.kz https://vympel.kz` passed (1209 sitemap locations). CRM 401 (Basic Auth), public API 200.

## Rollback

`cab9d81` images remain in GHCR. Restore `staging.env` from the backup, check out `cab9d81` in `/opt/vympel/repository`, recreate backend, storefront, CRM with the same `--no-deps` sequence. No schema change.
