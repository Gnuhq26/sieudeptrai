# A December Letter — Technical Specification v1.0

**Date:** 2026-12-08 | **Owner:** Hưng | **Recipient:** Vân Anh | **Gift date:** 2026-12-25

Status: approved product decisions; implementation specification, not implemented software. This document is the latest behavioral authority. Read `DESIGN_SYSTEM.md`, `ASSET_GUIDE.md`, `RESPONSIVE_SPEC.md` (v1.1), and the five mobile + five desktop mockups alongside it. Existing source documents are not edited by this release. In conflicts, follow this specification for behavior, privacy and ending, and responsive v1.1 for layout except explicit refinements below. Mockups are aesthetic references, not literal UI screenshots to implement. Personal content remains pending owner approval.

## 1. Product intent and scope

An intimate, vintage editorial birthday gift delivered via a QR card attached to real flowers in Vietnam while Hưng is in Japan. The intended experience is 1–2 minutes of reading/exploration, without forced timings. Emotional goals: surprise, smile, appreciation and reassurance. Keep the birthday and Vân Anh at the center. Avoid relationship conflict, grand promises, fabricated memories, and generic romance templates. Use the owner's natural Vietnamese voice and do not use “yêu” as a direct declaration unless the owner explicitly approves it. English chapter titles, Vietnamese body copy.

### Binding product decisions (2026-12-08)

| ID | Decision |
|---|---|
| P01 | Buttons control transitions; no mandatory swipe or scroll-based chapter progression. |
| P02 | Start background music upon successful unlock when the browser allows; provide a persistent mute/play control. |
| P03 | Random six-digit PIN, sent privately by the owner; treat as a string, including leading zeros. |
| P04 | Require PIN on each fresh website opening. No remembered login or persistent authentication. |
| P05 | End on chapter 04, where recipient can reread and replay voice; no mandatory replay or fifth chapter. |
| P06 | Maintain the site long-term as a keepsake. |
| P07 | Use approved real photos plus AI illustrations. |
| P08 | Cinematic layered motion, restrained; accessibility and performance take priority over gratuitous effects. |
| P09 | Prefer a free hosting plan; no paid subscription/custom domain without owner approval. |
| P10 | iPhone 16 (393×852 CSS px) and laptop (1440×900 CSS px) are P0 design targets. |
| P11 | Technology is flexible; visual fidelity, quality, and emotional experience take precedence. |
| P12 | New owner requests may be incorporated later; personal messages, images and audio must be replaceable without layout changes. |

Out of scope: accounts, social login, admin dashboard, analytics/tracking, database for memories, mini-games, commercial features, mandatory autoplay, extra chapter/menu, public photo gallery, collecting recipient data. Minimal secure rate-limiting storage is acceptable. No fake personal photos or AI voice presented as Hưng.

## 2. Architecture and suggested file layout

Prefer semantic HTML/CSS/JS, with a lightweight bundler or animation library only if meaningful. Frameworks are allowed but not required. One frontend shell; one narrow serverless API surface. Use a static design bundle with generic public assets only and a separate private content/media store. Hosting provider is a recommendation, not yet a deployed decision.

```text
a-december-letter/
  AGENTS.md                        # later handoff rules
  docs/                            # specs, never deployed
  mockups/mobile/                  # 00–04, never deployed
  mockups/desktop/                 # 00–04, never deployed
  originals/                       # optional local-only archive
  public/                          # public shell, optimized generic assets only
    assets/backgrounds/
    assets/decorations/
    assets/envelope/
    fonts/                         # licensed, Vietnamese-capable
  src/
    app.*                          # gate and chapter state machine
    chapters/                      # five screens, shared components
    styles/                        # tokens + layout + responsive rules
    audio/                         # shared audio controller
    content/                       # schema and SAFE synthetic fixtures only
  server/                          # auth, rate limiting, protected content/media
  private-content/                 # local owner content, gitignored; not in public build
  tests/
  .env.example                     # variable names only, no real secrets
```

