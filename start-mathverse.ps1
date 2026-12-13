$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ServerScript = Join-Path $ScriptDir "backend\server.ps1"
Start-Process "http://localhost:8080/"
& powershell -ExecutionPolicy Bypass -File $ServerScript -Port 8080