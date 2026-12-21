#Requires -Version 7.0
param(
  [Parameter(Mandatory)][ValidatePattern('^[a-z0-9][a-z0-9-]*$')][string]$Instance,
  [Parameter(Mandatory)][ValidatePattern('^sha256:[a-f0-9]{64}$')][string]$Digest,
  [Parameter(Mandatory)][string]$OutputDirectory,
  [switch]$Memory
)
$ErrorActionPreference='Stop'
if(Test-Path -LiteralPath $OutputDirectory){throw 'Choisir un nouveau répertoire de sortie.'}
New-Item -ItemType Directory -Path $OutputDirectory | Out-Null
foreach($side in 'a','b'){
  $target=Join-Path $OutputDirectory "guildops-$side"
  Copy-Item -Recurse -LiteralPath "$PSScriptRoot/packs/guildops-$side" -Destination $target
  New-Item -ItemType Directory "$target/manifests" | Out-Null
  $yaml=Get-Content "$PSScriptRoot/deploy/$side.yaml" -Raw
  $yaml=$yaml.Replace('.demo.localtest.me',".$Instance.localtest.me") -replace 'sha256:[a-f0-9]{64}',$Digest
  if($Memory){$yaml=$yaml -replace '(?ms)^        - name: PGHOST.*?(?=^---)',''}
  $yaml | Set-Content "$target/manifests/app.yaml" -Encoding utf8NoBOM
}
