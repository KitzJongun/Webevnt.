#requires -Version 5.1
<#
.SYNOPSIS
    Menjalankan Java QR Service dengan watchdog dan log file.

.DESCRIPTION
    Dipakai oleh auto-start (Startup folder / Task Scheduler) dan bisa juga
    dijalankan manual. Jika proses Java berhenti, service akan dicoba lagi
    setiap 5 detik.
#>

$ErrorActionPreference = "Continue"

$dir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location -LiteralPath $dir

$jar = Join-Path $dir "target\java-service-1.0.0.jar"
$logDir = Join-Path $dir "logs"
$log = Join-Path $logDir "java-service.log"
$pidFile = Join-Path $logDir "watcher.pid"

New-Item -ItemType Directory -Force -Path $logDir | Out-Null

if (-not (Test-Path -LiteralPath $jar)) {
    Add-Content -Path $log -Value "[$(Get-Date -Format o)] ERROR: jar tidak ditemukan: $jar" -Encoding UTF8
    exit 1
}

$java = (Get-Command java -ErrorAction SilentlyContinue).Source
if (-not $java) {
    Add-Content -Path $log -Value "[$(Get-Date -Format o)] ERROR: java tidak ditemukan di PATH." -Encoding UTF8
    exit 1
}

$PID | Set-Content -LiteralPath $pidFile -Encoding ASCII

while ($true) {
    if ((Test-Path -LiteralPath $log) -and ((Get-Item -LiteralPath $log).Length -gt 5MB)) {
        Move-Item -LiteralPath $log -Destination "$log.old" -Force
    }

    Add-Content -Path $log -Value "[$(Get-Date -Format o)] Starting Java Service..." -Encoding UTF8
    & $java -jar $jar 2>&1 | Out-File -FilePath $log -Append -Encoding utf8
    $exitCode = $LASTEXITCODE

    Add-Content -Path $log -Value "[$(Get-Date -Format o)] Java Service berhenti (exit $exitCode). Restart dalam 5 detik..." -Encoding UTF8
    Start-Sleep -Seconds 5
}
