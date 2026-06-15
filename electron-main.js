const { app, BrowserWindow, Menu, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;

function createWindow() {
    const userDataPath = app.getPath('userData');
    const localStoragePath = path.join(userDataPath, 'Local Storage');

    mainWindow = new BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 1200,
        minHeight: 700,
        title: '古建油饰地仗灰层配比与披灰工序生产力系统',
        icon: path.join(__dirname, 'icon.png'),
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            enableRemoteModule: false,
            webSecurity: true,
            preload: path.join(__dirname, 'electron-preload.js')
        },
        backgroundColor: '#f0f2f5'
    });

    mainWindow.loadFile('index.html');

    const template = [
        {
            label: '文件',
            submenu: [
                {
                    label: '导出数据备份',
                    click: async () => {
                        const result = await dialog.showSaveDialog(mainWindow, {
                            title: '导出数据备份',
                            defaultPath: `地仗系统数据备份_${new Date().toISOString().slice(0, 10)}.json`,
                            filters: [{ name: 'JSON', extensions: ['json'] }]
                        });
                        if (!result.canceled && result.filePath) {
                            mainWindow.webContents.executeJavaScript(`
                                (function() {
                                    const keys = Object.keys(localStorage);
                                    const data = {};
                                    keys.forEach(k => {
                                        try { data[k] = JSON.parse(localStorage.getItem(k)); }
                                        catch(e) { data[k] = localStorage.getItem(k); }
                                    });
                                    return JSON.stringify(data, null, 2);
                                })()
                            `).then(dataStr => {
                                fs.writeFileSync(result.filePath, dataStr, 'utf-8');
                                dialog.showMessageBox(mainWindow, {
                                    type: 'info',
                                    title: '导出成功',
                                    message: '数据备份文件已保存',
                                    detail: result.filePath
                                });
                            });
                        }
                    }
                },
                {
                    label: '导入数据备份',
                    click: async () => {
                        const result = await dialog.showOpenDialog(mainWindow, {
                            title: '选择数据备份文件',
                            filters: [{ name: 'JSON', extensions: ['json'] }],
                            properties: ['openFile']
                        });
                        if (!result.canceled && result.filePaths.length > 0) {
                            try {
                                const dataStr = fs.readFileSync(result.filePaths[0], 'utf-8');
                                const data = JSON.parse(dataStr);
                                const entries = Object.entries(data).map(([k, v]) => 
                                    `localStorage.setItem('${k}', ${JSON.stringify(JSON.stringify(v))});`
                                ).join('');
                                mainWindow.webContents.executeJavaScript(entries + `
                                    location.reload();
                                `);
                                dialog.showMessageBox(mainWindow, {
                                    type: 'info',
                                    title: '导入成功',
                                    message: '数据已恢复，页面将刷新'
                                });
                            } catch (e) {
                                dialog.showErrorBox('导入失败', '备份文件格式错误：' + e.message);
                            }
                        }
                    }
                },
                { type: 'separator' },
                {
                    label: '清空本地数据',
                    click: async () => {
                        const confirm = await dialog.showMessageBox(mainWindow, {
                            type: 'warning',
                            title: '确认清空',
                            message: '确定要清空所有本地数据吗？',
                            detail: '此操作将删除所有构件、档案、范式记录，且不可恢复！',
                            buttons: ['取消', '确认清空'],
                            defaultId: 0,
                            cancelId: 0
                        });
                        if (confirm.response === 1) {
                            mainWindow.webContents.executeJavaScript(`
                                localStorage.clear();
                                location.reload();
                            `);
                        }
                    }
                },
                { type: 'separator' },
                { label: '退出', role: 'quit' }
            ]
        },
        {
            label: '视图',
            submenu: [
                { label: '刷新', role: 'reload' },
                { label: '放大', role: 'zoomIn' },
                { label: '缩小', role: 'zoomOut' },
                { label: '重置缩放', role: 'resetZoom' },
                { type: 'separator' },
                { label: '全屏', role: 'togglefullscreen' },
                {
                    label: '开发者工具',
                    role: 'toggleDevTools',
                    accelerator: 'F12'
                }
            ]
        },
        {
            label: '帮助',
            submenu: [
                {
                    label: '使用说明',
                    click: () => {
                        dialog.showMessageBox(mainWindow, {
                            type: 'info',
                            title: '使用说明',
                            message: '古建油饰地仗灰层配比与披灰工序生产力系统',
                            detail: 
`一、构件录入：录入木构件的材质、表面状况、面积、目标等级
二、灰层配比：查看各灰层配比、厚度，检测偏差，生成备料清单
三、披灰工序：按流程施工，管理干燥时间，调节温湿度模拟环境
四、工艺档案：保存施工记录，可导出归档
五、范式库：管理地仗做法范式，支持自定义

数据保存在本地，重装软件前请先导出备份。`
                        });
                    }
                },
                {
                    label: '关于',
                    click: () => {
                        dialog.showMessageBox(mainWindow, {
                            type: 'info',
                            title: '关于',
                            message: '古建油饰地仗系统 v1.0.0',
                            detail: '面向古建木构地仗施工的专业工具\n\n数据目录：' + userDataPath
                        });
                    }
                }
            ]
        }
    ];

    const menu = Menu.buildFromTemplate(template);
    Menu.setApplicationMenu(menu);

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
    }
});
