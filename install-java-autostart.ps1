#requires -Version 5.1
<#
.SYNOPSIS
    Mendaftarkan Java QR Service agar otomatis berjalan saat user login.

.DESCRIPTION
    Secara default memakai folder Startup Windows (tidak perlu hak admin).
    Gunakan -TaskScheduler dari PowerShell/terminal sebagai Administrator
    untuk memakai Task Scheduler dengan opsi restart otomatis.

.EXAMPLE
    .\install-java-autostart.ps1 -StartNow

.EXAMPLE
    .\install-java-autostart.ps1 -TaskScheduler -StartNow

.EXAMPLE
    .\install-java-autostart.ps1 -Remove
#>
[CmdletBinding()]
param(
    [switch]$TaskScheduler,
    [switch]$Remove,
    [switch]$StartNow
)

$ErrorActionPreference = "Stop"

$root = $PSScriptRoot
$javaDir = Join-Path $root "java-service"
$jar = Join-Path $javaDir "target\java-service-1.0.0.jar"
$runner = Join-Path $javaDir "run-java-service.ps1"
$taskName = "Eventku Java Service"
$startupDir = [Environment]::GetFolderPath("Startup")
$startupVbs = Join-Path $startupDir "EventkuJavaService.vbs"

function Remove-ExistingAutostart {
    if (Test-Path -LiteralPath $startupVbs) {
        Remove-Item -LiteralPath $startupVbs -Force
        Write-Host "[OK] Entry folder Startup dihapus." -ForegroundColor Green
    }

    $task = Get-ScheduledTask -TaskName $taskName -ErrorAction SilentlyContinue
    if ($task) {
        try {
            Unregister-ScheduledTask -TaskName $taskName -Confirm:$false -ErrorAction Stop
            Write-Host "[OK] Scheduled Task dihapus." -ForegroundColor Green
        } catch {
            Write-Host "[!] Scheduled Task tidak bisa dihapus tanpa hak admin." -ForegroundColor Yellow
        }
    }
}

function Wait-JavaHealth {
    param([int]$TimeoutSeconds = 60)

    $deadline = (Get-Date).AddSeconds($TimeoutSeconds)

    while ((Get-Date) -lt $deadline) {
        try {
            $health = Invoke-RestMethod -Uri "http://127.0.0.1:8081/health" -TimeoutSec 3
            if ($health.status -eq "UP") {
                return $true
            }
        } catch {
            # belum siap
        }

        Start-Sleep -Milliseconds 750
    }

    return $false
}

if ($Remove) {
    Remove-ExistingAutostart
    exit 0
}

if (-not (Test-Path -LiteralPath $jar)) {
    throw "Jar tidak ditemukan: $jar`nBuild dulu: cd java-service; .\mvnw.cmd package -DskipTests"
}

if (-not (Test-Path -LiteralPath $runner)) {
    throw "Runner tidak ditemukan: $runner"
}

if (-not (Get-Command java -ErrorAction SilentlyContinue)) {
    throw "Java tidak ditemukan di PATH. Install JDK 21 lalu buka terminal baru."
}

$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
    [Security.Principal.WindowsBuiltInRole]::Administrator
)

if ($TaskScheduler -and $isAdmin) {
    Remove-ExistingAutostart

    $action = New-ScheduledTaskAction `
        -Execute "powershell.exe" `
        -Argument "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$runner`"" `
        -WorkingDirectory $javaDir

    $trigger = New-ScheduledTaskTrigger -AtLogOn

    $settings = New-ScheduledTaskSettingsSet `
        -AllowStartIfOnBatteries `
        -DontStopIfGoingOnBatteries `
        -StartWhenAvailable `
        -RestartCount 3 `
        -RestartInterval (New-TimeSpan -Minutes 1) `
        -ExecutionTimeLimit ([TimeSpan]::Zero)

    $principal = New-ScheduledTaskPrincipal `
        -UserId "$env:USERDOMAIN\$env:USERNAME" `
        -LogonType Interactive `
        -RunLevel Limited

    Register-ScheduledTask `
        -TaskName $taskName `
        -Action $action `
        -Trigger $trigger `
        -Settings $settings `
        -Principal $principal `
        -Description "Menjalankan Java QR Service Eventku saat logon." `
        -Force | Out-Null

    Write-Host "[OK] Scheduled Task '$taskName' terdaftar (at log on, restart otomatis)." -ForegroundColor Green
} else {
    if ($TaskScheduler -and -not $isAdmin) {
        Write-Host "[!] Task Scheduler butuh hak admin. Memakai folder Startup sebagai gantinya." -ForegroundColor Yellow
    }

    $vbsTemplate = @'
Set shell = CreateObject("WScript.Shell")
shell.Run "powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File ""__RUNNER__""", 0, False
'@

    $vbs = $vbsTemplate.Replace("__RUNNER__", $runner)
    Set-Content -LiteralPath $startupVbs -Value $vbs -Encoding ASCII

    Write-Host "[OK] Auto-start terdaftar di folder Startup:" -ForegroundColor Green
    Write-Host "     $startupVbs" -ForegroundColor DarkGray
    Write-Host "     Java Service akan otomatis berjalan setiap kali Anda login." -ForegroundColor DarkGray
}

if ($StartNow) {
    if (Get-NetTCPConnection -LocalPort 8081 -State Listen -ErrorAction SilentlyContinue) {
        Write-Host "[OK] Java Service sudah berjalan di port 8081." -ForegroundColor Green
    } else {
        $arguments = "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$runner`""
        Start-Process -FilePath "powershell.exe" -ArgumentList $arguments -WindowStyle Hidden | Out-Null
        Write-Host "[..] Menjalankan Java Service sekarang..." -ForegroundColor Yellow

        if (Wait-JavaHealth -TimeoutSeconds 60) {
            Write-Host "[OK] Java Service siap (http://127.0.0.1:8081/health)." -ForegroundColor Green
        } else {
            Write-Host "[!!] Java Service belum merespons. Cek java-service\logs\java-service.log." -ForegroundColor Red
        }
    }
}

Write-Host ""
Write-Host "Perintah berguna:" -ForegroundColor Cyan
Write-Host "  .\java-service\stop-java-service.ps1      # hentikan service"
Write-Host "  .\install-java-autostart.ps1 -Remove      # hapus auto-start"
Write-Host "  Get-Content .\java-service\logs\java-service.log -Tail 20" -ForegroundColor DarkGray
