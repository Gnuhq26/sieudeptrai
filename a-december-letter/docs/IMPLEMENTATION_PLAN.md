# Implementation plan v1.0

The prototype flow is accepted as a first pass; not production approval. Stages are sequential review gates, not time estimates. One codebase, no mandatory framework. Use actual specs and inspect both reference images per screen. Keep all real content out until auth is validated. Suggested first task: milestone A and initial public screen only.

| Milestone | Deliverables | Exit gate |
|---|---|---|
| A — foundation | Inspect assets; choose minimal stack, document trade-offs; semantic shell, tokens, responsive layout, local run command, public build allowlist; test setup | Local run reproducible; no private data or references served |
| B — gate | Screen 00, six-cell accessible input, empty/error/loading states; dev-only synthetic auth interface; laptop/mobile layouts | Compare both mockups, keyboard and paste; no production bypass |
| C — birthday / appreciation | Real calendar, 01–02 composition, fixture content, button nav, four dots | Screenshot P0 each; correct Friday 25; photo and text readable |
| D — letter / ending | Sealed/open states, separate scrollable HTML letter, 04 cinematic scene and voice controls | Screenshot both states both P0; preserve open state and ending stays |
| E — motion/audio | Motion timelines, reduced motion, media controller, synthetic fixtures | Verify rapid actions, interruption, music/voice priority; no fake production state |
| F — security | Real auth endpoints, atomic limiter, private media store, token lifecycle, fail-closed routing, clean build audit | Negative auth tests incl parallel abuse, expiry and BFCache; hosting feasibility confirmed |
| G — visual refinement | Compare all 10 images with implemented screenshots, tune crops/layout/fonts; optional extra landscape night asset if crop insufficient | Owner approves mobile/laptop; actual Safari test pending if unavailable |
| H — personal content | Owner approves text, photos, licensed music and voice; validate private manifest; remove placeholders | No public leak; real audio duration/rights verified; backup |
| I — release | Deploy only with approval, final device/network tests, secret rotation/recovery instructions, URL stable, cost check | All P0 acceptance checks and owner approval; actual URL works before QR |
| J — physical gift | Generate QR for final HTTPS URL only, scan print-sized proof on two phones, share PIN privately | QR tested; florist receives no PIN; keepsake backup |

Build and test incrementally. Start using safe synthetic fixtures; if local dev mock auth is used, make it impossible to import in production and block production build on bypass. Prefer real server adapter early if easy. Choose automated browser tests (e.g. Playwright) where suitable, plus manual actual-device review. Test both sizes on each screen before moving on. Capture only synthetic screenshots and note differences vs references. Do not use prototype CSS/JS wholesale merely because it is available. Budget initial gate ~600 KiB excluding fonts where practical (measure; optimize if exceeded), no mockup PNG in deployed output. Preserve original source assets. For release, record provider settings, restore/run steps, known issues and test evidence. If time or free quota conflicts with requirements, simplify decorative effects, not security, readability or essential flow.

## Definition of milestone report
State files changed, why, run/test commands with actual results, P0 screenshots, unresolved items, next proposed task. Owner may add requests via changelog; confirm scope impact and update relevant docs. Do not silently change product decisions. No deployment, secret upload, paid resource or domain purchase without explicit approval.
