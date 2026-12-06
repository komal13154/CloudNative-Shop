$ErrorActionPreference = "Stop"
$base = if ($env:BASE_URL) { $env:BASE_URL } else { "http://localhost:3000" }
Write-Host "Checking API health at $base"
$health = Invoke-RestMethod "$base/healthz"
if ($health.status -ne "ok") { throw "Health check failed" }
$products = Invoke-RestMethod "$base/api/products"
if ($products.Count -lt 1) { throw "No products returned" }
Write-Host "Smoke checks passed. Product count: $($products.Count)"
