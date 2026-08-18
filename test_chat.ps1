$loginResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" -Method Post -ContentType "application/json" -Body '{"email": "admin@jelajahgunung.local", "password": "Admin12345!"}'
$headers = @{ "Authorization" = "Bearer $($loginResponse.token)" }
$body = '{"messages": [{"role": "user", "content": "Rekomendasi gunung"}]}'
try {
  $resChat = Invoke-RestMethod -Uri "http://localhost:5000/api/mountains/chat/utama" -Method Post -ContentType "application/json" -Headers $headers -Body $body
  $resChat | ConvertTo-Json
} catch {
  Write-Host "Error status:" $_.Exception.Response.StatusCode
  $streamReader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
  $streamReader.ReadToEnd()
}
