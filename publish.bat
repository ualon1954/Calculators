@echo off
call "%~dp0publish_github.bat"
set "publish_exit=%ERRORLEVEL%"
echo.
pause
exit /b %publish_exit%
