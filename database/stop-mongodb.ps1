$ErrorActionPreference = 'Stop'

$mongodPath = [IO.Path]::GetFullPath(
    (Join-Path $env:LOCALAPPDATA 'Programs\MongoDB\Server\8.0\bin\mongod.exe')
)
$runtimeRoot = Join-Path $env:LOCALAPPDATA 'LowCodeAtlas\mongodb'
$pidFile = Join-Path $runtimeRoot 'mongod.pid'
$listener = Get-NetTCPConnection -LocalPort 27017 -State Listen -ErrorAction SilentlyContinue |
    Select-Object -First 1

if (-not $listener) {
    Remove-Item -LiteralPath $pidFile -Force -ErrorAction SilentlyContinue
    Write-Host 'MongoDB já está parado.'
    exit 0
}

$mongoProcessId = $listener.OwningProcess
$process = Get-Process -Id $mongoProcessId -ErrorAction Stop
$processPath = [IO.Path]::GetFullPath($process.Path)

if (-not $processPath.Equals($mongodPath, [StringComparison]::OrdinalIgnoreCase)) {
    throw "A porta 27017 pertence a outro processo: $processPath"
}

Stop-Process -Id $mongoProcessId
[void]$process.WaitForExit(10000)
Remove-Item -LiteralPath $pidFile -Force -ErrorAction SilentlyContinue

Write-Host 'MongoDB encerrado com segurança.'
