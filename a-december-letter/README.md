# A December Letter — Codex handoff v1.0

**Owner:** Hưng · **Recipient:** Vân Anh · **Birthday:** 25 December 2026
**Snapshot:** 2026-12-08. Private development kit, not a deployable website. Prototype flow reviewed and provisionally accepted by owner; production not implemented or tested.

## Start here
1. Extract this folder on your personal machine. Open the folder as a workspace in Codex. Keep the repository private; do not publish this archive.
2. Read `AGENTS.md`, `docs/PROJECT_BRIEF.md` and `docs/IMPLEMENTATION_PLAN.md`. Copy `prompts/CODEX_START_PROMPT.md` into Codex as the first task. Ask for the first milestone, not a one-shot rewrite of everything.
3. Optional: open `prototype/index.html` directly in Chrome/Safari, PIN **123456** (demo only). It embeds artwork and fake audio state. This is a flow reference, not a production auth implementation.
4. Review each screen at 393×852 and 1440×900 CSS px against both reference images before advancing. Use the checklist in `docs/ACCEPTANCE_CRITERIA.md`.
5. Add approved private content locally later, following `docs/CONTENT_SPEC.md`. Configure actual PIN and deployment secrets outside Git. Do not deploy until the security and release gates pass.

## Map
- `docs/`: product brief, original six specs/guides, security/content refinements, implementation plan, acceptance checklist and changelog.
- `mockups/mobile/` and `mockups/desktop/`: five PNGs each, source proportions; screen 03 mobile contains two states. These are visual references only.
- `assets/`: 17 optimized generic WebP assets, ready to use as independent layers. `asset-manifest.json` preserves original paths and hashes.
- `originals/`: 7 source AI PNGs; local archive only.
- `prototype/`: reviewed standalone interactive demonstration, not production source.
- `content/`: synthetic JSON fixture and media-map example only. Never put final content here or in public output.
- `qa/`: original source checksums (old mobile paths), contact sheets, prototype screenshots, inventory and package verification.
- `prompts/`: staged starting task for Codex.

No package manager, framework, live URL, real PIN, real photos, final letter, licensed music or voice recording is included. Choose implementation tools after evaluating the brief. This archive intentionally includes reference artifacts that must **never be deployed wholesale**. The prototype includes demo PIN and provisional prose: keep it out of the deployed bundle. Keep a separate private backup, and never share secrets with the florist. See `docs/SECURITY_SPEC.md` for free-hosting feasibility and `docs/CHANGELOG.md` for precedence.
