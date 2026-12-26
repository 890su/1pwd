# 890.by deployment

Deployed on 2026-12-26 to Cloudflare account hosting the existing 890.by Pages project.

- Application: https://890.by/tools/one-time-password/
- Short entry: https://890.by/1 (302 redirect; `/1/` also supported)
- Embed: https://890.by/tools/one-time-password/embed/?lang=ru
- Worker: `onepwd-890by`
- Config: `wrangler.890by.jsonc`
- Version: `1f75e479-6576-45b1-914c-786728de6456`
- Default language: Russian; `?lang=en`, `pl`, `ru`, `uk` supported.
- Deploy command: `npm run deploy:890by`

The tool path, `/tools/1pwd/` description page, `/tools/` catalogue and exact `/1`, `/1/` shortcuts are routed to this Worker. The catalogue forwards the published Pages response and adds a project card; the rest of the site is unchanged. No DNS changes or rebuild of the existing Pages site were performed. The main page and tools catalogue returned HTTP 200 after deployment.

Verified against the actual HTTPS deployment in Chromium using synthetic text:

- Create a link with browser encryption; retrieve and decrypt on the receiver page.
- Reject a second retrieval of the same secret.
- Remove the fragment from the receiver address bar.
- Preserve no-store and noindex headers on receiver responses.
- Render all four languages without JavaScript errors.
- Create a secret inside an iframe on a simulated unrelated HTTPS host, using the live 890.by service. The parent cannot read the iframe DOM; the resulting link opens the standalone receiver and decrypts correctly.

The deployed UI retains its existing noindex policy. The description page is indexable and linked from the catalogue; secret pages remain noindex. Analytics and deployments to other brands are not part of this release. See SECURITY.md for retention and trust limits; these deployment checks are not an independent security audit.

## Site appearance and optional password

The standalone 890.by page uses a snapshot of the published site navigation and styles, including the right sidebar, mobile menu and `890by_theme` preference. `npm run sync:890by` refreshes these assets from the published site; review the resulting changes before deployment. No site analytics or unrelated runtime scripts are copied. The generic application and iframe retain the independent design.

An optional opening password wraps the message key in the browser. Tested live with incorrect and correct passwords: an incorrect password did not consume the link; the correct one decrypted the synthetic message. The password itself is absent from the link and API payload. See SECURITY.md and PROTOCOL.md for parameters and limits.

The Astro source entry is included in `integrations/890.by/1pwd.md` and was also added locally to the main site's content collection. The Worker avoids adding a duplicate catalogue card if a future Pages build already contains that link. The existing main-site worktree contains unrelated changes, so it was not rebuilt or bulk-committed.

## Catalogue correction

The catalogue uses its existing Svelte component with the 1pwd item added to its typed Astro props. The server-rendered fallback card is inside the existing grid; after JavaScript loads, the native component mounts with the extended dataset and handles filters. The renderer adapter reuses the site's published renderer. A future origin build already containing the entry is left untouched.

The `890.by/tools/*` route also handles query-string visits. Other tools continue to forward to Pages. `node scripts/verify-890by-catalog.mjs` verifies `/tools`, `/tools/`, a query-string variant, security and backup filtering, and the no-JavaScript fallback against the published service. Screenshot: `reports/catalog-fixed.png`.

## Transport security correction

Confirmed the old live behavior: HTTP form/embed/script returned 200, HTTP short-entry redirected to another HTTP URL, and HTTPS had no HSTS. Added a pre-routing transport guard and deployed version `93b182f8-1fb6-4ad1-be34-669b7bdb9f8b`.

Verified with `node scripts/verify-890by-transport.mjs` using direct HTTP requests with automatic redirects disabled: GET and HEAD receive 308 preserving paths and query strings; HTTP POST receives 403 without redirect. HTTPS forms, embed, script, stylesheet, receiver, API method error, description, catalogue and short-entry redirect carry `Strict-Transport-Security: max-age=86400`. The setting has no includeSubDomains or preload directive. Scope is responses handled by this service Worker; zone-wide SSL settings were not changed.

A fresh Chromium context also followed the HTTP short entry to HTTPS, created an encrypted synthetic secret and retrieved it successfully. The catalogue/filter verification continued to pass. The first-contact limitation of non-preloaded HSTS remains documented in SECURITY.md.

## Retrieval allowance and 429 retry

Deployed version `1f75e479-6576-45b1-914c-786728de6456`: 1–3 server deliveries, default 1, with transactional decrement and deletion on exhaustion. Existing records without count metadata stay single-use. The original expiry and alarm remain intact during partial use.

Local validation: 11 unit tests, 10 browser/runtime tests and a successful build. Browser tests include exactly three successes under concurrent requests, rejection of a fourth UI retrieval, and manual retry after an intercepted 429 while retaining the key. Test clients use isolated local IPs so independent scenarios do not exhaust the shared service limiter.

Live Chromium verification used synthetic text: selected 3, set an opening password, retrieved/decrypted three times and rejected the fourth. A separate live-page check intercepted the first retrieval with a simulated 429/Retry-After=1, then successfully used the same in-memory key for the manual retry. Real transport security checks continued to pass. No live credentials were used.

The review against the older `54c6773` release is evaluated in REVIEW-54c6773.md. ID-only consumption, shared-origin trust and global abuse/cost quotas remain outstanding and are not represented as fixed by the count feature.
