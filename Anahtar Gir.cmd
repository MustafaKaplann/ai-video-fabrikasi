@echo off
rem Gemini API anahtarini bu bilgisayara kaydeder. Anahtar ekranda gorunmez.
cd /d "%~dp0"
where py >nul 2>nul && (py fabrika.py anahtar) || (python fabrika.py anahtar)
pause
