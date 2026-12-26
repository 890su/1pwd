# Integration status

The service is deployed on [890.by](https://890.by/tools/one-time-password/) through a dedicated Worker route. The short address [890.by/1](https://890.by/1) redirects to the tool. The existing Pages site is not rebuilt. Russian is the default language; all four languages and the public embed route are available. No deployments to naserwis.pl or itbiz.pl have been performed. A dedicated description page at `/tools/1pwd/` and a catalogue card are published; standalone secret UI uses the site navigation and styles.

## Candidate host pages

- **890.by:** a Russian page explaining one-time password handoff for a support task. A future route can live under the tools section after inspecting current navigation.
- **naserwis.pl:** an original Polish explanation for individual and organisational support handoffs. Preserve the site's existing locale generator and real operator information.
- **itbiz.pl:** integrate with the existing `https://itbiz.pl/narzedzia` section, as requested by the owner. Use concise original content about temporary company access, least privilege and revocation after a contractor's work. Do not duplicate the general NaSerwis copy.

The host page can embed a trusted standalone instance or link to it. Keep private receiver pages on the standalone origin, without host-site analytics or contact-form scripts.

## Search work belongs to host pages

No traffic or ranking outcome is guaranteed. The current development app is intentionally noindex. Future public explanation pages need original useful text, real URLs, self-canonicals, crawlable internal links and sitemap inclusion. Translations need reviewed content and reciprocal hreflang only for published equivalents. Do not publish secret IDs or keys in public URLs or sitemaps.

Separate intent across the brands; do not generate near-identical pages just to target the same query. Google's guidance covers [canonicalization](https://developers.google.com/search/docs/crawling-indexing/canonicalization) and [localized versions](https://developers.google.com/search/docs/specialty/international/localized-versions).

Production routing, operator disclosures, privacy requirements and SEO measurements must be checked in the actual deployment environment. This document is a plan, not an instruction to publish or change indexation.
