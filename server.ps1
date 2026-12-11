$ErrorActionPreference = "Stop"

$port = 8000
if ($env:PORT) {
    $parsedPort = 0
    if (-not [int]::TryParse($env:PORT, [ref]$parsedPort) -or $parsedPort -lt 1 -or $parsedPort -gt 65535) {
        throw "PORT must be a number between 1 and 65535."
    }
    $port = $parsedPort
}

$root = [System.IO.Path]::GetFullPath($PSScriptRoot)
$rootPrefix = $root.TrimEnd([System.IO.Path]::DirectorySeparatorChar) + [System.IO.Path]::DirectorySeparatorChar
$listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Any, $port)

$contentTypes = @{
    ".html" = "text/html; charset=utf-8"
    ".css"  = "text/css; charset=utf-8"
    ".js"   = "text/javascript; charset=utf-8"
    ".json" = "application/json; charset=utf-8"
    ".jpg"  = "image/jpeg"
    ".jpeg" = "image/jpeg"
    ".png"  = "image/png"
    ".gif"  = "image/gif"
    ".svg"  = "image/svg+xml"
    ".ico"  = "image/x-icon"
    ".webp" = "image/webp"
}

try {
    $listener.Start()
    Write-Host "StudentProject is available on this computer:"
    Write-Host ("  http://localhost:{0}/" -f $port)

    $addresses = [System.Collections.Generic.List[string]]::new()
    foreach ($adapter in [System.Net.NetworkInformation.NetworkInterface]::GetAllNetworkInterfaces()) {
        if ($adapter.OperationalStatus -ne [System.Net.NetworkInformation.OperationalStatus]::Up) {
            continue
        }

        foreach ($unicast in $adapter.GetIPProperties().UnicastAddresses) {
            $address = $unicast.Address
            if ($address.AddressFamily -eq [System.Net.Sockets.AddressFamily]::InterNetwork -and
                -not [System.Net.IPAddress]::IsLoopback($address) -and
                -not $address.ToString().StartsWith("169.254.")) {
                $addresses.Add($address.ToString())
            }
        }
    }

    if ($addresses.Count -gt 0) {
        Write-Host "Open one of these addresses on another device connected to the same network:"
        foreach ($address in ($addresses | Select-Object -Unique)) {
            Write-Host ("  http://{0}:{1}/" -f $address, $port)
        }
    } else {
        Write-Warning "No local IPv4 address was found. Connect this computer to Wi-Fi or Ethernet and restart the server."
    }

    Write-Host "Press Ctrl+C to stop the server."

    while ($true) {
        $client = $listener.AcceptTcpClient()
        try {
            $client.ReceiveTimeout = 5000
            $client.SendTimeout = 5000
            $stream = $client.GetStream()
            $reader = [System.IO.StreamReader]::new($stream, [System.Text.Encoding]::ASCII, $false, 1024, $true)

            $requestLine = $reader.ReadLine()
            while (($headerLine = $reader.ReadLine()) -and $headerLine.Length -gt 0) { }

            if (-not $requestLine) {
                continue
            }

            $parts = $requestLine.Split(" ")
            if ($parts.Length -lt 2 -or ($parts[0] -ne "GET" -and $parts[0] -ne "HEAD")) {
                $status = "405 Method Not Allowed"
                $body = [System.Text.Encoding]::UTF8.GetBytes("Method Not Allowed")
                $contentType = "text/plain; charset=utf-8"
            } else {
                $encodedPath = $parts[1].Split("?")[0]
                $relativePath = [System.Uri]::UnescapeDataString($encodedPath.TrimStart("/").Replace("/", [System.IO.Path]::DirectorySeparatorChar))
                if ([string]::IsNullOrWhiteSpace($relativePath)) {
                    $relativePath = "index.html"
                }

                $filePath = [System.IO.Path]::GetFullPath([System.IO.Path]::Combine($root, $relativePath))
                if (-not $filePath.StartsWith($rootPrefix, [System.StringComparison]::OrdinalIgnoreCase) -or
                    -not [System.IO.File]::Exists($filePath)) {
                    $status = "404 Not Found"
                    $body = [System.Text.Encoding]::UTF8.GetBytes("Not Found")
                    $contentType = "text/plain; charset=utf-8"
                } else {
                    $status = "200 OK"
                    $body = [System.IO.File]::ReadAllBytes($filePath)
                    $extension = [System.IO.Path]::GetExtension($filePath).ToLowerInvariant()
                    if ($contentTypes.ContainsKey($extension)) {
                        $contentType = $contentTypes[$extension]
                    } else {
                        $contentType = "application/octet-stream"
                    }
                }
            }

            $responseHeaders = "HTTP/1.1 $status`r`nContent-Type: $contentType`r`nContent-Length: $($body.Length)`r`nConnection: close`r`nX-Content-Type-Options: nosniff`r`n`r`n"
            $headerBytes = [System.Text.Encoding]::ASCII.GetBytes($responseHeaders)
            $stream.Write($headerBytes, 0, $headerBytes.Length)
            if ($parts.Length -ge 1 -and $parts[0] -eq "GET") {
                $stream.Write($body, 0, $body.Length)
            }
        } catch {
            Write-Warning ("Request failed: {0}" -f $_.Exception.Message)
        } finally {
            if ($client) {
                $client.Close()
            }
        }
    }
} finally {
    $listener.Stop()
}
