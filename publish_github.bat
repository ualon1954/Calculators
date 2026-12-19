@echo off
setlocal EnableExtensions DisableDelayedExpansion
cd /d "%~dp0"
set "CALCULATORS_PUBLISH_VERSION="
set "CALCULATORS_UPSTREAM="
set "CALCULATORS_BRANCH="
set "CALCULATORS_REMOTE="
set "CALCULATORS_REMOTE_BRANCH="
if not exist "index.html" goto package_error
if not exist "js\version.js" goto version_error
for /f "tokens=2 delims='" %%V in ('findstr /c:"Object.freeze({version:" "js\version.js"') do set "CALCULATORS_PUBLISH_VERSION=%%V"
if not defined CALCULATORS_PUBLISH_VERSION goto version_error
git rev-parse --is-inside-work-tree >nul 2>&1
if errorlevel 1 goto repository_error
git rev-parse -q --verify MERGE_HEAD >nul 2>&1
if not errorlevel 1 goto operation_error
git rev-parse -q --verify CHERRY_PICK_HEAD >nul 2>&1
if not errorlevel 1 goto operation_error
for /f "delims=" %%G in ('git rev-parse --git-path rebase-merge') do if exist "%%G" goto operation_error
for /f "delims=" %%G in ('git rev-parse --git-path rebase-apply') do if exist "%%G" goto operation_error
for /f "delims=" %%B in ('git symbolic-ref --short HEAD 2^>nul') do set "CALCULATORS_BRANCH=%%B"
if not defined CALCULATORS_BRANCH goto upstream_error
for /f "delims=" %%R in ('git config --get "branch.%CALCULATORS_BRANCH%.remote"') do set "CALCULATORS_REMOTE=%%R"
for /f "delims=" %%M in ('git config --get "branch.%CALCULATORS_BRANCH%.merge"') do set "CALCULATORS_REMOTE_BRANCH=%%M"
if not defined CALCULATORS_REMOTE goto upstream_error
if not defined CALCULATORS_REMOTE_BRANCH goto upstream_error
git add --all -- .
if errorlevel 1 exit /b 1
git diff --cached --quiet
if errorlevel 2 exit /b 1
if not errorlevel 1 goto synchronize
git commit -m "Calculators %CALCULATORS_PUBLISH_VERSION%"
if errorlevel 1 exit /b 1
:synchronize
rem Local changes are committed before merging. Never force-push or replace remote work.
for /f "delims=" %%S in ('git status --porcelain') do goto dirty_error
echo Synchronizing remote changes...
git fetch "%CALCULATORS_REMOTE%"
if errorlevel 1 goto fetch_error
for /f "delims=" %%U in ('git rev-parse --abbrev-ref --symbolic-full-name "@{u}" 2^>nul') do set "CALCULATORS_UPSTREAM=%%U"
if not defined CALCULATORS_UPSTREAM goto upstream_error
git merge --no-edit "%CALCULATORS_UPSTREAM%"
if errorlevel 1 goto merge_error
:publish_push
git push
if errorlevel 1 goto push_error
echo Published %CALCULATORS_PUBLISH_VERSION%
exit /b 0
:merge_error
git rev-parse -q --verify MERGE_HEAD >nul 2>&1
if errorlevel 1 goto conflict_error
rem Only the already-authorized custom domain can be resolved automatically.
set "CALCULATORS_CNAME_CONFLICT="
for /f "delims=" %%F in ('git diff --name-only --diff-filter=U') do (
  if not "%%F"=="CNAME" goto merge_abort
  set "CALCULATORS_CNAME_CONFLICT=1"
)
if not defined CALCULATORS_CNAME_CONFLICT goto merge_abort
git show HEAD:CNAME >nul 2>&1
if errorlevel 1 goto merge_abort
set "CALCULATORS_DOMAIN_VALID="
for /f "delims=" %%D in ('git show HEAD:CNAME') do (
  if not "%%D"=="ualondev.com" goto merge_abort
  set "CALCULATORS_DOMAIN_VALID=1"
)
if not defined CALCULATORS_DOMAIN_VALID goto merge_abort
echo Resolving CNAME using the configured domain ualondev.com...
git checkout --ours -- CNAME
if errorlevel 1 goto merge_abort
git add -- CNAME
if errorlevel 1 goto merge_abort
git commit --no-edit
if errorlevel 1 goto merge_abort
goto publish_push
:merge_abort
git merge --abort
if errorlevel 1 goto abort_error
:conflict_error
echo Remote changes conflict with local files. Publishing stopped; no push was made.
echo Your local commit is saved. Send the conflict messages for review.
exit /b 1
:abort_error
echo Merge could not be rolled back automatically. Publishing stopped; no push was made.
echo Do not overwrite files. Send this output for review.
exit /b 1
:fetch_error
echo Could not synchronize with the remote repository. Your local commit is saved.
echo Check the connection or GitHub sign-in, then run publish again.
exit /b 1
:push_error
echo Push was rejected or failed. Your local commits are saved. Run publish again to synchronize.
exit /b 1
:dirty_error
echo Uncommitted files remain after committing. Publishing stopped before synchronization.
exit /b 1
:operation_error
echo An unfinished merge, rebase, or cherry-pick exists. Publishing stopped before changing files.
exit /b 1
:upstream_error
echo This branch has no configured upstream. Publishing stopped before changing files.
exit /b 1
:repository_error
echo This folder is not an initialized Git repository. Nothing was published.
exit /b 1
:version_error
echo Could not read the version from js\version.js. Nothing was published.
exit /b 1
:package_error
echo Extract the GITHUB package into the website repository. index.html must be next to this file.
exit /b 1
