@echo off
setlocal
set "edge=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not exist "%edge%" set "edge=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
if not exist "%edge%" (
  start "" "%~dp0index.html"
  exit /b
)
set "base=%~dp0"
start "" "%edge%" --app="file:///%base:\=/%index.html"
