# Shift Reveal

**Shift + click a file link → the file is shown in Windows File Explorer, and VS Code does not keep the tab.**

Some links in VS Code always open a file in an editor tab: a file link in a chat panel (for example Claude Code or Copilot Chat),
a link in a Markdown preview, a link in a terminal. Often you only want to see the file in its folder: to attach it to a
mail, to copy it, or to open a `.zip` with another program. Without this extension you have to right-click the tab,
choose **Reveal in File Explorer**, and then close the tab.

With Shift Reveal you hold **Shift** while you click the link:

1. File Explorer opens the folder of the file, with the file selected.
2. The tab that VS Code just opened is closed.

It works for every file type: `.md`, `.zip`, `.sql`, `.xlsx`, `.png` and so on.

## Rules

- Only **Shift + left click** counts. Ctrl + Shift and Alt + Shift clicks are ignored.
- Shift only has to be down at the moment of the click. You do not have to keep holding it.
- Only a tab that opens within 1.5 seconds after the click is affected (setting `shiftReveal.windowMs`).
- A tab that was already open is never closed.
- Diff tabs and non-`file:` documents (untitled, git, virtual file systems) are ignored.
- If another extension opens a second tab for the same file right away (for example a Markdown editor), that tab is closed too.

## Settings

| Setting | Default | Meaning |
|---|---|---|
| `shiftReveal.enabled` | `true` | Turn the extension on or off. |
| `shiftReveal.windowMs` | `1500` | How long after a Shift + click a newly opened tab still belongs to that click (ms). |

Command: **Shift Reveal: Toggle** turns it off or on for the current window.

## How it works

The VS Code extension API cannot tell whether Shift was pressed when a file was opened. So the extension starts a small
hidden PowerShell process (`shift-helper.ps1`, shipped with the extension). It checks the state of four keys every 15 ms with the
Windows function `GetAsyncKeyState`: left mouse button, Shift, Ctrl and Alt. When the left button goes down while Shift is down
(and Ctrl and Alt are not), it prints one line, `C`, to the extension. Nothing else is read, stored or sent anywhere.
The process exits when VS Code closes.

The extension then listens for newly opened tabs and runs VS Code's built-in **Reveal in File Explorer** command
(`revealFileInOS`) for the file, and closes the tab.

A log of every action is in the **Output** panel → **Shift Reveal**.

## Requirements and limits

- **Windows only.** On macOS and Linux the extension does nothing.
- If the file never opens in a tab, there is nothing to reveal. Some tools cannot open binary files outside the workspace in a
  tab; in that case Shift + click does nothing.

## License

MIT
