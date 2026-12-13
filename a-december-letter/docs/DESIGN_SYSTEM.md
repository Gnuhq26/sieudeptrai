# A December Letter — Design System v1.0

## Creative direction

A short, mobile-first birthday experience for Vân Anh on 25 December 2026. Romantic & intimate, personal & nostalgic; primarily vintage editorial with analog scrapbook accents and a cinematic night ending. The goal is to make her smile, feel appreciated and feel secure in Hưng's affection. Keep the birthday and the recipient at the center, not relationship conflict or grand promises. This is an implementation reference derived from the agreed concept and mockups; exact copy and image placement remain open for refinement.

**Development philosophy:** visual quality and emotional experience outrank framework choice. HTML, CSS and JavaScript alone are welcome; use additional libraries only when beneficial. Do not recreate mockups as flattened screenshot UI. Build readable, responsive and interactive content with real HTML.

## Color tokens

```css
:root {
  --ivory: #F2E5D2;
  --burgundy: #702C35;
  --espresso: #49362C;
  --antique-gold: #B49A7C;
  --dusty-rose: #A9837C;
  --midnight: #1C232D;
  --paper-light: #FFF9EE;
  --night-text: #F2E5D2;
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 24px;
  --space-6: 32px;
  --space-7: 48px;
}
```

First six colors are the established palette; paper-light and night-text are additional implementation tokens. Use espresso on ivory for body copy; burgundy for headings and primary buttons. Antique gold and dusty rose are accents, not low-contrast small text. On the night scene use light ivory, with a dark overlay tuned to readability. Target WCAG AA contrast for text and controls.

## Typography

| Role | Preferred family | Fallback | Suggested sizing |
|---|---|---|---|
| Display / headings | Cormorant Garamond | Georgia, serif | 38–56 px, fluid; line height 1.0–1.15 |
| Body / letter | Lora | Georgia, serif | 16–18 px; line height 1.55–1.7 |
| Handwritten accents | Dancing Script | cursive | 22–30 px; use sparingly |
| UI / navigation | Be Vietnam Pro | system-ui, sans-serif | 13–16 px |

Font sizes are implementation starting points, not hard requirements. Verify Vietnamese diacritics, including uppercase VÂN ANH, with actual browser-loaded font subsets; avoid synthetic missing glyphs. Font files are not included in this package. Use suitable licensed fonts; use fallbacks until fonts load. Avoid italic body text for long passages.

## Layout and UI

- Mobile-first design around a 390 px reference width. Test 320, 360, 390, 430 px and desktop. Center a bounded narrative panel on large screens (roughly 520–600 px); allow visual backgrounds to fill the viewport.
- Use `min-height: 100svh` with overflow when content exceeds viewport; respect safe-area insets. Do not clip the letter or controls to fit an arbitrary height. No horizontal scrolling.
- Set comfortable side padding (20–24 px, adapt for small screens). Use layered paper surfaces, restrained shadows and botanical accents. Decorations must not obscure text or buttons.
- Consistent four-step navigation, 01/04–04/04 or four dots. Use one clear primary action per chapter, optional previous button after chapter 1 and replay on chapter 4. At least 44x44 CSS px for main touch targets. Keep keyboard focus visible and navigation accessible.
- Buttons: burgundy fill, ivory label; subtle antique-gold or ivory border; rounded or vintage double outline. Use readable text instead of ornamental icons alone.
- Use photographs only where approved; placeholder images in mockups are not final memories. Do not deploy sensitive photos or private text without a suitable privacy decision; an unlisted URL is not authentication.

## Chapter sequence

| Chapter | Experience | Visual components | Approximate duration |
|---|---|---|---|
| 01 — A Special Day | Birthday welcome, then tap start | Paper panel over velvet, lilies, small calendar rendered in HTML (Friday 25 Dec 2026), bow | 10–15s |
| 02 — Through My Eyes | A few genuine things Hưng admires | Polaroid HTML frames, tape, pressed flowers, torn note paper | 20–30s |
| 03 — A Letter From Afar | Tap seal/envelope, read personal birthday letter | Closed/open envelope assets, separate live HTML letter | 40–50s |
| 04 — Until I See You | Closing message, optional playback of Hưng's voice, replay | Midnight background, overlay, audio controls | 15–25s plus user-controlled playback |

Total intended reading experience about 1–2 minutes; no timed forced transitions. User controls pacing. The text in mockups is placeholder, not approved final copy. Keep wording natural and affectionate; do not assume permission to use the word “yêu” in direct address, given the couple's existing preference.

## Motion and audio

- Page transitions: soft opacity and small translation, ~350–600 ms. Envelope: state crossfade/scale, ~500–850 ms. Optional stagger for note and photo appearance. These are recommended timings, not measured user requirements.
- Minimal motion: avoid constant heavy effects. Support `prefers-reduced-motion`; reveal content immediately with reduced motion. Do not lock interaction behind animation completion unnecessarily.
- Music optional and user-triggered, no autoplay dependency; play/pause control should communicate state. Pause or duck music during voice playback. Use actual audio metadata/duration. The final voice target is 10–15 seconds, to be provided by Hưng. Music should be owned, licensed, or otherwise authorized.

## Visual QA checklist

- Compare to each supplied mockup for composition, hierarchy, color and atmosphere, not incorrect mockup details.
- Confirm four chapters and correct calendar; no fake URL, phone bezel or status bars.
- Verify text is live HTML, legible at small widths and no decorations overlap it.
- Check transparency against both backgrounds and verify image aspect ratios.
- Test envelope interaction, navigation back/forward, replay, keyboard focus, reduced motion, and audio in iOS Safari and Android Chrome.
- Verify fast first paint on mobile, only optimized assets deployed, and content can be accessed without unintended exposure.
- Before printing a real QR, test final public/private access arrangement and scan the code on multiple phones.
