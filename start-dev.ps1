#requires -Version 5.1
<#
.SYNOPSIS
    Menjalankan seluruh stack Eventku: Java QR Service, Laravel API, dan React/Vite.

.DESCRIPTION
    Script ini mengecek port 8081, 8000, dan 5173. Service yang belum berjalan
    akan dinyalakan di jendela PowerShell terpisah, lalu script menunggu sampai
    health check masing-masing service merespons.

.EXAMPLE
    .\start-dev.ps1

.EXAMPLE
    .\start-dev.ps1 -NoBrowser
#>
[CmdletBinding()]
param(
    [switch]$NoBrowser
)

$ErrorActionPreference = "Stop"

$root = $PSScriptRoot
$backend = Join-Path $root "backend-laravel"
$javaDir = Join-Path $root "java-service"
$frontend = Join-Path $root "frontend-react"
$jar = Join-Path $javaDir "target\java-service-1.0.0.jar"

# --- Storage link bukti pembayaran -----------------------------------------
# Laravel menyimpan bukti di storage/app/public. Browser hanya bisa membaca
# public/storage, jadi jembatan (symlink/junction) harus selalu tersedia.
$publicStorage = Join-Path $backend "public\storage"
$storageItem = Get-Item -LiteralPath $publicStorage -Force -ErrorAction SilentlyContinue
if ($storageItem -and -not $storageItem.LinkType -and -not (Get-ChildItem -LiteralPath $publicStorage -Force -ErrorAction SilentlyContinue | Select-Object -First 1)) {
    Remove-Item -LiteralPath $publicStorage -Recurse -Force
    $storageItem = $null
}
if (-not $storageItem -and (Get-Command php -ErrorAction SilentlyContinue)) {
    Push-Location $backend
    try { php artisan storage:link 2>$null | Out-Null } catch { }
    Pop-Location
}
if (Get-Item -LiteralPath $publicStorage -Force -ErrorAction SilentlyContinue) {
    Write-Host "[OK] Link storage bukti pembayaran siap." -ForegroundColor Green
} else {
    Write-Host "[!!] Jalankan 'php artisan storage:link' agar bukti bisa dibuka." -ForegroundColor Red
}

function Test-Port {
    param([int]$Port)

    return [bool](Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue |
        Select-Object -First 1)
}

function Wait-Http {
    param(
        [string]$Url,
        [int]$TimeoutSeconds = 60
    )

    $deadline = (Get-Date).AddSeconds($TimeoutSeconds)

    while ((Get-Date) -lt $deadline) {
        try {
            $response = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 3
            if ($response.StatusCode -ge 200 -and $response.StatusCode -lt 500) {
                return $true
            }
        } catch {
            # service belum siap; coba lagi
        }

        Start-Sleep -Milliseconds 750
    }

    return $false
}

function Start-InNewWindow {
    param(
        [string]$Title,
        [string]$WorkingDirectory,
        [string]$Command
    )

    $script = "`$Host.UI.RawUI.WindowTitle = '$Title'; Set-Location -LiteralPath '$WorkingDirectory'; $Command"
    $arguments = "-NoExit -NoProfile -ExecutionPolicy Bypass -Command `"$script`""

    Start-Process -FilePath "powershell.exe" -ArgumentList $arguments | Out-Null
}

Write-Host ""
Write-Host "Eventku - start semua layanan" -ForegroundColor Cyan
Write-Host "Root: $root" -ForegroundColor DarkGray
Write-Host ""

# --- Java QR Service -------------------------------------------------------
if (Test-Port 8081) {
    Write-Host "[OK] Java Service sudah berjalan di port 8081." -ForegroundColor Green
} else {
    if (-not (Get-Command java -ErrorAction SilentlyContinue)) {
        throw "Java tidak ditemukan di PATH. Install JDK 21 lalu buka terminal baru."
    }

    if (-not (Test-Path -LiteralPath $jar)) {
        throw "Jar Java Service tidak ditemukan: $jar`nBuild dulu: cd java-service; .\mvnw.cmd package -DskipTests"
    }

    Write-Host "[..] Menjalankan Java Service..." -ForegroundColor Yellow
    Start-InNewWindow -Title "Eventku - Java QR Service" -WorkingDirectory $javaDir -Command "java -jar 'target\java-service-1.0.0.jar'"
}

if (Wait-Http -Url "http://127.0.0.1:8081/health" -TimeoutSeconds 60) {
    Write-Host "[OK] Java Service siap (http://127.0.0.1:8081/health)." -ForegroundColor Green
} else {
    Write-Host "[!!] Java Service belum merespons. Cek jendela 'Eventku - Java QR Service'." -ForegroundColor Red
}

# --- Laravel API -----------------------------------------------------------
if (Test-Port 8000) {
    Write-Host "[OK] Laravel sudah berjalan di port 8000." -ForegroundColor Green
} else {
    if (-not (Get-Command php -ErrorAction SilentlyContinue)) {
        throw "PHP tidak ditemukan di PATH."
    }

    Write-Host "[..] Menjalankan Laravel..." -ForegroundColor Yellow
    Start-InNewWindow -Title "Eventku - Laravel API" -WorkingDirectory $backend -Command "php artisan serve --host=0.0.0.0 --port=8000"
}

if (Wait-Http -Url "http://127.0.0.1:8000/api/events?per_page=1" -TimeoutSeconds 60) {
    Write-Host "[OK] Laravel API siap (http://127.0.0.1:8000)." -ForegroundColor Green
} else {
    Write-Host "[!!] Laravel belum merespons. Cek jendela 'Eventku - Laravel API'." -ForegroundColor Red
}

# --- React / Vite ----------------------------------------------------------
if (Test-Port 5173) {
    Write-Host "[OK] React/Vite sudah berjalan di port 5173." -ForegroundColor Green
} else {
    if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
        throw "npm tidak ditemukan di PATH."
    }

    Write-Host "[..] Menjalankan React/Vite..." -ForegroundColor Yellow
    Start-InNewWindow -Title "Eventku - React" -WorkingDirectory $frontend -Command "npm run dev -- --host 0.0.0.0"
}

if (Wait-Http -Url "http://127.0.0.1:5173" -TimeoutSeconds 60) {
    Write-Host "[OK] React siap (http://127.0.0.1:5173)." -ForegroundColor Green
} else {
    Write-Host "[!!] React belum merespons. Cek jendela 'Eventku - React'." -ForegroundColor Red
}

Write-Host ""
Write-Host "Selesai. Buka http://localhost:5173" -ForegroundColor Cyan

if (-not $NoBrowser) {
    Start-Process "http://localhost:5173"
}
