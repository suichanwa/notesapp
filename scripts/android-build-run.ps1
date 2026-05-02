param(
    [switch]$SkipBuild,
    [switch]$SkipMetro
)

$ErrorActionPreference = "Stop"

function Test-CommandAvailable {
    param([string]$Name)
    if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) {
        throw "Missing required command: $Name"
    }
}

$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$androidDir = Join-Path $projectRoot "android"
$apkPath = Join-Path $androidDir "app/build/outputs/apk/debug/app-debug.apk"
$appId = "com.yourcompany.notesapp"
$activity = "$appId/.MainActivity"

Test-CommandAvailable "adb"

if (-not $SkipBuild) {
    Push-Location $androidDir
    try {
        & ".\gradlew.bat" assembleDebug
    } finally {
        Pop-Location
    }
}

if (-not (Test-Path $apkPath)) {
    throw "APK not found at $apkPath"
}

$devices = adb devices | Select-Object -Skip 1 | Where-Object { $_ -match "^\S+\s+device$" }
if (-not $devices) {
    throw "No Android device/emulator detected. Start emulator or connect device and enable USB debugging."
}

adb reverse tcp:8081 tcp:8081 | Out-Null
adb install -r $apkPath
adb shell am start -n $activity

if (-not $SkipMetro) {
    Start-Process -FilePath "powershell" -ArgumentList "-NoExit", "-Command", "cd `"$projectRoot`"; npx expo start --dev-client" -WindowStyle Hidden
    Write-Host "Metro started in background (hidden window)."
}

Write-Host "Android app built, installed, launched."
