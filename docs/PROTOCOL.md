# Protocol v1

All API responses use JSON, `Cache-Control: no-store` and `X-Robots-Tag: noindex, nofollow, noarchive`. Browser mutations must use exact same-origin `Origin` and `Content-Type: application/json`. No CORS access is provided. Production requires HTTPS.

## Create

`POST /tools/one-time-password/api/secrets`

```json
{
  "version": 1,
  "ttl": 3600,
  "maxViews": 1,
  "iv": "BASE64URL_12_BYTES_NO_PADDING",
  "ciphertext": "BASE64URL_AES_GCM_CIPHERTEXT_AND_TAG_NO_PADDING"
}
```

These are schema placeholders, not actual ciphertext. The required fields are `version`, `ttl`, `iv`, `ciphertext`; optional `maxViews` accepts only integers 1, 2 or 3 and defaults to 1. Old clients and records retain single-use behavior. TTL is one of 300, 3600 or 86400 seconds. The client limits UTF-8 plaintext to 1–8000 bytes. The IV is 12 random bytes, encoded to 16 base64url characters; ciphertext is 23–10688 base64url characters including the authentication tag. Request bodies are limited to 16384 bytes even when no Content-Length is supplied.

Each secret uses a fresh browser-generated AES-256-GCM key and random IV. The raw key is 32 bytes. There is no password derivation, operator master key or server-side decryption.

Success: `201` with `{ "id": "32_BASE64URL_CHARACTERS", "expiresAt": 0, "maxViews": 1 }`. `expiresAt` is the server-computed expiry as Unix milliseconds, not zero in a real response. A new random 24-byte identifier is partitioned by hostname in Durable Object storage.

The client constructs `/tools/one-time-password/open/ID?lang=en#KEY`. KEY is the unpadded base64url encoding of the raw 32-byte key. It is not included in API requests. Changing hostnames makes the record inaccessible under the new hostname; keep the exact generated origin.

## Retrieve

`POST /tools/one-time-password/api/secrets/ID` with JSON body `{}`.

Within one Durable Object transaction: read record, check expiry, decrement remainingViews, persist the decremented count or delete the record and alarm at zero, and commit. If the record exists and is not expired, return `200` with `version`, `iv`, `ciphertext`, `expiresAt`, `maxViews`, `remainingViews`. Otherwise return `404` with `{ "error": "missing" }`. The service deliberately does not distinguish expired, already consumed and nonexistent records.

The browser imports KEY, decrypts with Web Crypto and displays the plaintext only in a textarea value. It never uses the secret as HTML. No automatic retry is made. A lost response after a successful deletion loses the secret. Successful retrieval does not prove that the user saw it.

GET requests to the API return `405`. GET/HEAD receiver-page requests only render the UI and never contact secret storage. Rendering the receiver page does not disclose whether its ID exists.

## Errors

| Status | Meaning |
| --- | --- |
| 400 | Invalid or oversized create request |
| 403 | Origin or content type rejected |
| 404 | No retrievable record / invalid identifier |
| 405 | Method not supported |
| 429 | Rate limit reached; wait before creating a new request |
| 503 | Storage, binding or other internal failure; no details leaked |

Use the official iframe for third-party website integration. This API is not a cross-origin plaintext submission API.

## Password-protected fragment

The optional client-side form is `#p1.SALT.WRAP_IV.WRAPPED_KEY`. SALT encodes 16 random bytes (22 base64url characters), WRAP_IV encodes 12 random bytes (16 characters), WRAPPED_KEY encodes the 32-byte message key plus its 16-byte AES-GCM tag (64 characters). All fields are unpadded base64url. The wrapping AES-256-GCM key uses Web Crypto PBKDF2-HMAC-SHA-256 with 600000 iterations. The receiver unwraps before calling the consume endpoint, so a wrong opening password leaves the record available. Nothing is added to the server payload. Existing raw-key fragments remain compatible.

## Rate-limit retries

A 429 response includes `Retry-After: 60` and occurs before record access. The receiver keeps its in-memory key, waits for Retry-After and permits a manual retry without reloading. It does not automatically retry uncertain transport failures. A successful response consumes one delivery even if decryption or delivery to the human later fails.
