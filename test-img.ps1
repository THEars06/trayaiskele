$ProgressPreference = 'SilentlyContinue'
try {
  $r = Invoke-WebRequest -Uri 'http://localhost:3000/img/1777718199901-710069516.png' -Method Head -UseBasicParsing
  Write-Host ("Status: {0}" -f $r.StatusCode)
  Write-Host ("ContentType: {0}" -f $r.Headers['Content-Type'])
  Write-Host ("ContentLength: {0}" -f $r.Headers['Content-Length'])
} catch {
  Write-Host ("ERROR: {0}" -f $_.Exception.Message)
  if ($_.Exception.Response) {
    Write-Host ("StatusCode: {0}" -f [int]$_.Exception.Response.StatusCode)
  }
}
