# 1pwd

**A secret for one person. A link for one retrieval.**

[Русский](docs/README.ru.md) · [Polski](docs/README.pl.md) · [Українська](docs/README.uk.md)

1pwd is an open-source tool for sharing passwords and short confidential messages through one-time links. Run your own instance or embed one you trust into any HTTPS website. No account is required to send or retrieve a secret.

**Status:** development release. Not independently security audited. A hosted instance is available on [890.by/1](https://890.by/1).

![1pwd interface in English](docs/images/interface.png)

## What it does

- Encrypts text in the browser with AES-256-GCM using a fresh key and 96-bit IV for every secret.
- Keeps the key in the URL fragment (`#…`), outside the HTTP request to the service.
- Optionally protects opening with a separate password; wrong passwords do not consume the link.
- Allows 1, 2 or 3 server deliveries; default 1. This is a delivery limit, not a count of distinct people or confirmed readings.
- Offers expiry after 5 minutes, 1 hour or 24 hours.
- Removes the encrypted record from active storage when the selected retrieval allowance is exhausted. Concurrent retrievals are serialized by a storage transaction.
- Requires an explicit button click; simply visiting or previewing a link does not retrieve the secret.
- Provides English, Polish, Russian and Ukrainian interfaces, including errors and receipt messages.
- Includes a compact iframe view for other websites. No parent-page JavaScript integration, account or domain allowlist is required.
- Loads no external fonts, analytics, advertisements or third-party scripts.

Text only, up to 8000 UTF-8 bytes. No file uploads, email delivery, recipient authentication or password vault.

## Run locally

Requirements: Node.js 22 or later, npm. Production hosting currently uses Cloudflare Workers with SQLite-backed Durable Objects and a rate-limiting binding. This is not a static-only application.

```sh
git clone https://github.com/890su/1pwd.git
cd 1pwd
npm ci
npm run dev
```

Open `http://localhost:8787/tools/one-time-password/?lang=en`. Use `pl`, `ru` or `uk` for another language. The application root redirects to the English interface.

```sh
npm test
npm run check
npx playwright install chromium
npm run test:e2e
```

`check` bundles the Worker without deploying it. Browser tests start a local Worker and exercise the real local Durable Objects runtime.

## Deploy your own instance

1. Review [the security model](SECURITY.md) and [hosting instructions](docs/HOSTING.md).
2. Set a unique Worker `name` in `wrangler.jsonc`; keep the Durable Object migration and bindings.
3. Use a unique rate-limit `namespace_id` within your Cloudflare account if this instance needs separate counters.
4. Authenticate with `npx wrangler login`, then run `npm run deploy` from your own account. Deployment may incur provider charges; check your plan.
5. Test creation, retrieval, replay rejection and iframe embedding on your HTTPS deployment before inviting users.

The default config deploys an independent instance. The owner-specific `npm run deploy:890by` command uses `wrangler.890by.jsonc` and routes only `890.by/tools/one-time-password/*` and the `/1`, `/1/` entry shortcuts to this service. It does not rebuild the main website. No deployments to naserwis.pl or itbiz.pl are configured.

## Embed on any HTTPS website

To embed the hosted instance, use `https://890.by/tools/one-time-password/embed/?lang=en`. For self-hosting, replace `https://secrets.example.com` with the HTTPS origin of a deployed 1pwd instance you operate or have permission to use. The example domain is a placeholder, not a hosted service.

```html
<iframe
  src="https://secrets.example.com/tools/one-time-password/embed/?lang=en"
  title="Share a secret with 1pwd"
  width="100%"
  height="1000"
  loading="lazy"
  referrerpolicy="no-referrer"
  sandbox="allow-scripts allow-forms allow-same-origin allow-popups allow-popups-to-escape-sandbox"
  allow="clipboard-write"
  style="border:0; max-width:720px; display:block; margin-inline:auto"
></iframe>
```

No CORS configuration is needed: the iframe calls its own origin. Clipboard permissions may be restricted by the host or browser; selecting and copying the link manually remains available. The recipient link opens the standalone receiver page, not an embedded receiver. See [embedding details](docs/EMBEDDING.md) and the [interactive embed example](examples/embed.html).

The iframe is a cross-origin isolation mechanism, not a guarantee about the surrounding website. An untrusted host can overlay or replace it. Users should verify the service origin. For isolation, host 1pwd on a dedicated origin.

## Security in plain language

Anyone with the complete link can retrieve the secret. 1pwd does not identify the recipient. The server does not receive the encryption key through its API, but the service operator controls the JavaScript delivered to browsers: trust in the service and its infrastructure is still required.

The default one-time setting means one successful server-side retrieval transaction, not proof that a human saw the text. If 2 or 3 deliveries are selected, the record remains until that allowance is exhausted or expiry. A lost response can consume the secret. Deletion covers active application storage; infrastructure backups, point-in-time recovery and retention policies can retain encrypted copies. Browser history, the clipboard, screenshots and recipients' own copies are outside the service's control.

[Security model](SECURITY.md) · [Protocol](docs/PROTOCOL.md) · [Hosting](docs/HOSTING.md) · [Integration plan](docs/INTEGRATION.md)

## License

[MIT](LICENSE). Anyone may use, modify, self-host and embed the code, including commercially, subject to the license notice. The code license does not grant use of somebody else's hosted infrastructure or brand.
