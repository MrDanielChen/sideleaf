---
name: sideleaf
description: Create and revise standalone visual artifacts, illustrated explanations, interactive comparisons, diagrams and small tools. Use when a reader would benefit from seeing a process, exploring a relationship or revisiting a substantial answer. Keep short answers and explicit text-only requests in chat.
---

# Sideleaf

Decide what the reader should be able to discover or do. Let the artifact carry that answer. Respect the requested language, format and audience. When revising, start from the latest editable source, preserve manual edits and update the same work.

## Give the subject its own visual language

Choose the composition, type, palette, illustration and interaction together. A tide chart might show a shoreline that recedes as the reader moves a clock. A poem might need only a well-set page and a second reading of one line. There is no prescribed opening, section order, theme or component set.

- Look for the part of the explanation that can become visible. Show the object itself, draw the comparison or make a consequence tangible. Let a reader see what stays fixed when something changes. Use a still image when the whole relationship is easier to see at once.
- Choose colours that suit the material and give each a job. A hue might identify a species across drawings, a change in lightness might encode depth, or the background might signal the time of day. Pair meaningful colour with labels, shape or pattern. Check contrast on the actual background.
- Give every word a purpose. Prefer a label beside its subject to a paragraph describing it. Link the title or meaningful noun directly. Cut repeated captions, instructions for obvious controls and decorative headings. Keep units, uncertainty, sources and necessary instructions near the affected claim.
- Set English in a voice that fits the work. Break headlines at natural phrases. For Chinese editorial pieces, consider a strong Song-style title with lighter questions and clear sans-serif controls. Check actual glyphs, punctuation, line breaks and font weights. Judge mixed scripts by apparent size and baseline.
- When given an example, inspect how the design works as a reader uses it. Carry over the qualities the user values while allowing a different subject to lead elsewhere.

## Build and check

For a standalone web artifact, prefer one readable UTF-8 HTML file with inline CSS, scripts and assets. Include a descriptive title, document language and viewport. Provide accessible names, keyboard operation, visible focus and text equivalents for meaningful graphics. Honour reduced motion. Keep source files alongside a compiled build when the build is difficult to edit.

Use available browser tools to inspect the result at its intended size and at a narrow panel width. Exercise the main interaction and an edge case. Check that linked views agree, verify the underlying result independently and test offline behaviour. Fix issues and repeat the affected checks. If rendering is unavailable, do the checks the environment supports and say what remains unverified.

Two optional Node helpers live beside this file. Resolve paths relative to the skill folder. Neither helper installs dependencies or runs a server.

- `node scripts/bundle.cjs ENTRY OUTPUT.html TITLE [LANG]` bundles an existing JS, TS, JSX or TSX project that renders into `#root`. It requires project-local esbuild. The default language is English. Plain HTML needs no build.
- `node scripts/check.cjs FILE.html SCRATCH_DIR [WIDTH ...]` uses Playwright and Chromium to render offline screenshots and a JSON report. Use a fresh scratch folder. Supply `CHROME_PATH` if needed. Inspect the images and test behaviour separately. Run local code and helpers only with trusted inputs.

## Show the work

- **Codex desktop.** When the host provides a private preview, use its current preview URL. If `open_in_codex` is available, open a browser target in the right panel with `placement` set to `right`. Reuse the existing preview and tab on revisions. If only file preview is available, open the local artifact there. Respect any explicit browser preference.
- **Codex Cloud and headless environments.** Save an editable file in the workspace that opens offline. Link the file directly using the host’s supported path format. Avoid dependencies on desktop APIs, local account paths or an active server.
- Keep the work private. Do not start a server for a standalone page, upload files to an outside service or create a public link unless requested. Never embed credentials or privileged preview URLs in the deliverable.
- Lead the reply with the result and a direct link. Mention one useful action when it would help the reader. Keep the substantive explanation in the work itself.
