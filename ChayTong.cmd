@echo off
cd /d "%~dp0"
pwsh.exe -NoProfile -File ".\ChayTong.ps1" %*
pause
