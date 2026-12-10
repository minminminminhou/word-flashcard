# Vocabulary app desktop launcher
# Starts the local 8787 server if needed, then opens the current build
# in a dedicated Chrome app window so the desktop version follows every update.
$ErrorActionPreference = 'Stop'
$Project = $PSScriptRoot
$Port = 8787

function Test-VocabServer {
    try {
        $client = [System.Net.Sockets.TcpClient]::new()
        $async = $client.BeginConnect('127.0.0.1', $Port, $null, $null)
        $ok = $async.AsyncWaitHandle.WaitOne(800)
        if ($ok -and $client.Connected) {
            $client.EndConnect($async)
            $client.Close()
            return $true
        }
        $client.Close()
        return $false
    } catch {
        return $false
    }
}

if (-not (Test-VocabServer)) {
    $node = $null
    foreach ($p in @(
        'C:\Program Files\nodejs\node.exe',
        'C:\Program Files (x86)\nodejs\node.exe',
        (Join-Path $env:LOCALAPPDATA 'Programs\nodejs\node.exe')
    )) {
        if (Test-Path -LiteralPath $p) { $node = $p; break }
    }
    if (-not $node) {
        $cmd = Get-Command node -ErrorAction SilentlyContinue
        if ($cmd) { $node = $cmd.Source }
    }

    if (-not $node) {
        Add-Type -AssemblyName System.Windows.Forms
        [System.Windows.Forms.MessageBox]::Show('Node.js not found. Install Node.js first.', 'Vocabulary App') | Out-Null
        exit 1
    }

    Start-Process -FilePath $node -ArgumentList 'serve-phone.mjs' -WorkingDirectory $Project -WindowStyle Hidden

    $ready = $false
    for ($i = 0; $i -lt 30; $i++) {
        Start-Sleep -Milliseconds 300
        if (Test-VocabServer) { $ready = $true; break }
    }
    if (-not $ready) {
        Add-Type -AssemblyName System.Windows.Forms
        [System.Windows.Forms.MessageBox]::Show('Local server failed to start. Check that dist-phone exists.', 'Vocabulary App') | Out-Null
        exit 1
    }
}

# Read the build version and add it to the URL. A new query string prevents
# Chrome from silently reusing an old app window and its old JS bundle.
$version = 'dev'
$build = 'dev'
$versionFile = Join-Path $Project 'dist-phone\version.json'
if (Test-Path -LiteralPath $versionFile) {
    try {
        $info = Get-Content -LiteralPath $versionFile -Raw | ConvertFrom-Json
        $version = $info.version
        $build = $info.buildId
    } catch { }
}
$Url = "http://localhost:8787/?v=$version&b=$build#/"

$chrome = @(
    'C:\Program Files\Google\Chrome\Application\chrome.exe',
    'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe',
    (Join-Path $env:LOCALAPPDATA 'Google\Chrome\Application\chrome.exe')
) | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1

if ($chrome) {
    # Close only this app's old window, never the user's normal Chrome windows.
    # Keep the default Chrome profile so existing learning progress stays in localStorage.
    $appProcs = Get-CimInstance Win32_Process -Filter "Name='chrome.exe'" | Where-Object {
        $_.CommandLine -and $_.CommandLine -like '*--app=http://localhost:8787*'
    }
    foreach ($proc in $appProcs) {
        try { Stop-Process -Id $proc.ProcessId -Force -ErrorAction Stop } catch { }
    }
    if ($appProcs) { Start-Sleep -Milliseconds 900 }

    Start-Process -FilePath $chrome -ArgumentList @(
        "--app=$Url",
        "--no-first-run",
        "--no-default-browser-check",
        "--window-size=430,900"
    )
} else {
    Start-Process $Url
}
