const ParadigmPage = {
    paradigms: [],
    selectedParadigmId: null,
    activeTab: 'list',
    editingParadigm: null,

    init() {
        this.loadParadigms();
    },

    refresh() {
        this.loadParadigms();
        this.render();
    },

    loadParadigms() {
        this.paradigms = Storage.getParadigms();
    },

    render() {
        const body = document.getElementById('paradigmPageBody');
        if (!body) return;

        body.innerHTML = `
            <div class="card">
                <div class="card-header">
                    <h3>地仗做法范式库</h3>
                    <div class="btn-group">
                        <button class="btn btn-secondary" id="importParadigmBtn">导入范式</button>
                        <button class="btn btn-primary" id="createParadigmBtn">+ 新建范式</button>
                    </div>
                </div>
                <div class="card-body">
                    <div class="tab-bar">
                        <div class="tab-item ${this.activeTab === 'list' ? 'active' : ''}" data-tab="list">范式列表</div>
                        <div class="tab-item ${this.activeTab === 'detail' ? 'active' : ''}" data-tab="detail">范式详情</div>
                        <div class="tab-item ${this.activeTab === 'edit' ? 'active' : ''}" data-tab="edit">编辑范式</div>
                    </div>
                    <div id="paradigmTabContent">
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
            case 'detail': return this.renderDetailTab();
            case 'edit': return this.renderEditTab();
            default: return this.renderListTab();
        }
    },

    renderListTab() {
        const defaultParadigms = this.paradigms.filter(p => p.isDefault);
        const customParadigms = this.paradigms.filter(p => !p.isDefault);

        return `
            <div style="margin-bottom: 24px;">
                <h4 style="margin-bottom: 12px; color: #8B4513;">📜 传统范式</h4>
                <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px;">
                    ${defaultParadigms.map(p => this.renderParadigmCard(p)).join('')}
                </div>
            </div>
            <div>
                <h4 style="margin-bottom: 12px; color: #8B4513;">📋 自定义范式</h4>
                ${customParadigms.length === 0 ? `
                    <div class="empty-state" style="background: #fafafa; border-radius: 8px;">
                        <div class="empty-state-icon">📝</div>
                        <p>暂无自定义范式，点击"新建范式"创建</p>
                    </div>
                ` : `
                    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px;">
                        ${customParadigms.map(p => this.renderParadigmCard(p)).join('')}
                    </div>
                `}
            </div>
        `;
    },

    renderParadigmCard(paradigm) {
        const layerCount = paradigm.layers ? paradigm.layers.length : 0;
        const hasFiber = paradigm.fiberType ? true : false;

        return `
            <div class="paradigm-card ${paradigm.isDefault ? 'default' : ''}" data-id="${paradigm.id}">
                <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                    <div class="paradigm-name">${paradigm.name}</div>
                    ${paradigm.isDefault ? '<span class="tag tag-brown">传统</span>' : '<span class="tag tag-info">自定义</span>'}
                </div>
                <div class="paradigm-grade">
                    <span class="tag ${this.getGradeTagClass(paradigm.grade)}">${paradigm.grade}</span>
                </div>
                <div class="paradigm-desc">${paradigm.description || ''}</div>
                <div class="paradigm-stats">
                    <div class="paradigm-stat">
                        <div class="paradigm-stat-value">${layerCount}</div>
                        <div class="paradigm-stat-label">灰层数</div>
                    </div>
                    <div class="paradigm-stat">
                        <div class="paradigm-stat-value">${paradigm.totalThickness || 0}</div>
                        <div class="paradigm-stat-label">总厚度(mm)</div>
                    </div>
                    <div class="paradigm-stat">
                        <div class="paradigm-stat-value">${hasFiber ? '有' : '无'}</div>
                        <div class="paradigm-stat-label">纤维层</div>
                    </div>
                </div>
                <div style="margin-top: 12px; display: flex; gap: 8px;">
                    <button class="btn btn-small btn-primary view-paradigm" data-id="${paradigm.id}">查看</button>
                    <button class="btn btn-small btn-secondary use-paradigm" data-id="${paradigm.id}">选用</button>
                    ${!paradigm.isDefault ? `
                        <button class="btn btn-small btn-secondary edit-paradigm" data-id="${paradigm.id}">编辑</button>
                        <button class="btn btn-small btn-danger delete-paradigm" data-id="${paradigm.id}">删除</button>
                    ` : ''}
                </div>
            </div>
        `;
    },

    getGradeTagClass(grade) {
        const map = {
            '上等': 'tag-error',
            '中等': 'tag-warning',
            '次等': 'tag-info',
            '简易': 'tag-brown'
        };
        return map[grade] || 'tag-info';
    },

    renderDetailTab() {
        const paradigm = this.paradigms.find(p => p.id === this.selectedParadigmId);
        if (!paradigm) {
            return `
                <div class="empty-state">
                    <div class="empty-state-icon">📚</div>
                    <p>请从列表中选择一个范式查看详情</p>
                </div>
            `;
        }

        return `
            <div style="max-width: 800px; margin: 0 auto;">
                <div style="text-align: center; margin-bottom: 24px;">
                    <h3 style="color: #8B4513; margin-bottom: 8px;">${paradigm.name}</h3>
                    <span class="tag ${this.getGradeTagClass(paradigm.grade)}">${paradigm.grade}</span>
                    <p style="color: #666; margin-top: 8px;">${paradigm.description || ''}</p>
                </div>

                <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 24px;">
                    <div style="text-align: center; padding: 16px; background: #fafafa; border-radius: 8px;">
                        <div style="font-size: 28px; font-weight: 700; color: #8B4513;">${paradigm.layers ? paradigm.layers.length : 0}</div>
                        <div style="font-size: 13px; color: #888;">工序层数</div>
                    </div>
                    <div style="text-align: center; padding: 16px; background: #fafafa; border-radius: 8px;">
                        <div style="font-size: 28px; font-weight: 700; color: #8B4513;">${paradigm.totalThickness || 0} mm</div>
                        <div style="font-size: 13px; color: #888;">总厚度</div>
                    </div>
                    <div style="text-align: center; padding: 16px; background: #fafafa; border-radius: 8px;">
                        <div style="font-size: 28px; font-weight: 700; color: #8B4513;">${paradigm.fiberType || '无'}</div>
                        <div style="font-size: 13px; color: #888;">纤维材料</div>
                    </div>
                </div>

                <h4 style="margin-bottom: 12px; color: #555;">灰层明细</h4>
                <table>
                    <thead>
                        <tr>
                            <th>序号</th>
                            <th>灰层名称</th>
                            <th>厚度(mm)</th>
                            <th>用途</th>
                            <th>标准干燥(h)</th>
                            <th>类型</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${paradigm.layers ? paradigm.layers.map(layer => `
                            <tr>
                                <td>${layer.order}</td>
                                <td>${layer.name}</td>
                                <td>${layer.thickness}</td>
                                <td>${layer.purpose || '-'}</td>
                                <td>${layer.dryHours || '-'}</td>
                                <td>${layer.isFiber ? '<span class="tag tag-info">纤维层</span>' : '<span class="tag tag-brown">灰层</span>'}</td>
                            </tr>
                        `).join('') : '<tr><td colspan="6" style="text-align: center;">暂无数据</td></tr>'}
                    </tbody>
                </table>

                ${paradigm.fiberType ? `
                    <div style="margin-top: 24px; padding: 16px; background: #f0f7ff; border-radius: 8px; border: 1px solid #bae7ff;">
                        <h4 style="margin-bottom: 12px; color: #0050b3;">纤维层要求</h4>
                        <div style="font-size: 13px; color: #0050b3; line-height: 1.8;">
                            <div>• 纤维材料：${paradigm.fiberType}</div>
                            <div>• 搭接比例：${paradigm.fiberOverlap || 10}%</div>
                            <div>• 铺贴要求：顺木纹方向，搭接压实，阴阳角增强</div>
                        </div>
                    </div>
                ` : ''}

                <div style="margin-top: 24px; display: flex; justify-content: center; gap: 12px;">
                    <button class="btn btn-secondary" id="backFromDetailBtn">返回列表</button>
                    <button class="btn btn-primary" id="useParadigmBtn">选用此范式</button>
                </div>
            </div>
        `;
    },

    renderEditTab() {
        const paradigm = this.editingParadigm || {
            name: '',
            grade: '中等',
            totalThickness: 10,
            description: '',
            fiberType: '',
            fiberOverlap: 10,
            layers: [
                { name: '捉缝灰', order: 1, thickness: 2, purpose: '填补缝隙', dryHours: 24, isFiber: false }
            ]
        };

        return `
            <div style="max-width: 900px; margin: 0 auto;">
                <div class="card" style="box-shadow: none; border: 1px solid #f0f0f0; margin-bottom: 20px;">
                    <div class="card-header">
                        <h3>基本信息</h3>
                    </div>
                    <div class="card-body">
                        <div class="form-row">
                            <div class="form-group">
                                <label>范式名称</label>
                                <input type="text" id="editName" value="${paradigm.name}" placeholder="如：二麻六灰">
                            </div>
                            <div class="form-group">
                                <label>等级</label>
                                <select id="editGrade">
                                    <option value="上等" ${paradigm.grade === '上等' ? 'selected' : ''}>上等</option>
                                    <option value="中等" ${paradigm.grade === '中等' ? 'selected' : ''}>中等</option>
                                    <option value="次等" ${paradigm.grade === '次等' ? 'selected' : ''}>次等</option>
                                    <option value="简易" ${paradigm.grade === '简易' ? 'selected' : ''}>简易</option>
                                </select>
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label>总厚度 (mm)</label>
                                <input type="number" id="editTotalThickness" value="${paradigm.totalThickness}" min="1">
                            </div>
                            <div class="form-group">
                                <label>纤维材料</label>
                                <select id="editFiberType">
                                    <option value="" ${!paradigm.fiberType ? 'selected' : ''}>无</option>
                                    <option value="麻丝" ${paradigm.fiberType === '麻丝' ? 'selected' : ''}>麻丝</option>
                                    <option value="麻布" ${paradigm.fiberType === '麻布' ? 'selected' : ''}>麻布</option>
                                    <option value="夏布" ${paradigm.fiberType === '夏布' ? 'selected' : ''}>夏布</option>
                                </select>
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label>搭接比例 (%)</label>
                                <input type="number" id="editFiberOverlap" value="${paradigm.fiberOverlap || 10}" min="0" max="50">
                            </div>
                            <div class="form-group">
                                <label>描述</label>
                                <input type="text" id="editDescription" value="${paradigm.description || ''}" placeholder="范式描述说明">
                            </div>
                        </div>
                    </div>
                </div>

                <div class="card" style="box-shadow: none; border: 1px solid #f0f0f0;">
                    <div class="card-header">
                        <h3>灰层设置</h3>
                        <button class="btn btn-small btn-primary" id="addLayerBtn">+ 添加灰层</button>
                    </div>
                    <div class="card-body">
                        <table id="layersTable">
                            <thead>
                                <tr>
                                    <th>序号</th>
                                    <th>灰层名称</th>
                                    <th>厚度(mm)</th>
                                    <th>用途</th>
                                    <th>干燥时间(h)</th>
                                    <th>类型</th>
                                    <th>操作</th>
                                </tr>
                            </thead>
                            <tbody id="layersTbody">
                                ${paradigm.layers.map((layer, idx) => this.renderLayerRow(layer, idx)).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div style="margin-top: 24px; display: flex; justify-content: center; gap: 12px;">
                    <button class="btn btn-secondary" id="cancelEditBtn">取消</button>
                    <button class="btn btn-primary" id="saveParadigmBtn">保存范式</button>
                </div>
            </div>
        `;
    },

    renderLayerRow(layer, idx) {
        return `
            <tr data-index="${idx}">
                <td>${layer.order || idx + 1}</td>
                <td><input type="text" class="layer-name-input" value="${layer.name}" style="width: 100px; padding: 4px 8px; border: 1px solid #d9d9d9; border-radius: 4px;"></td>
                <td><input type="number" class="layer-thickness-input" value="${layer.thickness}" min="0.5" step="0.5" style="width: 70px; padding: 4px 8px; border: 1px solid #d9d9d9; border-radius: 4px;"></td>
                <td><input type="text" class="layer-purpose-input" value="${layer.purpose || ''}" style="width: 120px; padding: 4px 8px; border: 1px solid #d9d9d9; border-radius: 4px;"></td>
                <td><input type="number" class="layer-dry-input" value="${layer.dryHours || 24}" min="1" style="width: 70px; padding: 4px 8px; border: 1px solid #d9d9d9; border-radius: 4px;"></td>
                <td>
                    <select class="layer-type-input" style="padding: 4px 8px; border: 1px solid #d9d9d9; border-radius: 4px;">
                        <option value="false" ${!layer.isFiber ? 'selected' : ''}>灰层</option>
                        <option value="true" ${layer.isFiber ? 'selected' : ''}>纤维层</option>
                    </select>
                </td>
                <td>
                    <button class="btn btn-small btn-danger remove-layer-btn" data-index="${idx}">删除</button>
                </td>
            </tr>
        `;
    },

    bindEvents() {
        document.querySelectorAll('.tab-item').forEach(tab => {
            tab.addEventListener('click', () => {
                if (tab.dataset.tab === 'edit' && !this.editingParadigm) {
                    this.activeTab = 'list';
                    App.showToast('请先选择或创建范式', 'warning');
                    this.render();
                    return;
                }
                this.activeTab = tab.dataset.tab;
                this.render();
            });
        });

        document.getElementById('createParadigmBtn').addEventListener('click', () => {
            this.createParadigm();
        });

        document.getElementById('importParadigmBtn').addEventListener('click', () => {
            this.importParadigm();
        });

        document.querySelectorAll('.view-paradigm').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.selectedParadigmId = btn.dataset.id;
                this.activeTab = 'detail';
                this.render();
            });
        });

        document.querySelectorAll('.use-paradigm').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.useParadigm(btn.dataset.id);
            });
        });

        document.querySelectorAll('.edit-paradigm').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.editParadigm(btn.dataset.id);
            });
        });

        document.querySelectorAll('.delete-paradigm').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.deleteParadigm(btn.dataset.id);
            });
        });

        const backBtn = document.getElementById('backFromDetailBtn');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                this.activeTab = 'list';
                this.render();
            });
        }

        const useBtn = document.getElementById('useParadigmBtn');
        if (useBtn) {
            useBtn.addEventListener('click', () => {
                this.useParadigm(this.selectedParadigmId);
            });
        }

        const addLayerBtn = document.getElementById('addLayerBtn');
        if (addLayerBtn) {
            addLayerBtn.addEventListener('click', () => {
                this.addLayer();
            });
        }

        const saveBtn = document.getElementById('saveParadigmBtn');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => {
                this.saveParadigm();
            });
        }

        const cancelBtn = document.getElementById('cancelEditBtn');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                this.editingParadigm = null;
                this.activeTab = 'list';
                this.render();
            });
        }

        document.querySelectorAll('.remove-layer-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const idx = parseInt(btn.dataset.index);
                this.removeLayer(idx);
            });
        });
    },

    createParadigm() {
        this.editingParadigm = {
            name: '新范式',
            grade: '中等',
            totalThickness: 10,
            description: '',
            fiberType: '',
            fiberOverlap: 10,
            layers: [
                { name: '底灰', order: 1, thickness: 2, purpose: '打底找平', dryHours: 24, isFiber: false },
                { name: '中灰', order: 2, thickness: 2, purpose: '找平细化', dryHours: 24, isFiber: false },
                { name: '面灰', order: 3, thickness: 2, purpose: '表面收光', dryHours: 36, isFiber: false }
            ]
        };
        this.activeTab = 'edit';
        this.render();
    },

    editParadigm(id) {
        const paradigm = this.paradigms.find(p => p.id === id);
        if (paradigm) {
            this.editingParadigm = JSON.parse(JSON.stringify(paradigm));
            this.activeTab = 'edit';
            this.render();
        }
    },

    deleteParadigm(id) {
        if (confirm('确定要删除这个范式吗？')) {
            Storage.deleteParadigm(id);
            App.showToast('范式已删除', 'success');
            this.refresh();
        }
    },

    useParadigm(id) {
        const paradigm = this.paradigms.find(p => p.id === id);
        if (paradigm) {
            MixturePage.selectedParadigm = paradigm;
            ProcessPage.selectedParadigm = paradigm;
            App.showToast(`已选用「${paradigm.name}」范式`, 'success');
            App.switchPage('mixture');
        }
    },

    addLayer() {
        if (!this.editingParadigm) return;

        const layers = this.getLayersFromForm();
        const newOrder = layers.length + 1;
        layers.push({
            name: '灰层' + newOrder,
            order: newOrder,
            thickness: 2,
            purpose: '',
            dryHours: 24,
            isFiber: false
        });

        this.editingParadigm.layers = layers;
        this.render();
    },

    removeLayer(idx) {
        if (!this.editingParadigm) return;

        const layers = this.getLayersFromForm();
        layers.splice(idx, 1);
        layers.forEach((layer, i) => {
            layer.order = i + 1;
        });

        this.editingParadigm.layers = layers;
        this.render();
    },

    getLayersFromForm() {
        const rows = document.querySelectorAll('#layersTbody tr');
        const layers = [];
        rows.forEach((row, idx) => {
            layers.push({
                name: row.querySelector('.layer-name-input').value,
                order: idx + 1,
                thickness: parseFloat(row.querySelector('.layer-thickness-input').value) || 2,
                purpose: row.querySelector('.layer-purpose-input').value,
                dryHours: parseFloat(row.querySelector('.layer-dry-input').value) || 24,
                isFiber: row.querySelector('.layer-type-input').value === 'true'
            });
        });
        return layers;
    },

    saveParadigm() {
        const name = document.getElementById('editName').value.trim();
        if (!name) {
            App.showToast('请输入范式名称', 'warning');
            return;
        }

        const layers = this.getLayersFromForm();
        if (layers.length === 0) {
            App.showToast('至少需要一层灰层', 'warning');
            return;
        }

        const totalThickness = parseFloat(document.getElementById('editTotalThickness').value) || 0;

        const paradigm = {
            id: this.editingParadigm.id,
            name: name,
            grade: document.getElementById('editGrade').value,
            totalThickness: totalThickness,
            description: document.getElementById('editDescription').value,
            fiberType: document.getElementById('editFiberType').value,
            fiberOverlap: parseFloat(document.getElementById('editFiberOverlap').value) || 10,
            layers: layers,
            isDefault: false
        };

        if (paradigm.id) {
            const custom = Storage.get('paradigms') || [];
            const idx = custom.findIndex(p => p.id === paradigm.id);
            if (idx > -1) {
                custom[idx] = paradigm;
                Storage.set('paradigms', custom);
            }
            App.showToast('范式更新成功', 'success');
        } else {
            Storage.addParadigm(paradigm);
            App.showToast('范式创建成功', 'success');
        }

        this.editingParadigm = null;
        this.activeTab = 'list';
        this.refresh();
    },

    importParadigm() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    if (data.name && data.layers) {
                        data.isDefault = false;
                        delete data.id;
                        Storage.addParadigm(data);
                        App.showToast('范式导入成功', 'success');
                        this.refresh();
                    } else {
                        App.showToast('无效的范式文件', 'error');
                    }
                } catch (err) {
                    App.showToast('文件解析失败', 'error');
                }
            };
            reader.readAsText(file);
        };
        input.click();
    }
};
