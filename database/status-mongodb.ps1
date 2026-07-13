$listener = Get-NetTCPConnection -LocalPort 27017 -State Listen -ErrorAction SilentlyContinue |
    Select-Object -First 1

if (-not $listener) {
    Write-Host 'MongoDB: parado'
    exit 1
}

$process = Get-Process -Id $listener.OwningProcess -ErrorAction SilentlyContinue
Write-Host "MongoDB: ativo em $($listener.LocalAddress):27017 (PID $($listener.OwningProcess))"
if ($process.Path) {
    Write-Host "Executável: $($process.Path)"
}
