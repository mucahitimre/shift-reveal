# Shift Reveal helper: watches for Shift + left mouse click and prints "C" on stdout.
# Started (hidden) by extension.js; exits when the parent extension host process is gone.
param([int]$ParentPid = 0)

$ErrorActionPreference = 'Stop'
Add-Type -Namespace ShiftReveal -Name Native -MemberDefinition @'
[DllImport("user32.dll")]
public static extern short GetAsyncKeyState(int vKey);
'@

$VK_LBUTTON = 0x01
$VK_SHIFT   = 0x10
$VK_CONTROL = 0x11
$VK_MENU    = 0x12   # Alt
$POLL_MS    = 15
$PARENT_CHECK_EVERY = 66   # ~1 s

function Test-Down([int]$vk) { ([ShiftReveal.Native]::GetAsyncKeyState($vk) -band 0x8000) -ne 0 }

[Console]::Out.WriteLine('READY')
[Console]::Out.Flush()

$prevLeft = $false
$tick = 0
while ($true) {
    $left = Test-Down $VK_LBUTTON
    if ($left -and -not $prevLeft) {
        if ((Test-Down $VK_SHIFT) -and -not (Test-Down $VK_CONTROL) -and -not (Test-Down $VK_MENU)) {
            [Console]::Out.WriteLine('C')
            [Console]::Out.Flush()
        }
    }
    $prevLeft = $left

    $tick++
    if ($ParentPid -gt 0 -and ($tick % $PARENT_CHECK_EVERY) -eq 0) {
        try { [void][System.Diagnostics.Process]::GetProcessById($ParentPid) } catch { exit 0 }
    }
    Start-Sleep -Milliseconds $POLL_MS
}
