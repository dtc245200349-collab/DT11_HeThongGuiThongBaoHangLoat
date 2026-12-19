param([int]$Tuan=0, [switch]$Nhanh)
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath (Join-Path $PSScriptRoot "Lưu Quang Lực - dtc245200349/DuAn/DT11_HeThongGuiThongBaoHangLoat")
if ($Tuan -eq 0) {
    $Tuan = Get-ChildItem -Directory | Where-Object {
        $_.Name -match '^Tuan[0-9]+$' -and (Test-Path "$($_.FullName)/Chay.ps1")
    } | ForEach-Object { [int]$_.Name.Substring(4) } | Measure-Object -Maximum | Select-Object -ExpandProperty Maximum
}
if ($Tuan -eq 1) { Get-Content ./Tuan1/README.md; return }
if (!(Test-Path "./Tuan$Tuan/Chay.ps1")) { throw "Chưa có bản chạy tuần $Tuan" }
Write-Host "NotifyLab | Bản tích hợp đến tuần $Tuan"
if ($Tuan -eq 6) {
    & "./Tuan6/Chay.ps1" -Nhanh:$Nhanh
    return
}
if ($Nhanh) {
    docker compose -f "Tuan$Tuan/docker-compose.yml" up -d --no-build --wait
    if ($LASTEXITCODE) { throw "Cần chạy bản đầy đủ trước." }
    dotnet run --no-build --project "Tuan$Tuan/Client"
} else {
    & "./Tuan$Tuan/Chay.ps1"
}
if ($LASTEXITCODE) { throw "Chạy thử thất bại, xem lỗi phía trên." }
Write-Host "Danh sách chiến dịch: http://localhost:$(18100+$Tuan)/campaigns"

Write-Host "Dừng trong thư mục Tuan$Tuan bằng docker compose down"


