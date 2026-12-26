# Review of the findings against 54c6773

The supplied review accurately separates confidentiality, availability and documented delivery limits. It describes an older release, not the current transport behavior.

| Finding | Assessment and action |
| --- | --- |
| HTTP form and missing HSTS | Confirmed in that release and fixed in 02ca838. Public HTTP GET/HEAD redirect to HTTPS, mutations are rejected, and HTTPS Worker responses include max-age=86400. No domain preload is claimed. |
| Shared origin | Valid architectural concern. Paths are not browser origin isolation. A dedicated secret-service origin would reduce the main-site dependency; the main site has not been fully audited. Not changed by this release. |
| Consumption using only an ID | Valid availability issue. The opening password protects decryption locally; it does not authorize consumption on the server. Server-checked retrieval authorization should be added separately. No plaintext recovery from an ID alone is claimed. |
| Shared approximate IP rate limit | Valid. The code has neither a strict global write quota nor a spending cap. Separate write/read quotas and provider-level cost controls are future operations work, not claimed as completed. |
| Receiver blocked after 429 | Confirmed and fixed with status-specific manual retry after Retry-After, keeping the key in memory. Other uncertain failures are not automatically retried. |
| Unrestricted HTTPS iframe parents | A deliberate product requirement: anyone should be able to embed the creation UI. Cross-origin isolation does not stop host-page deception. Keep receiver framing prohibited and give users an independent service URL. |
| Delivery and backup limitations | Correct and still relevant. Transport loss can spend a delivery; restored backups can revive old data. No proof of reading or recipient identity exists. |

## Delivery-count feature

The sender can select 1, 2 or 3 deliveries, default 1. This expands permitted server responses; it does not identify recipients or ensure successful human readings. It also does not resolve ID-only consumption, same-origin trust or abuse quotas.

The counter is decremented within the Durable Object storage transaction. The original expiry remains fixed; after the last delivery both record and alarm are removed. Missing count fields on old records mean a single delivery, preserving old behavior. Expiry still denies access if cleanup alarms run late.

Verification covers exactly three successes under concurrent requests, rejection of the fourth browser retrieval, unchanged expiry/alarm during partial use, and 429 followed by manual retry without reloading. Tests use synthetic text.

Recommended next security work: server-checked retrieval authorization, then a dedicated service origin, then distinct read/write quotas and operational spending controls. No additional origin migration or quota change is included here.

References: [same-origin policy](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy), [Cloudflare rate-limit accuracy](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/), [HSTS](https://developers.cloudflare.com/ssl/edge-certificates/additional-options/http-strict-transport-security/).
