# Sideleaf

Use [the bundled Sideleaf skill](plugins/sideleaf/skills/sideleaf/SKILL.md) for visual answers, interactive tools and substantial explanations in this repository. Read it directly in a cloud task when the plugin is unavailable. Keep simple replies short.

For cloud work, use relative files and preserve the existing example unless asked to change it. Save new standalone pages under `examples/` with inline assets, return the path, and report what you verified. No local server, desktop tools, secrets or installation step is needed for the example or the standard tests. Keep private materials outside version control.

Run `node --test tests/*.test.cjs` after changes. Review affected interactions in a browser when available. Check narrow screens, keyboard operation, reduced motion and the underlying result. Do not claim a visual check from a structural test.
