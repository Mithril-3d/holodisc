@echo off
setlocal
cd /d "%~dp0apps\desktop"

set "CARGO_TARGET_DIR=%LOCALAPPDATA%\HoloDisc-cargo-target"

if exist "D:\" (
  if not exist "D:\HoloDisc-temp" mkdir "D:\HoloDisc-temp"
  set "TEMP=D:\HoloDisc-temp"
  set "TMP=D:\HoloDisc-temp"
)

if exist "%CARGO_TARGET_DIR%\release\holodisc-desktop.exe" (
  start "" "%CARGO_TARGET_DIR%\release\holodisc-desktop.exe"
  exit /b 0
)

if exist "src-tauri\target\release\holodisc-desktop.exe" (
  start "" "src-tauri\target\release\holodisc-desktop.exe"
  exit /b 0
)

echo Starting HoloDisc Desktop Studio (Tauri)...
echo Build cache: %CARGO_TARGET_DIR%
echo (First launch compiles the Rust backend and may take a few minutes.)
echo.
call npx tauri dev -- --bin holodisc-desktop
if errorlevel 1 (
  echo.
  echo HoloDisc exited with an error.
  pause
)
