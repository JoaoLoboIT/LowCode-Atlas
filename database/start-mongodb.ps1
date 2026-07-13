$ErrorActionPreference = 'Stop'

$mongodPath = Join-Path $env:LOCALAPPDATA 'Programs\MongoDB\Server\8.0\bin\mongod.exe'
$runtimeRoot = Join-Path $env:LOCALAPPDATA 'LowCodeAtlas\mongodb'
$dataDirectory = Join-Path $runtimeRoot 'data'
$logDirectory = Join-Path $runtimeRoot 'log'
$logFile = Join-Path $logDirectory 'mongod.log'
$pidFile = Join-Path $runtimeRoot 'mongod.pid'

if (-not (Test-Path -LiteralPath $mongodPath)) {
    throw "MongoDB não encontrado em $mongodPath"
}

$listener = Get-NetTCPConnection -LocalPort 27017 -State Listen -ErrorAction SilentlyContinue
if ($listener) {
    Write-Host "MongoDB já está ativo em 127.0.0.1:27017."
    exit 0
}

New-Item -ItemType Directory -Path $dataDirectory, $logDirectory -Force | Out-Null

$process = Start-Process -FilePath $mongodPath `
    -ArgumentList @(
        '--dbpath', $dataDirectory,
        '--bind_ip', '127.0.0.1',
        '--port', '27017',
        '--logpath', $logFile,
        '--logappend'
    ) `
    -PassThru `
    -WindowStyle Hidden

Set-Content -LiteralPath $pidFile -Value $process.Id -Encoding ascii

$deadline = (Get-Date).AddSeconds(20)
do {
    Start-Sleep -Milliseconds 500
    $listener = Get-NetTCPConnection -LocalPort 27017 -State Listen -ErrorAction SilentlyContinue
} until ($listener -or (Get-Date) -gt $deadline)

if (-not $listener) {
    throw "MongoDB não iniciou. Consulte o log em $logFile"
}

Write-Host "MongoDB iniciado em mongodb://127.0.0.1:27017 (PID $($process.Id))."
