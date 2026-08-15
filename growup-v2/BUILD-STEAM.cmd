@echo off
setlocal
cd /d "%~dp0"
title Grow a Life - Build Steam

call npm.cmd install
if errorlevel 1 goto :error
call npm.cmd run steam:folder
if errorlevel 1 goto :error

echo.
echo Build concluido em steam-build\win-unpacked
pause
exit /b 0

:error
echo.
echo Falha ao gerar o build da Steam.
pause
exit /b 1