This layout is illustrative, not mandatory. Paths in `ASSET_GUIDE.md` refer to the optimized 17 WebP assets. Keep original PNGs, QA previews, specs, and mockups out of public output. Do not deploy the private chat screenshot. Keep the repository private if it contains personal materials; preferably keep final private content and secrets out of Git entirely. Do not embed private copy or media URLs with public access in frontend JS, HTML, CSS, source maps, manifests, preload hints, metadata, or service-worker caches.

## 3. User flow, state and navigation

```text
Fresh document → 00 Locked → submit PIN → validating
    ├─ invalid/limited/offline → 00 with accessible feedback and retry
    └─ success → load protected content → 01 A Special Day
           → 02 Through My Eyes
           → 03 A Letter From Afar (sealed → opened → continue)
           → 04 Until I See You (stay, replay voice, optionally previous)
```

Single-document experience; default chapter on unlock = 01. Keep in memory: auth token + expiration; active chapter; envelope open state; music intent/mute; active voice and position. Four dots / 01–04 indicators, excluding gate. Dots are informational unless explicitly designed as accessible navigation. Provide one primary CTA on screens 01–03 and previous on 02–04; no navigation to private screens from gate. Optional browser back integration must not leak protected content or accidentally exit on ordinary scroll; internal previous button is required, browser history integration optional. No URL hash/query containing a PIN/token. Long chapters may scroll naturally. Returning to 03 within same unlocked session keeps letter open. Resize/orientation change preserves chapter, letter and audio. At final screen remain there; remove mockup's “Kết thúc hành trình” forward button or replace with non-navigating closing text. Voice replay is independent of chapter navigation. No forced “start again” action. Provide a discreet “Khóa lại” action as a proposed privacy convenience; it returns to 00, clears memory/audio and revokes blob URLs. No persistent local/session storage for auth or private data.

Fresh opening interpretation (implementation default to confirm at review): new tab, new navigation, browser restart, hard or ordinary reload require PIN. Same document background/foreground does not automatically lock; if session expired, lock. On BFCache restoration of a navigated-away document, clear private state and require PIN (use page lifecycle event handling; test actual Safari). Browser/OS may retain screenshots or media already viewed; a website cannot guarantee their erasure. Do not promise this. Never use client-side-only `if (pin === ...)` as security.

## 4. Screen-level requirements

### 00 — Only For You (public)

- Desktop: editorial split, sealed envelope/lilies/ribbon on left; title, neutral invitation, six PIN cells and CTA on right; warm textured paper over deep burgundy velvet. Mobile: stacked envelope, title, invitation, PIN, CTA. Use the generated 00 mobile/desktop references, excluding their fake browser chrome.
- Use a single accessible masked input, `inputmode="numeric"`, max length 6, label and described error; six visual cells are presentation, not six tab stops. Accept pasted six ASCII digits and leading zero; reject non-digit input; enter/submit button works. Empty cells initially, unlike filled mockup. Native iOS keyboard; ensure focus/scroll and button reachable. Use >=16px input text. No actual PIN, private hint, or personal photo on this page. Public decoration may use generic imagery. Prefer neutral public browser/social title; personalized public name in mockups is optional only if owner accepts exposing recipient name; default omit it until unlock.
- Primary CTA “Mở món quà ♡”. Pending prevents double submit, clear PIN after error/success. Generic friendly wrong PIN error, separate network and rate limit feedback. Do not display whether partial digits are right. After server auth succeeds, load protected content; gate transitions only when ready. Retry on fetch failure with valid token or reauth on expired token. Focus chapter heading. Do not reveal private text through DOM, network, metadata, or prefetch before auth.

### 01 — A Special Day (protected)

- Birthday opening, not Christmas-themed. Ivory deckled-paper panel, velvet, lilies, bow, envelope decoration and a December calendar. Brand/date, title, short greeting and CTA “Bắt đầu nhé ♡”. Real semantic calendar HTML; Monday-first; 1 December 2026 Tuesday, 25 December Friday; highlight 25, no wrong dates from generated art. No fake browser bar or domain. Four chapter indicators, first selected.
- iPhone stacked text and calendar; laptop editorial split (text left, calendar/stationery right). Calendar decorative but accessible text date; no interactive dates necessary.

### 02 — Through My Eyes (protected)

