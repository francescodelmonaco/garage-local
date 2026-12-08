# Avvio di Garage su Windows (README, "Avvio su Windows"). Niente lettere accentate nelle
# stringhe: Windows PowerShell 5.1 legge i file senza BOM come ANSI.
$root = Split-Path (Split-Path $PSScriptRoot)
Set-Location $root

function Stop-WithError($message) {
    Read-Host "$message. Premi Invio per chiudere"
    exit 1
}

function New-Secret {
    $bytes = New-Object byte[] 32
    [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
    -join ($bytes | ForEach-Object { $_.ToString('x2') })
}

function New-Shortcut($name, $target) {
    $desktop = [Environment]::GetFolderPath('Desktop')
    $shortcut = (New-Object -ComObject WScript.Shell).CreateShortcut("$desktop\$name.lnk")
    $shortcut.TargetPath = $target
    $shortcut.WorkingDirectory = $root
    $shortcut.Save()
}

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    Stop-WithError 'Docker Desktop non risulta installato'
}

if (-not (Test-Path .env)) {
    do { $passphrase = Read-Host 'Primo avvio: scegli la passphrase di accesso' } until ($passphrase)
    # -replace interpreta "$" nella sostituzione: va raddoppiato
    $lines = [IO.File]::ReadAllLines("$root\.env.example") `
        -replace '^APP_PASSPHRASE=.*', "APP_PASSPHRASE=$($passphrase.Replace('$', '$$'))" `
        -replace '^SESSION_SECRET=.*', "SESSION_SECRET=$(New-Secret)" `
        -replace '^POSTGRES_PASSWORD=.*', "POSTGRES_PASSWORD=$(New-Secret)"
    # UTF-8 senza BOM: Set-Content -Encoding utf8 di PowerShell 5.1 aggiunge il BOM
    [IO.File]::WriteAllLines("$root\.env", $lines)
    New-Shortcut 'Avvia Garage' "$PSScriptRoot\avvia.cmd"
    New-Shortcut 'Ferma Garage' "$PSScriptRoot\ferma.cmd"
    Write-Host 'Creati .env e i collegamenti sul desktop.'
}

docker info *> $null
if ($LASTEXITCODE -ne 0) {
    Write-Host 'Avvio Docker Desktop...'
    Start-Process "$env:ProgramFiles\Docker\Docker\Docker Desktop.exe"
    $tries = 0
    do {
        Start-Sleep 3
        docker info *> $null
        $tries++
    } until ($LASTEXITCODE -eq 0 -or $tries -ge 60)
    if ($LASTEXITCODE -ne 0) { Stop-WithError 'Docker Desktop non risponde' }
}

Write-Host 'Avvio di Garage (al primo avvio la build richiede qualche minuto)...'
docker compose up -d --build
if ($LASTEXITCODE -ne 0) { Stop-WithError 'Avvio non riuscito' }

$match = Select-String -Path .env -Pattern '^APP_PORT=(\d+)'
$port = if ($match) { $match.Matches[0].Groups[1].Value } else { '3001' }
# curl.exe su 127.0.0.1: Invoke-WebRequest di PowerShell 5.1 cerca il proxy di sistema e
# "localhost" prova prima ::1, dove Docker non ascolta; ogni tentativo poteva scadere
for ($i = 0; $i -lt 30; $i++) {
    curl.exe -fs -o NUL --max-time 2 "http://127.0.0.1:$port/login"
    if ($LASTEXITCODE -eq 0) { break }
    Start-Sleep 1
}
Start-Process "http://localhost:$port"
