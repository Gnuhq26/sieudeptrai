# Changelog & decision precedence

## 2026-12-13 — A Special Delivery v2.0 integration

- The owner approved the v2 handoff and authorized V2-A only. Merged the v2 addendum into root instructions. The v2 product sequence, duration, six main indicators, visual review gates and object interactions supersede the historical v1 flow restrictions. The refined Screen 00 design and v1 security, accessibility, licensing and release gates remain applicable, with the stricter v2 security delta.
- Backed up the local source before edits. Baseline type checking, production build and Playwright passed, with 28 existing checks.
- V2-A now starts at Special Delivery after the protected manifest loads. The previous approved welcome appears inside 01. Delivery confirmation, the three unboxing states and four gift controls, and the three independent candles with skip and celebration all use per-document state. Screen 01.5 shares the first progress indicator. Lock clears the entire story.
- Reused the existing WebPs and editable handoff prop vectors. Added the two-size synthetic review gallery at `qa/v2-a/REVIEW.md`. Type checking, production build and 36 Chromium, WebKit and artifact checks passed. The milestone stops at the birthday greeting for owner review.

## 2026-12-09 — Screen 00 refinement

- Hưng approved the A–B visual direction and requested one Screen 00 refinement before chapter implementation. Added 10 CSS pixels below the mobile artwork, reduced to 8 on compact viewports. Tucked desktop ribbon ends behind the stationery or beyond the viewport. Added a fine irregular paper edge, quieter corner curls, and warm light from the upper right.
- Updated the public invitation and added the approved English italic footer below the divider. Moved the outer lilies farther into the corner to give the footer its own space.
- The approved two-line welcome now comes from the authorized `gateWelcome` field, independently of the public shell. The gate inserts it after content validation and clears it on re-lock. The local lock control and existing session lifecycle remain available for review. The next transition into Screen 01 awaits approval.
- Type checking and the production build passed. Playwright passed all 28 functional and build checks and all 6 screenshot checks. The build audit also checks that the welcome copy is absent from public files. See `qa/screen-00/REVIEW.md` for captures.

## 2026-12-08 — Milestone A–B

- Hưng approved semantic HTML, vanilla TypeScript, CSS, Vite, Playwright, and platform animation APIs. Screen 00 uses the original mobile and desktop mockups as its visual references. The prototype supplies behavior reference.
- The public gate uses a wide desktop arrangement and a vertically stacked mobile layout. The six visual PIN cells share one labeled password field. The build serves standalone WebP art, locally hosted Latin and Vietnamese font subsets, and neutral public metadata.
- A loopback development fixture simulates the two authorization endpoints and grants a 60-minute in-memory session. Reloads and history restorations re-lock the gate. Lock and expiry abort requests and cancel the decorative reveal. Production auth, hosting, private media, and limiter thresholds remain assigned to the security milestone.
- This checkpoint ends at the Screen 00 completion message. See `docs/LOCAL_DEVELOPMENT.md` for commands and `qa/screen-00/REVIEW.md` for browser evidence and visual differences. Visual approval is pending before chapter implementation.

## 2026-12-08 — Handoff v1.0
- Phases 01–07: concept, design system, 7 source images, 17 optimized assets, 5 mobile and 5 desktop references, responsive v1.1 and PIN gate. Source assets and original six Markdown specifications/guides preserved byte-for-byte.
- Phase 08: owner approved P01–P12 (Technical Spec); especially fresh-open reauthentication, background music attempt after unlock, final stay, free preference, photos + AI.
- Phase 09–10: technical, motion and sound detailed specs. 60-minute token, explicit lock, neutral public gate and motion timing are proposed implementation defaults. Motion/sound refine earlier timings.
- Phase 11: owner reviewed interactive prototype and said initial flow is OK; feedback may follow. No final visuals or production acceptance implied.
- Phase 12: consolidate folder paths, add project brief, security/content specifications, plan, acceptance criteria, agent instructions and starting prompt. New security recommendations: atomic all-attempt limiter and global ceiling, proposed 5/5min and 30/10min, hosting candidate SQLite Durable Object; no service provisioned. Review parameters and quota before production. Add ignored private content workflow and synthetic fixture.

## Conflict resolution (binding owner decisions first)
1. New explicit owner decisions, recorded here and reflected in relevant specs.
2. TECHNICAL_SPEC for behavior + SECURITY_SPEC refinement (no persistence, real server auth), CONTENT_SPEC for authoring.
3. RESPONSIVE_SPEC for layout, MOTION_SPEC/SOUND_SPEC for effects. DESIGN_SYSTEM and ASSET_GUIDE for aesthetic/asset guidance, except superseded rules.
4. Mockups and prototype are references, not normative copy or runtime source.

| Known discrepancy | Resolution |
|---|---|
| Old design guide says optional full replay / user-triggered-only BGM | Ending stays, voice replay only; attempt BGM after auth with manual fallback. |
| Old design guide suggests narrow desktop panel | Desktop editorial layout per responsive v1.1; narrow reading column only for letter. |
| Asset guide lists four mockups and legacy paths | Current 10 are in mockups/mobile and mockups/desktop; legacy path in original source checksums corresponds to mobile. |
| Mockups have 2/6, 3 dots, fake browser bars, sample domain, desktop menu and incorrect calendar | Four chapters, no extra menu/chrome/domain, actual calendar (25 Friday). |
| Mockup gate shows filled PIN/name; prototype demo may contain provisional personal text | Empty cells, neutral public gate by default; all real private text only after auth. |
| Mockups show audio 1:12 and end CTA | Actual media duration; no forward action after 04. |
| Desktop 03 has opened state only; mobile 03 paired states | Implement both desktop states using layout spec and assets; review with owner. |
| Desktop reference art has generated chrome and source pixel sizes not CSS viewport | Preserve original PNGs, compare composition ignoring chrome, test true CSS viewport. |
| Envelope PNGs flattened and unequal; night scene baked | Crossfade and separate live letter, no fake physical separation; use subtle overlay or extra landscape asset after visual review. |
| Prototype uses client demo PIN and simulated audio, approximate timing | Never use as production auth or actual playback. Reimplement against specs. |

## Future changes
Record date, owner request verbatim or approved paraphrase, decision/status, affected docs/components, tests and migration impact. Do not treat a proposed idea as approved. Preserve originals; use new version for substantive revisions. Pending: final owner writing, photos, music rights, real voice, provider decision, PIN and URL, real-device QA.
