# V2-A — The Surprise review

13 December 2026 · Local Windows Playwright run · Synthetic content

| State | iPhone viewport 393 × 852 | Laptop viewport 1440 × 900 |
|---|---|---|
| Locked gate regression | [Mobile](../screen-00/gate-393x852.png) | [Desktop](../screen-00/gate-1440x900.png) |
| Delivery pending | [Mobile](01-pending-393x852.png) | [Desktop](01-pending-1440x900.png) |
| Delivery confirmed | [Mobile](01-confirmed-393x852.png) | [Desktop](01-confirmed-1440x900.png) |
| Box tied | [Mobile](01-5-tied-393x852.png) | [Desktop](01-5-tied-1440x900.png) |
| Box open | [Mobile](01-5-open-393x852.png) | [Desktop](01-5-open-1440x900.png) |
| Candles unlit | [Mobile](02-unlit-393x852.png) | [Desktop](02-unlit-1440x900.png) |
| Candles lit | [Mobile](02-lit-393x852.png) | [Desktop](02-lit-1440x900.png) |
| Celebrated | [Mobile](02-celebrated-393x852.png) | [Desktop](02-celebrated-1440x900.png) |

Story captures use desktop and mobile configurations of Chromium, reduced motion and full-page capture. The confirmed delivery capture at the 393 × 852 viewport is 874 pixels tall because the waybill extends the page.

## Design comparison

- Special Delivery pairs a kraft parcel with a live HTML waybill on desktop. Mobile stacks the heading, waybill, parcel and action. The seal appears after explicit confirmation. The illustration combines the provided parcel vector with textured paper, the existing bow and botanical WebPs.
- Unbox Your Gift places the lid, ribbon, tray and four interactive gifts on separate layers. The camera, film and cake in the box use the handoff vector fallback. The envelope uses the existing generic WebP. Selecting an item gives a short description within the box scene.
- Make a Wish uses three accessible candle controls and a warm dimmed background once all are lit. Blowing or skipping reveals the sample greeting. Replay is available within the scene.
- The 04A boards contain photographic-style props and denser lighting. This implementation uses editable vector fallbacks with paper grain, reused WebPs and CSS lighting. Its typography, controls and waybill are live elements.

## Build and file scope

- `AGENTS.md` merges the v2 instructions. `docs/CHANGELOG.md` records the superseded v1 product rules, and `docs/LOCAL_DEVELOPMENT.md` documents the v2 fixture and commands.
- `app/index.html`, `app/src/main.ts`, the existing gate/auth modules and `dev/mock-auth.ts` wire the private handoff. `app/src/story/` holds the new renderer, reducer, content parser, stylesheet and seven prop assets. The working gate styles retain the locked layout.
- `playwright.config.ts` includes the two new Surprise test files. Existing gate checks reflect the authorized handoff to Special Delivery. The production audit includes the story chunk, verifies that fixture text is absent and tests that the locked gate starts without story or prop requests.
- The cold production gate transferred 715,450 bytes excluding fonts in Chromium at both primary viewports, about 699 KiB. This remains above the 600 KiB target. The browser deferred all new scene resources while locked.

## Checks

| Command or check | Result |
|---|---|
| Baseline `npm run typecheck`, `npm run build`, `npm test` | Passed, including 28 existing checks |
| V2-A `npm run typecheck`, `npm run build`, `npm test` | Passed, including 36 Chromium, WebKit and artifact checks |
| Production build with the development config | Rejected as intended |
| `npm run screenshots` | 7 passed, including 14 synthetic V2-A captures and 5 gate regression captures |
| Handoff prototype | Chromium mobile walkthrough through the birthday celebration |
| Chromium CSS zoom at 200% | Controls reachable in all three scenes with no horizontal document overflow |

The browser checks cover the existing PIN input, manifest rejection and retry, lock and lifecycle behavior, keyboard input, reduced motion, fast repeated actions, skip paths, revisits and resized viewports. The compact and wide delivery checks exercised 375 × 667, 430 × 932, 1366 × 768, 1512 × 982 and 320 × 390. These results apply to the local fixture and build boundary.

## Review boundaries

The current local fixture offers the gate, three V2-A scenes, skips, back navigation and lock. The checkpoint ends after the birthday greeting. The remaining scenes, real personal contents and production authentication are separate milestones. Playwright viewports and WebKit do not establish real iPhone Safari results.
