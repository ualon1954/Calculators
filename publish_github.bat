@echo off
setlocal
title Calculators - Publish to GitHub
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0publish_github.ps1"
set "publish_exit=%ERRORLEVEL%"
echo.
pause
exit /b %publish_exit%