- Heading, brief intro, 1–3 approved photographs/illustrations in Polaroid frames, note with 3–4 genuine observations about Vân Anh. Owner supplies final statements. Use neutral illustration fixtures until approval; no implied memories from AI imagery. Prefer live HTML handwritten accents; body readable. Tape, dried flowers, torn paper and slight rotations; avoid overlaps with text/controls.
- Mobile: stack collage then note; desktop: editorial spread with photo group and note, title may occupy side column if width allows. Include previous and “Còn nữa nè ♡” or equivalent next button (copy proposed). No 2/6 indicator or global website menu from mockups.

### 03 — A Letter From Afar (protected)

- Sealed state: title, short invitation and an interactive native button with closed envelope art / accessible label “Mở lá thư nhé ♡”. Opening reveals an independent readable HTML letter. Never bake personal text into image. Closed/open assets are flattened renders with different proportions; use stable stage and contained crossfade/scale, not a false physical flap stretch. For true flap animation use additional CSS/SVG layers only if visual quality warrants it.
- Open state: display approved letter, date/signature if supplied, preserved paragraphs, scroll naturally for long letters; show next CTA after letter, not on top of copy. No fixed read timer. Previous available. Desktop can use a title side column plus readable centered letter; 560–660px reading width guideline; mobile single column, body >=16px. Closed/open state retained if returning from chapter 04 in same session.

### 04 — Until I See You (protected)

- Midnight navy, moonlit window, candlelight, envelope and warm ivory text; heading, short ending, birthday wish and user-operated voice player. Keep at final screen; previous optional as specified above (provided by default). Voice replay available without leaving. No extra final chapter or fabricated progress indicator. Use four dots with fourth selected.
- Mobile use existing portrait midnight scene and a contrast overlay. Desktop use distinct composition with visual scene on one side, content on the other; match desktop mockup (scene left, content right preferred). Do not stretch portrait asset. A clean 16:10 landscape background can be generated later if visual QA shows crop/gradient inadequate; no such standalone asset currently supplied. Do not use full desktop mockup as background.
- If real voice not available, omit player in production or present an honest non-playable placeholder in development only. Actual duration from media metadata, not mockup 1:12. Voice target 10–15 sec, adjustable by owner. Text can be reread indefinitely until auth expiry; reauth possible.

## 5. Content model and owner workflow

Define a validated private content manifest; use stable keys and plain text, not raw untrusted HTML. Render text using textContent/framework escaping. Treat paragraphs as arrays; allow absent optional audio/images without broken controls. Example with synthetic placeholders (not final copy):

```json
{
  "schemaVersion": 1,
  "birthday": {"date":"2026-12-25","heading":"A Special Day","greeting":["[OWNER_GREETING]"],"cta":"Bắt đầu nhé ♡"},
  "appreciation": {"heading":"Through My Eyes","intro":"[OWNER_INTRO]","observations":["[OWNER_OBSERVATION_1]"],"photos":[{"id":"photo-01","alt":"[OWNER_ALT]","caption":"[OWNER_CAPTION]","kind":"photo"}]},
  "letter": {"heading":"A Letter From Afar","salutation":"[OWNER_SALUTATION]","paragraphs":["[OWNER_LETTER]"],"signature":"[OWNER_SIGNATURE]"},
  "ending": {"heading":"Until I See You","paragraphs":["[OWNER_CLOSING]"],"voiceId":null},
  "music": {"mediaId":null}
}
```

Media IDs map to an allowlisted server-side private store; never arbitrary paths. Optional approved AI artwork can use generic public assets if not revealing anything private. A real photo should include owner-approved alt text and focal point if needed. Final private content (Vietnamese messages, real photos, audio) comes from Hưng later. No placeholders in production unless explicitly approved; release fails if required fields remain placeholders. Use approved content only, remove photo EXIF metadata (including GPS), optimize photos/audio. No third-party trackers or embedded music services; music must be owned/licensed/authorized for web hosting. Preserve raw content in a private local backup. Changes should only require updating content files and redeploying, not component edits. No admin editor necessary.

## 6. Security and API contract (implementation baseline)

