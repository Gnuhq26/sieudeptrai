# A December Letter — Motion Design Specification v1.0

**Date:** 2026-12-08 | **Phase:** 10 | **Status:** Implementation-ready design direction; timings proposed, not measured or implemented.

## 1. Scope and authority

Read TECHNICAL_SPEC.md v1.0, RESPONSIVE_SPEC.md v1.1, DESIGN_SYSTEM.md v1.0, ASSET_GUIDE.md, asset-manifest.json and the five mobile/five desktop mockups. This document refines their motion guidance. Technical Specification governs privacy, navigation and state; Responsive Specification governs layout. Mockups are visual references, not flattened UI or final personal copy. SOUND_SPEC.md governs audio. If a proposed motion conflicts with accessibility, responsive layout or security, preserve those requirements and simplify motion. Record deviations for owner review.

The owner approved button-driven navigation, random six-digit server-verified PIN, fresh-open reauthentication, cinematic but restrained motion, iPhone 16 and laptop, real photographs plus approved AI illustration, final screen stay and long-term keepsake. No framework is required. Target experience is 1–2 minutes of user-paced exploration, not a scheduled video.

## 2. Creative direction

**Cinematic intimacy:** antique paper, warm light, burgundy velvet, botanical details, analog photography; transition to a calm midnight atmosphere at the end. Motion should feel like opening a physical gift. One signature gesture per screen; use stillness for reading. Never animate merely because an element can move. No bouncing hearts, confetti, looping text, cursor trails, scroll-jacking, strong parallax, flashing, or forced chapter progression.

| Screen | Signature gesture | Emotional intent |
|---|---|---|
| 00 Only For You | Seal release and paper-light dissolve on successful authentication | Anticipation |
| 01 A Special Day | Calendar settles; hand-drawn heart around December 25 | Delight |
| 02 Through My Eyes | Polaroids settle and notes gently reveal | Familiarity |
| 03 A Letter From Afar | Envelope reveal followed by live readable letter | Intimacy / peak |
| 04 Until I See You | Warm paper dissolves into a quiet moonlit scene | Reassurance |

## 3. Motion tokens

All offsets below are CSS px, milliseconds and relative opacity values. Timelines are relative to their named trigger, not time since arriving at the website. Overlapping ranges are intentional. Default ease values:

```css
:root {
  --motion-press: 150ms;
  --motion-ui: 220ms;
  --motion-exit: 180ms;
  --motion-enter: 380ms;
  --motion-reveal: 560ms;
  --motion-stagger: 100ms;
  --motion-envelope: 800ms;
  --ease-out-paper: cubic-bezier(.22,1,.36,1);
  --ease-in-paper: cubic-bezier(.4,0,1,1);
  --ease-in-out-paper: cubic-bezier(.4,0,.2,1);
}
```

| Pattern | Nominal duration | Treatment |
|---|---:|---|
| Button press | 150ms | scale 1 → .985 → 1; no layout resize |
| Hover/focus decoration | 180–220ms | shadow or border/opacity; no hover-only action |
| Chapter transition | 560ms | outgoing 180ms, incoming 380ms; stable underlying background |
| Entrance of heading or note | 380–560ms | opacity 0→1; translateY 8–12px mobile, 12–16px laptop |
| Photo stagger | 100ms apart | max 3 images; maintain intended resting rotation |
| Envelope core reveal | 800ms | contained layered crossfade + separate letter reveal |
| Night ambient | 6–10s per cycle | subtle gradient opacity, optional; no movement of baked objects |

Use ease-out for arrivals, ease-in for exit, ease-in-out for atmospheric crossfades. No exaggerated elastic/spring. All controls remain legible and hit areas stable.

## 4. Shared state, rendering and choreography

Use one state machine; motion observes state, never grants authentication. A CSS/WAAPI implementation is sufficient; GSAP or equivalent optional if it substantially improves choreography. Use scoped animation handles, cancel on unmount/lock, and use a generation ID or AbortController to ignore stale callbacks. Animation completion is not a security boundary. If animation is interrupted, skipped or unavailable, render the correct final state immediately.

