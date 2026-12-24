# Windows entrypoint for the pinned development-only Playwright CLI.
# Extra arguments are passed as an array, never evaluated as shell code.
$ErrorActionPreference = 'Stop'
$cli = Join-Path $PSScriptRoot 'node_modules/.bin/playwright-cli.cmd'
if (-not (Test-Path -LiteralPath $cli)) {
    throw 'Outil absent. Executer : npm.cmd ci --prefix web/tools/browser-qa --ignore-scripts'
}
$repoRoot = Split-Path (Split-Path (Split-Path $PSScriptRoot -Parent) -Parent) -Parent
$config = Join-Path $PSScriptRoot 'cli.config.json'
$cliArguments = @('--help')
if ($args.Count) { $cliArguments = @($args) }
$sessionArguments = @('-s=vaeloria-review')
# --config is accepted by open; subsequent commands reuse that session's config.
if ($cliArguments[0] -eq 'open') { $sessionArguments += "--config=$config" }
Push-Location -LiteralPath $repoRoot
try {
    & $cli @sessionArguments @cliArguments
    $result = $LASTEXITCODE
} finally {
    Pop-Location
}
exit $result
