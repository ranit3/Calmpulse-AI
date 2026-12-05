Write-Host "====================================================================" -ForegroundColor Cyan
Write-Host "                  CalmPulse Health Chatbot" -ForegroundColor Green
Write-Host "            Model: inclusionai/ling-3.0-flash-vl:free" -ForegroundColor White
Write-Host "====================================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Opening http://127.0.0.1:8000 in your browser..." -ForegroundColor Yellow
Start-Process "http://127.0.0.1:8000"
python main.py
