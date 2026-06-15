const ComponentPage = {
    components: [],
    editingId: null,

    init() {
        this.loadComponents();
        this.render();
    },

    refresh() {
        this.loadComponents();
        this.render();
    },

    loadComponents() {
        this.components = Storage.getComponents();
    },

    render() {
        const body = document.getElementById('componentPageBody');
        if (!body) return;

        body.innerHTML = `
            <div class="card">
                <div class="card-header">
                    <h3>构件信息录入</h3>
                    <button class="btn btn-primary" id="addComponentBtn">+ 新增构件</button>
                </div>
                <div class="card-body">
                    <div id="componentForm" style="display: none;">
                        <div class="form-row">
                            <div class="form-group">
                                <label>构件名称</label>
                                <input type="text" id="compName" placeholder="请输入构件名称">
                            </div>
                            <div class="form-group">
                                <label>构件类型</label>
                                <select id="compType">
                                    ${DizhangData.componentTypes.map(t => 
                                        `<option value="${t.id}">${t.name}（${t.category}）</option>`
                                    ).join('')}
                                </select>
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label>木材材质</label>
                                <select id="compWoodType">
                                    ${DizhangData.woodTypes.map(w => 
                                        `<option value="${w.id}">${w.name} - ${w.hardness}质</option>`
                                    ).join('')}
                                </select>
                            </div>
                            <div class="form-group">
                                <label>表面状况</label>
                                <select id="compSurface">
                                    ${DizhangData.surfaceConditions.map(s => 
                                        `<option value="${s.id}">${s.name} - ${s.condition}</option>`
                                    ).join('')}
                                </select>
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label>构件面积 (㎡)</label>
                                <input type="number" id="compArea" step="0.01" min="0" placeholder="请输入表面积">
                            </div>
                            <div class="form-group">
                                <label>目标地仗等级</label>
                                <select id="compGrade">
                                    ${DizhangData.targetGrades.map(g => 
                                        `<option value="${g.id}">${g.name} - ${g.quality}</option>`
                                    ).join('')}
                                </select>
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label>所在位置</label>
                                <input type="text" id="compLocation" placeholder="如：大殿东次间">
                            </div>
                            <div class="form-group">
                                <label>备注</label>
                                <input type="text" id="compRemark" placeholder="其他说明">
                            </div>
                        </div>
                        <div class="btn-group" style="justify-content: flex-end;">
                            <button class="btn btn-secondary" id="cancelAddBtn">取消</button>
                            <button class="btn btn-primary" id="saveComponentBtn">保存</button>
                        </div>
                    </div>
                </div>
            </div>

            <div class="card">
                <div class="card-header">
                    <h3>构件列表</h3>
                    <span style="font-size: 13px; color: #888;">共 ${this.components.length} 个构件</span>
                </div>
                <div class="card-body">
                    <div id="componentList" class="component-list">
                        ${this.components.length === 0 ? `
                            <div class="empty-state" style="grid-column: 1/-1;">
                                <div class="empty-state-icon">📋</div>
                                <p>暂无构件记录，请添加构件</p>
                            </div>
                        ` : this.components.map(c => this.renderComponentCard(c)).join('')}
                    </div>
                </div>
            </div>
        `;

        this.bindEvents();
    },

    renderComponentCard(component) {
        const woodType = DizhangData.woodTypes.find(w => w.id === component.woodType);
        const surface = DizhangData.surfaceConditions.find(s => s.id === component.surfaceCondition);
        const grade = DizhangData.targetGrades.find(g => g.id === component.targetGrade);
        const type = DizhangData.componentTypes.find(t => t.id === component.type);
        const isSelected = component.id === App.selectedComponentId;

        return `
            <div class="component-card ${isSelected ? 'selected' : ''}" data-id="${component.id}">
                <div class="component-card-header">
                    <div>
                        <div class="component-name">${component.name}</div>
                        <div class="component-type">${type ? type.name : '未知类型'} · ${type ? type.category : ''}</div>
                    </div>
                    <span class="tag tag-brown">${grade ? grade.quality : '未知'}</span>
                </div>
                <div class="component-info">
                    <div>材质：${woodType ? woodType.name : '未知'}</div>
                    <div>表面：${surface ? surface.name : '未知'}</div>
                    <div>面积：${component.area} ㎡</div>
                    <div>位置：${component.location || '-'}</div>
                </div>
                <div class="component-actions">
                    <button class="btn btn-small btn-primary select-btn" data-id="${component.id}">选择</button>
                    <button class="btn btn-small btn-secondary edit-btn" data-id="${component.id}">编辑</button>
                    <button class="btn btn-small btn-danger delete-btn" data-id="${component.id}">删除</button>
                </div>
            </div>
        `;
    },

    bindEvents() {
        document.getElementById('addComponentBtn').addEventListener('click', () => {
            this.editingId = null;
            this.showForm();
            this.clearForm();
        });

        document.getElementById('cancelAddBtn').addEventListener('click', () => {
            this.hideForm();
        });

        document.getElementById('saveComponentBtn').addEventListener('click', () => {
            this.saveComponent();
        });

        document.querySelectorAll('.select-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = btn.dataset.id;
                this.selectComponent(id);
            });
        });

        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = btn.dataset.id;
                this.editComponent(id);
            });
        });

        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = btn.dataset.id;
                this.deleteComponent(id);
            });
        });

        document.querySelectorAll('.component-card').forEach(card => {
            card.addEventListener('click', () => {
                const id = card.dataset.id;
                this.selectComponent(id);
            });
        });
    },

    showForm() {
        document.getElementById('componentForm').style.display = 'block';
    },

    hideForm() {
        document.getElementById('componentForm').style.display = 'none';
    },

    clearForm() {
        document.getElementById('compName').value = '';
        document.getElementById('compType').value = 'liang';
        document.getElementById('compWoodType').value = 'pine';
        document.getElementById('compSurface').value = 'new';
        document.getElementById('compArea').value = '';
        document.getElementById('compGrade').value = 'grade_a';
        document.getElementById('compLocation').value = '';
        document.getElementById('compRemark').value = '';
    },

    fillForm(component) {
        document.getElementById('compName').value = component.name || '';
        document.getElementById('compType').value = component.type || 'liang';
        document.getElementById('compWoodType').value = component.woodType || 'pine';
        document.getElementById('compSurface').value = component.surfaceCondition || 'new';
        document.getElementById('compArea').value = component.area || '';
        document.getElementById('compGrade').value = component.targetGrade || 'grade_a';
        document.getElementById('compLocation').value = component.location || '';
        document.getElementById('compRemark').value = component.remark || '';
    },

    getFormData() {
        const surface = DizhangData.surfaceConditions.find(
            s => s.id === document.getElementById('compSurface').value
        );
        const woodType = DizhangData.woodTypes.find(
            w => w.id === document.getElementById('compWoodType').value
        );

        return {
            name: document.getElementById('compName').value.trim(),
            type: document.getElementById('compType').value,
            woodType: document.getElementById('compWoodType').value,
            woodDensity: woodType ? woodType.density : 0.5,
            surfaceCondition: document.getElementById('compSurface').value,
            surfaceFactor: surface ? surface.factor : 1,
            baseAbsorption: woodType ? woodType.baseAbsorption : 1,
            area: parseFloat(document.getElementById('compArea').value) || 0,
            targetGrade: document.getElementById('compGrade').value,
            location: document.getElementById('compLocation').value.trim(),
            remark: document.getElementById('compRemark').value.trim()
        };
    },

    saveComponent() {
        const data = this.getFormData();

        if (!data.name) {
            App.showToast('请输入构件名称', 'warning');
            return;
        }
        if (data.area <= 0) {
            App.showToast('请输入有效的构件面积', 'warning');
            return;
        }

        if (this.editingId) {
            Storage.updateComponent(this.editingId, data);
            App.showToast('构件更新成功', 'success');
        } else {
            Storage.addComponent(data);
            App.showToast('构件添加成功', 'success');
        }

        this.hideForm();
        this.refresh();
    },

    selectComponent(id) {
        App.selectedComponentId = id;
        Storage.setSelectedComponentId(id);
        App.showToast('已选择该构件', 'success');
        this.refresh();
    },

    editComponent(id) {
        const component = Storage.getComponentById(id);
        if (component) {
            this.editingId = id;
            this.showForm();
            this.fillForm(component);
        }
    },

    deleteComponent(id) {
        if (confirm('确定要删除这个构件吗？')) {
            Storage.deleteComponent(id);
            if (App.selectedComponentId === id) {
                App.selectedComponentId = null;
                Storage.setSelectedComponentId(null);
            }
            App.showToast('构件已删除', 'success');
            this.refresh();
        }
    }
};