Threat model: florist or anyone with QR/link should only see public gate; also protect against direct media requests, casual inspection of source and online PIN guessing. Not a proof of identity or DRM; anyone given valid PIN can access and save content. Owner sends PIN separately via private message, never QR, flower card, source or screenshot. PIN generated using cryptographically secure random generator, 000000–999999. Do not derive from date. Keep PIN verifier secret server-side (e.g., keyed HMAC over PIN with independent secret, constant-time comparison); never a plain SHA hash in public code. Separate signing key. Rotate credentials on suspected disclosure; no secret logging. HTTPS only.

| Endpoint (illustrative) | Contract |
|---|---|
| `GET /` | Public shell with no protected content; neutral preview. |
| `POST /api/unlock` | JSON `{ "pin": "six digits" }`, validates shape, rate-limits and verifies server-side. 200 returns short-lived signed opaque-to-UI bearer token or equivalent; 400 malformed; 401 invalid; 429 rate limited with retry info; 503 temporary unavailable. Never echo PIN. |
| `GET /api/content` | Requires valid current authorization; returns private manifest, no-store. 401 on missing/expired/invalid token. |
| `GET /api/media/:id` | Requires authorization for EVERY request including HEAD/range if supported. Allowlisted IDs; private media bytes, correct MIME and no-store. No public fallback or redirection to public media. 404 unknown ID after auth. |

Recommended auth mechanism: short-lived signed bearer token held solely in JS memory, sent in Authorization header for content and media; use established library or platform crypto, verify signature, audience/purpose, expiry and current credential version. Do not store in localStorage, sessionStorage, cookies, URL, IndexedDB, or service worker. Fetch authenticated media as blobs and use object URLs for images/audio; revoke on lock/disposal. Audio files are short enough for full fetch; no need for complex streaming. Expiry default 60 minutes absolute (proposed), no persistent refresh token. On expiry/401 reset and show friendly re-entry message. New tab or reload always requires PIN. A memory-only token may be valid on server until expiration; client lock cannot revoke a copied token unless server-side revocation added. Credential version change must invalidate old tokens. No implicit promise of immediate revocation. Alternative session architecture allowed only if it passes fresh-open tests, including browser restore. Never rely solely on session cookies as browsers can restore them.

Rate limiting: proposed starting policy 5 failed attempts per client IP in 5 minutes, enforced across instances using durable/atomic provider state (not JS memory); count concurrent attempts safely, apply TTL and bound key storage. Add independent site-wide abuse protection/challenge or distributed attempt ceiling with bounded cooldown (avoid permanent global lockout; document availability trade-off). Return 429 with Retry-After; fail closed when protection unavailable. Use provider-trusted IP metadata; avoid raw IP retention beyond necessary abuse-control TTL, never collect fingerprints. A six-digit PIN has only one million possibilities: per-IP limits alone are insufficient against distributed attacks. Validate provider behavior and abuse thresholds before release. Don't expose actual PIN even to automated screenshots. Use separate dev/test PIN, server-side, never deploy test bypass. Restrict request size, method, content type; no broad CORS; same origin. Private responses `Cache-Control: private, no-store`; do not cache them via CDN or Cache API. Public assets may be cached. Use CSP (including permitted blob image/media sources), frame-ancestors none, Referrer-Policy no-referrer, nosniff, and noindex/nofollow as applicable. Noindex is not security. Disable third-party analytics. Prevent alternate paths/preview URLs/encoded traversal from serving private files; test directly in clean browser without credentials. Do not deploy internal content or docs in public build. Use neutral Open Graph title and generic image/no personal content.

## 7. Hosting and long-term operation

Prefer a zero-cost static frontend + serverless worker. Candidate: Cloudflare Workers Free with Static Assets, same-origin APIs and private media stored in a binding-only private store (or separately gated assets with worker-first routes, all aliases secured). Prefer private files outside any publicly served static directory. Check free-tier support and quotas for selected rate-limiting/storage mechanism before implementation; durable state is a separate decision. If using protected assets in a static binding, explicitly configure worker-first for every protected route, disable fallback bypass and test unauthenticated direct URLs. Free tier quota exhaustion must deny, not serve private assets. No public object bucket; no paid custom domain by default. Provider-generated HTTPS subdomain is acceptable once verified. The hosting plan is not yet chosen, no production URL exists, no account configured. Do not promise free hosting forever; terms/limits can change. Backup private content and source locally, retain provider config and restore instructions, and keep QR URL stable. Verify final endpoint and access in Vietnam/recipient network before printing. If free secure solution is infeasible, report trade-offs to owner instead of silently downgrading protection or enabling paid resources.

