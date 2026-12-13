# A December Letter — Sound Design Specification v1.0

**Date:** 2026-12-08 | **Phase:** 10 | **Status:** Implementation-ready behavioral specification; actual media, license checks and device tests pending.

## 1. Authority and emotional goal

Companion to MOTION_SPEC.md v1.0, TECHNICAL_SPEC.md v1.0 and RESPONSIVE_SPEC.md v1.1. Technical Specification controls authorization, fresh-open session and private content. Owner decisions: background music attempts to start after successful unlock, can be switched off; final chapter stays available for rereading and voice replay. Voice and music will be provided later. No source audio has been supplied or created in this phase. No assumption about a shared favorite song. No fake audio, duration, or AI imitation of Hưng's voice.

Sound should be intimate, warm and understated. Voice is the main emotional event, not a musical performance. Website remains fully understandable without any sound. All timings and mix targets below are proposed implementation starting points, not measured results. Respect browser autoplay and system volume controls.

## 2. Sound palette and cue sheet

| Layer | Character | Scope / priority |
|---|---|---|
| Background music (BGM) | soft instrumental piano/acoustic, slow, restrained, no abrupt peaks or distracting vocals | One shared track across 01–04; optional, P0 controller |
| Sound effects (SFX) | paper, cloth, gentle seal/letter texture | Optional P2 accents; omit if unavailable, distracting, or unlicensed |
| Personal voice | real short recording from owner | Chapter 04, user-initiated only; P0 playback when supplied |

| Screen / event | Audio behavior |
|---|---|
| 00 locked / typing / invalid / rate limit / pending | Silence; no beep, no error sting, no private media request. |
| 00 verified successfully | Attempt BGM only after auth, when protected audio available; failure reveals optional Bật nhạc control. No delay to story. |
| 01 calendar heart | BGM continues; optional very faint pencil stroke if licensed and enabled, otherwise silence beyond BGM. |
| 02 photo settle | BGM continues; no individual sound per image by default. |
| 03 user opens envelope | BGM continues; optional one soft paper rustle at ~150–350ms after open action; no effect on revisit/reduced motion by default. |
| 04 enters | BGM continues; player available but voice never autoplays. |
| 04 user starts voice | Pause BGM before actual voice playback, suppress SFX. |
| 04 voice ends or user pauses | Resume BGM only if previous music intent is ON and allowed; manual voice replay pauses BGM again. |
| Leaving 04 via Previous | Pause voice; preserve position during current session; resume music only if intended. |
| 04 remains | No automatic navigation, voice replay allowed, BGM can loop if intended. |
| Lock, expiry, reauth, navigation-away restoration | Stop all audio, discard private media and state. |

No chapter-specific music restart, no audio tied to exact wall-clock story progression, no forced listen. SFX never required for meaning; optional sound effects can be disabled or left out of v1 entirely.

## 3. Media contract and owner workflow

Use existing private content schema (Technical Spec section 5): `music.mediaId`, `ending.voiceId` nullable; optional `soundEffects` mapping is an additive schema extension only if implemented, with owner review. All personal recordings and music served via authorized media IDs (not arbitrary file paths); generic licensed sound effects may be public only if not private and not fetched/played before unlock. Prefer keeping all audio in protected store for consistency. Local authoring paths illustrative:

```text
private-content/                  # gitignored; never copied to public output
  content.json
  audio/
    background-music.mp3
    voice-message.mp3
    paper-open.mp3                # optional, not yet supplied
```

Keep original media backups locally, private. Use lossily compressed web derivatives only after listening QA. Maintain a local manifest of source, creator, license/permission, allowed uses, attribution text, original hash and web derivative. Verify the right to host and stream music via a website; personal use or subscription access alone does not establish that right. Do not rip Spotify/YouTube, embed third-party trackers or use copyrighted tracks without authorization. Avoid external audio URLs that disclose visits. Prefer owner-made or appropriately licensed tracks; add required attribution discreetly in protected site or as license requires. No claim that any actual music is cleared yet.

### Preparation targets (when files are available)

| Asset | Suggested delivery | Preparation |
|---|---|---|
| BGM | MP3 stereo, 44.1 or 48kHz, 96–128kbps; ~1–2 minutes or clean loop | Choose a soft section, no abrupt cuts, smooth loop if needed; avoid loud peaks. Approx 0.7–1.9MB depending length/bitrate. |
| Voice | MP3 mono 44.1 or 48kHz, 64–96kbps; target 10–15s, owner can choose longer | Trim excess silence, gentle noise reduction only if needed, preserve natural tone; do not synthesize/alter identity. Approx 80–180KB for 10–15s. |
| SFX | MP3 mono or AAC supported by tested browsers; ~0.2–1s | Gentle attack/decay, no startling sound; tiny files. |

