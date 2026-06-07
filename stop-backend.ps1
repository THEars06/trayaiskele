$port = 3001
$conns = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
foreach ($c in $conns) {
  try {
    Stop-Process -Id $c.OwningProcess -Force -ErrorAction Stop
    Write-Host ("Killed PID {0}" -f $c.OwningProcess)
  } catch {
    Write-Host ("Failed to kill PID {0}: {1}" -f $c.OwningProcess, $_.Exception.Message)
  }
}
Start-Sleep -Seconds 2
$still = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
if ($still) { Write-Host "STILL LISTENING" } else { Write-Host "PORT FREE" }
