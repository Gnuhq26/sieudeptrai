# A December Letter — Responsive Specification v1.1

**Date:** 2026-12-08  
**Status:** Implementation specification; desktop compositions proposed, not yet visually approved.  
**Project:** For Vân Anh — birthday gift, 25 December 2026.

## 1. Scope and precedence

One responsive website with a public PIN gate (Screen 00 — Only For You) and four protected chapters (01–04). Mobile-first, with an equally intentional laptop layout. Experience target: about 1–2 minutes, user-paced; no forced timings. Framework choice is unrestricted; visual fidelity and emotional experience come first.

Read `DESIGN_SYSTEM.md`, `ASSET_GUIDE.md`, the optimized `assets/` and the five mockups together. This specification supersedes the old 390px-only reference and the generic 520–600px desktop narrative panel in DESIGN_SYSTEM v1.0 **for the overall desktop composition only**; keep a bounded reading column for long text. All other established colors, font choices, asset filenames, animation philosophy and four-chapter sequence remain valid. Screen 00 is outside pagination. The fifth mockup was created after asset pack v1.0 and should be added separately as `mockups/00-only-for-you.png` (source filename: `a_vintage_romantic_editorial_style_mobile_ui_moc.png`). Do not treat generated typography errors, fake browser chrome, dates, pagination or audio duration as requirements.

### Acceptance target viewports (CSS pixels)

| Priority | Device / viewport | Dimensions | Browser |
|---|---|---|---|
| P0 | iPhone 16, standard, portrait | 393 × 852 reference, DPR 3 | real iOS Safari; WebKit emulation for development |
| P0 | Laptop | 1440 × 900 | Chrome and Safari when available |
| P1 | Small laptop | 1366 × 768 and 1280 × 720 | Chrome / Safari |
| P1 | Larger laptop | 1512 × 982 | Chrome / Safari |
| P1 | Compact mobile | 375 × 667; 320 × 568 stress check | WebKit / Chrome |
| P1 | Larger mobile | 430 × 932 | WebKit / Chrome |
| P1 | Intermediate/tablet or resized window | 768 × 1024, 1024 × 768 | Chrome / Safari |
| P1 | Mobile landscape | 852 × 393 | Safari |

393 × 852 is a logical screen/layout reference, not a guarantee of visible Safari content height. Test address bar expanded/collapsed, keyboard open, safe areas and zoom. 1440 × 900 is a proposed CSS viewport, not a laptop hardware resolution. Don't detect a particular device or user-agent to decide layout.

## 2. Responsive architecture

Use one semantic DOM and shared content/state. Reflow with CSS Grid/Flexbox, media queries and fluid sizing. Do not duplicate hidden protected content or implement separate mobile/desktop routes solely for layout. Resize or rotate without resetting chapter, PIN entry, envelope state or audio playback.

| Width | Layout strategy |
|---|---|
| < 480px | Full-height, single-column mobile card; decorative edges; natural vertical scrolling |
| 480–767px | Single-column; center paper card, cap its width around 560px |
| 768–1023px | Tablet/intermediate, centered 600–720px composition; optionally reflow collage if enough room |
| ≥ 1024px | Desktop editorial stage, chapter-specific layouts; max content stage 1200px |
| Any short viewport (≤ 720px height) | Reduce ornamental spacing, not readable text or touch targets; allow document scrolling |

Breakpoints and sizes are proposed starting points; adjust if visual QA shows earlier/later reflow is needed. Keep the desktop paper surface centered with a full-bleed textured background and a desktop composition that uses horizontal space. Do not simulate a mobile phone in the middle of a laptop screen. Chapter 3 reading mode may deliberately be a single centered letter.

### Layout tokens (CSS px unless noted)

| Token | iPhone 16 | Laptop 1440 × 900 |
|---|---|---|
| Page side gutter | 12–16 | 48–72 |
| Panel padding | 20–24 | 40–56 |
| Display heading | 36–44 | 56–72 |
| Body/letter size | 16–18 | 18–20 |
| Body line height | 1.55–1.7 | 1.55–1.7 |
| UI labels | 13–16 | 14–16 |
| Primary button | full available width, 48–54 high | 240–340 wide, 48–56 high |
| Touch target | min 44 × 44 | min 44 × 44 for shared controls |
| Reading measure | full inner width | max 58–65ch, approx. 600–660px |
| Desktop stage | n/a | 1040–1200 wide, fluid |

Palette (unchanged): ivory #F2E5D2, burgundy #702C35, espresso #49362C, antique gold #B49A7C, dusty rose #A9837C, midnight #1C232D. Headings Cormorant Garamond, body Lora, handwritten accents Dancing Script, UI Be Vietnam Pro; fallback and Vietnamese glyph checks per DESIGN_SYSTEM. Use WCAG AA contrast and visible focus. Never shrink important copy to make everything fit above fold.

