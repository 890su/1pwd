# Security model

1pwd is a development release, not independently audited. Do not describe it as “unbreakable”, certified or guaranteed to erase all copies.

## Intended protection

The browser uses the platform Web Crypto API: AES-256-GCM, a random 256-bit per-message key, a random 96-bit IV and the default 128-bit authentication tag. The service stores ciphertext, IV, protocol version and expiry. The key is part of the URL fragment and is not included in API requests. This follows the use of authenticated encryption recommended by the [OWASP Cryptographic Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html).

A fresh random 192-bit opaque record identifier locates the encrypted record. IDs are namespaced by hostname. Successful consumption uses a Durable Object storage transaction to read and delete before returning ciphertext. A storage alarm cleans up unused records; a retrieval also checks expiry so a delayed alarm cannot expose an expired record through the normal API.

## Trust boundaries

- The sender and receiver must trust their devices, browsers and the JavaScript served by the instance operator. XSS, compromised delivery, extensions and malicious operators can expose plaintext or keys.
- Possession of a complete link is authorization. There is no identity verification, recipient allowlist or proof of human receipt. An optional opening password can protect the key in the URL fragment.
- A link preview that performs a GET does not consume a record. A scanner that actually executes the retrieval action can consume it. Do not promise immunity from every mail scanner.
- The iframe's same-origin boundary separates a cross-origin parent from its DOM. It does not prevent overlays, deceptive page design or a parent replacing the iframe. A same-origin embedding has no such DOM isolation.
- Do not put secrets in URL query parameters, analytics, bug reports, session replay, logs, emails to maintainers or sample fixtures.
- Service requests are same-origin only, with exact Origin and JSON Content-Type checks. No cross-origin API access is enabled. The iframe has no secret-bearing postMessage API.
- The browser removes the fragment from its address bar after loading the receiver. This does not guarantee removal from prior history, synchronization, clipboard managers or the messaging application used to share it. Refreshing before receipt loses the in-memory key; use the original full link to retry only if it has not been consumed.

## Deletion and delivery

The transactional deletion happens before returning the encrypted record. At most one request can receive it through the ordinary service API. If transport fails after the deletion commits, the secret is lost. No retry queue or receipt backup exists. Ask the sender to send a new secret.

Deletion is from **active storage**, not a physical-erasure promise. Cloudflare SQLite-backed Durable Objects support point-in-time recovery; provider retention may preserve encrypted records after deletion. Review [the provider storage documentation](https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/) and your account's recovery policy. An operator restoring old state may restore a consumed record. Do not restore production secret storage into a publicly reachable service.

Clearing the on-screen text does not clear a system clipboard, memory dumps or a recipient's saved copy. Expiry does not change the password or revoke permissions in the target system.

## Abuse and operations

The application caps request bodies at 16 KiB, text at 8000 UTF-8 bytes in the official client and accepted ciphertext at the corresponding encoded maximum. It rejects unexpected payload fields. Rate limiting is 20 API requests/minute per hostname and IP per Cloudflare location, shared across creation and retrieval. This is an approximate service control, not a strict global quota or complete DDoS/cost defense. Large shared networks may hit the limit. Add provider-level traffic and spending controls for public deployments.

The application does not log secrets or keys and disables Worker observability in its supplied config. Provider request metadata, local development logs and account-level logging may still exist. Review platform and proxy logs; never enable request-body capture on secret endpoints. Never add third-party scripts or session recording to the secret UI.

All responses use `Cache-Control: no-store`, CSP and `Referrer-Policy: no-referrer`. Only the creation embed page allows HTTPS frame ancestors. Receiver pages deny framing. The supplied development UI is `noindex`; search configuration for a future public landing is separate from secret handling.

## Reporting a concern

Do not post live secret links or sensitive reports in public issues. Use the repository's private vulnerability reporting feature if the owner enables it; otherwise contact the operator through a verified private channel. This repository does not invent a security email or promise a response time.

## Optional opening password

When set, the browser wraps the random message key using AES-256-GCM with a fresh 96-bit IV and a key derived from the opening password using PBKDF2-HMAC-SHA-256 (600000 iterations, random 128-bit salt). The protected fragment carries only the salt, wrapping IV and encrypted message key; the opening password is not sent to the server or included in the link. API protocol v1 and stored ciphertext are unchanged.

The receiver unwraps the message key before requesting the record. An incorrect password fails locally and does not consume the record. Use a long unique passphrase and send it separately: this adds a password dependency, not recipient authentication or a substitute for trusting the service code. Existing unprotected links continue to work. All work uses the platform Web Crypto APIs; no custom cryptographic primitive is implemented.

## HTTPS enforcement

Before routing or reading a request body, public HTTP GET/HEAD requests receive an empty 308 response pointing to the same path and query over HTTPS. Public HTTP mutations receive 403 without redirection or storage access. Loopback HTTP is allowed for local development only. HTTPS responses, including redirects, assets, forwarded catalogue pages and errors, carry `Strict-Transport-Security: max-age=86400` as an initial rollout policy. No includeSubDomains or preload directive is emitted.

HSTS applies to the hostname after a browser receives the header over a trusted HTTPS connection. It does not by itself protect a user's first ever HTTP request before that policy is learned. Share HTTPS links. Domain preloading and a later longer max-age require a separate domain-wide operational review; application redirects do not claim to eliminate this first-contact limitation.
