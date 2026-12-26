# 890.by deployment

Deployed on 2026-12-26 to Cloudflare account hosting the existing 890.by Pages project.

- Application: https://890.by/tools/one-time-password/
- Short entry: https://890.by/1 (302 redirect; `/1/` also supported)
- Embed: https://890.by/tools/one-time-password/embed/?lang=ru
- Worker: `onepwd-890by`
- Config: `wrangler.890by.jsonc`
- Version: `5202f73c-c075-41da-a326-9879388698f4`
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
