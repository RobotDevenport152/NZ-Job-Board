# NZJobs — start both backend and frontend
# Run from the nz-job-board directory: .\start.ps1

$root = $PSScriptRoot

# Seed the database (idempotent — clears and repopulates)
Write-Host "Seeding database..." -ForegroundColor Cyan
Push-Location "$root\server"
npx ts-node src/scripts/seed.ts
Pop-Location

# Start server in a new window
Write-Host "Starting API server on port 5000..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\server'; npm run dev" -WindowStyle Normal

Start-Sleep -Seconds 3

# Start client in a new window
Write-Host "Starting frontend on port 5173..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\client'; npm run dev" -WindowStyle Normal

Start-Sleep -Seconds 3

Write-Host ""
Write-Host "NZJobs is running:" -ForegroundColor Green
Write-Host "  Frontend: http://localhost:5173" -ForegroundColor White
Write-Host "  API:      http://localhost:5000/api/v1/health" -ForegroundColor White
Write-Host ""
Write-Host "Close the two new PowerShell windows to stop the servers." -ForegroundColor Gray
