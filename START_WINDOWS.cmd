@echo off
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 (set "PYTHON=python") else (set "PYTHON=py -3")
%PYTHON% -c "import sys; assert sys.version_info.major==3" >nul 2>nul
if errorlevel 1 (
 echo Python 3 fehlt. Bitte 00_START_v0770.md lesen.
 pause
 exit /b 1
)
%PYTHON% -c "from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler; import webbrowser; s=ThreadingHTTPServer(('127.0.0.1',8760),SimpleHTTPRequestHandler); webbrowser.open('http://127.0.0.1:8760/'); s.serve_forever()"
pause
