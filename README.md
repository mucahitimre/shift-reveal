<p align="center">
  <img src="https://raw.githubusercontent.com/mucahitimre/shift-reveal/main/media/icon.png" width="128" height="128" alt="Shift Reveal icon">
</p>

<h1 align="center">Shift Reveal</h1>

<p align="center">
  <b>Shift + click a file link in VS Code to open its folder in Windows File Explorer, without leaving a tab behind.</b>
</p>

<p align="center">
  <a href="https://marketplace.visualstudio.com/items?itemName=mucahitimre.shift-reveal"><img src="https://img.shields.io/visual-studio-marketplace/v/mucahitimre.shift-reveal?label=Marketplace&color=3B9EFF" alt="Marketplace version"></a>
  <a href="https://marketplace.visualstudio.com/items?itemName=mucahitimre.shift-reveal"><img src="https://img.shields.io/visual-studio-marketplace/i/mucahitimre.shift-reveal?color=3B9EFF" alt="Installs"></a>
  <img src="https://img.shields.io/badge/platform-Windows-0C0F16" alt="Platform: Windows">
  <a href="LICENSE.txt"><img src="https://img.shields.io/badge/license-MIT-0C0F16" alt="License: MIT"></a>
</p>

---

## Why

Many links in VS Code open a file in an editor tab: file links in chat panels (Claude Code, Copilot Chat),
links in a Markdown preview, links in the terminal. Often you don't want the file in an editor at all. You want it
in its folder, so you can attach it to an email, copy it, or open a `.zip` or `.xlsx` with another program.

Without this extension that takes four steps: the tab opens, you right-click it, choose **Reveal in File Explorer**,
then close the tab. With Shift Reveal it takes one.

## Usage

Hold **Shift** and click a file link.

1. File Explorer opens the folder of the file, with the file selected.
2. The tab VS Code just opened is closed.

Any file type works: `.md`, `.zip`, `.sql`, `.xlsx`, `.png`, …
A normal click (no Shift) still opens the file in a tab, as usual.

## Install

- From the [Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=mucahitimre.shift-reveal), or
- in VS Code: open the Extensions view (`Ctrl+Shift+X`) and search for **Shift Reveal**, or
- from the command line: `code --install-extension mucahitimre.shift-reveal`

No restart is needed.

## Rules

| Situation | What happens |
|---|---|
| Shift + click, file opens in a new tab | Revealed in File Explorer, tab closed |
| Normal click | Nothing changes, the tab stays |
| Ctrl + Shift or Alt + Shift click | Ignored |
| Shift + click on a file that is **already open** | Ignored, your tab is never closed |
| Diff tab, untitled, git or virtual file system document | Ignored |
| Another extension opens a second tab for the same file right away (e.g. a Markdown editor) | That tab is closed too |

Shift only needs to be down at the moment of the click; you don't have to keep holding it.
A tab counts as "opened by the click" if it opens within 1.5 seconds (`shiftReveal.windowMs`).

## Settings

| Setting | Default | Description |
|---|---|---|
| `shiftReveal.enabled` | `true` | Turn the extension on or off. |
| `shiftReveal.windowMs` | `1500` | How long after a Shift + click a newly opened tab still belongs to that click, in milliseconds. |

## Commands

| Command | Description |
|---|---|
| `Shift Reveal: Toggle` | Turn it off or on for the current window, without changing settings. |

## How it works

The VS Code extension API cannot tell whether Shift was held when a file was opened. So the extension starts a small
hidden PowerShell process, [`shift-helper.ps1`](shift-helper.ps1), which ships with the extension.

- Every 15 ms it reads the state of four keys with the Windows API `GetAsyncKeyState`: left mouse button, Shift, Ctrl, Alt.
- When the left button goes down while Shift is down (and Ctrl and Alt are up), it sends one line, `C`, to the extension.
- The extension watches for newly opened tabs. A tab that opens shortly after such a click is revealed with VS Code's
  built-in **Reveal in File Explorer** command (`revealFileInOS`) and then closed.

Every action is logged in the **Output** panel under **Shift Reveal**.

## Privacy

The helper reads only those four keys. It does not record which keys you type, stores nothing, and sends nothing over the
network. It exits when VS Code closes. The whole source is in this repository: [`extension.js`](extension.js) and
[`shift-helper.ps1`](shift-helper.ps1).

## Limitations

- **Windows only.** On macOS and Linux the extension does nothing.
- If the file never opens in a tab, there is nothing to reveal. Some extensions cannot open a binary file outside the
  workspace in a tab; in that case Shift + click does nothing.

## Also by the author

- [Markdown Auto Reopen](https://marketplace.visualstudio.com/items?itemName=mucahitimre.md-auto-reopen): opens Markdown in
  your configured Markdown editor even when another extension opens it as plain text.

## Release notes

See [CHANGELOG.md](CHANGELOG.md).

## License

[MIT](LICENSE.txt)
