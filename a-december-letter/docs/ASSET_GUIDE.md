# A December Letter — Asset Guide v1.0

Birthday gift for Vân Anh · 25 December 2026

This package is framework-independent. It contains 7 byte-for-byte original AI-generated PNGs, 4 original mockup PNGs, and 17 optimized WebP files ready for frontend use. Only `assets/` needs to be copied into the public website directory. Keep `originals/`, `mockups/`, `qa/` and the Markdown documents outside the deployed public folder. No private chat screenshot is included.

## File map

Paths below are relative to `assets/`.

| File | Intended use |
|---|---|
| `backgrounds/paper-texture.webp` | Ivory paper surface, chapters 1–3; use as a background on the paper panel. Not guaranteed seamless: avoid visibly repeated tiling. |
| `backgrounds/burgundy-velvet.webp` | Outer background or borders of chapters 1–3, cropped with CSS. |
| `backgrounds/midnight-scene.webp` | Full-bleed background for chapter 4. Add a dark overlay for legibility. The moon, candle, books and envelope are baked into this scene. |
| `decorations/white-lilies.webp` | Main corner floral cluster, chapters 1 and 3. |
| `decorations/single-lily.webp` | Smaller corner accent. |
| `decorations/bow.webp` | Small burgundy bow near title or divider. |
| `decorations/ribbon.webp` | Curved ribbon, preferably anchored to a lower edge. |
| `decorations/wax-seal.webp` | Individual wax seal, optional overlay or interactive animation prop. |
| `decorations/dried-flowers.webp` | Fine baby's-breath accent for chapter 2 collage. |
| `decorations/pressed-burgundy-flower.webp` | Pressed red flower for scrapbook. |
| `decorations/tape-rose.webp` | Attach a Polaroid/photo or note in chapter 2. |
| `decorations/tape-cream.webp` | Secondary tape accent. |
| `decorations/paper-strip-small.webp` | Small note background or accent. |
| `decorations/paper-strip-long.webp` | Long note label. |
| `decorations/torn-paper.webp` | Irregular scrap behind a short handwritten note. |
| `envelope/envelope-closed.webp` | Closed envelope state in chapter 3; optional miniature in chapter 1. |
| `envelope/envelope-opened.webp` | Open state in chapter 3. The blank letter, seal, lily and ribbon are baked into a single image. |

## Using the files

Copy `assets/` into the project as-is (or `public/assets/` if the build tool serves public files from the root). Paths are case-sensitive. A static HTML page at the project root can use `./assets/` URLs; a CSS file in a subdirectory must resolve paths relative to that CSS file. The following snippet assumes CSS is inline or located at the project root.

```css
.paper-panel {
  background: #f2e5d2 url('./assets/backgrounds/paper-texture.webp') center / cover no-repeat;
}
.chapter-night {
  background: linear-gradient(rgba(15,19,27,.40), rgba(15,19,27,.64)),
    #1c232d url('./assets/backgrounds/midnight-scene.webp') center / cover no-repeat;
}
.decoration {
  position: absolute;
  pointer-events: none;
  user-select: none;
  height: auto;
}
```

Use normal HTML for headings, paragraphs, navigation and audio. Do not use the mockups as whole-screen backgrounds. Decorative images should have empty alt text (`alt=""`), while personal photographs should have appropriate alt text. Preserve aspect ratios; use `object-fit: contain` for envelope and decoration imagery. Crop the backgrounds, not the content. Use CSS transforms on separate decorations for movement. Use native buttons for interactions.

## Envelope animation implementation

The two supplied envelopes are independent flattened renders with different proportions, not an animation-ready set of aligned layers. Use a stable stage and a subtle crossfade/scale between states. Then reveal a separate HTML letter on a paper panel; it can expand/scroll naturally. The text should not be painted onto the opened-envelope image. For a physically accurate flap-opening and letter sliding animation, build an independent CSS/SVG flap, letter and pocket (or request matching individual layers), rather than trying to rotate the baked seal/flap. Do not stretch the two images to identical dimensions. Keep the touch target large and make the state change accessible.

## Performance and preprocessing

- All output dimensions, byte sizes, source mappings, crop rectangles, alpha ranges and SHA-256 digests are in `asset-manifest.json`. Crop rectangles use original pixel coordinates (left, top, right, bottom); each transparent crop has an added 12 px margin per side.
- Backgrounds encoded as WebP quality 93; transparent assets quality 94, alpha quality 100. Color encoding is lossy; original PNGs are preserved byte-for-byte. No upscaling or downscaling was applied, and the source resolution is retained inside crops.
- Four original PNGs had actual RGBA data; the three backgrounds were RGB. For transparent files, the meaningful connected components were identified at alpha >= 16. A 7 px nearest-component halo retained soft edges; pixels with alpha <= 2 and distant isolated noise were removed, and alpha >= 252 normalized to 255. This is conservative cleanup, not manual per-pixel retouching.
- The scrapbook sheet was split into 11 independent items. Very faint or disconnected micro-details can be omitted by segmentation, particularly in dried flowers. The full source sheet remains available for refinement.
- All 14 transparent output WebPs have alpha spanning 0–255. `qa/asset-preview.jpg` shows every asset, with transparent objects composited on ivory and burgundy for visual QA.
- Preload only the first screen's essential background and decorations; load later chapter imagery as needed. Do not bundle original PNGs or mockups into the live website. Further device-specific downsampling is optional after testing.

## Mockups and content caveats

`mockups/` contains the 4 original generated references; chapter 3 is a single side-by-side image of the closed/open states. These are design references, not pixel-perfect or final copy specifications. Known discrepancies: inconsistent pagination (2/6 on chapter 2, 3 dots on chapter 4), incorrect calendar layout on chapter 1, simulated Safari address/status bars, and an illustrative 1:12 voice duration on chapter 4. Use four chapters, the real December 2026 calendar (25 December is Friday), and the actual audio duration. Do not use the sample domain or phone chrome in the live UI. Replace illustrative personal photos and messages with approved real content; none of those files are included here. Music and voice audio are not yet supplied. The QR code is not yet generated and requires a deployed URL.

## Integrity

Original PNGs and mockup PNGs were copied without re-encoding. See `qa/source-checksums.json` for hashes. The optimized assets are intended for real implementation; the originals are the fallback for future revisions. No framework, library, or hosting service is required by this asset package.