MP3 is a proposed simple common format; verify MIME, decode and actual browser support in tests. Avoid shipping lossless masters to client. Duration labels use actual `loadedmetadata`/`durationchange` or verified decoded metadata, never the mockup's 1:12. Optional waveform from actual file offline; if absent use simple progress bar, no fabricated amplitude animation. Missing media IDs hide controls or show honest development-only disabled placeholders. Production requires owner-approved required content; absence of optional audio must not break the story.

### Mixing guidelines

Prefer offline level adjustment because browser/device software volume behavior varies (especially iOS). Suggested initial mastering: voice around -18 to -16 LUFS integrated where meaningful for short speech, true peak <= -1 dBTP; BGM around -26 to -24 LUFS with gentle dynamics; SFX conservative and below speech. These are approximate listening targets, not compliance standards; short clip measurements may be unstable. Check with phone speaker and headphones at moderate system volume; avoid over-compression, clipping and excessive loudness. If mastering BGM to low level, begin HTML media volume at 1 (respect device volume); do not blindly also apply 0.2 and make it inaudible. If using an unattenuated track as temporary fixture, use volume around .2 only where supported, then replace with properly mastered file. Use a fade-in/out embedded in the asset or supported gain path if practical; pause is acceptable where gain control unreliable. Never alter system volume or force playback.

## 4. Shared audio architecture

One shared AudioController per authorized document, persistent across chapter mounts. Prefer two reusable HTMLAudioElements (BGM and voice); optional third short SFX element or approved Web Audio path only if justified. No third-party music SDK necessary. Use authorized fetch -> Blob -> object URL, same-origin, Authorization header, no-store, as required by technical spec. Never pass bearer in URL or use public media fallback. Do not add media sources/preload links before verification. Do not put private data in Service Worker, Cache API, localStorage or sessionStorage. Use explicit cleanup and AbortController to cancel pending loads, revoke object URLs, remove listeners. Token expiry/401 must lock and stop playback even when files already loaded. Browser/OS retention outside app control is not promised to be erased.

Suggested state (not mandatory framework):

```text
musicIntent: on | off                     # default on after unlock, current session only
musicStatus: unavailable | idle | loading | playing | paused | blocked | error
voiceStatus: unavailable | idle | loading | playing | paused | ended | blocked | error
voicePosition: number
voiceDuration: number | null
suppression: none | voice | hidden | locked
sessionGeneration: integer               # invalidates stale promises/events
musicResumePending: boolean
```

Music intent is independent of actual playback. A blocked autoplay is not "playing". Control reflects actual media events (`playing`, `pause`, `ended`, `error`, `waiting`) and pending promises; on rejection provide retry from user gesture. Prevent duplicate `play()`/fetch requests and out-of-order transitions with serialized actions or generation tokens. Reuse BGM instance/object URL across screens; loop only if owner-approved track and clean loop. Never reset currentTime at chapter switch. Voice position preserved on pause or leaving 04 in current unlocked document; if ended, replay starts at 0. No persistent settings or state across fresh open by default (owner explicitly chose PIN every opening; music attempts again after new unlock).

## 5. Autoplay, iPhone Safari and fallback

The unlock submit is a user gesture, but async verification/media fetch may outlive transient user activation. Never request private audio or play anything before success just to satisfy autoplay. Do not attempt autoplay bypasses. After authorized unlock, load BGM and call `play()` once; catch rejected promise and keep story moving. If blocked, offer a visible "Bật nhạc ♡" button or persistent music icon with clear label. When user taps, call `play()` directly if source ready; if still loading, show loading and allow another explicit tap if needed. No automatic retry loop, no muted-then-unmute trick, no hidden autoplay or aggressive popup. If no BGM configured, omit its toggle. Voice playback always directly initiated by user gesture; similarly allow retry after load if activation expired. No forced AudioContext or sound unlock before authentication.

```js
// Illustrative: authorization/media fetching and generation checks live outside this function.
async function tryMusicPlay(audio, isCurrent, report) {
  try {
    await audio.play();
    if (!isCurrent()) return; // controller cancels stale playback on lock or intent change
    report('playing');
  } catch (err) {
    if (!isCurrent()) return;
    report(err?.name === 'NotAllowedError' ? 'blocked' : 'error');
  }
}
```