```text
LOCKED -> VERIFYING -> LOADING_PRIVATE -> UNLOCKED(01)
           |               |
           +-- error ------+--> LOCKED or safe authorized retry
UNLOCKED(01..04) -> TRANSITIONING -> UNLOCKED(target)
03 SEALED -> REVEALING -> OPEN (within current authenticated document)
Any state -> lock/expiry/401 -> LOCKED (cancel motion, audio, requests; purge private UI)
```

- Only valid server response and authorized content readiness can start the unlock reveal. Network duration is independent of animation; no artificial waiting spinner or visual success before authorization. Keep private data off public DOM/network until allowed.
- Chapter transitions: accept one button action, ignore duplicate taps/keys while committing the transition, keep focus deterministic. Commit chapter at exit completion (or immediately for reduced motion); exit old DOM, restore scroll to top, mount new semantic content, focus heading using `tabindex=-1` with preventScroll as appropriate. Outgoing content must not remain tabbable. Never use browser back to expose private content. Previous button from 02–04; no forward navigation from 04. One set of four indicators; 00 excluded.
- Entrance choreography is decorative and can be completed instantly when the user acts. No disabled navigation waiting for a decorative stagger. Chapter 03 continue becomes available once the letter is opened, not after a reading timer. If user navigates during reveal, commit opened state and cancel visual animation; on return show open letter immediately.
- Intro choreography runs on first entry per chapter in the current authorized document; revisits use simple transition without repeating elaborate reveals. Resizing, rotation, keyboard/toolbar changes do not remount or restart motion/audio. Reauthenticate per Technical Specification; clear state on lock, expiry and new document/BFCache restore as specified there.
- In reduced motion, eliminate translated/rotated/scaled entrance, seal movement, animated heart drawing and ambient loops; show final states immediately. Respect preference changes during a timeline. In all modes focus remains visible, reading order logical, and all text available to assistive technology at the correct state. Do not animate text character by character or announce decorative frames.

### Layer model (within each isolated stage)

| Layer | z-index guideline | Usage |
|---|---:|---|
| Base | 0 | Solid fallback color + velvet/paper or night background |
| Atmosphere | 1 | Static vignette / optional light gradient |
| Paper & scenic art | 10 | Paper panel or night scene, stationary layout |
| Decorative objects | 20 | Lilies, bow, ribbon, tape; pointer-events:none, aria-hidden |
| Content | 30 | Semantic headings, live calendar, notes, letter |
| Interactive controls | 40 | PIN, navigation, audio, lock, focus outlines |
| Transient overlay | 50 | Only non-intercepting transition tint, no sensitive data |

Avoid stacking-context surprises when transform is applied; use wrapper elements for animation versus static layout/rotation. Decorations may be clipped independently, never clip readable text, buttons, safe areas or outlines. No fixed global overlay blocking interaction. Preserve contrast during transitions (fade decorative art more readily than controls).

## 5. Screen 00 — Only For You

**Composition:** mobile stacks envelope, title, intro, single masked input visually represented as six cells, button. Laptop envelope left, form right. The public gate defaults to neutral invitation and metadata with no real photo, private messages or recipient name unless explicitly approved per TECHNICAL_SPEC. Generic lily/velvet are public.

### Initial entrance (after public critical layout is ready)

| Time | Element | Motion |
|---|---|---|
| 0–380 | Paper panel | opacity .65→1; no translate on focused form |
| 60–520 | Envelope art | opacity .3→1, translateY 8→0; retain aspect ratio |
| 100–480 | Heading/intro | gentle opacity reveal |
| 0 | PIN and CTA | usable immediately; no autofocus or artificial delay |

### Form interactions

