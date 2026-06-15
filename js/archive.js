const ArchivePage = {
    archives: [],
    selectedArchiveId: null,
    activeTab: 'list',
    creatingForm: null,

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
                        <div class="tab-item ${this.activeTab === 'create' ? 'active' : ''}" data-tab="create">新建档案</div>
                        <div class="tab-item ${this.activeTab === 'detail' ? 'active' : ''}" data-tab="detail">档案详情</div>
                    </div>
                    <div id="archiveTabContent">
                        ${this.renderTabContent()}
                    </div>
                </div>
            </div>
        `;

        this.bindEvents();
    },

    renderTabContent() {
        switch (this.activeTab) {
            case 'list': return this.renderListTab();
            case 'create': return this.renderCreateTab();
            case 'detail': return this.renderDetailTab();
            default: return this.renderListTab();
        }
    },

    renderListTab() {
        if (this.archives.length === 0) {
            return `
                <div class="empty-state">
                    <div class="empty-state-icon">📁</div>
                    <p>暂无工艺档案，请点击"新建档案"创建</p>
                </div>
            `;
        }

        return `
            <table>
                <thead>
                    <tr>
                        <th>档案编号</th>
                        <th>施工段</th>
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
                                <td>${archive.constructionSection || '-'}</td>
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

    renderCreateTab() {
        const components = Storage.getComponents();
        const paradigms = Storage.getParadigms();
        const form = this.creatingForm || {};

        if (components.length === 0) {
            return `
                <div class="alert-box alert-warning">
                    <span class="alert-icon">⚠️</span>
                    <div class="alert-content">
                        暂无构件数据，请先在"构件录入"页面添加构件。
                    </div>
                </div>
            `;
        }

        return `
            <div style="max-width: 900px; margin: 0 auto;">
                <div class="card" style="box-shadow: none; border: 1px solid #f0f0f0; margin-bottom: 20px;">
                    <div class="card-header">
                        <h3>档案基本信息</h3>
                    </div>
                    <div class="card-body">
                        <div class="form-row">
                            <div class="form-group">
                                <label>档案编号 *</label>
                                <input type="text" id="archiveNo" value="${form.archiveNo || this.generateArchiveNo()}" readonly style="background: #f5f5f5;">
                            </div>
                            <div class="form-group">
                                <label>施工段 *</label>
                                <input type="text" id="constructionSection" value="${form.constructionSection || ''}" placeholder="如：大殿明间东缝、后檐明间等">
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label>选择构件 *</label>
                                <select id="archiveComponent">
                                    <option value="">-- 请选择构件 --</option>
                                    ${components.map(c => `
                                        <option value="${c.id}" ${form.componentId === c.id ? 'selected' : ''}>
                                            ${c.name} - ${c.area}㎡（${this.getWoodName(c.woodType)}/${this.getSurfaceName(c.surfaceCondition)}）
                                        </option>
                                    `).join('')}
                                </select>
                            </div>
                            <div class="form-group">
                                <label>地仗做法 *</label>
                                <select id="archiveParadigm">
                                    <option value="">-- 请选择做法 --</option>
                                    ${paradigms.map(p => `
                                        <option value="${p.id}" ${form.paradigmId === p.id ? 'selected' : ''}>
                                            ${p.name}（${p.grade}，${p.totalThickness}mm，${p.layers.length}层）
                                        </option>
                                    `).join('')}
                                </select>
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label>施工班组</label>
                                <input type="text" id="archiveWorker" value="${form.worker || ''}" placeholder="施工负责人/班组名称">
                            </div>
                            <div class="form-group">
                                <label>施工日期</label>
                                <input type="date" id="archiveDate" value="${form.date || new Date().toISOString().slice(0, 10)}">
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label>备注说明</label>
                                <textarea id="archiveRemark" placeholder="特殊施工要求、现场情况记录等">${form.remark || ''}</textarea>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="card" style="box-shadow: none; border: 1px solid #f0f0f0; margin-bottom: 20px;">
                    <div class="card-header">
                        <h3>灰层记录预览</h3>
                        <span style="font-size: 12px; color: #888;">根据所选做法自动生成</span>
                    </div>
                    <div class="card-body" id="layersPreview">
                        ${this.renderLayersPreview(form.paradigmId)}
                    </div>
                </div>

                <div style="display: flex; justify-content: center; gap: 12px;">
                    <button class="btn btn-secondary" id="cancelCreateBtn">取消</button>
                    <button class="btn btn-primary" id="confirmCreateBtn">确认创建档案</button>
                </div>
            </div>
        `;
    },

    renderLayersPreview(paradigmId) {
        if (!paradigmId) {
            return '<div style="text-align: center; color: #999; padding: 20px;">请先选择地仗做法</div>';
        }
        const paradigms = Storage.getParadigms();
        const paradigm = paradigms.find(p => p.id === paradigmId);
        if (!paradigm) {
            return '<div style="text-align: center; color: #999; padding: 20px;">未找到该范式</div>';
        }

        const env = Storage.getCurrentEnvironment();

        return `
            <table>
                <thead>
                    <tr>
                        <th>序号</th>
                        <th>灰层名称</th>
                        <th>厚度(mm)</th>
                        <th>用途</th>
                        <th>标准干燥(h)</th>
                        <th>预计干燥(h)</th>
                        <th>类型</th>
                    </tr>
                </thead>
                <tbody>
                    ${paradigm.layers.map((layer, idx) => {
                        const actualDry = App.calculateDryTime(layer.dryHours || 24, env.temperature, env.humidity);
                        return `
                            <tr>
                                <td>${layer.order || idx + 1}</td>
                                <td>${layer.name}</td>
                                <td>${layer.thickness}</td>
                                <td>${layer.purpose || '-'}</td>
                                <td>${layer.dryHours || 24}</td>
                                <td class="${actualDry > (layer.dryHours || 24) * 1.1 ? 'deviation-high' : 'deviation-normal'}">
                                    ${actualDry.toFixed(1)}
                                </td>
                                <td>${layer.isFiber ? '<span class="tag tag-info">纤维层</span>' : '<span class="tag tag-brown">灰层</span>'}</td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
                <tfoot>
                    <tr style="font-weight: 600; background: #faf0e6;">
                        <td colspan="5">合计（共${paradigm.layers.length}层，总厚${paradigm.totalThickness}mm）</td>
                        <td colspan="2">
                            标准环境：${env.temperature}°C / ${env.humidity}%
                        </td>
                    </tr>
                </tfoot>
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
        const riskWarnings = archive.riskWarnings || [];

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
                            <span class="detail-label">施工段</span>
                            <span class="detail-value">${archive.constructionSection || '-'}</span>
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
                            <span class="detail-label">施工班组</span>
                            <span class="detail-value">${archive.worker || '-'}</span>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">施工日期</span>
                            <span class="detail-value">${archive.constructionDate || '-'}</span>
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

            ${riskWarnings.length > 0 ? `
                <div class="card" style="margin-bottom: 20px; box-shadow: none; border: 1px solid #ffa39e;">
                    <div class="card-header" style="background: #fff1f0;">
                        <h3 style="color: #cf1322;">⚠️ 风险预警记录（共 ${riskWarnings.length} 条）</h3>
                    </div>
                    <div class="card-body">
                        <div class="risk-items">
                            ${riskWarnings.map((risk, idx) => {
                                const levelData = DizhangData.riskLevels[risk.level] || DizhangData.riskLevels.medium;
                                return `
                                    <div class="risk-item" style="border-left: 4px solid ${levelData.color};">
                                        <div>
                                            <span class="tag" style="background: ${levelData.color}20; color: ${levelData.color}; border-color: ${levelData.color};">
                                                ${levelData.label}
                                            </span>
                                            <span style="font-size: 12px; color: #888; margin-left: 8px;">
                                                第${risk.layerIndex}层 · ${this.formatDate(risk.time)}
                                            </span>
                                            <div style="margin-top: 4px; font-size: 13px; color: #555;">${risk.message}</div>
                                            ${risk.environment ? `
                                                <div style="font-size: 12px; color: #888; margin-top: 4px;">
                                                    环境：${risk.environment.temperature}°C / ${risk.environment.humidity}% · 
                                                    已干燥：${risk.elapsedHours || 0}h / 需 ${risk.requiredHours || 0}h
                                                </div>
                                            ` : ''}
                                        </div>
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    </div>
                </div>
            ` : ''}

            <div class="card" style="box-shadow: none; border: 1px solid #f0f0f0;">
                <div class="card-header">
                    <h3>灰层与披灰详细记录</h3>
                </div>
                <div class="card-body">
                    ${archive.layers && archive.layers.length > 0 ? `
                        <table>
                            <thead>
                                <tr>
                                    <th>序号</th>
                                    <th>灰层名称</th>
                                    <th>厚度(mm)</th>
                                    <th>用途</th>
                                    <th>标准干燥(h)</th>
                                    <th>实际干燥(h)</th>
                                    <th>施工温度</th>
                                    <th>施工湿度</th>
                                    <th>开始时间</th>
                                    <th>完成时间</th>
                                    <th>状态</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${archive.layers.map((layer, idx) => {
                                    const isCompleted = layer.status === 'completed' || layer.endTime;
                                    const isInProgress = layer.status === 'in-progress';
                                    let statusTag;
                                    if (isCompleted) statusTag = '<span class="tag tag-success">已完成</span>';
                                    else if (isInProgress) statusTag = '<span class="tag tag-info">进行中</span>';
                                    else statusTag = '<span class="tag">待开始</span>';
                                    return `
                                        <tr class="${layer.riskRecorded ? 'deviation-high' : ''}">
                                            <td>${layer.order || idx + 1}</td>
                                            <td>
                                                ${layer.name}
                                                ${layer.riskRecorded ? '<span style="color: #f5222d; margin-left: 4px;">⚠️</span>' : ''}
                                            </td>
                                            <td>${layer.thickness || '-'}</td>
                                            <td>${layer.purpose || '-'}</td>
                                            <td>${layer.dryHours || 24}</td>
                                            <td>${layer.actualDryHours ? layer.actualDryHours : '-'}</td>
                                            <td>${layer.temperature ? layer.temperature + '°C' : '-'}</td>
                                            <td>${layer.humidity ? layer.humidity + '%' : '-'}</td>
                                            <td>${layer.startTime ? this.formatDate(layer.startTime).replace(' ', '<br>') : '-'}</td>
                                            <td>${layer.endTime ? this.formatDate(layer.endTime).replace(' ', '<br>') : '-'}</td>
                                            <td>${statusTag}</td>
                                        </tr>
                                        ${layer.notes ? `
                                            <tr style="background: #fafafa;">
                                                <td colspan="11" style="font-size: 12px; color: #666; padding-left: 40px;">
                                                    📝 ${layer.notes}
                                                </td>
                                            </tr>
                                        ` : ''}
                                    `;
                                }).join('')}
                            </tbody>
                        </table>
                    ` : `
                        <div class="empty-state">
                            <p>暂无灰层记录</p>
                        </div>
                    `}
                </div>
            </div>

            <div style="margin-top: 20px; display: flex; justify-content: space-between;">
                <button class="btn btn-secondary" id="backToListBtn">← 返回列表</button>
                <div style="display: flex; gap: 10px;">
                    <button class="btn btn-secondary" id="printArchiveBtn">🖨️ 打印档案</button>
                    <button class="btn btn-primary" id="exportArchiveBtn">导出档案</button>
                </div>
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

    generateArchiveNo() {
        return 'DA' + new Date().getFullYear() + String(Date.now()).slice(-6);
    },

    bindEvents() {
        document.querySelectorAll('.tab-item').forEach(tab => {
            tab.addEventListener('click', () => {
                const tabName = tab.dataset.tab;
                if (tabName === 'create') {
                    this.creatingForm = {};
                }
                this.activeTab = tabName;
                this.render();
            });
        });

        document.getElementById('createArchiveBtn').addEventListener('click', () => {
            const components = Storage.getComponents();
            if (components.length === 0) {
                App.showToast('请先在构件录入页面添加构件', 'warning');
                return;
            }
            this.creatingForm = {};
            this.activeTab = 'create';
            this.render();
        });

        document.getElementById('fromProcessBtn').addEventListener('click', () => {
            this.importFromProcess();
        });

        const paradigmSelect = document.getElementById('archiveParadigm');
        if (paradigmSelect) {
            paradigmSelect.addEventListener('change', (e) => {
                if (this.creatingForm) {
                    this.creatingForm.paradigmId = e.target.value;
                }
                const preview = document.getElementById('layersPreview');
                if (preview) {
                    preview.innerHTML = this.renderLayersPreview(e.target.value);
                }
            });
        }

        const componentSelect = document.getElementById('archiveComponent');
        if (componentSelect) {
            componentSelect.addEventListener('change', (e) => {
                if (this.creatingForm) {
                    this.creatingForm.componentId = e.target.value;
                }
            });
        }

        const confirmBtn = document.getElementById('confirmCreateBtn');
        if (confirmBtn) {
            confirmBtn.addEventListener('click', () => {
                this.confirmCreateArchive();
            });
        }

        const cancelBtn = document.getElementById('cancelCreateBtn');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                this.creatingForm = null;
                this.activeTab = 'list';
                this.render();
            });
        }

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

        const printBtn = document.getElementById('printArchiveBtn');
        if (printBtn) {
            printBtn.addEventListener('click', () => {
                window.print();
            });
        }
    },

    confirmCreateArchive() {
        const componentId = document.getElementById('archiveComponent').value;
        const paradigmId = document.getElementById('archiveParadigm').value;
        const constructionSection = document.getElementById('constructionSection').value.trim();

        if (!componentId) {
            App.showToast('请选择构件', 'warning');
            return;
        }
        if (!paradigmId) {
            App.showToast('请选择地仗做法', 'warning');
            return;
        }
        if (!constructionSection) {
            App.showToast('请输入施工段', 'warning');
            return;
        }

        const component = Storage.getComponentById(componentId);
        const paradigms = Storage.getParadigms();
        const paradigm = paradigms.find(p => p.id === paradigmId);
        const env = Storage.getCurrentEnvironment();

        const archive = {
            archiveNo: document.getElementById('archiveNo').value,
            constructionSection: constructionSection,
            componentId: componentId,
            paradigmId: paradigmId,
            paradigmName: paradigm.name,
            area: component.area,
            worker: document.getElementById('archiveWorker').value.trim(),
            constructionDate: document.getElementById('archiveDate').value,
            remark: document.getElementById('archiveRemark').value.trim(),
            status: 'in-progress',
            environment: env,
            riskWarnings: [],
            layers: paradigm.layers.map((layer, idx) => {
                const actualDry = App.calculateDryTime(layer.dryHours || 24, env.temperature, env.humidity);
                return {
                    ...layer,
                    status: 'pending',
                    startTime: null,
                    endTime: null,
                    actualDryHours: actualDry.toFixed(1),
                    temperature: env.temperature,
                    humidity: env.humidity,
                    notes: '',
                    riskRecorded: false
                };
            })
        };

        const saved = Storage.addArchive(archive);
        this.selectedArchiveId = saved.id;
        this.creatingForm = null;
        this.activeTab = 'detail';
        App.showToast('档案创建成功', 'success');
        this.refresh();
    },

    importFromProcess() {
        const componentId = App.selectedComponentId;
        if (!componentId) {
            App.showToast('请先在构件录入或披灰工序页面选择构件', 'warning');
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

        const processState = Storage.get('processState') || {};
        const env = processState.environment || Storage.getCurrentEnvironment();
        const stepStatuses = processState.stepStatuses;
        const riskWarnings = processState.riskWarnings || [];

        this.creatingForm = {
            componentId: componentId,
            paradigmId: paradigm.id
        };
        this.activeTab = 'create';
        this.render();

        setTimeout(() => {
            if (document.getElementById('constructionSection')) {
                document.getElementById('constructionSection').value = component.location || '从工序导入';
            }
            App.showToast('已从工序加载数据，请完善施工段信息后确认创建', 'info');
        }, 100);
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
    },

    addRiskToArchive(archiveId, riskRecord) {
        const archives = Storage.getArchives();
        const idx = archives.findIndex(a => a.id === archiveId);
        if (idx === -1) return;

        if (!archives[idx].riskWarnings) {
            archives[idx].riskWarnings = [];
        }
        archives[idx].riskWarnings.push(riskRecord);

        const layerIndex = riskRecord.layerIndex - 1;
        if (archives[idx].layers && archives[idx].layers[layerIndex]) {
            archives[idx].layers[layerIndex].riskRecorded = true;
        }

        Storage.saveArchives(archives);
        this.loadArchives();
    },

    updateArchiveLayer(archiveId, layerIndex, updates) {
        const archives = Storage.getArchives();
        const idx = archives.findIndex(a => a.id === archiveId);
        if (idx === -1 || !archives[idx].layers) return;

        archives[idx].layers[layerIndex] = {
            ...archives[idx].layers[layerIndex],
            ...updates
        };

        const allCompleted = archives[idx].layers.every(l => l.status === 'completed' || l.endTime);
        if (allCompleted) {
            archives[idx].status = 'completed';
        }

        Storage.saveArchives(archives);
        this.loadArchives();
    }
};
