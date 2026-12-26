# 890.by deployment

Deployed on 2026-12-26 to Cloudflare account hosting the existing 890.by Pages project.

- Application: https://890.by/tools/one-time-password/
- Short entry: https://890.by/1 (302 redirect; `/1/` also supported)
- Embed: https://890.by/tools/one-time-password/embed/?lang=ru
- Worker: `onepwd-890by`
- Config: `wrangler.890by.jsonc`
- Version: `1623a5dd-471e-4aff-999d-27e43697b996`
- Default language: Russian; `?lang=en`, `pl`, `ru`, `uk` supported.
- Deploy command: `npm run deploy:890by`

Only the tool path and exact `/1`, `/1/` shortcuts are routed to this Worker. No DNS changes or rebuild of the existing Pages site were performed. The main page and tools catalogue returned HTTP 200 after deployment.

Verified against the actual HTTPS deployment in Chromium using synthetic text:

- Create a link with browser encryption; retrieve and decrypt on the receiver page.
- Reject a second retrieval of the same secret.
- Remove the fragment from the receiver address bar.
- Preserve no-store and noindex headers on receiver responses.
- Render all four languages without JavaScript errors.
- Create a secret inside an iframe on a simulated unrelated HTTPS host, using the live 890.by service. The parent cannot read the iframe DOM; the resulting link opens the standalone receiver and decrypts correctly.

The deployed UI retains its existing noindex policy. Host-site SEO landing, catalogue links, analytics and deployments to other brands are not part of this release. See SECURITY.md for retention and trust limits; these deployment checks are not an independent security audit.