Use native numeric keyboard, paste, leading zero, enter submit; visual cells are presentation only. On digit entry update dots without moving cells; optional 120ms tint. On focus visible outline. Wrong PIN: friendly live error + border change 180ms; optional single 3px horizontal nudge on a non-focused decorative wrapper (max 220ms); never shake actual input or use red flashing. 429/network error distinct; do not animate them as success. Pending state label and duplicate submit suppression; do not log PIN or show partial correctness. Clear PIN according to technical spec. Keyboard open: suppress decorative shifts; ensure submit reachable by natural scrolling.

### Successful unlock (t=0 only once authorized content ready)

| Time | Element | Motion |
|---|---|---|
| 0–150 | CTA and status | success state, honest accessible announcement |
| 100–380 | Seal visual cue | separate decorative seal highlight or overlay fades / scale 1→1.06 (see asset constraint below) |
| 260–520 | Envelope / panel | small upward shift or crossfade, warm gradient softens |
| 420–600 | Gate exit | fade decorative panel; remove public form from tab order |
| 600–980 | Chapter 01 entrance | shared enter; start 01-specific cues after mount |

Gate-to-01 combined transition target ~1s; no additional mandatory welcome screen. For a slow protected response keep gate in clear loading state, not partially open. Audio controller may attempt music once authorization succeeds, independently of visual completion. No sound before verification success.

**Asset constraint:** closed envelope already contains baked seal. Never overlay a second visible seal on top of it or pretend the baked seal disappears. Use a highlight at its location and an envelope crossfade, or create aligned independent CSS/SVG layers (review first). Do not claim physical seal breaking with the existing flat raster.

## 6. Screen 01 — A Special Day

Use the real Monday-first HTML calendar: December 1, 2026 is Tuesday, December 25 Friday. Place a hand-drawn SVG heart as a decorative overlay anchored to the 25 cell, not hardcoded screen coordinates. Ensure accessible date text and persistent highlight without motion.

| Time after mount | Element | Motion |
|---|---|---|
| 0–380 | Brand, heading | opacity + 8/12px settle (mobile/laptop) |
| 100–560 | Greeting and calendar | settle, opacity; calendar wrapper final rotation -2° to 0° as composition warrants |
| 300–900 | Heart | SVG stroke-dashoffset from path length to zero; stay drawn |
| 160–540 | Small ribbon / flower accents | fade only; never cross text |
| 0 | CTA, navigation, music toggle | interactive; no forced watch time |

Mobile: calendar below greeting, shorter offsets to prevent clipping. Laptop: editorial split, left greeting right calendar; visual entry from y or small x offset (<=16px) without moving layout. Do not copy inaccurate calendar, generic menu, or browser chrome. Returning to this chapter keeps heart already drawn.

## 7. Screen 02 — Through My Eyes

Use HTML Polaroid frames, 1–3 approved photos/illustrations, stable aspect ratios and separate tape/pressed flowers. No AI-generated image described as a real memory. Content notes 3–4 short genuine observations (owner supplies). Reserve layout before image decode; fallback on missing photo.

| Time | Element | Motion |
|---|---|---|
| 0–380 | Heading and intro | fade / settle |
| 80–600 | Photo A | opacity, translateY -12→0 mobile / -16→0 desktop; resting rotation e.g. -5° |
| 180–700 | Photo B if present | same, resting rotation e.g. +4° |
| 280–800 | Photo C if present | same, resting rotation e.g. -2° |
| 180–560 | Note paper | fade and settle; preserve text layout |
| 260–820 | Observation lines | stagger 80–100ms, opacity only; finish early if user acts |
| 0 | Navigation | accessible immediately |

No fake polaroid flips required. Optional desktop hover shadow/raise <=2px on noninteractive art only; mobile equivalent visual quality at rest. If photo is interactive in future, add real button and keyboard support. Mobile stack collage then note, allow scroll; desktop broad editorial spread. Photos must not obscure copy. On revisit show resting arrangement and notes without stagger.

## 8. Screen 03 — A Letter From Afar

