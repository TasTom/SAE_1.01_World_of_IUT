# Install only the video encoder, preserving browser caches used by other tools.
$ErrorActionPreference = 'Stop'
$playwright = Join-Path $PSScriptRoot 'node_modules/.bin/playwright.cmd'
if (-not (Test-Path -LiteralPath $playwright)) {
    throw 'Installer d abord les dependances de web/tools/browser-qa.'
}
$oldSkipGc = $env:PLAYWRIGHT_SKIP_BROWSER_GC
try {
    $env:PLAYWRIGHT_SKIP_BROWSER_GC = '1'
    & $playwright install ffmpeg
    $result = $LASTEXITCODE
} finally {
    $env:PLAYWRIGHT_SKIP_BROWSER_GC = $oldSkipGc
}
exit $result
