# Hosting and operations

## Runtime

This version uses Cloudflare Workers, SQLite-backed Durable Objects and a Workers rate-limit binding. No database credentials or application encryption master key are required. The bundled catalogue integration uses the entities HTML parser; cryptography uses platform APIs. The server never needs the per-message encryption key.

Development and deployment dependencies are pinned in `package-lock.json`. Use Node.js 22+ and `npm ci`. Do not replace the storage transaction with eventually consistent KV; the one-time retrieval contract depends on atomic deletion.

## Deploy

1. Review Cloudflare account access, pricing, storage recovery and retention policies.
2. Change `name` in `wrangler.jsonc` to a unique Worker name. Preserve the `Secret` binding and `v1` migration for a new instance.
3. Give this instance a unique rate-limit namespace ID within your account if you want independent counters. A shared namespace can share rate counters with other Workers.
4. Run `npm ci`, `npm test`, `npm run check` and the browser tests.
5. Authenticate with `npx wrangler login`. Run `npm run deploy` from the account intended to operate the service.
6. Configure a dedicated HTTPS custom domain using Cloudflare if required. The provided config initially uses the generated workers.dev domain. The default config has no production domains or account IDs; the separate owner-specific `wrangler.890by.jsonc` is for the hosted 890.by instance.
7. Test a new non-sensitive message on the actual HTTPS origin: create, preview, retrieve, reject replay, embed from a different HTTPS site. Local tests do not establish production readiness.

The `/` route redirects to `/tools/one-time-password/?lang=en`. All endpoints use that path prefix. If you change it, update server routing, client paths, docs and tests together. Preserve fragment `#…` in user-facing links and never rewrite the key into the query string.

## Embedding versus reverse proxy

Embedding on a different website does not require routing API requests through that website. The browser iframe sends requests directly to the service's own origin. This is the recommended general integration.

If later routing this application under a path on an existing domain, install exact path routes in the correct Cloudflare zone/account and avoid claiming the entire domain. Existing Workers, Pages functions, CSP, caching and logging need to be reviewed first. The owner-specific 890.by config routes only `890.by/tools/one-time-password/*` plus the `/1` and `/1/` redirects; the generic config does not install site routes.

## Retention and logging

Expired records are inaccessible through retrieval even if cleanup alarms run late. Alarms remove unused active records. Provider point-in-time recovery may retain old ciphertext. Do not promise physical erasure after 24 hours and do not restore consumed secrets into the public service.

Worker observability is disabled by the supplied config. Audit account-level request logging, Logpush, proxy logs, WAF sampling, third-party tracing and crash capture before public use. Never capture bodies, full secret links or fragments in support tooling. Server logs can contain opaque record IDs and request metadata.

Configure provider traffic controls, budgets and notifications for a public endpoint. Rate limiting is approximate and per Cloudflare location; it does not cap total storage spend. Consider documented challenge mechanisms only if public abuse warrants them, without adding third-party trackers to the secret page.

Public HTTP requests are guarded by the application before routing: GET/HEAD redirect to HTTPS, mutations are rejected. HTTPS responses include a starter HSTS policy of max-age=86400. Verify HTTPS for the hostname and review the policy before extending its lifetime. Do not cache HTML or API responses in a CDN override. Keep the supplied no-store and CSP headers intact. Do not add analytics, session replay, advertising or third-party scripts to this origin.

## Maintenance

Run `npm audit`, update pinned development tools intentionally and repeat relevant tests. Review changes to CSP, client JavaScript, the payload schema, storage transactions and hostname partitioning as security-sensitive changes. A rollback to old storage can invalidate the one-time guarantee.

Provider references: [Durable Object storage](https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/), [rate-limit binding](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/), [Wrangler configuration](https://developers.cloudflare.com/workers/wrangler/configuration/).
