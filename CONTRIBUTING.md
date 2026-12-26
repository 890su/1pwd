# Contributing

Use a feature branch and keep changes focused. Start with the [security model](SECURITY.md) and [protocol](docs/PROTOCOL.md). Do not use real credentials in examples, screenshots, tests or issues.

```sh
npm ci
npm test
npm run check
npx playwright install chromium
npm run test:e2e
```

Keep English, Polish, Russian and Ukrainian labels, errors and explanatory text consistent. Check both the standalone interface and the compact embed. Preserve native keyboard controls, visible focus, readable text and narrow-screen layout.

Security-sensitive changes include the payload schema, encryption parameters, key handling, framing policy, Origin checks, storage transactions, logs and dependencies. Keep the application free of analytics and third-party runtime scripts. Document behavior changes, especially loss/retention semantics. Never replace transactional storage with a non-atomic read followed by a delete.

For new features, add tests for the actual user-visible or security contract rather than copying the implementation. Do not claim a security audit or production verification based only on the test suite. Report sensitive concerns privately as described in SECURITY.md.
