# Frontlight

![The light panel: turning the light on, more brightness, more warmth, dark mode and off again](screenshots/frontlight.gif)

**An optional companion plugin for the [Frontlight E Ink Reader](https://github.com/DavidHurtadoAI/frontlight-e-ink-reader) theme.** It puts the brightness and the warmth of the theme in a small panel, one click away.

> [!IMPORTANT]
> - **The theme does not need this plugin.** It has its own front light, brightness and warmth in Style Settings.
> - **This plugin does need the theme**, version 0.4.0 or later. With any other theme it changes nothing.

## The theme

Frontlight E Ink Reader makes Obsidian look like an E Ink reader: gray paper, black ink and a front light you can warm up at night. [See the theme](https://github.com/DavidHurtadoAI/frontlight-e-ink-reader).

![The Frontlight E Ink Reader theme, light and dark modes side by side](https://raw.githubusercontent.com/DavidHurtadoAI/frontlight-e-ink-reader/main/screenshots/cover.png)

![The same page with the light off and at full brightness, from no warmth to amber](https://raw.githubusercontent.com/DavidHurtadoAI/frontlight-e-ink-reader/main/screenshots/front-light-strips.png)

## What the plugin adds

- **A light panel** with brightness and warmth, in ten steps each.
- **One button** to turn the light on and off.
- **Six commands** you can give a hotkey: open the panel, turn the light on or off, brighter, dimmer, warmer and cooler.
- **Desktop, tablet and phone.** In English and Spanish.

Open the panel from the sun in the **status bar**, the sun in the **ribbon** or the **command palette**. The same controls are in **Settings → Frontlight**, where you can also hide the status bar button.

## Install

You need Obsidian 1.13 or later and the [Frontlight E Ink Reader](https://community.obsidian.md/themes/frontlight-e-ink-reader) theme, version 0.4.0 or later.

1. Download `main.js`, `manifest.json` and `styles.css` from the [latest release](https://github.com/DavidHurtadoAI/frontlight/releases/latest).
2. Put the three files in a folder called `frontlight`, inside `.obsidian/plugins/` in your vault.
3. Restart Obsidian and turn on **Frontlight** in **Settings → Community plugins**.

## Good to know

- **It does not touch your screen.** It changes the colors of Obsidian, not the brightness of the display.
- **Each device keeps its own light**, even if you sync your settings.
- **The panel shows the light you have.** If you chose Soft in the theme, it opens with warmth 3.
- **The last one you moved wins.** When you use the panel, it sets the whole light, and nothing in Style Settings adds to it. When you change Front light, Brightness or Warmth in Style Settings, the theme takes over again.
- **If you turn the plugin off**, the theme goes back to the light you chose in Style Settings.

## Is it safe?

It makes no network requests and does not read your notes. It saves two things: the light, on each device, and whether to show the status bar button. GitHub builds the released files from this repository and signs them.

## How it was made

I'm David Hurtado, and I asked for this plugin more than I wrote it. The code was written by **Máquina**, the name I use for my AI assistant, in this case Claude. I had the idea and tried it in my own vault.

If something looks off, [open an issue](https://github.com/DavidHurtadoAI/frontlight/issues) and I'll get it fixed.

## Development

```bash
npm ci
npm run check
```

`npm run check` runs the linters, the type check and the tests, and builds `main.js`. The colors are calculated by the theme: the plugin only sets its brightness and its warmth.

## License

[MIT](LICENSE)
