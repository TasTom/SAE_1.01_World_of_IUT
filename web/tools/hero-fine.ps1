param([switch]$Install)
$ErrorActionPreference='Stop'
$py="$HOME/ComfyUI/venv/Scripts/python.exe"
$bl='C:/Program Files/Blender Foundation/Blender 5.2/blender.exe'
$root='output/playwright/clairval-continu'
function Checked([string]$exe,[string[]]$parameters){
    & $exe @parameters
    if($LASTEXITCODE -ne 0){throw "Echec $exe : $parameters"}
}
function Blender([string]$script,[string[]]$params){
    Checked $bl (@('-b','--factory-startup','--python-exit-code','1','-P',"web/tools/$script.py",'--')+$params)
}
Checked $py @('web/tools/hero-painted.py','--fine','Aurel','Elane')
Blender 'hero-painted-blender' @('--fine','Aurel','Elane')
Checked 'node' @('web/tools/hero-clips.mjs','--fine')
Blender 'hero-verify' @('--fine')
Blender 'hero-angles' @('fine')
Checked $py @('web/tools/hero-inspect.py','fine','--check')
if($Install){
    Checked 'node' @('web/tools/hero-check-mantle.mjs')
    Copy-Item "$root/Aurel/fine/bind.json" web/assets/models/hero-blender-masculine.json
    Copy-Item "$root/Elane/fine/bind.json" web/assets/models/hero-blender-feminine.json
}
