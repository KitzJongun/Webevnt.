#requires -Version 5.1
<#
.SYNOPSIS
    Menghentikan Java QR Service, termasuk watchdog auto-start-nya.
#>

$ErrorActionPreference = "Continue"

$dir = Split-Path -Parent $MyInvocation.MyCommand.Path
$pidFile = Join-Path $dir "logs\watcher.pid"

if (Test-Path -LiteralPath $pidFile) {
    $watcherPid = [int](Get-Content -LiteralPath $pidFile -ErrorAction SilentlyContinue | Select-Object -First 1)

    if ($watcherPid -gt 0) {
        Write-Host "Menghentikan watchdog PID $watcherPid..." -ForegroundColor Yellow
        & taskkill.exe /PID $watcherPid /T /F 2>$null | Out-Null
    }

    Remove-Item -LiteralPath $pidFile -Force -ErrorAction SilentlyContinue
}

# Hentikan juga proses Java yang memakai jar ini (mis. dijalankan manual).
$javaProcesses = Get-CimInstance Win32_Process -Filter "Name = 'java.exe'" -ErrorAction SilentlyContinue |
    Where-Object { $_.CommandLine -like "*java-service-1.0.0.jar*" }

foreach ($process in $javaProcesses) {
    Write-Host "Menghentikan java.exe PID $($process.ProcessId)..." -ForegroundColor Yellow
    Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue
}

Write-Host "[OK] Java Service dihentikan." -ForegroundColor Green
