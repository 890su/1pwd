# Local verification

Verified against the development Worker with Node.js 22 on Windows. These results are local engineering checks, not an independent security audit or production verification.

| Command | Result |
| --- | --- |
| `npm test` | 11 tests passed: request schema, expiry without alarm delivery, deletion and cleanup |
| `npm run test:e2e` | 10 tests passed in Chromium |
| `npm run check` | Worker and assets bundled successfully; no deployment |
| `npm audit --audit-level=low` | 0 vulnerabilities reported by npm at verification time |

Browser tests cover:

- Exactly one successful retrieval among 12 simultaneous requests against the actual local Durable Objects runtime.
- Origin enforcement, rejected plaintext fields and oversized requests.
- Browser encryption, server-bound field inspection, Unicode round trip, explicit retrieval and replay rejection.
- Receiver framing denial, no-store and noindex headers, and embed policy.
- All four UI languages at 320, 768, 1280 and 1920 pixels without horizontal overflow or JavaScript exceptions.
- Cross-origin iframe creation and one-byte secret round trip, using two simulated HTTPS origins proxied to the local Worker. The parent is unable to read the iframe DOM.

Local screenshots are written to `reports/`. The repository includes an English interface preview in `docs/images/interface.png`. No actual credentials are used.

Actual HTTPS deployment, provider retention settings, public abuse controls, all browser engines, assistive-technology testing and production integration remain deployment-specific checks. No Lighthouse, SEO traffic, WCAG certification or field performance score is claimed.

The added tests cover short-entry redirects and password-protected links, including retry after an incorrect password without consuming the record. Production checks also cover the branded sidebar, mobile menu, theme preference and responsive layout.

Retrieval-count and 429 changes add strict 1–3 validation, concurrent three-delivery checks, original-expiry/alarm checks and an in-memory manual retry scenario. See DEPLOYMENT-890BY.md for live verification.
