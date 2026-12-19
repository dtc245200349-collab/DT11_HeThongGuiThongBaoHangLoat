param([switch]$Nhanh, [switch]$Demo)
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
if ($Nhanh) { docker compose up -d --no-build --wait }
else { docker compose up -d --build --wait }
if ($LASTEXITCODE) { throw "Kiểm tra Docker Desktop. Nếu chưa có bản build, hãy chạy Chay.cmd." }
$url = "http://127.0.0.1:18106"
foreach ($i in 1..60) {
    try {
        $page = Invoke-WebRequest "$url/" -TimeoutSec 3
        if ($page.Content -match "NotifyLab") { break }
    } catch { if ($i -eq 60) { throw } }
    if ($i -eq 60) { throw "Chưa có giao diện. Hãy chạy Chay.cmd để build lại." }
    Start-Sleep 1
}
Write-Host "NotifyLab Studio  $url/"
Write-Host "Mailpit           http://localhost:18168"
Write-Host "RabbitMQ          http://localhost:18167"
Write-Host "Dừng trong thư mục Tuan6 bằng docker compose down"
if ($Demo) { dotnet run --project Client }
else { Start-Process "$url/" }
