# Asset guide v2.0
`assets/reused/` is byte-for-byte copy of 17 optimized v1 WebPs (source archive); prefer existing identical repo assets, compare hashes. `references/` contains design references only (never deploy). `assets/vector/` holds new editable SVG fallback art created for this handoff; usable for state transitions, not photoreal replacements approved by owner. No external image generation dependency. All SVGs generic, no real personal text. Review style and improve using CSS texture, lighting and current assets. If owner wants photoreal assets, ask for later asset generation or approved replacement, not screenshot crop. Keep source masters; create optimized derivatives only when needed. Do not flatten whole UI.

| File | Purpose / layering |
|---|---|
| parcel.svg | Closed kraft package base, no label or ribbon; layer live label + reusable bow/ribbon above. |
| box-body.svg | Open tray/tissue base; object overlays above, front rim as CSS or SVG layer. |
| box-lid.svg | Separate lid same normalized viewBox; animate out. |
| box-ribbon.svg | Separate cross ribbon, can layer existing bow; remove on tap. |
| cake.svg | Cake and plate, no candles; overlay candle/flame using CSS/SVG, 3 interactive hit targets. |
| camera.svg | Camera body, lens, slot; photo card below slot with clipping. |
| film-roll.svg | Decorative analog film token; not a player. |
| stamp.svg | Generic delivered graphic; actual label live HTML preferred for accessibility. |

Reuse existing backgrounds/paper-texture.webp, burgundy-velvet.webp, midnight-scene.webp; decorations bow/ribbon/lilies/dried flowers/wax-seal/tape/torn paper as appropriate. envelope-closed/opened.webp are composite and have different aspect ratios; fit within stable area, crossfade, separate reader DOM; do not animate nonexistent independent flap. Mockup boards 04A are aesthetic refs; no official B/C mockup. Prototype uses vector art, CSS and legacy WebP; its screenshots are layout examples only. No font files supplied. Check dimensions, transparency, color contrast, memory and cold payload. Private photos/scan/voice/video/BGM are owner-supplied separate; never place under assets/reused/vector. Do not include entire handoff in build. See inventory JSON for checksums.
