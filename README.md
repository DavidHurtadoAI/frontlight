# Frontlight

The light menu of an e-reader, inside [Obsidian](https://obsidian.md). Set the brightness and the warmth of the page in the [Frontlight E Ink Reader](https://github.com/DavidHurtadoAI/frontlight-e-ink-reader) theme.

![The light panel: turning the light on, more brightness, more warmth, dark mode and off again](screenshots/frontlight.gif)

- **Brightness** in ten steps, from 0 to 100%.
- **Warmth** in ten steps, from plain paper to amber.
- **One button** to turn the light on and off.
- **Light and dark mode.** Text stays easy to read at every step.
- **Desktop, tablet and phone.** In English and Spanish.

> [!IMPORTANT]
> The plugin works with the **Frontlight E Ink Reader** theme. With any other theme it changes nothing.

## Open the panel

There are four ways:

- **Status bar:** click the sun at the bottom right. It also shows the current brightness.
- **Ribbon:** click the sun on the left.
- **Command palette:** run **Open the light panel**. Handy on a phone.
- **Settings:** the same controls are in **Settings → Frontlight**.

| Light mode | Dark mode |
| --- | --- |
| ![The light panel in light mode, with the sun icon in the status bar](screenshots/panel-light.png) | ![The light panel in dark mode](screenshots/panel-dark.png) |

Use the − and + buttons, or click and drag on the bars. From the keyboard, the arrow keys move a bar, and Esc closes the panel.

On a phone, the panel comes down from the top:

<img src="screenshots/phone.png" width="280" alt="The light panel on a phone">

## Commands

You can give each one a hotkey in **Settings → Hotkeys**: open the light panel, turn the light on or off, brighter, dimmer, warmer and cooler.

## Settings

![The settings of the plugin](screenshots/settings.png)

- **Front light:** the same controls as the panel.
- **Show in the status bar:** turn it off if you don't want the button there.

## Install

You need Obsidian 1.13 or later and the [Frontlight E Ink Reader](https://community.obsidian.md/themes/frontlight-e-ink-reader) theme.

1. Download `main.js`, `manifest.json` and `styles.css` from the [latest release](https://github.com/DavidHurtadoAI/frontlight/releases/latest).
2. Put the three files in a folder called `frontlight`, inside `.obsidian/plugins/` in your vault.
3. Restart Obsidian and turn on **Frontlight** in **Settings → Community plugins**.

## Good to know

- **It does not touch your screen.** It changes the colors of Obsidian, not the brightness of the display.
- **Each device keeps its own light**, even if you sync your settings.
- **It takes over from Style Settings.** The theme has its own lights: Soft, Warm and Amber. Once you use the panel, those three have no effect. White still works, as the color of the paper under the light.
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

`npm run check` runs the linters, the type check and the tests, and builds `main.js`. The colors are calculated in `src/light.ts`.

## License

[MIT](LICENSE)