**Hero moment.** Use existing `envelope/envelope-closed.webp` and `envelope/envelope-opened.webp` inside a stable art stage, `object-fit:contain`; use actual file ratios from asset-manifest.json. Separate live HTML letter on paper texture; do not superimpose paragraphs onto the baked blank letter. These two assets have different silhouettes/proportions; the open render includes baked paper, seal, lily and ribbon. They are not aligned flap layers. Recommended v1 implementation is a convincing reveal using crossfade and independent live letter, not physically inaccurate flap rotation. No new assets are mandatory. A higher-fidelity aligned CSS/SVG flap/pocket approach can be added only after visual review.

Sealed state: title, invitation, envelope within native button or adjacent accessible CTA; previous navigation; no next until opened. First entrance: title 0–380, envelope 80–560. No moving envelope on loop.

### User-triggered reveal (t=0 on valid open action)

| Time | Element | Motion |
|---|---|---|
| 0–150 | Open button | press feedback, commit OPEN/revealing state once |
| 80–280 | Seal cue | small highlight fades, no duplicate baked seal |
| 150–510 | Closed/open art | opacity crossfade, closed scale 1→.985, open scale .985→1, same stable stage |
| 320–800 | Live paper letter | translateY 12→0 mobile / 16→0 desktop + opacity; art becomes supporting decoration rather than overlaying text |
| 500–800 | Signature, continue area | appear without delay beyond transition; body is fully readable |

No char-by-char, auto-scroll or auto-next. Entire body is available when open. Long letter expands vertically, with button after last paragraph; focus letter heading when opening and avoid scroll jump. If layout changes from sealed to reading mode, preserve anchor and use normal document layout; do not animate height of long text. A short 800ms reveal is intentionally shorter than the earlier illustrative 1.2–1.8s physical opening, to match Technical/Responsive baselines and available assets. Can extend after owner review if aligned layers exist, but never enforce reading wait.

If user leaves and returns in same session, show open state instantly. Reduced motion shows letter immediately. Reauth resets sealed state. Missing art: fallback with CSS paper and functional button, never hide message. Optional SFX only after explicit open action (see SOUND_SPEC); failure silent.

## 9. Screen 04 — Until I See You

Use existing portrait `backgrounds/midnight-scene.webp`; scene includes candle, moon, window, books and envelope in a single baked image. Mobile portrait crop and contrast overlay. Laptop scene on left and content on right, extend with solid/gradient navy; if crop fails art-direction review, request clean landscape 16:10 standalone image with negative space on right. Do not stretch image or use full mockup as background. No independent flame/ribbon/moon motion claimed with baked scene.

| Time | Element | Motion |
|---|---|---|
| Shared exit/enter 0–560 | Day-to-night palette | incoming midnight layer fades under content; no black flash |
| 0–500 after mount | Heading | warm ivory opacity + 8/12px settle |
| 100–560 | Closing copy and player | opacity reveal, visible playable state only with actual media |
| 0 | Previous, music control, lock | usable immediately |
| After first paint | Optional ambient light | 6–10s slow gradient opacity variation, no moving full-res raster |

Atmosphere: static grain or very subtle localized glow via separate overlay. Proposed opacity modulation .10–.17; verify contrast throughout. If ambient movement used, make it stoppable via a discreet motion control or automatically stop within five seconds; prefer short one-shot glow on mobile. Disable in reduced motion, hidden document, low performance mode, while reading if distraction observed. No simulated flicker of baked candle itself; no flashing or continuous particle field needed. No fake waveform playing state. Player reflects real audio; see SOUND_SPEC. End at chapter 04, no replay-whole-site or finish button. Voice can replay, copy remains visible.

## 10. Responsive motion rules

