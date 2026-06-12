$root = 'C:\Users\jodag\codigos-generador'
$port = 8000
$listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Any, $port)
$listener.Start()
Write-Host "Servidor privado escuchando en http://localhost:$port"
Write-Host "Ruta personalizada: http://192.168.40.83:$port/codigos"

while ($true) {
    $client = $listener.AcceptTcpClient()
    $stream = $client.GetStream()
    $buffer = New-Object byte[] 4096
    $bytesRead = $stream.Read($buffer, 0, $buffer.Length)

    if ($bytesRead -le 0) {
        $client.Close()
        continue
    }

    $request = [System.Text.Encoding]::ASCII.GetString($buffer, 0, $bytesRead)
    $requestLine = $request.Split([Environment]::NewLine, [System.StringSplitOptions]::RemoveEmptyEntries)[0]
    $parts = $requestLine.Split(' ')

    if ($parts.Length -lt 2) {
        $client.Close()
        continue
    }

    $url = $parts[1]
    $path = [System.Uri]::UnescapeDataString($url.TrimStart('/'))

    if ([string]::IsNullOrWhiteSpace($path) -or $path -eq 'codigos') {
        $fullPath = [System.IO.Path]::Combine($root, 'index.html')
    }
    else {
        $fullPath = [System.IO.Path]::GetFullPath((Join-Path $root $path))

        if (-not [System.IO.File]::Exists($fullPath)) {
            $fullPath = [System.IO.Path]::Combine($root, 'index.html')
        }
    }

    $bytes = [System.IO.File]::ReadAllBytes($fullPath)
    $extension = [System.IO.Path]::GetExtension($fullPath)
    $contentType = 'application/octet-stream'

    switch ($extension) {
        '.html' { $contentType = 'text/html; charset=utf-8' }
        '.css' { $contentType = 'text/css; charset=utf-8' }
        '.js' { $contentType = 'application/javascript; charset=utf-8' }
        '.json' { $contentType = 'application/json; charset=utf-8' }
        '.svg' { $contentType = 'image/svg+xml' }
    }

    $status = 'HTTP/1.1 200 OK'
    $headers = "$status`r`nContent-Type: $contentType`r`nContent-Length: $($bytes.Length)`r`nConnection: close`r`n`r`n"

    $headerBytes = [System.Text.Encoding]::UTF8.GetBytes($headers)
    $stream.Write($headerBytes, 0, $headerBytes.Length)
    $stream.Write($bytes, 0, $bytes.Length)
    $stream.Close()
    $client.Close()
}
