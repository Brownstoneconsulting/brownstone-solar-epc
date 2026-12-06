@echo off
cd /d "%~dp0"
if not exist "media" mkdir "media"

if exist "PM modi.png" move /Y "PM modi.png" "media\pm-modi.png"
if exist "Pralhald Joshi.jpg" move /Y "Pralhald Joshi.jpg" "media\pralhad-joshi.jpg"

echo.
echo Done! Moved photos cleanly into .\media\pm-modi.png and .\media\pralhad-joshi.jpg.
echo You can delete this .bat file now.
pause
