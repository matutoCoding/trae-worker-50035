@echo off
chcp 65001 >nul
title 古建油饰地仗灰层配比与披灰工序生产力系统

echo.
echo ================================================
echo   古建油饰地仗灰层配比与披灰工序生产力系统
echo ================================================
echo.

REM 检查是否已安装 Electron
if exist "node_modules\electron\dist\electron.exe" (
    echo 正在启动桌面客户端...
    start "" "node_modules\.bin\electron.cmd" .
    goto :end
)

REM 检查是否有 Node.js
where node >nul 2>&1
if %errorlevel%==0 (
    echo 检测到 Node.js，首次启动需安装依赖...
    echo.
    echo 正在安装 Electron (约100MB，请耐心等待)...
    call npm install --no-save electron@28.0.0
    if %errorlevel%==0 (
        echo.
        echo 安装完成！正在启动...
        start "" "node_modules\.bin\electron.cmd" .
        goto :end
    ) else (
        echo.
        echo 安装失败，将使用浏览器模式启动...
        goto :browser_mode
    )
)

:browser_mode
echo.
echo 使用浏览器模式启动...
echo 提示：如需桌面客户端体验，请安装 Node.js 后重新运行。
echo.

REM 检查 Python
where python >nul 2>&1
if %errorlevel%==0 (
    start "" http://localhost:8080
    echo 本地服务已启动，正在打开浏览器...
    echo 关闭此窗口将停止服务。
    python -m http.server 8080
    goto :end
)

REM 检查是否有其他 HTTP 服务工具
where npx >nul 2>&1
if %errorlevel%==0 (
    start "" http://localhost:8080
    npx http-server -p 8080 -c-1
    goto :end
)

REM 最后直接打开文件
start "" "%~dp0index.html"
echo 已在浏览器中打开。如需完整功能建议安装 Node.js 或 Python。

:end
echo.
pause
