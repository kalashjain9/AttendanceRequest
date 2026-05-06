$ErrorActionPreference = 'SilentlyContinue'

Write-Host 'Stopping AttendanceRequest dev stack...'

Get-CimInstance Win32_Process |
  Where-Object {
    ($_.Name -eq 'node.exe' -or $_.Name -eq 'npm.cmd') -and
    ($_.CommandLine -match 'AttendanceRequest\\backend' -or $_.CommandLine -match 'AttendanceRequest\\frontend' -or $_.CommandLine -match 'vite' -or $_.CommandLine -match 'nodemon')
  } |
  ForEach-Object { Stop-Process -Id $_.ProcessId -Force }

if ((docker ps --filter "name=attendance-pg" --format "{{.Names}}") -eq 'attendance-pg') {
  docker stop attendance-pg *> $null
  Write-Host 'PostgreSQL container stopped.'
}

Write-Host 'Done.'
