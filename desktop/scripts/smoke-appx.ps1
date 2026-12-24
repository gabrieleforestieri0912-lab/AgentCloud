# Prova il pacchetto dello Store: ne firma una COPIA con un certificato usa e
# getta, la installa, esegue smoke.cjs dentro il pacchetto e apre agentcloud://.
# Solo per la CI: aggiunge un certificato fidato alla macchina.
$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot
$temp = Join-Path $env:RUNNER_TEMP "appx"
New-Item -ItemType Directory -Force $temp | Out-Null

$package = Join-Path $temp "test.appx"
Copy-Item (Get-ChildItem "$root\dist\*.appx" | Select-Object -First 1).FullName $package

Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [IO.Compression.ZipFile]::OpenRead($package)
$reader = New-Object IO.StreamReader ($zip.GetEntry("AppxManifest.xml").Open())
[xml]$manifest = $reader.ReadToEnd()
$reader.Dispose(); $zip.Dispose()
$identity = $manifest.Package.Identity

$cert = New-SelfSignedCertificate -Type Custom -Subject $identity.Publisher -KeyUsage DigitalSignature `
  -CertStoreLocation "Cert:\CurrentUser\My" -TextExtension @("2.5.29.37={text}1.3.6.1.5.5.7.3.3", "2.5.29.19={text}")
Export-Certificate -Cert $cert -FilePath "$temp\test.cer" | Out-Null
Import-Certificate "$temp\test.cer" -CertStoreLocation "Cert:\LocalMachine\TrustedPeople" | Out-Null
$signtool = (Get-ChildItem "${env:ProgramFiles(x86)}\Windows Kits\10\bin\*\x64\signtool.exe" | Select-Object -Last 1).FullName
& $signtool sign /fd SHA256 /sha1 $cert.Thumbprint $package
if ($LASTEXITCODE) { throw "signtool failed" }

Add-AppxPackage $package
$app = Get-AppxPackage $identity.Name
$exe = Join-Path $app.InstallLocation "app\AgentCloud.exe"

# Il comando gira nel pacchetto senza console: esito e uscita passano da file.
@"
@echo off
set EXPECT_STORE=1
"$((Get-Command node).Source)" "$PSScriptRoot\smoke.cjs" "$exe" > "$temp\smoke.log" 2>&1
> "$temp\exit.tmp" echo %errorlevel%
move "$temp\exit.tmp" "$temp\exit.txt"
"@ | Set-Content -Encoding ascii "$temp\smoke.cmd"
Invoke-CommandInDesktopPackage -PackageFamilyName $app.PackageFamilyName -AppId $manifest.Package.Applications.Application.Id `
  -Command "cmd.exe" -Args "/c `"$temp\smoke.cmd`"" -PreventBreakaway
for ($i = 0; $i -lt 180 -and -not (Test-Path "$temp\exit.txt"); $i++) { Start-Sleep 1 }
if (Test-Path "$temp\smoke.log") { Get-Content "$temp\smoke.log" }
if (-not (Test-Path "$temp\exit.txt")) { throw "Smoke test in the package did not finish" }
if ((Get-Content "$temp\exit.txt").Trim() -ne "0") { throw "Smoke test in the package failed" }

# Ritorno dall'accesso con Google: il link deve aprire l'app installata.
Start-Process "agentcloud://auth"
for ($i = 0; $i -lt 30; $i++) {
  Start-Sleep 1
  $running = Get-Process AgentCloud -ErrorAction SilentlyContinue | Where-Object { $_.Path -eq $exe }
  if ($running) { break }
}
if (-not $running) { throw "agentcloud:// did not open the installed app" }
Write-Host "ok  agentcloud:// opens the installed app"
$running | Stop-Process -Force
