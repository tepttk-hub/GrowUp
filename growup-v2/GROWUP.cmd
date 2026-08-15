@echo off
setlocal
cd /d "%~dp0"
title Grow a Life

if not exist "node_modules\electron\dist\electron.exe" (
  echo Preparando o aplicativo desktop pela primeira vez...
  call npm.cmd install
  if errorlevel 1 goto :error
)

echo Gerando a versao mais recente do jogo...
call npm.cmd run build
if errorlevel 1 goto :error

start "Grow a Life" "node_modules\electron\dist\electron.exe" "."
exit /b 0

:error
echo.
echo Nao foi possivel iniciar o Grow a Life.
echo Verifique sua conexao e execute este arquivo novamente.
pause
exit /b 1
