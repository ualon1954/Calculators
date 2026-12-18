@echo off
setlocal EnableExtensions DisableDelayedExpansion
cd /d "%~dp0"
set "CALCULATORS_PUBLISH_VERSION="
if not exist "index.html" goto package_error
if not exist "js\version.js" goto version_error
for /f "tokens=2 delims='" %%V in ('findstr /c:"Object.freeze({version:" "js\version.js"') do set "CALCULATORS_PUBLISH_VERSION=%%V"
if not defined CALCULATORS_PUBLISH_VERSION goto version_error
git add --all -- .
if errorlevel 1 exit /b 1
git diff --cached --quiet
if errorlevel 2 exit /b 1
if not errorlevel 1 goto push
git commit -m "Calculators %CALCULATORS_PUBLISH_VERSION%"
if errorlevel 1 exit /b 1
:push
git push
if errorlevel 1 exit /b 1
echo Published %CALCULATORS_PUBLISH_VERSION%
exit /b 0
:version_error
echo Could not read the version from js\version.js. Nothing was published.
exit /b 1
:package_error
echo Extract the GITHUB package into the website repository. index.html must be next to this file.
exit /b 1
