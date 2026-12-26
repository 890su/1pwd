# Embed 1pwd

## Two supported choices

1. **Self-host:** deploy the Worker in your Cloudflare account, use your domain, and embed your own instance. You control code delivery, storage policy and availability.
2. **Use an existing instance:** obtain its operator's permission and embed its creation view. Its operator controls code, storage, limits and uptime. The MIT code license is not an unlimited hosting offer.

The host website can use WordPress, Astro, plain HTML or another stack that permits iframes. It does not need a Cloudflare account when embedding someone else's instance. The backend itself currently requires Cloudflare Workers and Durable Objects.

## Embed URL

```text
https://YOUR-INSTANCE/tools/one-time-password/embed/?lang=en
```

Supported languages: `en`, `pl`, `ru`, `uk`. Unknown languages fall back to English. An embed language switch stays in the compact view. Recipient links preserve the chosen language and use the standalone `/open/…` route.

Copy the [HTML snippet in the README](../README.md#embed-on-any-https-website), or open [examples/embed.html](../examples/embed.html) locally to generate one. No WordPress plugin or parent-side JavaScript is needed. Content management systems may require an administrator to permit iframe HTML. If a restrictive parent CSP exists, its `frame-src` must allow your service origin.

Use a responsive width and a height of about 1000 pixels for the creation/result flow. The iframe can scroll at smaller widths or larger text sizes. Fixed-height embedding intentionally avoids a postMessage protocol that might accidentally expose secrets. Test the final page at mobile sizes and with text enlarged.

`allow="clipboard-write"` enables clipboard writing where supported. In browsers that deny clipboard access, users can select and copy the readonly link manually. Do not rely on clipboard access being available everywhere.

## Isolation and policy

Only `/embed/` permits framing, using CSP `frame-ancestors 'self' https:`. It accepts any HTTPS parent; there is no brand-specific domain allowlist. Plain HTTP third-party embedding is intentionally unsupported. All ancestors must satisfy CSP. Local standalone development still works on loopback.

Ordinary creation and receiver pages use `frame-ancestors 'none'`. Embed the dedicated creation route, not a receiver link. A receiver must open as a top-level page. There is no parent-facing API for submitting or retrieving plaintext and no secret-bearing postMessage events.

The iframe's sandbox allows scripts, form submission events and its own origin so Web Crypto and same-origin API requests can work. It also permits the GitHub source link to open in a separate tab. Prefer a dedicated origin: `allow-scripts` together with `allow-same-origin` is not a security sandbox against a same-origin embed.

The component does not contact the embedding website or send it the generated link. The embedding website still controls the surrounding UI and can overlay or replace the frame. Do not describe embedding as protection from a malicious website.

## Search visibility

The application and embed currently use `noindex`. Secret receiver pages and API responses always use `X-Robots-Tag: noindex, nofollow, noarchive` and `Cache-Control: no-store`. Never put secret links in sitemaps or public page content.

An iframe does not supply a complete SEO landing for its host. Future host pages should provide useful original server-rendered explanations, their own metadata and appropriate canonical URLs. Indexation and localized SEO are a separate future integration step.
