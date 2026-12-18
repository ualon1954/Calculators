[CmdletBinding()]
param([switch]$CheckOnly)
$ErrorActionPreference = 'Stop'
$projectDirectory = $PSScriptRoot
Set-Location -LiteralPath $projectDirectory
function Git-Run {
    param([string[]]$Arguments)
    & git @Arguments
    if ($LASTEXITCODE -ne 0) { throw "Git failed ($LASTEXITCODE): $($Arguments[0]). The publication stopped." }
}
try {
    if (-not (Get-Command git -ErrorAction SilentlyContinue)) { throw 'Install Git for Windows, then open publish_github.bat again.' }
    if (-not (Test-Path -LiteralPath 'index.html')) { throw 'Extract the GITHUB package into your website repository first. index.html must be next to this script.' }
    $versionSource = Get-Content -LiteralPath 'js/version.js' -Raw
    if ($versionSource -notmatch "version\s*:\s*'(?<version>Q\d+)'") { throw 'Cannot read the version from js/version.js.' }
    $releaseVersion = $Matches.version
    $manifest = Get-Content -LiteralPath 'publish-manifest.json' -Raw | ConvertFrom-Json
    if ($manifest.version -ne $releaseVersion) { throw 'Version mismatch. Copy the complete GITHUB package before publishing.' }
    $files = @($manifest.files)
    if ($files.Count -lt 10) { throw 'Incomplete publication manifest.' }
    foreach ($file in $files) {
        if ($file -notmatch '^[A-Za-z0-9_.\-/]+$' -or $file -match '(^|/)\.\.(/|$)|(^|/)(backend|\.git)(/|$)') { throw 'Invalid publication file path.' }
        if (-not (Test-Path -LiteralPath $file -PathType Leaf)) { throw "Missing publication file: $file" }
    }
    Write-Host "Calculators $releaseVersion - $($files.Count) publication files verified." -ForegroundColor Cyan
    if ($CheckOnly) { Write-Host 'Check completed. No Git changes or upload were performed.'; exit 0 }
    $newRepository = -not (Test-Path -LiteralPath '.git')
    if ($newRepository) {
        $ancestor = [IO.Directory]::GetParent($projectDirectory)
        while ($ancestor) {
            if (Test-Path -LiteralPath (Join-Path $ancestor.FullName '.git')) { throw 'This directory is inside another repository. Extract the GITHUB package into the repository root.' }
            $ancestor = $ancestor.Parent
        }
        Git-Run -Arguments @('init', '-b', 'main')
    }
    $repoRoot = (& git rev-parse --show-toplevel).Trim()
    if ($LASTEXITCODE -ne 0 -or [IO.Path]::GetFullPath($repoRoot).TrimEnd('\') -ne [IO.Path]::GetFullPath($projectDirectory).TrimEnd('\')) { throw 'Run the publisher from the repository root.' }
    $pending = @(& git diff --cached --name-only)
    if ($LASTEXITCODE -ne 0) { throw 'Cannot inspect the Git staging area.' }
    if ($pending.Count -gt 0) { throw 'There are already staged files. Complete or unstage that work before publishing.' }
    foreach ($marker in @('MERGE_HEAD','CHERRY_PICK_HEAD','REVERT_HEAD','rebase-merge','rebase-apply')) {
        $markerPath = & git rev-parse --git-path $marker
        if (Test-Path -LiteralPath $markerPath) { throw 'Complete the pending Git operation before publishing.' }
    }
    $originUrl = & git config --get remote.origin.url
    if (-not $originUrl) {
        $originUrl = Read-Host 'Paste your GitHub repository URL (https://github.com/OWNER/REPOSITORY.git)'
        if ($originUrl -notmatch '^(https://github\.com/[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+(?:\.git)?|git@github\.com:[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+(?:\.git)?)$') { throw 'A GitHub repository URL is required.' }
        Git-Run -Arguments @('remote','add','origin',$originUrl)
    }
    if ($originUrl -notmatch '^(https://github\.com/|git@github\.com:)') { throw 'The origin remote must point to GitHub.' }
    if ($newRepository) {
        # Attach a newly initialized repository to existing remote history without replacing local files.
        $remoteHead = @(& git ls-remote --symref origin HEAD)
        if ($LASTEXITCODE -ne 0) { throw 'Cannot access GitHub. Complete browser sign-in and try again.' }
        $headRef = $remoteHead | Where-Object { $_ -match '^ref: refs/heads/([^\s]+)\s+HEAD$' } | Select-Object -First 1
        if ($headRef) {
            $remoteBranch = [regex]::Match($headRef,'^ref: refs/heads/([^\s]+)').Groups[1].Value
            Git-Run -Arguments @('fetch','origin',$remoteBranch)
            Git-Run -Arguments @('symbolic-ref','HEAD',"refs/heads/$remoteBranch")
            Git-Run -Arguments @('reset','--mixed','FETCH_HEAD')
        }
    }
    $branch = & git symbolic-ref --quiet --short HEAD
    if ($LASTEXITCODE -ne 0 -or -not $branch) { throw 'Select a normal branch before publishing (detached HEAD is unsupported).' }
    foreach ($key in @('user.name','user.email')) {
        $identity = & git config --get $key
        if (-not $identity) {
            $identity = Read-Host "Enter Git $key (saved only in this repository)"
            if (-not $identity) { throw 'A Git name and email are required for the commit.' }
            Git-Run -Arguments @('config','--local',$key,$identity)
        }
    }
    Write-Host "Publishing Calculators $releaseVersion to $originUrl ($branch)"
    Git-Run -Arguments (@('add','--') + $files)
    & git diff --cached --quiet
    if ($LASTEXITCODE -eq 1) { Git-Run -Arguments @('commit','-m',"Calculators $releaseVersion") }
    elseif ($LASTEXITCODE -ne 0) { throw 'Cannot inspect staged changes.' }
    Git-Run -Arguments @('push','--set-upstream','origin',"HEAD:refs/heads/$branch")
    Write-Host "Calculators $releaseVersion uploaded successfully. GitHub Pages deployment may still be running." -ForegroundColor Green
    exit 0
} catch {
    Write-Host $_.Exception.Message -ForegroundColor Red
    Write-Host 'No force push or automatic merge is used. Review the message above before retrying.'
    exit 1
}

