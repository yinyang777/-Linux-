@echo off
chcp 65001 >nul
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel%==0 (
    py -3 app.py %*
) else (
    python app.py %*
)
if errorlevel 1 (
    echo.
    echo 程序未能启动。请确认已安装 Python 3，或关闭已经打开的备考程序。
)
echo.
pause
