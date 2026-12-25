---
name: sideleaf
description: Create and revise visual explanations, interactive comparisons, diagrams and small tools. Use for everyday “why” and “how” questions when seeing a process or changing a variable would clarify the answer, even if the user never mentions a visual format. Keep simple facts and explicit text-only requests in chat.
---

# Sideleaf

Decide what the reader should be able to discover or do. Let the artifact carry that answer. Respect the requested language, format and audience. When revising, start from the latest editable source, preserve manual edits and update the same work.

## Give the subject its own visual language

Choose the composition, type, palette, illustration and interaction together. A tide chart might show a shoreline that recedes as the reader moves a clock. A poem might need only a well-set page and a second reading of one line. There is no prescribed opening, section order, theme or component set.

- Look for the part of the explanation that can become visible. Show the object itself, draw the comparison or make a consequence tangible. Let a reader see what stays fixed when something changes. Use a still image when the whole relationship is easier to see at once.
- Choose colours that suit the material and give each a job. A hue might identify a species across drawings, a change in lightness might encode depth, or the background might signal the time of day. Pair meaningful colour with labels, shape or pattern. Check contrast on the actual background.
- Give every word a purpose. Prefer a label beside its subject to a paragraph describing it. Link the title or meaningful noun directly. Cut repeated captions, instructions for obvious controls and decorative headings. Keep units, uncertainty, sources and necessary instructions near the affected claim.
- When given an example, inspect how the design works as a reader uses it. Carry over the qualities the user values while allowing a different subject to lead elsewhere.

## Make the reading order visible

- Start with alignment, indentation and space. Leave more room above a heading than below it. Keep a label close to its value or control and leave a larger gap before the next group. Add a divider only where spacing leaves a boundary unclear.
- Use a small, consistent set of type sizes for recurring roles. Try a change in weight before adding another size or colour. Judge the typeface with real paragraphs, numbers and the smallest labels. Match mixed scripts and inline code by apparent size, weight and baseline. For Chinese editorial pieces, consider a strong Song-style title with lighter questions and clear sans-serif controls.
- For sustained English prose, start with a maximum width of `45ch` to `65ch` and a unitless line height around `1.5`. Let the column narrow with the viewport. Give longer lines a little more leading. Let diagrams and comparisons use the width they need.
- Use tighter line spacing for multiline headings than for body text. Large titles may benefit from closer letter spacing, small all-caps labels from a little more. Break at natural phrases. On the web, try `text-wrap: balance` for short headings and `text-wrap: pretty` for paragraphs. Keep a number and its unit together with a nonbreaking space where appropriate. Avoid hard breaks that only work at one width.

## Decide what belongs in view

Ask what the reader needs to see together to understand the answer. Compare a few ways to show it using the actual content. Judge how quickly the eye finds the subject, follows a change and sees why it happened. Balance detail, open space, type size and colour contrast. If two things compete for attention, soften the less important one. If a large empty area pushes the explanation off screen, use that space.

When the relationship is the point, keep the subject, its controls and the key explanation visible together in one screen where they fit. A wide panel can pair a phenomenon with the diagram that explains it. In a narrow panel keep the object and its controls together, then place the explanation directly below. Reserve disclosures for optional detail. Let longer work flow naturally.

Compose related views as one picture. Carry a shared horizon, scale or colour cue from the subject to its explanation. Align the visible shapes, text baselines and control tracks by eye, checking their positions after rendering. Uneven margins inside an illustration can throw off the alignment even when its box is centred. Let the controls echo the artwork while remaining easy to recognise and operate. Reserve strong boundaries for real distinctions. Check for seams and drifting labels while resizing or changing a value.

Choose interactions by the decision. Use an aligned comparison when the reader needs to see alternatives at once, named choices for distinct cases, a slider for a continuum, or direct manipulation when position matters. Make the starting state informative and the current choice obvious without colour. Keep the result in sight as the reader acts.

## Build and check

For a standalone web artifact, prefer one readable UTF-8 HTML file with inline CSS, scripts and assets. Include a descriptive title, document language and viewport. Provide accessible names, keyboard operation, visible focus and text equivalents for meaningful graphics. Honour reduced motion. Keep source files alongside a compiled build when the build is difficult to edit.

Zoom out until the words are hard to read. Can you still see where to start, which elements belong together and what comes next? At reading size, check actual glyphs, punctuation and line breaks across widths. Look for clipped descenders, isolated final words and conspicuous gaps. If using an embedded font, check that its fallback keeps labels legible and the layout stable while it loads.

Inspect the actual viewport at wide, short and narrow sizes, including both sides of a layout change. Try the longest label and an extreme value. Can the reader still see what changed and why? Recompose before reducing type, clipping content or hiding the principle. Allow scrolling when space or text zoom requires it. Check that linked views agree, verify the result independently and test offline behaviour. Repeat affected checks after fixes. Report any verification gaps.

Two optional Node helpers live beside this file. Resolve paths relative to the skill folder. Neither helper installs dependencies or runs a server.

- `node scripts/bundle.cjs ENTRY OUTPUT.html TITLE [LANG]` bundles an existing JS, TS, JSX or TSX project that renders into `#root`. It requires project-local esbuild. The default language is English. Plain HTML needs no build.
- `node scripts/check.cjs FILE.html SCRATCH_DIR [WIDTH ...]` uses Playwright and Chromium to render offline screenshots and a JSON report. Use a fresh scratch folder. Supply `CHROME_PATH` if needed. Inspect the images and test behaviour separately. Run local code and helpers only with trusted inputs.

## Show the work

- **Codex desktop.** When the host provides a private preview, use its current preview URL. If `open_in_codex` is available, open a browser target in the right panel with `placement` set to `right`. Reuse the existing preview and tab on revisions. If only file preview is available, open the local artifact there. Respect any explicit browser preference.
- **Codex Cloud and headless environments.** Save an editable file in the workspace that opens offline. Link the file directly using the host’s supported path format. Avoid dependencies on desktop APIs, local account paths or an active server.
- Keep the work private. Do not start a server for a standalone page, upload files to an outside service or create a public link unless requested. Never embed credentials or privileged preview URLs in the deliverable.
- Lead the reply with the result and a direct link. Mention one useful action when it would help the reader. Keep the substantive explanation in the work itself.
