# Content specification v1.0

Owner copy/photos/voice are pending. The archive contains only synthetic fixture copy; generated reference images and prototype words are not approved personal memories. Use private content manifest schema from Technical Spec §5. Content data changes must not require component changes. Maintain UTF-8, Vietnamese punctuation/diacritics and paragraph boundaries. Render plain text via escaping, never arbitrary HTML. No fabricated memories or direct “yêu” declaration unless approved. Preserve Hưng’s voice; birthday centered.

| Key | Format | Owner to supply |
|---|---|---|
| birthday.date | ISO date, fixed 2026-12-25 | confirmed |
| birthday.greeting | array of paragraphs | greeting |
| appreciation.intro / observations | plain text, array; aim 3–4 genuine observations | actual traits |
| appreciation.photos | array of 1–3 `{id,alt,caption,kind}`; optional focal position | approved real/AI images |
| letter.salutation / paragraphs / signature | strings and array, flexible length | final letter |
| ending.paragraphs | array | closing message |
| ending.voiceId / music.mediaId | nullable media ID | real recording and licensed track |

Heading and CTA strings from fixture are editable, not personal content approval. Media IDs resolve server-side to an allowlist (see media-map example); no arbitrary path, URL or directory listing. Validate schema, date and ID references at build/upload and API boundary. Reject unknown IDs, control characters in IDs, unsafe paths, raw HTML. Missing optional photos/audio omit or use clearly generic placeholder UI in development; no fake playback in production. If an optional media item fails, show a friendly retry without blocking reading. Required placeholder tokens `[OWNER_...]` block release; final optional nulls require owner agreement if departing from desired experience. No real media in tracked fixture, public build, logs, docs, test traces or source maps.

## Owner workflow
1. Save raw writing and media privately. Send words in any order; label intended chapter if known. Keep original wording and owner approval before publishing.
2. Populate local `private-content/content.json` using fixture shape; add local `media-map.json` with storage IDs and MIME types. This folder is ignored in Git; never copy to public.
3. Prepare approved photos in WebP, strip EXIF/GPS, choose crop focal point and meaningful alt. AI illustrations must not claim to depict real shared events. Use license-cleared music and optional effects; store proof privately; no ripped tracks. Record real voice, initial target 10–15 s, flexible; use actual duration, provide transcript or equivalent closing text. Follow SOUND_SPEC for encoding/mix targets; never synthesize owner's voice as substitute.
4. Validate data/media, deploy privately via chosen secured storage process, test with synthetic content first then owner-approved final content. Maintain local backup and revision log; avoid committing or publishing real files. No admin dashboard needed.

## Pending checklist
Greeting, observations, approved photos and illustrations, letter, ending, voice/audio transcript, licensed music, optional sound effects, PIN delivery and final owner approval. Actual PIN is not a content field. The florist receives only the QR link and neutral instructions.
