# Sideleaf

A Codex plugin for visual answers beside the conversation. Each piece is an editable HTML file that works offline.

Download either HTML file and open it in a browser.

| [A pendulum’s swing](examples/pendulum.html) | [Four-colour printing](examples/printing.html) |
| --- | --- |
| [![A pendulum and its first cycle highlighted on a graph](examples/pendulum.png)](examples/pendulum.html) | [![An orange, a magnified patch of peel and the four ink plates](examples/printing.png)](examples/printing.html) |
| Move the slider from 25 cm to 100 cm. One round trip takes twice as long. | Switch off yellow to see the magenta dots in the peel. Select the leaf to compare its inks. |

## Install

With a Codex CLI that includes plugin commands, run

```sh
codex plugin marketplace add MrDanielChen/sideleaf
codex plugin add sideleaf@sideleaf-tools
```

In a new conversation, select **Sideleaf** from the plugin picker, or mention `$sideleaf`. Try either prompt.

> Show how the same melody changes in three time signatures. Let me tap the beat.

> 为什么月亮有时白天也能看见？让我转动地球，看看观察者头顶的天空。

The subject guides the type, palette, illustration and interaction. A still diagram can be the whole answer. Longer explanations pair each finding with evidence the reader can inspect. Sideleaf uses a [20-point review](plugins/sideleaf/skills/sideleaf/references/ui-review.md) to simplify the finished interface and check that its controls, layout and claims hold up.

When a private preview and Codex's panel tools are available, the skill opens it on the right. Follow-up edits stay with the same work.

## Codex Cloud

Choose the Cloud environment containing this repository. Start with “Use the Sideleaf skill in this repo.” and ask your question. Open the returned HTML link to try the preview beside your chat. After an edit, click the latest link if the viewer still shows the old version.

Selecting the environment alone can give you a text answer. The [repository instructions](AGENTS.md) point to the bundled [skill](plugins/sideleaf/skills/sideleaf/SKILL.md). No desktop installation, server or account keys are needed to author plain HTML.

Try asking Codex to add a second independently adjustable pendulum to `examples/pendulum.html`. Review the diff, then open the resulting HTML locally. A headless task returns the file and checks it can run in its environment.

## Checks

```sh
node --test tests/*.test.cjs
```

The standard tests use Node.js 20+ and its standard library. With Playwright and Chromium available, you can also exercise interactions and capture a page offline.

```sh
node --test tests/browser.cjs
node plugins/sideleaf/skills/sideleaf/scripts/check.cjs examples/printing.html .scratch/print 390x844 1024x600 1280
```

Use a fresh output directory for each run. A width saves the full page. An explicit height also saves the first viewport. Add `--dark` to test a dark colour preference. Inspect the images alongside `report.json`, which flags broken jump links, missing assets, overflow and other issues. When Chromium blocks local file navigation, the checker renders the supplied HTML in memory and records `"source": "memory"`. Behaviour specific to opening a local file still needs a separate check.

The optional [component bundler](plugins/sideleaf/skills/sideleaf/scripts/bundle.cjs) needs esbuild.

[MIT](LICENSE)
