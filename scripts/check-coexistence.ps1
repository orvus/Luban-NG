# Only for the disposable GitHub-hosted CI machine. Never run on a workstation.
$ErrorActionPreference = 'Stop'
if ($env:GITHUB_ACTIONS -ne 'true' -or $env:NG_RUNNER -ne 'github-hosted' -or
    $env:RUNNER_OS -ne 'Windows' -or $env:RUNNER_ARCH -ne 'X64') {
    throw 'Coexistence checks require a GitHub-hosted Windows x64 runner.'
}

$package = Get-Content -Raw 'src/package.json' | ConvertFrom-Json
$setup = Get-Item "output/Luban-NG-$($package.version)-win-x64.exe"
$hash = (Get-FileHash -LiteralPath $setup.FullName -Algorithm SHA256).Hash
$signature = (Get-AuthenticodeSignature -LiteralPath $setup.FullName).Status.ToString()
if ($signature -ne "NotSigned") { throw "Unexpected signature status: $signature" }
Write-Output "Testing $($setup.Name) $signature SHA256 $hash"
$programs = Join-Path $env:LOCALAPPDATA 'Programs'
$target = Join-Path $programs 'Luban-NG'
$exe = Join-Path $target 'Luban-NG.exe'
$uninstaller = Join-Path $target 'Uninstall Luban-NG.exe'
$menu = [Environment]::GetFolderPath('Programs')
$shortcut = Join-Path $menu 'Luban NG.lnk'
$marker = [guid]::NewGuid().ToString()
$witnesses = @()
$extensions = @('snapcnc', 'snaplzr', 'snap3dp')

foreach ($path in @($target, $shortcut)) {
    if (Test-Path -LiteralPath $path) { throw "Nonempty runner, unexpected $path" }
}
foreach ($name in @('Luban', 'Snapmaker Luban', 'snapmaker-luban', 'Luban Next', 'Luban NG')) {
    $directories = @(Join-Path $env:APPDATA $name)
    if ($name -ne 'Luban NG') { $directories += Join-Path $programs $name }
    if ($name -eq 'Luban Next') { $directories += Join-Path $env:ProgramFiles $name }
    foreach ($directory in $directories) {
        if (Test-Path -LiteralPath $directory) { throw "Existing profile or installation: $directory" }
        New-Item -ItemType Directory -Path $directory | Out-Null
        $witness = Join-Path $directory 'config.json'
        Set-Content -LiteralPath $witness -Value "{`"marker`":`"$marker`"}" -NoNewline
        $witnesses += $witness
    }
}
foreach ($ext in $extensions) {
    $key = "HKCU:\Software\Classes\.$ext"
    if (Test-Path $key) { throw "Existing association: $ext" }
    New-Item -Path $key -Value "LubanNext.Test.$ext" | Out-Null
}

function Assert-ProfilesAndAssociations {
    foreach ($witness in $witnesses) {
        if ((Get-Content -LiteralPath $witness -Raw) -ne "{`"marker`":`"$marker`"}") {
            throw "Changed marker: $witness"
        }
    }
    foreach ($ext in $extensions) {
        if ((Get-Item "HKCU:\Software\Classes\.$ext").GetValue('') -ne "LubanNext.Test.$ext") {
            throw "Changed association: $ext"
        }
    }
}

function Invoke-SilentSetup([string]$File) {
    $result = Start-Process -FilePath $File -ArgumentList '/S', '/currentuser' -PassThru -Wait
    if ($result.ExitCode -ne 0) { throw "Unexpected exit code $($result.ExitCode) for $File" }
}

Assert-ProfilesAndAssociations
Invoke-SilentSetup $setup.FullName
Assert-ProfilesAndAssociations
foreach ($path in @($exe, $uninstaller, $shortcut)) {
    if (-not (Test-Path -LiteralPath $path -PathType Leaf)) { throw "Missing $path" }
}
Write-Output 'Installed per user. NG shortcut, executable, existing profiles and associations verified.'
# Load only packaged modules in Electron's Node runtime. Never start discovery.
$env:ELECTRON_RUN_AS_NODE = '1'
try {
    $appRoot = Join-Path $target 'resources/app'
    $probe = Join-Path $env:RUNNER_TEMP 'ng-installed.cjs'
    @'
const path = require('path');
const load = require('module').createRequire(path.join(process.argv[2], 'package.json'));
if (load('./package.json').productName !== 'Luban NG') throw Error('Wrong package');
load('font-scanner');
load('serialport');
load('./src/electron-app/ngProfile');
for (const file of ['./src/main.js', './src/server-cli.js', './src/server/index.js', './src/server/Pool.worker.js', './src/app/index.html']) {
    load.resolve(file);
}
'@ | Set-Content -LiteralPath $probe -Encoding utf8
    $runtime = Start-Process -FilePath $exe -Wait -PassThru -ArgumentList "`"$probe`" `"$appRoot`""
    if ($runtime.ExitCode -ne 0) { throw "Packaged runtime failed with $($runtime.ExitCode)" }
} finally {
    Remove-Item Env:ELECTRON_RUN_AS_NODE
}
Invoke-SilentSetup $uninstaller
for ($n = 0; $n -lt 30 -and (Test-Path -LiteralPath $exe); $n++) { Start-Sleep -Seconds 1 }
foreach ($path in @($exe, $shortcut)) {
    if (Test-Path -LiteralPath $path) { throw "Unexpected residue: $path" }
}
Assert-ProfilesAndAssociations
Write-Output 'Uninstalled. All marker files and project associations preserved.'

$drop = '.luban-ng/ci/test'
$copy = Join-Path $drop $setup.Name
Copy-Item -LiteralPath $setup.FullName -Destination $copy
if ((Get-FileHash -LiteralPath $copy -Algorithm SHA256).Hash -ne $hash) { throw 'Installer changed' }
"$hash  $($setup.Name)" | Set-Content -LiteralPath "$drop/SHA256SUMS" -Encoding utf8NoBOM
@{
    revision = $env:GITHUB_SHA
    version = $package.version
    filename = $setup.Name
    signature = $signature
    sha256 = $hash
    runner = $env:ImageVersion
    run = "$env:GITHUB_SERVER_URL/$env:GITHUB_REPOSITORY/actions/runs/$env:GITHUB_RUN_ID"
} | ConvertTo-Json | Set-Content -LiteralPath "$drop/installer.json" -Encoding utf8NoBOM
