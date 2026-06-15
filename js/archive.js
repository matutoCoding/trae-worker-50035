const ArchivePage = {
    archives: [],
    selectedArchiveId: null,
    activeTab: 'list',

    init() {
        this.loadArchives();
    },

    refresh() {
        this.loadArchives();
        this.render();
    },

    loadArchives() {
        this.archives = Storage.getArchives();
    },

    render() {
        const body = document.getElementById('archivePageBody');
        if (!body) return;

        body.innerHTML = `
            <div class="card">
                <div class="card-header">
                    <h3>工艺档案管理</h3>
                    <div class="btn-group">
                        <button class="btn btn-primary" id="createArchiveBtn">+ 新建档案</button>
                        <button class="btn btn-secondary" id="fromProcessBtn">从工序导入</button>
                    </div>
                </div>
                <div class="card-body">
                    <div class="tab-bar">
                        <div class="tab-item ${this.activeTab === 'list' ? 'active' : ''}" data-tab="list">档案列表</div>
                        <div class="tab-item ${this.activeTab === 'detail' ? 'active' : ''}" data-tab="detail">档案详情</div>
                    </div>
                    <div id="archiveTabContent">
                        ${this.activeTab === 'list' ? this.renderListTab() : this.renderDetailTab()}
                    </div>
                </div>
            </div>
        `;

        this.bindEvents();
    },

    renderListTab() {
        if (this.archives.length === 0) {
            return `
                <div class="empty-state">
                    <div class="empty-state-icon">📁</div>
                    <p>暂无工艺档案，请新建或从工序导入</p>
                </div>
            `;
        }

        return `
            <table>
                <thead>
                    <tr>
                        <th>档案编号</th>
                        <th>构件名称</th>
                        <th>地仗做法</th>
                        <th>面积</th>
                        <th>层数</th>
                        <th>创建时间</th>
                        <th>状态</th>
                        <th>操作</th>
                    </tr>
                </thead>
                <tbody>
                    ${this.archives.map(archive => {
                        const component = Storage.getComponentById(archive.componentId);
                        return `
                            <tr>
                                <td>${archive.archiveNo || '-'}</td>
                                <td>${component ? component.name : '未知构件'}</td>
                                <td>${archive.paradigmName || '-'}</td>
                                <td>${archive.area || 0} ㎡</td>
                                <td>${archive.layers ? archive.layers.length : 0} 层</td>
                                <td>${this.formatDate(archive.createTime)}</td>
                                <td>
                                    <span class="tag ${archive.status === 'completed' ? 'tag-success' : 'tag-warning'}">
                                        ${archive.status === 'completed' ? '已完成' : '进行中'}
                                    </span>
                                </td>
                                <td>
                                    <button class="btn btn-small btn-primary view-archive" data-id="${archive.id}">查看</button>
                                    <button class="btn btn-small btn-danger delete-archive" data-id="${archive.id}">删除</button>
                                </td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        `;
    },

    renderDetailTab() {
        const archive = this.archives.find(a => a.id === this.selectedArchiveId);
        if (!archive) {
            return `
                <div class="empty-state">
                    <div class="empty-state-icon">📄</div>
                    <p>请从列表中选择一个档案查看详情</p>
                </div>
            `;
        }

        const component = Storage.getComponentById(archive.componentId);

        return `
            <div class="card" style="margin-bottom: 20px; box-shadow: none; border: 1px solid #f0f0f0;">
                <div class="card-header">
                    <h3>基本信息</h3>
                </div>
                <div class="card-body">
                    <div class="detail-grid">
                        <div class="detail-item">
                            <span class="detail-label">档案编号</span>
                            <span class="detail-value">${archive.archiveNo || '-'}</span>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">构件名称</span>
                            <span class="detail-value">${component ? component.name : '未知'}</span>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">构件类型</span>
                            <span class="detail-value">${component ? this.getTypeName(component.type) : '-'}</span>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">木材材质</span>
                            <span class="detail-value">${component ? this.getWoodName(component.woodType) : '-'}</span>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">表面状况</span>
                            <span class="detail-value">${component ? this.getSurfaceName(component.surfaceCondition) : '-'}</span>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">构件面积</span>
                            <span class="detail-value">${archive.area || 0} ㎡</span>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">地仗做法</span>
                            <span class="detail-value">${archive.paradigmName || '-'}</span>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">施工人员</span>
                            <span class="detail-value">${archive.worker || '-'}</span>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">创建时间</span>
                            <span class="detail-value">${this.formatDate(archive.createTime)}</span>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">档案状态</span>
                            <span class="detail-value">
                                <span class="tag ${archive.status === 'completed' ? 'tag-success' : 'tag-warning'}">
                                    ${archive.status === 'completed' ? '已完成' : '进行中'}
                                </span>
                            </span>
                        </div>
                    </div>
                    ${archive.remark ? `
                        <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid #f0f0f0;">
                            <span style="color: #888; font-size: 13px;">备注：</span>
                            <span style="color: #555;">${archive.remark}</span>
                        </div>
                    ` : ''}
                </div>
            </div>

            <div class="card" style="box-shadow: none; border: 1px solid #f0f0f0;">
                <div class="card-header">
                    <h3>灰层与披灰记录</h3>
                </div>
                <div class="card-body">
                    ${archive.layers && archive.layers.length > 0 ? `
                        <div class="process-timeline">
                            ${archive.layers.map((layer, idx) => `
                                <div class="process-step completed">
                                    <div class="step-content">
                                        <div class="step-header">
                                            <span class="step-title">第${layer.order || idx + 1}层 - ${layer.name}</span>
                                            <span class="step-status">
                                                <span class="tag tag-success">已完成</span>
                                            </span>
                                        </div>
                                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 13px; color: #666;">
                                            <div>厚度：${layer.thickness || '-'} mm</div>
                                            <div>用途：${layer.purpose || '-'}</div>
                                            <div>开始时间：${layer.startTime ? this.formatDate(layer.startTime) : '-'}</div>
                                            <div>完成时间：${layer.endTime ? this.formatDate(layer.endTime) : '-'}</div>
                                            ${layer.actualDryHours ? `<div>实际干燥：${layer.actualDryHours}h</div>` : ''}
                                            ${layer.temperature ? `<div>施工温度：${layer.temperature}°C</div>` : ''}
                                            ${layer.humidity ? `<div>施工湿度：${layer.humidity}%</div>` : ''}
                                        </div>
                                        ${layer.notes ? `
                                            <div style="margin-top: 8px; font-size: 12px; color: #888;">
                                                备注：${layer.notes}
                                            </div>
                                        ` : ''}
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    ` : `
                        <div class="empty-state">
                            <p>暂无灰层记录</p>
                        </div>
                    `}
                </div>
            </div>

            <div style="margin-top: 20px; display: flex; justify-content: flex-end; gap: 10px;">
                <button class="btn btn-secondary" id="backToListBtn">返回列表</button>
                <button class="btn btn-primary" id="exportArchiveBtn">导出档案</button>
            </div>
        `;
    },

    getTypeName(typeId) {
        const type = DizhangData.componentTypes.find(t => t.id === typeId);
        return type ? type.name : '-';
    },

    getWoodName(woodId) {
        const wood = DizhangData.woodTypes.find(w => w.id === woodId);
        return wood ? wood.name : '-';
    },

    getSurfaceName(surfaceId) {
        const surface = DizhangData.surfaceConditions.find(s => s.id === surfaceId);
        return surface ? surface.name : '-';
    },

    formatDate(dateStr) {
        return App.formatDate(dateStr);
    },

    bindEvents() {
        document.querySelectorAll('.tab-item').forEach(tab => {
            tab.addEventListener('click', () => {
                this.activeTab = tab.dataset.tab;
                this.render();
            });
        });

        document.getElementById('createArchiveBtn').addEventListener('click', () => {
            this.createArchive();
        });

        document.getElementById('fromProcessBtn').addEventListener('click', () => {
            this.importFromProcess();
        });

        document.querySelectorAll('.view-archive').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.selectedArchiveId = btn.dataset.id;
                this.activeTab = 'detail';
                this.render();
            });
        });

        document.querySelectorAll('.delete-archive').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.deleteArchive(btn.dataset.id);
            });
        });

        const backBtn = document.getElementById('backToListBtn');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                this.activeTab = 'list';
                this.render();
            });
        }

        const exportBtn = document.getElementById('exportArchiveBtn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => {
                this.exportArchive();
            });
        }
    },

    createArchive() {
        const components = Storage.getComponents();
        if (components.length === 0) {
            App.showToast('请先添加构件', 'warning');
            return;
        }

        const component = components[0];
        const paradigms = Storage.getParadigms();
        const paradigm = paradigms[0];

        const archive = {
            archiveNo: 'DA' + new Date().getFullYear() + String(Date.now()).slice(-6),
            componentId: component.id,
            paradigmId: paradigm.id,
            paradigmName: paradigm.name,
            area: component.area,
            status: 'in-progress',
            worker: '',
            remark: '',
            layers: paradigm.layers.map((layer, idx) => ({
                ...layer,
                startTime: null,
                endTime: null,
                actualDryHours: 0,
                temperature: null,
                humidity: null,
                notes: ''
            }))
        };

        Storage.addArchive(archive);
        App.showToast('档案创建成功', 'success');
        this.refresh();
    },

    importFromProcess() {
        const componentId = App.selectedComponentId;
        if (!componentId) {
            App.showToast('请先选择一个构件', 'warning');
            return;
        }

        const component = Storage.getComponentById(componentId);
        if (!component) {
            App.showToast('未找到所选构件', 'error');
            return;
        }

        const paradigms = Storage.getParadigms();
        const gradeMap = {
            'grade_a': '一麻五灰',
            'grade_b': '一麻四灰',
            'grade_c': '单披灰',
            'grade_d': '三道灰'
        };
        const paradigmName = gradeMap[component.targetGrade] || '一麻五灰';
        const paradigm = paradigms.find(p => p.name === paradigmName) || paradigms[0];

        const env = Storage.getCurrentEnvironment();

        const archive = {
            archiveNo: 'DA' + new Date().getFullYear() + String(Date.now()).slice(-6),
            componentId: component.id,
            paradigmId: paradigm.id,
            paradigmName: paradigm.name,
            area: component.area,
            status: 'in-progress',
            worker: '',
            remark: '从工序导入',
            environment: env,
            layers: paradigm.layers.map((layer, idx) => {
                const actualDry = App.calculateDryTime(layer.dryHours, env.temperature, env.humidity);
                return {
                    ...layer,
                    startTime: idx === 0 ? new Date().toISOString() : null,
                    endTime: null,
                    actualDryHours: actualDry.toFixed(1),
                    temperature: env.temperature,
                    humidity: env.humidity,
                    notes: ''
                };
            })
        };

        Storage.addArchive(archive);
        App.showToast('从工序导入成功', 'success');
        this.refresh();
    },

    deleteArchive(id) {
        if (confirm('确定要删除这个工艺档案吗？此操作不可恢复。')) {
            Storage.deleteArchive(id);
            if (this.selectedArchiveId === id) {
                this.selectedArchiveId = null;
                this.activeTab = 'list';
            }
            App.showToast('档案已删除', 'success');
            this.refresh();
        }
    },

    exportArchive() {
        const archive = this.archives.find(a => a.id === this.selectedArchiveId);
        if (!archive) {
            App.showToast('请先选择一个档案', 'warning');
            return;
        }

        const dataStr = JSON.stringify(archive, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `工艺档案_${archive.archiveNo || archive.id}.json`;
        a.click();
        URL.revokeObjectURL(url);
        App.showToast('档案已导出', 'success');
    }
};
