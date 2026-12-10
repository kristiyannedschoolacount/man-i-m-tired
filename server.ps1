$server = New-Object System.Net.HttpListener
$server.Prefixes.Add('http://localhost:8085/')
$server.Start()
Write-Host "Server running at http://localhost:8085/"

# Content type map
$contentTypeMap = @{
    '.html' = 'text/html'
    '.css' = 'text/css'
    '.js' = 'application/javascript'
    '.json' = 'application/json'
    '.png' = 'image/png'
    '.jpg' = 'image/jpeg'
    '.svg' = 'image/svg+xml'
}

while($true) {
    try {
        $ctx = $server.GetContext()
        if ($ctx -eq $null) { continue }
        $path = $ctx.Request.Url.LocalPath.TrimStart('/')
        if($path -eq '') { $path = 'index.html' }
        if(Test-Path $path) {
            $bytes = [IO.File]::ReadAllBytes($path)
            $ext = [System.IO.Path]::GetExtension($path).ToLower()
            $contentType = if($contentTypeMap.ContainsKey($ext)) { $contentTypeMap[$ext] } else { 'text/plain' }
            $ctx.Response.ContentType = $contentType
            $ctx.Response.ContentLength64 = $bytes.Length
            $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
        } else {
            $ctx.Response.StatusCode = 404
        }
        $ctx.Response.Close()
    } catch {
        if ($ctx) { $ctx.Response.Close() }
    }
}