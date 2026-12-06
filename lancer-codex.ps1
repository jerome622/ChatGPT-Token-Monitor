# Lance l'appli de bureau Codex avec Token Monitor dedans (port de controle local 127.0.0.1:9222 uniquement).
$port = 9222
$dossier = Split-Path -Parent $MyInvocation.MyCommand.Path
$pkg = Get-AppxPackage OpenAI.Codex | Select-Object -First 1
if (-not $pkg) { Write-Host "Appli Codex introuvable"; exit 1 }
$exe = Join-Path $pkg.InstallLocation "app\ChatGPT.exe"

function PortOuvert { try { Invoke-WebRequest "http://127.0.0.1:$port/json/version" -UseBasicParsing -TimeoutSec 2 | Out-Null; $true } catch { $false } }

if (-not (PortOuvert)) {
    # appli deja ouverte sans le port : on la ferme en douceur (les conversations sont gardees par l'appli) puis on la relance
    $deja = Get-Process ChatGPT -ErrorAction SilentlyContinue
    if ($deja) {
        $deja | ForEach-Object { $_.CloseMainWindow() | Out-Null }
        Start-Sleep 5
        Get-Process ChatGPT -ErrorAction SilentlyContinue | Stop-Process -Force
        Start-Sleep 2
    }
    Start-Process $exe -ArgumentList "--remote-debugging-port=$port"
    for ($i = 0; $i -lt 30 -and -not (PortOuvert); $i++) { Start-Sleep 1 }
}

# un seul injecteur a la fois
if (-not (Get-CimInstance Win32_Process -Filter "Name='node.exe'" | Where-Object { $_.CommandLine -match 'injecteur\.mjs' })) {
    Start-Process node -ArgumentList "`"$dossier\injecteur.mjs`"", $port -WindowStyle Hidden
}
