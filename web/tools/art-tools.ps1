# Scope the workstation's art tools to one command, without changing global settings.
# Usage: ./web/tools/art-tools.ps1 check
#        ./web/tools/art-tools.ps1 run web/tools/render-lowpoly-sprites.mjs ...
$ErrorActionPreference = 'Stop'
$configPath = Join-Path $PSScriptRoot 'art-tools.local.json'
if (-not (Test-Path -LiteralPath $configPath)) {
    throw 'Configuration absente : voir docs/ART_TOOLING.md.'
}
$config = Get-Content -LiteralPath $configPath -Raw | ConvertFrom-Json
$action = if ($args.Count) { $args[0] } else { 'check' }
if ($action -notin @('check', 'run')) { throw 'Utiliser check ou run.' }
foreach ($name in @('blenderPath', 'pythonPath', 'nodePath')) {
    if (-not (Test-Path -LiteralPath $config.$name -PathType Leaf)) {
        throw "Executable introuvable : $name = $($config.$name)"
    }
}
if ($action -eq 'check') {
    $nodeVersion = & $config.nodePath --version
    if ($LASTEXITCODE -ne 0) { throw 'Node ne fonctionne pas.' }
    $pythonVersion = & $config.pythonPath -c 'import sys, PIL; print("Python " + sys.version.split()[0] + " / Pillow " + PIL.__version__)'
    if ($LASTEXITCODE -ne 0) { throw 'Python/Pillow ne fonctionne pas.' }
    $blenderVersion = & $config.blenderPath --background --factory-startup --version
    if ($LASTEXITCODE -ne 0) { throw 'Blender ne fonctionne pas.' }
    Write-Output "OK Node $nodeVersion"
    Write-Output "OK $pythonVersion"
    Write-Output "OK $($blenderVersion[0])"
    if (Test-Path -LiteralPath $config.comfyUiPath -PathType Container) {
        Write-Output "OK ComfyUI present : $($config.comfyUiPath)"
    } else {
        Write-Output "INFO ComfyUI absent : $($config.comfyUiPath)"
    }
    try {
        $uri = [Uri]$config.comfyUiUrl
        if ($uri.Host -notin @('127.0.0.1', 'localhost', '[::1]', '::1')) { throw 'Adresse ComfyUI non locale.' }
        $stats = Invoke-RestMethod -Uri ($config.comfyUiUrl.TrimEnd('/') + '/system_stats') -TimeoutSec 3
        if (-not $stats.system) { throw 'Reponse inattendue.' }
        Write-Output "OK API ComfyUI : $($config.comfyUiUrl)"
    } catch {
        Write-Output "INFO API ComfyUI non disponible : $($config.comfyUiUrl)"
    }
    exit 0
}
if ($args.Count -lt 2) { throw 'Indiquer un script Node apres run.' }
$repoRoot = Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
$nodeArguments = @($args | Select-Object -Skip 1)
$oldBlender = $env:BLENDER_PATH
$oldPath = $env:PATH
Push-Location -LiteralPath $repoRoot
try {
    $env:BLENDER_PATH = $config.blenderPath
    $env:PATH = (Split-Path $config.pythonPath -Parent) + [IO.Path]::PathSeparator + $oldPath
    & $config.nodePath @nodeArguments
    $result = $LASTEXITCODE
} finally {
    $env:BLENDER_PATH = $oldBlender
    $env:PATH = $oldPath
    Pop-Location
}
exit $result
