# Screen 00 review

Milestone A–B refinement · 2026-12-09 · Local Windows environment

## Browser evidence

| Capture | Viewport | Source |
|---|---:|---|
| [Public gate](gate-393x852.png) | 393 × 852 | Static production preview, Chromium with iPhone viewport emulation |
| [Public gate](gate-1440x900.png) | 1440 × 900 | Static production preview, desktop Chromium |
| [Compact phone](gate-375x667.png) | 375 × 667 | Static production preview, Chromium with phone viewport emulation |
| [Compact laptop](gate-1366x768.png) | 1366 × 768 | Static production preview, desktop Chromium |
| [Focused PIN and validation](gate-375x390-focus.png) | 375 × 390 | Static production preview, shortened viewport approximation |
| [Successful unlock](gate-393x852-unlocked.png) | 393 × 852 | Local development fixture, Chromium with iPhone viewport emulation |

## Visual comparison

- [Mobile mockup](../../mockups/mobile/00-only-for-you.png). The vertical composition retains the original layered art with 10 CSS pixels of additional space below the envelope artwork, reduced to 8 on compact viewports. The smaller action column centers the controls and the paper can grow to fit the footer and feedback.
- [Desktop mockup](../../mockups/desktop/00-only-for-you.png). The wide ivory panel holds the envelope still life on the left and the form on the right. Ribbon ends tuck behind the stationery or pass beyond the viewport. The bottom corner bouquet frames the new footer, while a fine edge detail, light corner curls, and a warm upper-right wash finish the paper.
- Both sizes use live typography, a blank insert and empty PIN cells at entry. The original landscape engravings are specific to the mockup artwork. The implementation uses a small botanical imprint and CSS corner ornaments in those areas. The light and arrangement of the ribbons and lilies differ where the supplied independent layers differ from the composite illustration.

## Verification

| Check | Result |
|---|---|
| `npm run typecheck` and `npm run build` | Passed |
| `npm run build -- --config vite.dev.config.ts` | Rejected at configuration load in the initial A–B verification |
| `npm test` | 28 passed. Chromium 159, WebKit 27.2, and production artifact and preview checks |
| `npm run screenshots` | 6 passed. PNG dimensions verified against the sizes above |
| `npm audit` | Reported 0 vulnerabilities in the initial A–B verification |
| Handoff file hashes | 61 of 62 unchanged. The documented change is `docs/CHANGELOG.md` |

The tested states include empty and partial entry, masking, paste, Enter, leading zero, rejection, rate-limit and network feedback, content retry, duplicate suppression, unlock and lock, expiry, a new tab, and reload. The suite checks that the welcome is absent from the public build and empty in the locked DOM. Browser tests dispatch a persisted `pageshow` while an unlock or content request is in flight and confirm that its late result cannot reopen the gate. Native keyboard, VoiceOver, and actual BFCache restoration on iPhone Safari remain open for device review.

At the initial A–B checkpoint, a cold Chromium preview navigation transferred approximately 698 KiB excluding fonts at both P0 sizes, above the 600 KiB handoff target. This refinement reused the same WebP assets and font subsets.

## File inventory

- Tooling: `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `vite.dev.config.ts`, `playwright.config.ts`
- Public shell and styles: `app/index.html`, `app/src/main.ts`, `app/src/styles/tokens.css`, `app/src/styles/gate.css`
- Gate and API: `app/src/gate/gate.ts`, `app/src/gate/pin-input.ts`, `app/src/auth/api.ts`, `app/src/auth/contract.ts`, `dev/mock-auth.ts`
- Public art under `app/src/assets/`: `bow.webp`, `burgundy-velvet.webp`, `dried-flowers.webp`, `envelope-closed.webp`, `paper-texture.webp`, `ribbon.webp`, `single-lily.webp`, `white-lilies.webp`
- Tests: `tests/screen-00.spec.ts`, `tests/screen-00.production.spec.ts`, `tests/screen-00.screenshots.spec.ts`
- Documentation and evidence: `docs/LOCAL_DEVELOPMENT.md`, this review, the six captures above, and the update to `docs/CHANGELOG.md`
