# Acceptance checklist v2.0
In addition to existing v1 acceptance criteria for auth, media, accessibility, privacy, build and release; replace obsolete five-screen/4-dot tests with v2. Use synthetic manifest; test real device separately. Record ID, viewport, environment, commands/steps, observed result, screenshot or trace, pass/fail/not-run; sanitize artifacts.

| ID | Priority | Expected result |
|---|---|---|
| V2-00 | P0 | Existing gate works; leading zero, paste, Enter, loading/error, repeat submission, keyboard/short viewport; valid auth loads 01, no private payload before auth. |
| V2-01 | P0 | Pending waybill no DELIVERED stamp; confirm exactly once, stamp + explicit next; back preserves. |
| V2-02 | P0 | Tied -> untied -> open; visible 4 objects and accessible buttons, skip opens; no duplicate transitions or clipped actions. |
| V2-03 | P0 | 3 independent candles, blow only all lit, extinguish and reveal greeting once; skip reveals greeting; no microphone. |
| V2-04 | P0 | 3 photo print states, flip readable both sides, album retains all viewed photos; skip and revisit work; rapid clicks bounded. |
| V2-05 | P0 | Real media or approved fallback; user-controlled play/skip; error retry/skip; missing optional asset doesn't block letter. |
| V2-06 | P0 | Envelope tap, readable real scan, page clamp, zoom/scroll and optional transcript; revisit preserves open/page; no autoplay/chapter timer. |
| V2-07 | P0 | Ending stays; true voice duration, seek/pause/replay, no autoplay voice; BGM pauses for voice/video, honors mute, no overlap. |
| V2-08 | P1 | Bonus appears only if enabled and valid notes; open/close/revisit, return ending. No empty placeholders. |
| V2-09 | P0 | Six main indicators; unbox same 01 indicator; bonus optional; no sidebar spoilers; user-paced back/next and skip. |
| V2-10 | P0 | 393×852 and 1440×900 actual reflow; 375×667, 430×932, 1366×768, 1512×982, short height, 200% zoom; no horizontal overflow except explicit scan zoom container; readable and focusable. |
| V2-11 | P0 | Keyboard controls, 44px touch targets, labels/live errors/focus, reduced motion, meaningful alt, contrast; no reliance on color/audio/drag only. |
| V2-12 | P0 | Resize/back retains state; lock/BFCache/expiry/401 aborts pending transitions, resets private state, audio and blobs; late callbacks cannot restore. |
| V2-13 | P0 | No demo auth, private data, handoff files, originals or mockups in prod output; direct GET/HEAD/range auth, cache, traversal, preview alias tests, limiter concurrency and outage per SECURITY_DELTA. |
| V2-14 | P0 | Real iPhone Safari (keyboard, media, viewport, BFCache) and laptop browser; actual tests distinct from Playwright Chromium/WebKit. |
| V2-15 | P0 | Owner reviews photos/copy/scan/voice/licenses, required placeholders absent, optional omissions explicitly approved. |
| V2-16 | P1 | Measure cold gate excluding fonts target <=600KiB if possible; do not degrade visible art; defer later assets until auth/chapter. Report actual measurements. |
| V2-17 | P0 | HTTPS URL on recipient network if feasible, QR scan proof and physical print check, PIN separate, backup and rotation, cost/account verified, explicit release approval. |

Review screenshots: gate regression; A pending/delivered/closed/open/unlit/lit/celebrated; B print/flip/album/film; C sealed/open/ending/bonus; 2 primary viewport sizes each. Save screenshots using synthetic content only. Approved art direction not evidence of functioning animation; compare actual render; disclose unapproved B/C layouts and any vector fallback. No real personal screenshots shared in public issue trackers. Playwright test count is not a security certification.
