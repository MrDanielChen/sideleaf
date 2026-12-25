# Sideleaf

A Codex plugin for visual answers beside the conversation. Each piece is an editable HTML file that works offline.

[![A pendulum, its period and the first cycle highlighted on a graph](examples/pendulum.png)](examples/pendulum.html)

**Try the [pendulum](examples/pendulum.html).** Download the HTML and open it in a browser. Move the slider from 25 cm to 100 cm. The gold arc grows, and one trip takes twice as long.

## Install

With a Codex CLI that includes plugin commands, run

```sh
codex plugin marketplace add MrDanielChen/sideleaf
codex plugin add sideleaf@sideleaf-tools
```

In a new conversation, select **Sideleaf** from the plugin picker, or mention `$sideleaf`. Try either prompt.

> Show how the same melody changes in three time signatures. Let me tap the beat.

> 为什么月亮有时白天也能看见？让我转动地球，看看观察者头顶的天空。

The subject guides the type, palette, illustration and interaction. A still diagram can be the whole answer. When a private preview and Codex's panel tools are available, the skill opens it on the right. Follow-up edits stay with the same work.

## Codex Cloud

Choose the Cloud environment containing this repository. Start with “Use the Sideleaf skill in this repo.” and ask your question. Open the returned HTML link to try the preview beside your chat. After an edit, click the latest link if the viewer still shows the old version.

Selecting the environment alone can give you a text answer. The [repository instructions](AGENTS.md) point to the bundled [skill](plugins/sideleaf/skills/sideleaf/SKILL.md). No desktop installation, server or account keys are needed to author plain HTML.

Try asking Codex to add a second independently adjustable pendulum to `examples/pendulum.html`. Review the diff, then open the resulting HTML locally. A headless task returns the file and checks it can run in its environment.

## Checks

```sh
node --test tests/*.test.cjs
```

The tests use Node.js 20+ and its standard library. For screenshots, the optional checker needs Playwright and Chromium. The optional component bundler needs esbuild. See the [helpers](plugins/sideleaf/skills/sideleaf/scripts).

[MIT](LICENSE)
