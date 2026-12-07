const vscode = require("vscode");
const cp = require("child_process");
const path = require("path");

/**
 * Shift Reveal: when a file opens in a new tab right after a Shift + left click,
 * reveal the file in the OS file explorer and close the tab. Any file type.
 *
 * Shift + click detection: a hidden PowerShell helper polls GetAsyncKeyState and
 * prints "C" on the transition of the left button to pressed while Shift is held
 * (Ctrl/Alt not held). VS Code's extension API cannot read keyboard state itself.
 */

const MAX_HELPER_RESTARTS = 1;

let out;
let helper;
let helperRestarts = 0;
let disposed = false;
let sessionEnabled = true;
let lastShiftClickAt = 0;
/** uri string -> expiry (ms). New tabs of a caught uri are closed until expiry (e.g. md-auto-reopen's second tab). */
const caught = new Map();

function cfg() {
  return vscode.workspace.getConfiguration("shiftReveal");
}

function windowMs() {
  const v = cfg().get("windowMs");
  return typeof v === "number" && v > 0 ? v : 1500;
}

function log(msg) {
  if (out) out.appendLine(`${new Date().toISOString().slice(11, 23)} ${msg}`);
}

function tabUri(tab) {
  const input = tab && tab.input;
  if (!input) return undefined;
  if (input instanceof vscode.TabInputTextDiff) return undefined; // diffs are not "opening a file"
  return input.uri instanceof vscode.Uri ? input.uri : undefined;
}

function startHelper(context) {
  const script = path.join(context.extensionPath, "shift-helper.ps1");
  const args = ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-File", script, String(process.pid)];
  const child = cp.spawn("powershell.exe", args, { windowsHide: true, stdio: ["ignore", "pipe", "pipe"] });
  helper = child;

  let buf = "";
  child.stdout.setEncoding("utf8");
  child.stdout.on("data", (chunk) => {
    buf += chunk;
    let i;
    while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (line === "C") {
        lastShiftClickAt = Date.now();
        log("Shift+click");
      }
      else if (line === "READY") log(`helper ready (pid ${child.pid})`);
      else if (line) log(`helper: ${line}`);
    }
  });
  child.stderr.setEncoding("utf8");
  child.stderr.on("data", (chunk) => log(`helper stderr: ${chunk.trim()}`));
  child.on("error", (e) => log(`helper error: ${e.message}`));
  child.on("exit", (code) => {
    if (helper === child) helper = undefined;
    if (disposed) return;
    log(`helper exited (code ${code})`);
    if (helperRestarts < MAX_HELPER_RESTARTS) {
      helperRestarts++;
      log("restarting helper");
      startHelper(context);
    } else {
      log("helper is down; Shift Reveal is inactive until the window reloads");
    }
  });
}

async function closeTab(tab) {
  try {
    await vscode.window.tabGroups.close(tab, true);
  } catch (e) {
    /* already closed */
  }
}

function onTabsChanged(e) {
  if (!sessionEnabled || cfg().get("enabled") === false) return;
  const now = Date.now();
  for (const [key, expiry] of caught) if (expiry <= now) caught.delete(key);

  for (const tab of e.opened) {
    const uri = tabUri(tab);
    if (!uri || uri.scheme !== "file") continue;
    const key = uri.toString();

    if (caught.has(key)) {
      log(`close follow-up tab: ${uri.fsPath}`);
      closeTab(tab);
      continue;
    }

    const sinceClick = now - lastShiftClickAt;
    if (sinceClick > windowMs()) continue;

    lastShiftClickAt = 0; // one click, one reveal
    caught.set(key, now + windowMs());
    log(`reveal ${uri.fsPath} (${sinceClick} ms after Shift+click)`);
    vscode.commands.executeCommand("revealFileInOS", uri).then(undefined, (err) => log(`reveal failed: ${err}`));
    closeTab(tab);
  }
}

function activate(context) {
  out = vscode.window.createOutputChannel("Shift Reveal");
  context.subscriptions.push(out);

  if (process.platform !== "win32") {
    log("Windows only; inactive on this platform");
    return;
  }
  startHelper(context);

  context.subscriptions.push(
    vscode.window.tabGroups.onDidChangeTabs(onTabsChanged),
    vscode.commands.registerCommand("shiftReveal.toggle", () => {
      sessionEnabled = !sessionEnabled;
      vscode.window.showInformationMessage(
        "Shift Reveal: " + (sessionEnabled ? "on" : "off (this window)")
      );
    })
  );
}

function deactivate() {
  disposed = true;
  if (helper) {
    try {
      helper.kill();
    } catch (e) {
      /* already gone */
    }
  }
}

module.exports = { activate, deactivate };
