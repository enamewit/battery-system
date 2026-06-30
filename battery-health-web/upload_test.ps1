$csvPath = "e:\JetBrains\batterysystem\battery-health-web\test_data.csv"

# 读取CSV文件内容
$csvContent = Get-Content -Path $csvPath -Raw

Write-Host "上传的CSV内容："
Write-Host $csvContent
Write-Host ""

# 创建临时文件来保存FormData
$boundary = [System.Guid]::NewGuid().ToString()
$LF = "`r`n"
$bodyLines = @(
  "--$boundary",
  'Content-Disposition: form-data; name="file"; filename="test_data.csv"',
  'Content-Type: text/csv',
  '',
  $csvContent,
  "--$boundary--",
  ''
)

$body = $bodyLines -join $LF

Write-Host "发送请求到：http://localhost:8081/data/upload"

try {
  $response = Invoke-RestMethod -Uri 'http://localhost:8081/data/upload' -Method Post -Body $body -ContentType "multipart/form-data; boundary=$boundary"
  
  Write-Host "上传成功！响应内容："
  $response | ConvertTo-Json -Depth 10
}
catch {
  Write-Host "上传失败："
  Write-Host $_.Exception.Message
  Write-Host $_.Exception.Response.StatusCode.value__
}
