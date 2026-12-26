@echo off
setlocal
cd /d "%~dp0"
findstr /c:"YOUR_APP_ID" /c:"YOUR_DEPOT_ID" app_build.vdf >nul && (
  echo Open app_build.vdf in Notepad and put in your App ID and depot ID first.
  pause
  exit /b 1
)
set "STEAMCMD=C:\steamworks_sdk\sdk\tools\ContentBuilder\builder\steamcmd.exe"
if not exist "%STEAMCMD%" set /p "STEAMCMD=Drag steamcmd.exe from the Steamworks SDK here and press Enter: "
set "STEAMCMD=%STEAMCMD:"=%"
if not exist "%STEAMCMD%" (
  echo steamcmd.exe was not found.
  pause
  exit /b 1
)
set /p "STEAMUSER=Steam account name: "
rem Steam asks for the password itself. This file never sees or stores it.
"%STEAMCMD%" +login "%STEAMUSER%" +run_app_build "%~dp0app_build.vdf" +quit
pause