Actual controller must pause/release stale media elements on cleanup, not merely ignore state callbacks. If old and new playback share an element, avoid stale callbacks pausing a newer valid action; serialize requests and use distinct elements per session. Listen to media events for truth. This is not complete production code.

## 6. Priority, pause/resume and interruptions

Voice > optional SFX > music. Music and voice never intentionally overlap. Pause music before starting voice, cancel pending BGM play, set suppression=voice, then attempt voice. If voice fails, release suppression and restore music only if intent ON and policy permits; show friendly retry. If voice pauses, ends or leaves chapter, release suppression and conditionally resume. If voice is seeking/buffering while active, continue suppressing music. If user turns music off while voice active, do not resume. If user turns music on during voice, record intent; music stays silent until voice stops. The global music toggle affects BGM and optional SFX as a general ambience preference; explicit voice play remains independent so user may listen even with music off. This is a phase-10 design default, not previously specified. Use separate accessible labels so the distinction is clear.

| Event | Music intent | Actual result |
|---|---|---|
| Unlock, media available | ON | Attempt play; blocked → manual control |
| Music toggle off | OFF | Pause BGM, suppress/cancel SFX, no later auto-resume |
| Music toggle on, voice idle | ON | Attempt play from previous position, user gesture |
| Voice play requested | unchanged | Pause BGM and SFX; play voice after auth/source readiness |
| Voice paused/ended | unchanged | If ON, attempt resume; blocked → manual toggle; if OFF stay silent |
| Voice error | unchanged | Show retry; BGM may resume if ON |
| Page hidden / OS interruption | unchanged | Pause both (proposed privacy/UX default), no surprise voice replay |
| Page visible, session valid | unchanged | Voice remains paused; BGM may attempt resume if ON and was active before hiding; if blocked wait for tap |
| Page visible, expired/restored navigation | cleared | Lock and cleanup, no sound |
| Resize/rotate | unchanged | No playback change, no remount |
| Lock/expiry/401 | cleared | Stop both, reset position, release media URLs, cancel requests |

Respect actual OS interruptions/headphone disconnection as observed by media events; don't fight platform pause. If reliable resume eligibility is unclear, prefer manual resume. No background playback requirement. Never restart voice automatically after interruption. If user explicitly pauses BGM via music control, do not infer intent ON from stale events. Use `visibilitychange` and technical spec page lifecycle/BFCache rules; pagehide handling must not expose private content or cause stale play.

## 7. Audio interface and responsive behavior

### Global BGM control (01–04)

Discreet icon/button within chapter header or safe fixed position only if it does not obscure content. Visible from the moment playback can be attempted; label states `Tắt nhạc`, `Bật nhạc`, `Đang tải nhạc`, `Thử bật lại nhạc` as appropriate. `aria-pressed` if using a toggle (make label/pressed semantics consistent); visible focus, >=44×44 CSS px, no hover dependence. Do not show equalizer motion if media paused; reduced motion uses static icon. If music intent ON but suppressed by voice, distinguish this with accessible status or small label, e.g. “Nhạc nền tạm dừng khi nghe lời nhắn”. No fake playing indicator. No audio on gate, no control until unlocked.

### Chapter 04 voice player

- Ivory play/pause button, real progress bar/range, elapsed and total duration, label such as “Một chút tâm sự gửi em…” (copy placeholder). Use accessible native button/range or native audio fallback. Play/pause/seek/replay with keyboard, touch and screen reader; seek only after valid metadata. Format mm:ss; unknown duration shows neutral placeholder, not 1:12. Disable seek while unavailable; announce load/error once, not every timeupdate.
- Mobile: player width 100% of bounded panel, wrap timing beneath if narrow, controls >=44×44, preserve safe areas; no forced audio controls overlay. On laptop: content side of midnight composition, max player width ~480–560px, avoid placing text over bright moon/candle. Use same controller and DOM state across widths; no reinitialization on viewport change. Keep readable contrast and focus. Voice can be replayed without leaving final screen; no automatic restart of journey.
- Optional waveform cosmetic only; if used derive from actual clip or label as decorative static pattern, not actual waveform unless calculated. No costly real-time analyzer required. Progress changes only with media playback/seek. For reduced motion use static waveform/progress; no oscillating bars.
- Include written closing message or optional approved transcript (owner supplies); no critical information accessible only in audio. If voice missing, omit player in production, preserve written close. Avoid placeholders that imply actual voice exists.

