# 00d4eac production deployment — 2026-12-17

**DEPLOYED** to VM `3531996634123212598` (`vympel-staging`, `me-central1-b`), serving `https://vympel.kz`. Storefront only.

## Contents (09ee78b → 00d4eac)

- `7d343cb` SEO fixes, see [REPORT.md](REPORT.md).
- `00d4eac` lockfiles: `vite` 8.4.4 and `semver` patch (dev tooling). A new critical advisory, GHSA-p4f5-76q4-ffq7, failed the audit gate of the first run ([50037953394](https://github.com/ZxZxZ143/vympel/actions/runs/50037953394)).

## Release

[Release Images 50062418913](https://github.com/ZxZxZ143/vympel/actions/runs/50062418913): success, production, `https://vympel.kz`, indexing on. Storefront index `sha256:c6168ebb568138daa3f2462dc43f4c859dc286a0692e96a5065c505b2075a7d3`.

The parallel push run failed its Trivy step: `busybox`/`busybox-binsh`/`ssl_client` 1.37.0-r32, CVE-2026-38754 (HIGH, fixed in r33). The deployed image contains r32, as did the previous storefront image. Open follow-up for the storefront and CRM images.

## Rollout

- With the user's approval: `google_compute_engine` key in OS Login for 1 h, IAP tunnel on 127.0.0.1:22341 with the pinned host key. Key removed and tunnel closed afterwards.
- Backup `/var/backups/vympel/releases/20261217-00d4eac` (859 MB, 4811 MinIO files), including `nginx.tar` and `SHA256SUMS`.
- `RELEASE_TAG` / `NEXT_PUBLIC_APP_RELEASE` moved to `00d4eac`; only the storefront container was recreated. **Backend and CRM still run `09ee78b` images**, so the next full `compose up` will recreate them on `00d4eac` (images are published; only the CRM lockfile differs).
- Migrations 93 before and after. Container IDs of the other six services unchanged.
- Host Nginx `/etc/nginx/sites-available/vympel-domain-preview`: `map $uri $vympel_api_robots` added, the single `X-Robots-Tag` line now uses it. `nginx -t` passed, reloaded.

## Verification (external)

- `/ru`, `/kz`, `/en`, catalog, product 137 in three languages, brands: 200 with the new product titles. KIDS/DIVER/FLOOR `noindex, follow` and absent from the sitemap. `/llms.txt` and `/apifoo`: 404.
- `verify-public-indexing.sh` with a media URL passed, 1200 sitemap locations.
- Media: 200, no `X-Robots-Tag`, CORS and cache headers unchanged. JSON API, `/api/crm` (404) and bare `/media` keep `noindex`. CRM 401.

## Known log noise

`Failed to update prerender cache ... mkdir '/app/.next/server/route-cache'`: the container filesystem is read-only, so ISR pages are kept in memory only. Responses were HIT/STALE with full data. After a restart the in-image prerender (built without API data) may be served first, so request the cached pages once after every storefront restart, as `deploy.sh` did.

## Rollback

- Storefront: restore `staging.env` from the backup, check out `09ee78b` in `/opt/vympel/repository`, `compose up -d --no-deps --no-build --pull never --wait storefront`.
- Nginx: copy `vympel-domain-preview.before` from the backup over the site file, `nginx -t && systemctl reload nginx`.