Provider documentation checked 2026-12-08:
- https://developers.cloudflare.com/workers/static-assets/binding/
- https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/
- https://developers.cloudflare.com/workers/platform/limits/
- https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/ (provider limiter semantics must be verified; not a substitute for global atomic protection)

## 8. Responsive and visual requirements

Read RESPONSIVE_SPEC v1.1 in full. P0 iPhone 16 Safari 393×852 CSS px (reference, not fixed viewport) and laptop 1440×900 Chrome/Safari. P1 1366×768, 1512×982, 375×667, 430×932; support intermediate widths. Mobile single-column, desktop deliberately composed; no phone-frame enlarged for desktop. Use min-height:100svh with fallback, safe-area padding, normal vertical overflow, no horizontal overflow. Native keyboard form remains reachable, allow zoom. Touch targets >=44×44px, visible keyboard focus. Decorative layers are pointer-events:none and aria-hidden/empty alt. No content clipped by safe area, ornaments, keyboard, or fixed footer. Long Vietnamese text wraps, line-height ~1.6, no artificial truncation. Colors: ivory #F2E5D2, burgundy #702C35, espresso #49362C, gold #B49A7C, dusty rose #A9837C, midnight #1C232D. Preferred fonts Cormorant Garamond, Lora, Dancing Script (accents only), Be Vietnam Pro; verify Vietnamese glyphs/contrast and licenses; fonts not currently supplied. Keep rich material texture/lighting, avoid generic dashboard UI. Use optimized WebP assets; photo frames and controls live HTML/CSS. Do not copy dates, dots, browser chrome or placeholder text from mockups.

## 9. Motion and sound baseline (detailed specs later)

- Page transition ~350–600ms opacity + subtle 8–16px translation; avoid black flashes or input blocking. One transition at a time, deterministic state if rapidly pressed. Envelope reveal ~500–850ms; note/photo stagger ~80–120ms with a short total. No infinite heavy animation; subtle film grain/light, small decoration transforms. Do not fake separate movement of baked candle/moon; avoid motion causing layout shift. Reduced motion removes nonessential motion and shows content immediately. No scroll-jacking, no forced reading time. Detailed motion values are starting recommendations, not yet final motion spec.
- Single shared music controller across chapters, not remounting player on transition. Arm playback on deliberate unlock submission (browser gesture), but do not play/reveal protected music before auth; async verification or fetch may lose transient activation, particularly iOS Safari. Attempt play after successful unlock; catch rejected play promise and show clear optional “Bật nhạc” control. Never force or fake playback. No loud audio on gate. Persistent visible music toggle post-unlock with accessible label and honest state. Suggested initial music volume ~0.2 where browser supports it, use pre-normalized track as fallback (iOS volume restrictions). If voice starts, pause background music (recommended vs unreliable volume ducking on iOS), resume only if user intended music on and platform allows; do not override mute. Voice user-triggered only, replay/pause/seek where supported, real metadata. Stop music and voice on lock/expiry, leaving voice chapter pauses voice, no overlapping audio. Music/voice missing or playback errors never block story. No actual tracks yet selected. Detailed sound design and assets pending.

## 10. Performance and accessibility

- Optimize initial public load: proposed <=600 KiB transfer excluding fonts if possible; measure and document actuals, target first usable gate quickly on mobile. Existing optimized pack ~2.4 MB total; load only required assets, lazy load later chapters after auth. Never fetch private assets before authorization. Do not ship original PNGs or full mockups. Reserve sizes/aspect ratios, use image decode/preload selectively after auth. Use CSS transform/opacity for animation. Avoid unnecessary packages; no external trackers or remote scripts except approved essential dependencies. Test slow connection and offline recovery (no offline private cache). Performance budgets are targets, not claims already achieved.
- Semantic headings/buttons/forms, meaningful alt, clear error live regions, focus management on chapter changes, keyboard navigation, WCAG AA contrast, reduced motion, zoom to 200%, no hover-only controls. Text remains readable on night scene via overlay; keep body upright for long prose. Test VoiceOver basics on iPhone when possible.