| Topic | iPhone 16 / 393×852 CSS px | Laptop / 1440×900 CSS px |
|---|---|---|
| Layout | vertical compositions, safe area, native scroll | editorial split and bounded prose |
| Translation amplitude | 8–12px generally; no large offscreen sweeps | 12–16px; small horizontal offsets where helpful |
| Envelope stage | preserve contained art, ~230–305px | contained art, ~340–520px; reading column ~560–660px |
| Collage | 1–3 contained photos, no clipping | wider spread, same semantic DOM |
| Ambient | static or single gentle overlay | optional lightweight glow; no heavy parallax |
| Input | no autofocus, native keyboard, keep focus/submit reachable | keyboard, mouse, touch all work |

Use CSS media queries and shared state; never detect device model. Test short viewports, safe area, toolbar changes, zoom to 200%, portrait/landscape and breakpoint crossings. Animate transforms inside a stable layout, not positions measured once against hardcoded screen coordinates.

## 11. Implementation patterns and performance

Illustrative CSS (adapt selector naming, do not copy blindly):

```css
.motion-enter { animation: paper-enter var(--motion-enter) var(--ease-out-paper) both; }
@keyframes paper-enter {
  from { opacity: 0; transform: translateY(var(--enter-offset, 8px)); }
  to { opacity: 1; transform: translateY(0); }
}
@media (min-width:1024px) { :root { --enter-offset:12px; } }
@media (prefers-reduced-motion:reduce) {
  .motion-enter, .ambient-layer, .letter-reveal, .heart-stroke {
    animation: none !important; transition: none !important;
  }
  .heart-stroke { stroke-dashoffset: 0; }
}
```

The JS/controller must also commit final state immediately in reduced-motion mode, not rely on missing animationend events. Use timeout fallback/cancellation for animation completion, scoped to current generation. Do not use setTimeout to simulate auth. Transform/opacity preferred, avoid large animated blur/backdrop-filter, animating background-size, layout thrash, video backgrounds, and permanent will-change on all layers. Only use temporary will-change after measurement. Pause decorative work when hidden. Target smooth 60Hz where feasible, no visible jank or long interaction-blocking tasks; measure actual device rather than guarantee fps. Public gate transfer target <=600 KiB excluding fonts if practical; current 17 WebPs total ~2.4MB, lazy load only needed assets. Keep private prefetch disabled before auth. Reserve dimensions, use decoded images when available, but fallback if load fails. Prefer static art over expensive effects. No mockups/PNG originals in live bundle.

## 12. Acceptance checklist (not tested yet)

| ID | Test / expected result |
|---|---|
| M01 | Wrong PIN, 429, network failure do not trigger unlock motion or audio; authorized readiness triggers once. |
| M02 | Rapid tap/Enter/previous: no skipped chapters, duplicate listeners, overlapping states, stale timers or hidden focus. |
| M03 | Correct 2026 calendar; heart anchored on Friday 25; static final highlight on reduced motion. |
| M04 | 1–3 photos + short/long observations display without overlap, including slow load/missing art. |
| M05 | Chapter 03 opens with coherent art, live text, reachable next; short and long letters read naturally; revisit stays open. |
| M06 | 04 remains final, player/lock/previous usable; scene does not distort, contrast maintained. |
| M07 | Both P0 viewports; P1 from responsive spec; iOS keyboard, zoom, toolbar, resize/rotation preserve state. |
| M08 | Reduced motion initially and mid-animation: correct final states, no hanging waits, all content accessible. |
| M09 | Background tab, lock/expiry, refresh/BFCache: cancel animations; no private UI flash after lock. |
| M10 | Record real iPhone Safari and laptop performance traces/screen recordings with synthetic content; evaluate input latency, layout shifts, smoothness. |
| M11 | No mockup chrome/menu/incorrect pagination; four chapter indicators, no forced progression. |
| M12 | Art direction comparison for five screens in both sizes, plus sealed/open state; owner visual review before release. |

## 13. Open production items

Actual photos, letter length, voice, music and licensed SFX not supplied. Timings, optional ambient control, and reveal choreography are design defaults chosen for this phase; adjust with owner visual review. Landscape midnight asset and physically aligned envelope layers may be commissioned if necessary, not included now. No production implementation, animation recording or actual device test is delivered by this specification.
