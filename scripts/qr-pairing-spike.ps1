# QRP-T01: run the magic link spike with one command (see scripts/qr-pairing-spike.README.md).
# Usage from the repo root: powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\qr-pairing-spike.ps1
# Keys live only in this process's environment and are removed in the finally block.
# The file is saved as UTF-8 with BOM so that Windows PowerShell 5.1 reads the Vietnamese text.
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$repo = Split-Path -Parent $PSScriptRoot
Set-Location $repo
$dir = Join-Path $repo 'artifacts\qr-spike'
New-Item -ItemType Directory -Force -Path $dir | Out-Null
$reportFile = Join-Path $dir ('bao-cao-' + (Get-Date -Format 'yyyyMMdd-HHmmss') + '.txt')

function Read-SpikeSecret([string]$label) {
  $secure = Read-Host $label -AsSecureString
  $bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
  try { return [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr) }
  finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }
}

Write-Host "Thư mục ảnh và báo cáo: $dir"
if (-not (Get-ChildItem -Path $dir -Filter '1-url-truoc.*' -ErrorAction SilentlyContinue)) {
  Write-Host 'Chưa thấy ảnh 1-url-truoc.png. Chụp trang Authentication > URL Configuration của staging TRƯỚC khi chạy, lưu vào thư mục trên.'
  Read-Host 'Chụp xong thì nhấn Enter' | Out-Null
}

$names = 'QRP_SPIKE_SUPABASE_URL', 'QRP_SPIKE_ANON_KEY', 'QRP_SPIKE_SERVICE_ROLE_KEY', 'QRP_SPIKE_STORE_NO', 'QRP_SPIKE_CONFIRM_TEST_STORE'
$code = 1
try {
  # Optional local file (artifacts/ is not in Git): {"supabaseUrl": "https://<ref>.supabase.co", "storeNo": 53}.
  # It holds no key. When present, only the two keys are asked, plus one Enter to confirm the store.
  $configFile = Join-Path $dir 'cau-hinh.json'
  $config = $null
  if (Test-Path -LiteralPath $configFile) { $config = Get-Content -LiteralPath $configFile -Raw -Encoding UTF8 | ConvertFrom-Json }
  if ($config) {
    $env:QRP_SPIKE_SUPABASE_URL = [string]$config.supabaseUrl
    $storeNo = [string]$config.storeNo
    Write-Host "Cấu hình đã điền sẵn ($configFile): $($env:QRP_SPIKE_SUPABASE_URL), quán thử số $storeNo."
    if ((Read-Host "Nhấn Enter để chạy với quán thử $storeNo, gõ n để thoát").Trim() -ne '') { Write-Host 'Đã thoát, chưa gọi staging.'; exit 1 }
  } else {
    $env:QRP_SPIKE_SUPABASE_URL = (Read-Host 'Địa chỉ staging (https://<mã project>.supabase.co)').Trim()
  }
  $env:QRP_SPIKE_ANON_KEY = Read-SpikeSecret 'Khóa publishable/anon của staging (nhập ẩn)'
  $env:QRP_SPIKE_SERVICE_ROLE_KEY = Read-SpikeSecret 'Khóa service_role của staging (nhập ẩn)'
  if ($config) {
    $env:QRP_SPIKE_STORE_NO = $storeNo
    $env:QRP_SPIKE_CONFIRM_TEST_STORE = "quan-thu-$storeNo"
  } else {
    $storeNo = (Read-Host 'Số quán thử').Trim()
    $env:QRP_SPIKE_STORE_NO = $storeNo
    $env:QRP_SPIKE_CONFIRM_TEST_STORE = (Read-Host "Gõ quan-thu-$storeNo để xác nhận đây là quán thử trên staging").Trim()
  }
  "LỆNH: powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\qr-pairing-spike.ps1 (gọi node scripts/qr-pairing-spike.mjs --report)" | Out-File -FilePath $reportFile -Encoding utf8
  & node scripts/qr-pairing-spike.mjs --report $reportFile
  $code = $LASTEXITCODE
} finally {
  foreach ($name in $names) { Remove-Item -Path "Env:$name" -ErrorAction SilentlyContinue }
}

Write-Host ''
Write-Host "Đã xóa khóa khỏi môi trường. Báo cáo: $reportFile"
if ($code -eq 2) {
  Write-Host 'Script dừng vì thiếu hoặc sai thông tin (xem các dòng CẤU HÌNH ở trên). Chạy lại lệnh và nhập lại.'
  exit $code
}
Write-Host 'Việc còn lại:'
Write-Host '  - Chụp lại URL Configuration, lưu thành 2-url-sau.png.'
Write-Host '  - Nếu chưa có: 3-otp.png (Email OTP Expiration), 4-rate-limit.png (Rate Limits).'
Write-Host '  - Xem hộp thư quán thử có email mới không.'
Write-Host '  - Báo AI "xong".'
exit $code
