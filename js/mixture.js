const MixturePage = {
    selectedComponent: null,
    selectedParadigm: null,
    activeTab: 'ratio',

    init() {
        this.loadData();
    },

    refresh() {
        this.loadData();
        this.render();
    },

    loadData() {
        const componentId = App.selectedComponentId;
        if (componentId) {
            this.selectedComponent = Storage.getComponentById(componentId);
        }

        const paradigms = Storage.getParadigms();
        if (paradigms.length > 0 && !this.selectedParadigm) {
            this.selectedParadigm = paradigms[0];
        }
    },

    render() {
        const body = document.getElementById('mixturePageBody');
        if (!body) return;

        body.innerHTML = `
            <div class="card">
                <div class="card-header">
                    <h3>选择构件与做法</h3>
                </div>
                <div class="card-body">
                    <div class="form-row">
                        <div class="form-group">
                            <label>选择构件</label>
                            <select id="mixtureComponentSelect">
                                <option value="">-- 请选择构件 --</option>
                                ${this.getComponentOptions()}
                            </select>
                        </div>
                        <div class="form-group">
                            <label>地仗做法范式</label>
                            <select id="mixtureParadigmSelect">
                                ${this.getParadigmOptions()}
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            <div class="card">
                <div class="card-header">
                    <h3>灰层配比详情</h3>
                </div>
                <div class="card-body">
                    <div class="tab-bar">
                        <div class="tab-item active" data-tab="ratio">配比详情</div>
                        <div class="tab-item" data-tab="thickness">灰层厚度</div>
                        <div class="tab-item" data-tab="deviation">偏差检测</div>
                        <div class="tab-item" data-tab="material">备料清单</div>
                        <div class="tab-item" data-tab="fiber">麻/布用量</div>
                    </div>

                    <div id="tabContent">
                        ${this.renderTabContent()}
                    </div>
                </div>
            </div>
        `;

        this.bindEvents();
    },

    getComponentOptions() {
        const components = Storage.getComponents();
        return components.map(c => {
            const selected = this.selectedComponent && this.selectedComponent.id === c.id ? 'selected' : '';
            return `<option value="${c.id}" ${selected}>${c.name} - ${c.area}㎡</option>`;
        }).join('');
    },

    getParadigmOptions() {
        const paradigms = Storage.getParadigms();
        return paradigms.map(p => {
            const selected = this.selectedParadigm && this.selectedParadigm.id === p.id ? 'selected' : '';
            return `<option value="${p.id}" ${selected}>${p.name}（${p.grade}）</option>`;
        }).join('');
    },

    renderTabContent() {
        switch (this.activeTab) {
            case 'ratio': return this.renderRatioTab();
            case 'thickness': return this.renderThicknessTab();
            case 'deviation': return this.renderDeviationTab();
            case 'material': return this.renderMaterialTab();
            case 'fiber': return this.renderFiberTab();
            default: return this.renderRatioTab();
        }
    },

    renderRatioTab() {
        if (!this.selectedParadigm) {
            return '<div class="empty-state"><div class="empty-state-icon">🧪</div><p>请选择地仗做法范式</p></div>';
        }

        const layers = this.selectedParadigm.layers.filter(l => !l.isFiber);

        return `
            <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px;">
                ${layers.map(layer => {
                    const ashData = DizhangData.ashMaterials[layer.name];
                    if (!ashData) return '';
                    return `
                        <div style="background: #fafafa; border-radius: 8px; padding: 16px; border: 1px solid #f0f0f0;">
                            <div style="font-weight: 600; color: #8B4513; margin-bottom: 12px; font-size: 15px;">
                                ${layer.name}
                            </div>
                            <div style="font-size: 12px; color: #888; margin-bottom: 12px;">
                                用途：${layer.purpose} | 颗粒度：${ashData.particleSize}
                            </div>
                            <div class="recipe-bars">
                                ${Object.entries(ashData.recipe).map(([material, ratio], idx) => {
                                    const colors = ['#8B4513', '#D2691E', '#CD853F', '#DAA520'];
                                    return `
                                        <div class="recipe-item">
                                            <div class="recipe-name">${material}</div>
                                            <div class="recipe-bar">
                                                <div class="recipe-fill" style="width: ${ratio}%; background: ${colors[idx % colors.length]};"></div>
                                            </div>
                                            <div class="recipe-value">${ratio}%</div>
                                        </div>
                                    `;
                                }).join('')}
                            </div>
                            <div style="margin-top: 12px; font-size: 12px; color: #666;">
                                密度：${ashData.density} g/cm³
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    },

    renderThicknessTab() {
        if (!this.selectedParadigm) {
            return '<div class="empty-state"><div class="empty-state-icon">📏</div><p>请选择地仗做法范式</p></div>';
        }

        const layers = this.selectedParadigm.layers;
        const maxThickness = Math.max(...layers.map(l => l.thickness));

        return `
            <div style="max-width: 600px; margin: 0 auto;">
                <div style="margin-bottom: 16px; text-align: center;">
                    <span style="font-size: 13px; color: #888;">总厚度：</span>
                    <span style="font-size: 24px; font-weight: 700; color: #8B4513;">${this.selectedParadigm.totalThickness} mm</span>
                </div>
                <div style="background: #fafafa; border-radius: 8px; padding: 20px;">
                    ${layers.map(layer => `
                        <div class="layer-bar">
                            <div class="layer-name">${layer.name}</div>
                            <div class="layer-thickness-bar">
                                <div class="layer-thickness-fill" 
                                     style="width: ${(layer.thickness / maxThickness) * 100}%; 
                                            ${layer.isFiber ? 'background: linear-gradient(90deg, #DEB887, #F5DEB3);' : ''}">
                                </div>
                                <div class="layer-thickness-text">${layer.thickness} mm</div>
                            </div>
                            ${layer.isFiber ? '<span class="tag tag-info">纤维层</span>' : ''}
                        </div>
                    `).join('')}
                </div>
                <div style="margin-top: 16px; font-size: 13px; color: #666; line-height: 1.8;">
                    <strong>工序说明：</strong>${this.selectedParadigm.description}
                </div>
            </div>
        `;
    },

    renderDeviationTab() {
        if (!this.selectedParadigm) {
            return '<div class="empty-state"><div class="empty-state-icon">📊</div><p>请选择地仗做法范式</p></div>';
        }

        const layers = this.selectedParadigm.layers.filter(l => !l.isFiber);

        return `
            <div style="margin-bottom: 16px;">
                <div class="alert-box alert-info">
                    <span class="alert-icon">ℹ️</span>
                    <div class="alert-content">
                        请输入实际配比数值，系统将自动检测与标准配比的偏差。偏差超过允许范围将标红警示。
                    </div>
                </div>
            </div>
            <table id="deviationTable">
                <thead>
                    <tr>
                        <th>灰层名称</th>
                        <th>材料</th>
                        <th>标准配比(%)</th>
                        <th>实际配比(%)</th>
                        <th>偏差值(%)</th>
                        <th>状态</th>
                    </tr>
                </thead>
                <tbody>
                    ${layers.map(layer => {
                        const ashData = DizhangData.ashMaterials[layer.name];
                        if (!ashData) return '';
                        return Object.entries(ashData.recipe).map(([material, stdRatio], idx) => `
                            <tr data-layer="${layer.name}" data-material="${material}" class="deviation-row">
                                ${idx === 0 ? `<td rowspan="${Object.keys(ashData.recipe).length}" style="vertical-align: middle; font-weight: 500;">${layer.name}</td>` : ''}
                                <td>${material}</td>
                                <td>${stdRatio}</td>
                                <td>
                                    <input type="number" class="deviation-input" 
                                           value="${stdRatio}" 
                                           data-layer="${layer.name}" 
                                           data-material="${material}"
                                           data-standard="${stdRatio}"
                                           style="width: 80px; padding: 4px 8px; border: 1px solid #d9d9d9; border-radius: 4px;">
                                </td>
                                <td class="deviation-cell deviation-normal">0.0</td>
                                <td><span class="tag tag-success">正常</span></td>
                            </tr>
                        `).join('');
                    }).join('')}
                </tbody>
            </table>
        `;
    },

    renderMaterialTab() {
        if (!this.selectedComponent || !this.selectedParadigm) {
            return '<div class="empty-state"><div class="empty-state-icon">📦</div><p>请先选择构件和地仗做法范式</p></div>';
        }

        const materials = App.calculateMaterialList(this.selectedComponent, this.selectedParadigm);

        return `
            <div style="margin-bottom: 20px;">
                <div style="background: #faf0e6; padding: 16px; border-radius: 8px; display: flex; justify-content: space-around;">
                    <div style="text-align: center;">
                        <div style="font-size: 13px; color: #888;">构件面积</div>
                        <div style="font-size: 24px; font-weight: 700; color: #8B4513;">${this.selectedComponent.area} ㎡</div>
                    </div>
                    <div style="text-align: center;">
                        <div style="font-size: 13px; color: #888;">灰层总数</div>
                        <div style="font-size: 24px; font-weight: 700; color: #8B4513;">${this.selectedParadigm.layers.length} 层</div>
                    </div>
                    <div style="text-align: center;">
                        <div style="font-size: 13px; color: #888;">总厚度</div>
                        <div style="font-size: 24px; font-weight: 700; color: #8B4513;">${this.selectedParadigm.totalThickness} mm</div>
                    </div>
                </div>
            </div>
            <h4 style="margin-bottom: 12px; color: #8B4513;">备料清单（含损耗）</h4>
            <div class="material-list">
                ${materials.map(m => `
                    <div class="material-item">
                        <span class="material-name">${m.name}</span>
                        <span class="material-amount">${m.amount} ${m.unit}</span>
                    </div>
                `).join('')}
            </div>
            <div style="margin-top: 20px; padding: 12px; background: #f6ffed; border-radius: 6px; border: 1px solid #b7eb8f;">
                <div style="font-size: 13px; color: #389e0d;">
                    <strong>💡 提示：</strong>以上用量为理论计算值，实际备料建议增加 10%-15% 损耗量。
                </div>
            </div>
        `;
    },

    renderFiberTab() {
        if (!this.selectedComponent || !this.selectedParadigm) {
            return '<div class="empty-state"><div class="empty-state-icon">🧵</div><p>请先选择构件和地仗做法范式</p></div>';
        }

        if (!this.selectedParadigm.fiberType) {
            return `
                <div class="empty-state">
                    <div class="empty-state-icon">🧵</div>
                    <p>该做法不含麻/布层</p>
                </div>
            `;
        }

        const area = this.selectedComponent.area || 0;
        const fiberType = this.selectedParadigm.fiberType;
        const overlapRatio = this.selectedParadigm.fiberOverlap / 100;
        const usage = App.calculateFiberUsage(area, fiberType, overlapRatio);
        const fiberData = DizhangData.fiberMaterials[fiberType];

        return `
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                <div class="card" style="margin-bottom: 0;">
                    <div class="card-header">
                        <h3>纤维材料信息</h3>
                    </div>
                    <div class="card-body">
                        <div class="detail-grid">
                            <div class="detail-item">
                                <span class="detail-label">材料类型</span>
                                <span class="detail-value">${fiberType}</span>
                            </div>
                            <div class="detail-item">
                                <span class="detail-label">标准幅宽</span>
                                <span class="detail-value">${fiberData ? fiberData.standardWidth : 0} cm</span>
                            </div>
                            <div class="detail-item">
                                <span class="detail-label">单位重量</span>
                                <span class="detail-value">${fiberData ? fiberData.unitWeight : 0} kg/m²</span>
                            </div>
                            <div class="detail-item">
                                <span class="detail-label">搭接比例</span>
                                <span class="detail-value">${usage.overlap}%</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="card" style="margin-bottom: 0;">
                    <div class="card-header">
                        <h3>用量计算</h3>
                    </div>
                    <div class="card-body">
                        <div class="detail-grid">
                            <div class="detail-item">
                                <span class="detail-label">构件面积</span>
                                <span class="detail-value">${area} ㎡</span>
                            </div>
                            <div class="detail-item">
                                <span class="detail-label">理论长度</span>
                                <span class="detail-value">${usage.length} m</span>
                            </div>
                            <div class="detail-item">
                                <span class="detail-label">含搭接面积</span>
                                <span class="detail-value">${usage.area} ㎡</span>
                            </div>
                            <div class="detail-item">
                                <span class="detail-label">预计重量</span>
                                <span class="detail-value">${usage.weight} kg</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div style="margin-top: 20px; padding: 16px; background: #e6f7ff; border-radius: 8px; border: 1px solid #91d5ff;">
                <div style="font-size: 14px; color: #0050b3; line-height: 1.8;">
                    <strong>📋 糊麻搭接要求：</strong><br>
                    1. ${fiberType}搭接宽度为 ${usage.overlap}%，即每幅搭接 ${(fiberData ? fiberData.standardWidth * overlapRatio : 0).toFixed(1)} cm<br>
                    2. 麻层应顺木纹方向铺贴，搭接处应压实赶平<br>
                    3. 阴阳角处应增强处理，增加搭接宽度<br>
                    4. 麻层应浸透油满，不得有干麻露出现象
                </div>
            </div>
        `;
    },

    bindEvents() {
        const componentSelect = document.getElementById('mixtureComponentSelect');
        if (componentSelect) {
            componentSelect.addEventListener('change', (e) => {
                const id = e.target.value;
                if (id) {
                    this.selectedComponent = Storage.getComponentById(id);
                    App.selectedComponentId = id;
                    Storage.setSelectedComponentId(id);
                } else {
                    this.selectedComponent = null;
                }
                this.renderTabContentRefresh();
            });
        }

        const paradigmSelect = document.getElementById('mixtureParadigmSelect');
        if (paradigmSelect) {
            paradigmSelect.addEventListener('change', (e) => {
                const id = e.target.value;
                const paradigms = Storage.getParadigms();
                this.selectedParadigm = paradigms.find(p => p.id === id);
                this.renderTabContentRefresh();
            });
        }

        document.querySelectorAll('.tab-item').forEach(tab => {
            tab.addEventListener('click', () => {
                this.activeTab = tab.dataset.tab;
                document.querySelectorAll('.tab-item').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                this.renderTabContentRefresh();
            });
        });

        setTimeout(() => {
            this.bindDeviationInputs();
        }, 100);
    },

    bindDeviationInputs() {
        const inputs = document.querySelectorAll('.deviation-input');
        inputs.forEach(input => {
            input.addEventListener('input', () => {
                this.updateDeviationRow(input);
            });
        });
    },

    updateDeviationRow(input) {
        const standard = parseFloat(input.dataset.standard) || 0;
        const actual = parseFloat(input.value) || 0;
        const deviation = Math.abs(actual - standard);
        const deviationPercent = standard > 0 ? (deviation / standard) * 100 : 0;

        const row = input.closest('tr');
        const deviationCell = row.querySelector('.deviation-cell');
        const statusCell = row.querySelector('td:last-child');

        deviationCell.textContent = deviationPercent.toFixed(1);
        deviationCell.classList.remove('deviation-normal', 'deviation-medium', 'deviation-high');
        row.classList.remove('deviation-high', 'deviation-medium');

        if (deviationPercent > 10) {
            deviationCell.classList.add('deviation-high');
            row.classList.add('deviation-high');
            statusCell.innerHTML = '<span class="tag tag-error">超标</span>';
        } else if (deviationPercent > 5) {
            deviationCell.classList.add('deviation-medium');
            row.classList.add('deviation-medium');
            statusCell.innerHTML = '<span class="tag tag-warning">偏差</span>';
        } else {
            deviationCell.classList.add('deviation-normal');
            statusCell.innerHTML = '<span class="tag tag-success">正常</span>';
        }
    },

    renderTabContentRefresh() {
        const tabContent = document.getElementById('tabContent');
        if (tabContent) {
            tabContent.innerHTML = this.renderTabContent();
            if (this.activeTab === 'deviation') {
                this.bindDeviationInputs();
            }
        }
    }
};
