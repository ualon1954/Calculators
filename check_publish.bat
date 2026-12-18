@echo off
setlocal EnableExtensions DisableDelayedExpansion
cd /d "%~dp0"
if not exist "index.html" exit /b 1
if not exist "github-files.txt" exit /b 1
for /f "usebackq delims=" %%F in ("github-files.txt") do if not exist "%%F" goto missing
echo Publication package files are complete. No commit or push was performed.
pause
exit /b 0
:missing
echo A publication file is missing. Extract the complete GITHUB package.
pause
exit /b 1