## 11. Implementation sequence and acceptance criteria

1. Verify local asset paths + all ten mockups; initialize minimal stack and safe public shell; build responsive visual components with synthetic fixtures only.
2. Build gate server verification, rate limiting and protected API early; test direct access before adding actual content. Local mock mode only with explicit dev flag and synthetic content; production fails closed and never ships bypass.
3. Build four chapters and state/navigation; responsive compare with mobile/desktop references. Add motion/audio controller and fallback behavior.
4. Visual review with owner; create landscape night background only if needed. Refine typography, texture, decorative layering, spacing, mobile keyboard and desktop composition.
5. Integrate approved private content, photos, voice and licensed music. Verify privacy and remove fixtures. Run full test matrix.
6. Deploy to approved free hosting, configure PIN/key outside source, test real URL on clean device and real iPhone. Only then generate QR and test printed code before sending to florist. Deliver backup/restore instructions.

| ID | Definition of done |
|---|---|
| AC01 | Five screens and both letter states at P0 dimensions; mobile and desktop match art direction, no scaled screenshot UI. Capture >=12 base screenshots plus gate error/keyboard and voice states. |
| AC02 | No private text/photos/audio in public build, public metadata or network responses pre-auth; clean browser direct URL tests include assets, aliases, HEAD and preview routes. |
| AC03 | Six-digit random PIN supports leading zero, paste, keyboard, invalid/empty handling, 429, network failure; rate limits tested concurrently and across instances; auth fails closed. |
| AC04 | New tab, refresh, close/reopen, browser history/BFCache restoration require PIN; same unlocked document can navigate and resize without reset. Expired token denies server access. |
| AC05 | Exactly four protected chapters, button transitions, proper prior navigation, 03 sealed/open state; no extra gallery/menu or fake URL; calendar Friday 25 Dec 2026. |
| AC06 | Final screen stays and voice can replay; no mandatory restart or next chapter. |
| AC07 | Background music attempts after unlock, toggle works, blocked autoplay has manual fallback, voice playback does not overlap music, mute preference respected. |
| AC08 | All target widths, keyboard open, Safari toolbar changes, zoom and long letter: no horizontal scroll, clipped copy, inaccessible controls, or overlapping decor. |
| AC09 | Reduced motion, focus, contrast, labels, missing optional media and slow network handled. |
| AC10 | Owner approves actual copy/images/audio, no fictional memories, placeholder content or unlicensed music in production. |
| AC11 | Free plan verified, no unexpected paid resources, private backup and stable HTTPS URL confirmed; actual QR scans work before florist prints card. |
| AC12 | No secrets in repository, logs, client code, screenshots, URLs; test credentials not deployed; rotate PIN/key documented. |

Testing evidence: record actual device/browser, viewport, scenario, screenshot, deviation/fix. Desktop emulation not a substitute for actual iPhone Safari. QA artifacts stay private. No acceptance criterion is claimed passed yet.

## 12. Open items and change management

Owner later provides 2–3 selected photos, approved AI illustration choices, genuine observations, final birthday letter, ending copy, actual voice, music preference/rights and final random PIN via secure configuration (not chat/docs). Confirm if owner wants recipient name publicly visible; default neutral. Technical choices still open: exact stack, provider/rate-limit store, final domain/subdomain, expiry policy if owner prefers different duration, desktop landscape background need. The proposed 60-minute memory session, refresh-as-new-open interpretation, discreet manual lock action and neutral gate name policy are implementation defaults, not previously explicit product choices. Document any divergence before deploying; do not silently weaken protection or change the aesthetic. Detailed MOTION_SPEC, SOUND_SPEC and consolidated Codex handoff package are separate subsequent tasks. No code, live site, security test or hosting configuration has been created by this document.
