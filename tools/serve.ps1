param([string]$Root, [int]$Port = 8080)
$Root = (Resolve-Path $Root).Path
$types = @{ '.html'='text/html; charset=utf-8'; '.js'='application/javascript; charset=utf-8'; '.css'='text/css; charset=utf-8';
  '.json'='application/json; charset=utf-8'; '.svg'='image/svg+xml'; '.png'='image/png'; '.webp'='image/webp'; '.jpg'='image/jpeg';
  '.jpeg'='image/jpeg'; '.ico'='image/x-icon'; '.txt'='text/plain; charset=utf-8'; '.woff2'='font/woff2'; '.woff'='font/woff' }
$l = New-Object System.Net.HttpListener
$l.Prefixes.Add("http://localhost:$Port/")
$l.Start()
Write-Host "Serving $Root on http://localhost:$Port/"
while ($l.IsListening) {
  $ctx = $l.GetContext()
  try {
    $rel = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath).TrimStart('/') -replace '/', '\'
    $p = Join-Path $Root $rel
    $full = [IO.Path]::GetFullPath($p)
    $status = 200
    if (-not $full.StartsWith($Root)) { $full = Join-Path $Root '404.html'; $status = 404 }
    elseif (Test-Path $full -PathType Container) { $full = Join-Path $full 'index.html' }
    elseif (-not (Test-Path $full) -and (Test-Path "$full.html")) { $full = "$full.html" }
    if (-not (Test-Path $full -PathType Leaf)) { $full = Join-Path $Root '404.html'; $status = 404 }
    $bytes = [IO.File]::ReadAllBytes($full)
    $ext = [IO.Path]::GetExtension($full).ToLower()
    $ctx.Response.StatusCode = $status
    $ctx.Response.ContentType = $(if ($types[$ext]) { $types[$ext] } else { 'application/octet-stream' })
    $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
    Write-Host "$status $($ctx.Request.Url.AbsolutePath)"
  } catch { Write-Host "ERR $_" } finally { $ctx.Response.Close() }
}