## 3. iOS viewport and overflow implementation

Use real HTML for text, calendar, PIN and controls, not text embedded in mockup images. No fake iPhone status bar or browser UI. Use safe-area padding and allow vertical scroll; avoid nested scrolling containers and global scroll locks. Decorative images can be clipped inside their own layer; never clip the entire interactive document. Avoid `100vw` overflow. Do not disable pinch zoom. On chapter change, restore scroll to top and move focus to the chapter heading as appropriate; back/replay uses a deliberate focus strategy. Keep active control reachable when keyboard opens; native page scrolling is preferred, `visualViewport` handling only if real-device testing proves necessary. Dynamic viewport units alone do not solve all keyboard overlap.

Illustrative framework-neutral starter (not the final stylesheet):

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
```

```css
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; }
img { max-inline-size: 100%; block-size: auto; }
.stage {
  min-block-size: 100vh; /* fallback */
  min-block-size: 100svh; /* stable with mobile browser bars */
  padding: max(16px, env(safe-area-inset-top))
           max(12px, env(safe-area-inset-right))
           max(16px, env(safe-area-inset-bottom))
           max(12px, env(safe-area-inset-left));
  display: grid;
  align-content: center;
  justify-items: center;
}
.paper-panel { position: relative; inline-size: 100%; max-inline-size: 560px; padding: clamp(16px, 5vw, 24px); }
.heading { font-size: clamp(2rem, 9vw, 2.75rem); line-height: 1.1; overflow-wrap: anywhere; }
.copy { font-size: 1rem; line-height: 1.65; overflow-wrap: anywhere; }
.action { min-block-size: 48px; max-inline-size: 100%; }
.pin-input { font-size: 16px; } /* avoid small-text input focus zoom on iOS */
@media (min-width: 768px) {
  .paper-panel { max-inline-size: 720px; }
}
@media (min-width: 1024px) {
  .stage { padding: 40px clamp(32px, 5vw, 72px); }
  .paper-panel { max-inline-size: 1200px; padding: clamp(32px, 4vw, 56px); }
  .editorial-split { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: clamp(32px, 4vw, 64px); align-items: center; }
  .heading { font-size: clamp(3rem, 4.5vw, 4.5rem); }
  .copy { font-size: 1.125rem; max-inline-size: 65ch; }
}
@media (max-height: 720px) {
  .stage { align-content: start; }
}
@media (prefers-reduced-motion: reduce) {
  /* In the actual motion system, skip decorative motion and reveal all final states immediately. */
}
```

The 100svh stage is a minimum height, not a fixed height. `dvh` may be useful for background or dynamic overlays where appropriate; do not use it to force long content into a fixed height. The document must remain vertically scrollable. Keep decorations `pointer-events:none`, `aria-hidden` or `alt=""`; position relative to panel/visual group, not screen coordinates. Use `isolation:isolate` and a deliberate z-index scale for visual layers. Never layer decorative imagery over text or controls.

## 4. Screen specifications

### 00 — Only For You (public PIN gate)

**Visual reference:** fifth mockup, ivory card over burgundy velvet, sealed envelope, white lily, refined border. Correct heading spelling to A December Letter. Use existing `paper-texture.webp`, `burgundy-velvet.webp`, `envelope-closed.webp`, `white-lilies.webp`, `ribbon.webp`, `wax-seal.webp` as appropriate. No new art mandatory.

- Mobile: small brand line → envelope visual (approx. 230–285px wide) → heading → short intro → six PIN slots → inline status → unlock button. Layout flows naturally; allow extra decorative footer below if needed. Aim to show form and button without excessive scroll, but do not crop on small heights. Keep decorations outside PIN area.
- Laptop: centered ivory stationery panel around 1040–1140px wide. Left ~48% visual (envelope 340–460px, lilies and ribbon); right ~52% heading, intro and PIN form (max width 420px). Thin antique border and velvet visible outside; footer line or illustration optional. DOM reading order stays logical. Form can be reached by keyboard without interacting with art.
- Implement one real labeled password input (`type=password`, `inputmode=numeric`, length 6, validate six ASCII digits, support paste and leading zero), with six visual slots if desired, not six independent keyboard traps. No hardcoded PIN in frontend. At 393px, use slots approx. 38–42px with 6–8px gaps or fluid grid; shrink ornamental borders before input text. At desktop, 44–48px slots. Keep focus indicator visible and use native iOS numeric keyboard; don't require a custom keypad. Do not autofocus on load and unexpectedly open keyboard.
- Empty, partial, focused, invalid, submitting, temporarily rate-limited, success and session-expired states must fit both layouts. Prevent duplicate submission, announce errors accessibly and provide retry. On successful server response only, animate seal/open transition and move to Chapter 01. Keep authentication independent of animation and viewport. No chapter pagination before unlock.
- The public screen and preview metadata should not expose sensitive content. PIN sent separately to recipient, not on QR card. A real server-side gate protects content and media URLs, with HTTPS, secure session cookies and rate limiting; no static public copies of private letter, photos or voice. This is a responsive constraint, not a complete security architecture. PIN and session settings remain to be finalized; no actual secret in docs or screenshots.

### 01 — A Special Day

- Mobile: cream paper on velvet, decorative corners; brand/date, heading, short birthday greeting, compact calendar, clear start button and four-dot or 01/04 indicator. Calendar around 220–270px wide; avoid dense arrangement. Envelope may be a small background decoration, not another confusing action.
- Laptop: editorial spread, left text + CTA (approx. 45%), right styled calendar and stationery (approx. 55%), with deliberate negative space. Calendar approx. 290–370px; ribbon and flowers frame the paper. Do not make dates part of a generated image. December 2026 starts Tuesday; Friday 25 must be highlighted, using Mon–Sun order if used in mockup.
- Assets: paper, velvet, lilies, bow, ribbon, optional closed envelope. The main CTA is a native button; navigation outside decorative artwork.
- Responsive priority: heading and start action take precedence over decorations. Birthday content remains about Vân Anh, not Christmas decorations or relationship conflict.

### 02 — Through My Eyes

- Mobile: heading and short intro, then one main Polaroid with real/approved image, followed by a torn-paper note with 3–4 genuine observations. Optional second photo is smaller and decorative; don't cover text with photos or tape. Use a stacked layout, not the narrow side-by-side collage in the original mockup if it hurts readability.
- Laptop: two-column scrapbook spread (roughly 55/45), left photos layered with slight rotation, right handwritten-style note and short copy. Photo group approx. 380–520px wide, readable note 320–420px. Keep rotation small enough not to overflow; reserve adequate space for edges. Do not stretch photos; use `object-fit: cover` with deliberate focal points.
- Assets: paper texture, tape-rose, tape-cream, torn-paper, dried-flowers, pressed-burgundy-flower. Use CSS/HTML photo frames. Real photos not yet supplied; use a neutral placeholder during development; do not claim invented memories.
- Responsive priority: meaningful text, photo and navigation all readable, even with one portrait or landscape photo, slow loading or absent photo. Prevent layout shift with reserved aspect ratio. Four chapter dots only, no 2/6.

### 03 — A Letter From Afar

**Both states are required at both P0 viewports.**

- Mobile, sealed: heading, brief invitation, closed envelope centered (approx. 260–305px), accessible open action, navigation. Opened: reveal independent live HTML letter above/on a paper panel, body font >=16px, natural vertical scroll. Do not scale the entire note to fit. Continue action after letter, accessible back button. No forced read timer.
- Laptop, sealed: center an enlarged envelope or use restrained editorial split with title beside visual, envelope around 400–520px. Opened: center a single readable paper letter around 560–660px wide within larger stage, optional faint side decorations; do not make prose span full desktop width. Long copy scrolls naturally; controls never cover it.
- Assets: `envelope-closed.webp`, `envelope-opened.webp`, paper, ribbon, white-lilies, wax-seal. Open and closed images are independent flattened renders, not aligned physical flap layers. Use stable envelope stage and contained crossfade/scale (~500–850ms), then reveal live letter. True flap motion requires independent CSS/SVG layers; no stretching. Preserve state when resizing. Do not replay animation merely on rotation.
- Responsive priority: test short and long letter, open/revisit/back, keyboard trigger, reduced motion. No content hidden behind baked envelope/flower art.

### 04 — Until I See You

- Mobile: full-bleed midnight-scene image with contrast overlay; heading, short closing message, optional voice player, final birthday greeting and replay. Preserve key mood elements (moon, candle, envelope) where crop permits. Player width fits inner panel; use labeled play/pause, time and accessible progress if implemented. Voice is user-triggered, planned 10–15 seconds; show actual duration, not 1:12 from mockup. If audio not supplied, don't show a fake playable control.
- Laptop: immersive full-width cinematic background, deliberate focal point on window/moon, candle and envelope. Prefer content card/gradient on left or center, max reading width 480–620px; leave scenic negative space on right if crop allows. Portrait midnight image cannot simply be stretched into landscape: use cover + focal-point positioning, or an image region on one side over a matching midnight gradient. A separate landscape asset may be considered only if QA shows necessary (not supplied yet). Choose composition for contrast and preservation of mood rather than copying mobile exactly.
- Assets: `midnight-scene.webp` (baked still life); don't try to animate baked individual objects. Optional subtle light effect, disabled for reduced motion. Maintain contrast when moon/candle behind text. Use actual audio metadata, pause/duck background music during voice, no autoplay dependency; resume only per intended user interaction/state.
- Responsive priority: player and replay reachable at short heights, no overlay blocks controls, audio state preserved on resize/rotation, graceful missing/audio error states. End on the fourth chapter, not an extra mandatory chapter.

## 5. Navigation, motion, loading and privacy

- One consistent four-chapter indicator after unlock: 01/04–04/04 or four dots. Do not include screen 00 in count. Buttons usable via touch, mouse and keyboard. Maintain logical focus order and visible focus. No swipe-only or hover-only interaction; hover effects desktop-only enhancement. No accidental skip from scrolling.
- Transitions 350–600ms, envelope 500–850ms as starting values; opacity/transform preferred. Motion must not delay access or interfere with audio. Reduced motion skips non-essential movement and reveals final states immediately. User controls reading pace; long content can scroll.
- Use optimized WebP files, not original PNGs or mockup screenshots as live UI. Load only public gate assets first; defer protected requests until server authentication succeeds. Avoid preload/prefetch of private content prior to authentication. Reserve image dimensions and use responsive sizing without deforming assets. Only consider smaller derivatives after measuring actual performance. Avoid loading all 17 assets eagerly. Licensed fonts and music only; preserve Vietnamese glyphs. Fonts may use swap and suitable fallbacks.
- Do not put private files in publicly served paths, cache them in a shared public CDN or ship private text/PIN in JS bundles. Protected response caching must prevent cross-user leakage (e.g. private/no-store as appropriate). Direct private URL without valid session must fail, including on desktop. No index and neutral social preview are supplemental, not authentication. Do not log secrets. Security design and hosting are separate upcoming decisions.

## 6. QA and definition of done

For each P0 device capture: 00 empty/filled/error and keyboard-open on mobile; 01; 02; 03 sealed/open; 04 idle/playing (if audio available). Minimum 12 base screenshots across the two P0 dimensions (00, 01, 02, 03 closed/open, 04), plus interaction states. Use approved placeholder assets only; no actual PIN in screenshots. Store evidence outside public deployment. Automated screenshot checks (e.g. Playwright) are encouraged; emulation does not replace real iPhone Safari testing.

| ID | Acceptance criterion |
|---|---|
| R01 | All five screens at both P0 sizes match the established art direction; desktop is deliberately composed, not a scaled phone frame. |
| R02 | No horizontal scroll, clipping, text overlap, distorted photos/envelopes or inaccessible control at any target size. |
| R03 | At 393px, text and PIN form remain readable and submit reachable with Safari bars and keyboard open; safe-area insets respected. |
| R04 | Long letter can be read to end on both devices and at enlarged text/zoom; no forced viewport fitting. |
| R05 | PIN empty/invalid/valid, retry, session expiry and rate-limit states work with native input, paste, leading zero, keyboard and touch; protected direct URLs denied pre-auth. |
| R06 | Exactly four protected chapters, correct calendar, no fake browser UI/domain; next/back/open/replay work at both sizes. |
| R07 | Resize between widths or rotate while on any chapter; current chapter, letter state and audio state persist. |
| R08 | Reduced motion, keyboard focus, contrast, screen-reader labels and non-hover alternatives supported. |
| R09 | Private content fetched only after authentication; no deployment of mockups, originals or QA files; missing assets/audio handled gracefully. |
| R10 | Real iPhone 16 Safari and laptop browser checks completed before QR printing; record actual browser/viewport, deviations, fixes and retest. |

Do not mark R01/R10 as passed from design files alone. There is no implemented website or tested production URL yet. Desktop mockups are not yet created: proposed layouts here need visual review with Hưng before final sign-off. Final content, images, voice, PIN and hosting still pending. Keep quality over arbitrary framework constraints. Prefer smallest sensible implementation, but never remove the security gate or meaningful aesthetic requirements for simplicity.

## 7. References

Project sources: existing DESIGN_SYSTEM.md and ASSET_GUIDE.md v1.0, four original mockups, fifth Screen 00 mockup and the updated conversation requirements (two priority devices, PIN gate, framework flexibility).

Technical references (checked 2026-12-08):
- iPhone 16 viewport and DPR: https://breakpane.com/en/devices/iphone-16
- Viewport meta: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/viewport
- Viewport units: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/length
- Safe-area variables: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/env
