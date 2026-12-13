# Acceptance criteria — production release checklist

Status: all production checks **not run** at handoff. Prototype approval is not evidence of production auth/device tests. P0 = release gate; P1 = robustness, document any owner-approved waiver; P2 = optional polish. Record test method, environment, result and evidence per ID; no synthetic pass claims.

| ID | Priority | Pass condition |
|---|---|---|
| F01 | P0 | Gate is first on fresh navigation; empty six cells, leading zero/paste/delete/Enter supported; invalid PIN and network/429 feedback distinct; duplicate submit prevented. |
| F02 | P0 | Only buttons advance 01–04; four indicators exclude gate; previous available 02–04; no unsolicited transition. |
| F03 | P0 | December 2026 calendar Monday-first, 1 Tuesday, 25 Friday, correct visible highlight. |
| F04 | P0 | 02 approved image/illustration and observations, live text, no clipped photos or note. |
| F05 | P0 | 03 initially sealed, explicit open reveals readable complete HTML letter; continue only after opening; revisit retains state. |
| F06 | P0 | 04 remains, previous and voice replay available; no full journey replay or forced exit. |
| V01 | P0 | 393×852 and 1440×900 visual comparison for 00–04; sealed/open states separately; wide layout not scaled phone; no fake chrome, sample domain or extra menu. |
| V02 | P0 | Paper/velvet/lilies/Polaroids/night art direction consistent; text readable, decor never blocks buttons; letter can grow. |
| V03 | P0 | Actual iPhone 16 Safari: browser bars, keyboard, safe areas, zoom, scroll; no horizontal overflow; 44px primary targets; laptop Chrome and Safari when available. |
| V04 | P1 | 320/375/430 mobile, intermediate 768/1024, 1280/1366/1512 laptop, short-height/landscape; natural reflow. |
| V05 | P0 | Resize/orientation keeps chapter, PIN draft, opened state, audio position; one semantic DOM. |
| A01 | P0 | Keyboard focus, labels/status, Vietnamese glyphs, contrast WCAG AA, accessible error; no keyboard trap. |
| M01 | P0 | Auth success only after authorized content ready; motion timeline per spec, no baked layer misrepresentation; no forced reading time. |
| M02 | P0 | Reduced motion shows final states promptly; rapid actions, interrupted animations and resize do not corrupt state. |
| S01 | P0 | Locked silent and no private media fetch. Authorized BGM attempt; blocked autoplay manual fallback; no false playing indicator. |
| S02 | P0 | One BGM across chapters; voice only on click; BGM paused before voice, resumes only if intended. Muting during voice stays muted. |
| S03 | P0 | Voice pause/seek/replay and real duration; background interruption, lock/expiry stop audio; missing optional media handled gracefully. |
| SEC01 | P0 | Real server-side PIN check, secrets out of repo/client/logs; malformed/incorrect/valid cases; no demo bypass in build. |
| SEC02 | P0 | Direct unauthenticated content/media GET/HEAD/range, paths/aliases/preview hosts/traversal blocked; generic public gate only. |
| SEC03 | P0 | Atomic limiter across concurrent and rotated-IP attempts, retry-after/cooldown, unavailable limiter fails closed; no quota fallback. |
| SEC04 | P0 | Invalid/tampered/expired/version-old token rejected; new tab, refresh, BFCache restoration re-lock; ordinary background return checks expiry. |
| SEC05 | P0 | Lock clears private DOM/audio/blobs and aborts stale requests; no persistent private storage/caches, no PIN/token in URLs; private no-store. |
| SEC06 | P0 | HTTPS, CSP, no-referrer, no third-party trackers, neutral OG/noindex; explicit public output allowlist scanned for personal data and internal docs. |
| C01 | P0 | Owner approves all private copy/photos/voice/music, no required placeholders, no unapproved claims, real image alt/EXIF removal, audio rights confirmed. |
| C02 | P0 | Content update via private manifest/media mapping without layout changes; malformed content rejected safely; long copy readable. |
| P01 | P1 | Measure cold first gate payload/time and slow network recovery; target <=600 KiB excluding fonts if practical; later assets deferred; no runtime original PNG/mockup. |
| P02 | P0 | No uncaught errors in primary paths; failure states recover safely; no layout shift that blocks interaction. |
| R01 | P0 | Owner approves host/account terms and cost exposure, no paid resources without consent; secure backup/restore documented. |
| R02 | P0 | Actual HTTPS URL tested from recipient network if possible (otherwise report and verify before print); QR printed proof scans twice; PIN sent separately. |
| R03 | P0 | Owner review confirms visual fidelity and final personal content; no known P0 failure; release only after explicit approval. |

Evidence template: `ID | date | environment/viewport | steps | observed | pass/fail/not run | evidence path | owner waiver if applicable`. Store safe synthetic screenshots and do not log actual PIN or private content. Real iPhone testing is not replaced by Chromium emulation. Security test coverage is not a guarantee of invulnerability.
