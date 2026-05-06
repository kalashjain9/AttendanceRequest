$ErrorActionPreference = 'Stop'

Write-Host 'Starting AttendanceRequest full dev stack...'

$dockerDesktop = 'C:\Program Files\Docker\Docker\Docker Desktop.exe'
if (-not (docker info *> $null)) {
  if (Test-Path $dockerDesktop) {
    Start-Process $dockerDesktop
    Write-Host 'Starting Docker Desktop...'
    Start-Sleep -Seconds 8
  }
}

$ready = $false
for ($i = 0; $i -lt 40; $i++) {
  docker info *> $null
  if ($LASTEXITCODE -eq 0) { $ready = $true; break }
  Start-Sleep -Seconds 2
}
if (-not $ready) {
  throw 'Docker engine is not ready. Please open Docker Desktop manually.'
}

$container = docker ps -a --filter "name=attendance-pg" --format "{{.Names}}"
if ($container -eq 'attendance-pg') {
  docker start attendance-pg *> $null
  Write-Host 'PostgreSQL container started.'
} else {
  docker run --name attendance-pg -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=attendance_automation -p 5433:5432 -d postgres:16-alpine *> $null
  Write-Host 'PostgreSQL container created and started.'
}

Start-Process powershell -ArgumentList '-NoExit', '-Command', "Set-Location 'd:\AttendanceRequest\backend'; npm run dev"
Start-Process powershell -ArgumentList '-NoExit', '-Command', "Set-Location 'd:\AttendanceRequest\frontend'; npm run dev"

Write-Host 'Backend and frontend terminals launched.'
Write-Host 'Backend: http://localhost:5000'
Write-Host 'Frontend: http://localhost:3000 (or next free port)'