## 8. Synchronization with Motion Design

Animation and audio do not block one another. BGM attempted at successful unlock when available (may begin during 00→01 transition); never wait for sound to advance. Paper-open SFX optional at trigger +150–350ms only when allowed and loaded; skip if late (do not play delayed SFX on another chapter). No forced music beat alignment. Fade optional gain ramp ~200–500ms only where tested; prioritize immediate pause before voice over elaborate crossfade. Voice play updates state independently of chapter animation. Reduce motion does not imply mute, but suppress optional decorative SFX by default on reduced-motion reveal; user sound preference still governs BGM/voice. No audio generated here.

## 9. Performance, privacy and failure handling

- Gate loads no audio. After auth, prioritize text/layout and only needed media. Fetch BGM if configured; defer voice until 04 or near 04 after auth if it does not compete with first chapter. Blob fetch is fine for short media; avoid unnecessarily loading originals or long tracks. Use correct MIME, no-store, size validation, private API per request. No external tracking, analytics or embedded players. Keep private text/media from public bundle, logs, previews and URLs.
- Fetch/decoder errors: visible gentle state, optional retry, story unaffected. Wrong PIN and lock silence. Abort on lock/expiry; ensure object URL revocation and media `pause`, remove src, `load` as appropriate to release resources. On BFCache restoration verify technical spec fresh-open rules before rendering or playing anything.
- Use `preload=none` where no media yet; metadata load only after auth. Do not run animation loop solely to update time label; timeupdate / actual play events sufficient, use lightweight RAF only while visible and playing if needed for progress smoothness. No assumed playback before play promise success. Network/CPU budget targets are not benchmarks.
- Check audio license and ownership before deployment. Store masters, license evidence and private content backup securely for long-term keepsake. Free hosting quotas to be verified in separate hosting task; do not guarantee unlimited storage/egress.

## 10. Acceptance criteria and device QA (not run yet)

| ID | Test / expected result |
|---|---|
| S01 | Locked/invalid/rate-limited/offline gate is silent, no protected media fetched or publicly reachable. |
| S02 | Correct PIN attempts BGM once after auth; both allowed and blocked autoplay paths tested; manual play works when browser allows. |
| S03 | Chapter 01→02→03→04→03 preserves BGM time/intent; no duplicate elements/playbacks, no forced navigation. |
| S04 | Music off stays off through transitions, voice play/stop, resize; no automatic resume against preference. |
| S05 | Voice user-triggered, music paused first, no overlap; voice pause/end/error/leave handles conditional resume correctly. |
| S06 | Actual metadata duration, seek, pause and replay verified; ended replay from start; no fake 1:12/waveform. |
| S07 | Rapid toggles and overlapping play/load requests do not produce stale playback, duplicate fetch or stuck loading state. |
| S08 | Lock, expiry, refresh/new tab, BFCache restore, slow media request race: all sound stopped, auth required, private URLs released. |
| S09 | Real iPhone 16 Safari + laptop Chrome/Safari (where available), toolbar/keyboard, rotation, zoom, phone speaker/headphones, actual interruption tests. |
| S10 | Missing or corrupt optional audio: story complete, no broken playable control; authorized media 401 fails closed. |
| S11 | Background/foreground, OS interruption: voice never auto-resumes; BGM resumes only per policy; manual fallback works. |
| S12 | Approved media sounds natural, voice intelligible, no clipping or startling peaks; licenses documented, owner signs off. |
| S13 | Keyboard and screen reader controls accessible, status honest, reduced-motion static playback indicators, text alternative available. |

Record device/browser version, viewport, audio state transitions, network failures and fixes. Use synthetic or authorized fixtures only; no actual PIN or private screenshots in public QA. Browser emulation does not substitute for a real iPhone audio test.

## 11. Pending owner inputs and decisions

- Final BGM choice/file, rights and attribution; voice recording and optional transcript; optional paper sound effect if wanted.
- Confirm preferred loudness after listening on real devices; voice length is flexible.
- Proposed defaults: pause music/voice when document hidden, no automatic voice resume; music toggle also disables optional SFX; optional SFX omitted until licensed; no fake media placeholders in production. These may be refined by owner after prototype review.
- No actual audio files, mixing, code, deployed site or passed QA is claimed by this document.
