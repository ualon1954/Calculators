@echo off
setlocal
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0publish_github.ps1" -CheckOnly
set "check_exit=%ERRORLEVEL%"
echo.
pause
exit /b %check_exit%
