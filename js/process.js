const ProcessPage = {
    selectedComponent: null,
    selectedParadigm: null,
    environment: { temperature: 25, humidity: 60 },
    currentStep: 0,
    stepStatuses: [],
    startTime: null,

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

        this.environment = Storage.getCurrentEnvironment();

        if (this.selectedParadigm && this.stepStatuses.length === 0) {
            this.initializeStepStatuses();
        }
    },

    initializeStepStatuses() {
        this.stepStatuses = this.selectedParadigm.layers.map((layer, idx) => ({
            ...layer,
            status: 'pending',
            startTime: null,
            endTime: null,
            actualDryHours: 0
        }));
    },

    render() {
        const body = document.getElementById('processPageBody');
        if (!body) return;

        body.innerHTML = `
            <div class="environment-panel">
                <div class="env-item">
                    <span class="env-label">环境温度</span>
                    <span class="env-value">${this.environment.temperature}°C</span>
                    <span class="env-status">
                        <span class="tag ${this.getTempStatusClass()}">${this.getTempStatusLabel()}</span>
                    </span>
                </div>
                <div class="env-item">
                    <span class="env-label">环境湿度</span>
                    <span class="env-value">${this.environment.humidity}%</span>
                    <span class="env-status">
                        <span class="tag ${this.getHumidStatusClass()}">${this.getHumidStatusLabel()}</span>
                    </span>
                </div>
                <div style="flex: 1;">
                    <div class="slider-group" style="margin-bottom: 8px;">
                        <span style="font-size: 12px; color: #888; width: 60px;">温度调节</span>
                        <input type="range" id="tempSlider" min="0" max="40" value="${this.environment.temperature}" style="flex: 1;">
                        <span style="font-size: 12px; width: 50px;">${this.environment.temperature}°C</span>
                    </div>
                    <div class="slider-group">
                        <span style="font-size: 12px; color: #888; width: 60px;">湿度调节</span>
                        <input type="range" id="humidSlider" min="0" max="100" value="${this.environment.humidity}" style="flex: 1;">
                        <span style="font-size: 12px; width: 50px;">${this.environment.humidity}%</span>
                    </div>
                </div>
            </div>

            <div class="card">
                <div class="card-header">
                    <h3>工序选择</h3>
                </div>
                <div class="card-body">
                    <div class="form-row">
                        <div class="form-group">
                            <label>选择构件</label>
                            <select id="processComponentSelect">
                                <option value="">-- 请选择构件 --</option>
                                ${this.getComponentOptions()}
                            </select>
                        </div>
                        <div class="form-group">
                            <label>地仗做法</label>
                            <select id="processParadigmSelect">
                                ${this.getParadigmOptions()}
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            <div class="card">
                <div class="card-header">
                    <h3>披灰工序流程</h3>
                    <div class="btn-group">
                        <button class="btn btn-small btn-secondary" id="resetProcessBtn">重置工序</button>
                        <button class="btn btn-small btn-primary" id="nextStepBtn">下一步</button>
                    </div>
                </div>
                <div class="card-body">
                    ${this.renderTimeline()}
                </div>
            </div>

            <div class="card">
                <div class="card-header">
                    <h3>干燥时间与风险分析</h3>
                </div>
                <div class="card-body">
                    ${this.renderDryTimeAnalysis()}
                </div>
            </div>

            <div class="risk-panel">
                <div class="risk-title">⚠️ 风险预警</div>
                ${this.renderRiskWarnings()}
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

    getTempStatusClass() {
        const factor = App.getTemperatureFactor(this.environment.temperature);
        if (factor.label === '适宜') return 'tag-success';
        if (factor.label === '偏低' || factor.label === '偏高') return 'tag-warning';
        return 'tag-error';
    },

    getTempStatusLabel() {
        const factor = App.getTemperatureFactor(this.environment.temperature);
        return factor.label;
    },

    getHumidStatusClass() {
        const factor = App.getHumidityFactor(this.environment.humidity);
        if (factor.label === '适宜') return 'tag-success';
        if (factor.label === '偏低' || factor.label === '偏高') return 'tag-warning';
        return 'tag-error';
    },

    getHumidStatusLabel() {
        const factor = App.getHumidityFactor(this.environment.humidity);
        return factor.label;
    },

    renderTimeline() {
        if (!this.selectedParadigm) {
            return '<div class="empty-state"><div class="empty-state-icon">🔨</div><p>请选择地仗做法范式</p></div>';
        }

        return `
            <div class="process-timeline">
                ${this.stepStatuses.map((step, idx) => `
                    <div class="process-step ${step.status}" data-index="${idx}">
                        <div class="step-content">
                            <div class="step-header">
                                <span class="step-title">第${step.order}层 - ${step.name}</span>
                                <span class="step-status">${this.getStepStatusBadge(step.status)}</span>
                            </div>
                            <div style="font-size: 13px; color: #666; margin-bottom: 8px;">
                                ${step.purpose} | 厚度: ${step.thickness}mm
                            </div>
                            <div style="display: flex; gap: 20px; font-size: 12px; color: #888;">
                                <span>标准干燥: ${step.dryHours}h</span>
                                <span>预计干燥: ${this.calcActualDryTime(step.dryHours).toFixed(1)}h</span>
                                ${step.startTime ? `<span>开始时间: ${this.formatTime(step.startTime)}</span>` : ''}
                            </div>
                            ${step.status === 'in-progress' ? `
                                <div style="margin-top: 8px;">
                                    <div class="progress-bar">
                                        <div class="progress-fill" style="width: ${this.getStepProgress(idx)}%;"></div>
                                    </div>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    },

    getStepStatusBadge(status) {
        const badges = {
            'pending': '<span class="tag">待开始</span>',
            'in-progress': '<span class="tag tag-info">进行中</span>',
            'completed': '<span class="tag tag-success">已完成</span>'
        };
        return badges[status] || badges.pending;
    },

    calcActualDryTime(baseHours) {
        return App.calculateDryTime(baseHours, this.environment.temperature, this.environment.humidity);
    },

    getStepProgress(idx) {
        const step = this.stepStatuses[idx];
        if (!step.startTime) return 0;

        const actualDryHours = this.calcActualDryTime(step.dryHours);
        const elapsed = (Date.now() - new Date(step.startTime).getTime()) / (1000 * 60 * 60);
        const progress = (elapsed / actualDryHours) * 100;
        return Math.min(progress, 100);
    },

    formatTime(timeStr) {
        if (!timeStr) return '-';
        const date = new Date(timeStr);
        return date.toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
    },

    renderDryTimeAnalysis() {
        if (!this.selectedParadigm) {
            return '<div class="empty-state"><div class="empty-state-icon">⏱️</div><p>请选择地仗做法范式</p></div>';
        }

        const layers = this.selectedParadigm.layers;
        let totalStdHours = 0;
        let totalActualHours = 0;

        layers.forEach(layer => {
            totalStdHours += layer.dryHours;
            totalActualHours += this.calcActualDryTime(layer.dryHours);
        });

        const tempFactor = App.getTemperatureFactor(this.environment.temperature);
        const humidFactor = App.getHumidityFactor(this.environment.humidity);
        const tempDryFactor = tempFactor.dryFactor || 1;
        const humidDryFactor = humidFactor.dryFactor || 1;

        return `
            <table>
                <thead>
                    <tr>
                        <th>序号</th>
                        <th>灰层名称</th>
                        <th>厚度(mm)</th>
                        <th>标准干燥(h)</th>
                        <th>预计干燥(h)</th>
                        <th>偏差</th>
                    </tr>
                </thead>
                <tbody>
                    ${layers.map((layer, idx) => {
                        const actual = this.calcActualDryTime(layer.dryHours);
                        const diff = actual - layer.dryHours;
                        const diffPercent = ((diff / layer.dryHours) * 100).toFixed(1);
                        const diffClass = diff > 10 ? 'deviation-high' : (diff > 5 ? 'deviation-medium' : 'deviation-normal');
                        return `
                            <tr>
                                <td>${layer.order}</td>
                                <td>${layer.name}</td>
                                <td>${layer.thickness}</td>
                                <td>${layer.dryHours}</td>
                                <td>${actual.toFixed(1)}</td>
                                <td class="${diffClass}">
                                    ${diff > 0 ? '+' : ''}${diffPercent}%
                                </td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
                <tfoot>
                    <tr style="font-weight: 600; background: #faf0e6;">
                        <td colspan="3">合计</td>
                        <td>${totalStdHours}h</td>
                        <td>${totalActualHours.toFixed(1)}h</td>
                        <td>
                            ${totalActualHours > totalStdHours ? '+' : ''}
                            ${(((totalActualHours - totalStdHours) / totalStdHours) * 100).toFixed(1)}%
                        </td>
                    </tr>
                </tfoot>
            </table>

            <div style="margin-top: 20px; padding: 16px; background: #fafafa; border-radius: 8px;">
                <div style="font-weight: 600; margin-bottom: 12px; color: #555;">环境影响分析</div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; font-size: 13px;">
                    <div>
                        <span style="color: #888;">温度影响因子：</span>
                        <span style="color: #8B4513; font-weight: 600;">${tempDryFactor.toFixed(2)}x</span>
                        <span style="margin-left: 8px; font-size: 12px;">(${tempFactor.label})</span>
                    </div>
                    <div>
                        <span style="color: #888;">湿度影响因子：</span>
                        <span style="color: #8B4513; font-weight: 600;">${humidDryFactor.toFixed(2)}x</span>
                        <span style="margin-left: 8px; font-size: 12px;">(${humidFactor.label})</span>
                    </div>
                </div>
                <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid #e8e8e8;">
                    <span style="color: #888;">总工期预计：</span>
                    <span style="color: #8B4513; font-size: 18px; font-weight: 700;">
                        ${(totalActualHours / 8).toFixed(1)} 个工作日
                    </span>
                    <span style="margin-left: 8px; font-size: 12px; color: #888;">(按每天8小时计)</span>
                </div>
            </div>
        `;
    },

    renderRiskWarnings() {
        if (!this.selectedParadigm) {
            return '<div style="color: #999; font-size: 13px;">请选择地仗做法范式后查看风险预警</div>';
        }

        const risks = [];

        const tempFactor = App.getTemperatureFactor(this.environment.temperature);
        const humidFactor = App.getHumidityFactor(this.environment.humidity);

        if (this.environment.temperature < 5) {
            risks.push({
                level: 'high',
                message: '环境温度过低，灰料固化缓慢，可能导致起壳脱落，建议采取保温措施。'
            });
        }

        if (this.environment.temperature > 35) {
            risks.push({
                level: 'high',
                message: '环境温度过高，灰料表面快速失水，易产生龟裂，建议洒水养护。'
            });
        }

        if (this.environment.humidity > 80) {
            risks.push({
                level: 'high',
                message: '环境湿度过高，灰料干燥缓慢，易产生霉变和空鼓，建议通风排湿。'
            });
        }

        if (this.environment.humidity < 20) {
            risks.push({
                level: 'medium',
                message: '环境湿度过低，灰料失水过快，易产生开裂，建议增加洒水养护频率。'
            });
        }

        if (this.selectedComponent && this.selectedComponent.surfaceCondition === 'weathered') {
            risks.push({
                level: 'medium',
                message: '构件表面风化，建议适当增加捉缝灰厚度，确保基层牢固。'
            });
        }

        if (this.selectedComponent && this.selectedComponent.surfaceCondition === 'damaged') {
            risks.push({
                level: 'high',
                message: '构件表面破损严重，需先进行修补找平，否则易产生空鼓脱落。'
            });
        }

        const undriedRisk = this.checkUndriedLayerRisk();
        if (undriedRisk) {
            risks.push(undriedRisk);
        }

        if (risks.length === 0) {
            return `
                <div class="alert-box alert-success">
                    <span class="alert-icon">✅</span>
                    <div class="alert-content">
                        当前环境条件良好，施工风险较低，按正常工序进行即可。
                    </div>
                </div>
            `;
        }

        return `
            <div class="risk-items">
                ${risks.map(risk => {
                    const levelData = DizhangData.riskLevels[risk.level];
                    return `
                        <div class="risk-item" style="border-left: 4px solid ${levelData.color};">
                            <div class="risk-indicator" style="background: ${levelData.color};"></div>
                            <div>
                                <span class="tag" style="background: ${levelData.color}20; color: ${levelData.color}; border-color: ${levelData.color};">
                                    ${levelData.label}
                                </span>
                                <span style="margin-left: 8px; font-size: 13px; color: #555;">${risk.message}</span>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    },

    checkUndriedLayerRisk() {
        const inProgressIdx = this.stepStatuses.findIndex(s => s.status === 'in-progress');
        if (inProgressIdx <= 0) return null;

        const prevStep = this.stepStatuses[inProgressIdx - 1];
        if (!prevStep || !prevStep.startTime) return null;

        const actualDryHours = this.calcActualDryTime(prevStep.dryHours);
        const elapsed = (Date.now() - new Date(prevStep.startTime).getTime()) / (1000 * 60 * 60);

        if (elapsed < actualDryHours * 0.8) {
            return {
                level: 'critical',
                message: `上一层「${prevStep.name}」尚未充分干燥（仅${elapsed.toFixed(1)}小时），强行进行下一道工序可能导致空鼓开裂！建议等待${(actualDryHours - elapsed).toFixed(1)}小时后再施工。`
            };
        }

        return null;
    },

    bindEvents() {
        const tempSlider = document.getElementById('tempSlider');
        if (tempSlider) {
            tempSlider.addEventListener('input', (e) => {
                this.environment.temperature = parseInt(e.target.value);
                Storage.saveEnvironment(this.environment);
                App.updateWeatherDisplay(this.environment.temperature, this.environment.humidity);
                this.render();
            });
        }

        const humidSlider = document.getElementById('humidSlider');
        if (humidSlider) {
            humidSlider.addEventListener('input', (e) => {
                this.environment.humidity = parseInt(e.target.value);
                Storage.saveEnvironment(this.environment);
                App.updateWeatherDisplay(this.environment.temperature, this.environment.humidity);
                this.render();
            });
        }

        const componentSelect = document.getElementById('processComponentSelect');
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
                this.render();
            });
        }

        const paradigmSelect = document.getElementById('processParadigmSelect');
        if (paradigmSelect) {
            paradigmSelect.addEventListener('change', (e) => {
                const id = e.target.value;
                const paradigms = Storage.getParadigms();
                this.selectedParadigm = paradigms.find(p => p.id === id);
                this.initializeStepStatuses();
                this.currentStep = 0;
                this.render();
            });
        }

        const nextStepBtn = document.getElementById('nextStepBtn');
        if (nextStepBtn) {
            nextStepBtn.addEventListener('click', () => {
                this.nextStep();
            });
        }

        const resetBtn = document.getElementById('resetProcessBtn');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                if (confirm('确定要重置工序进度吗？')) {
                    this.resetProcess();
                }
            });
        }
    },

    nextStep() {
        if (this.currentStep >= this.stepStatuses.length) {
            App.showToast('所有工序已完成', 'success');
            return;
        }

        if (this.currentStep > 0) {
            const prevStep = this.stepStatuses[this.currentStep - 1];
            const actualDryHours = this.calcActualDryTime(prevStep.dryHours);
            const elapsed = prevStep.startTime ? (Date.now() - new Date(prevStep.startTime).getTime()) / (1000 * 60 * 60) : 0;

            if (elapsed < actualDryHours * 0.8) {
                if (!confirm(`上一层「${prevStep.name}」干燥时间可能不足，确定要继续吗？`)) {
                    return;
                }
            }
        }

        if (this.currentStep > 0) {
            this.stepStatuses[this.currentStep - 1].status = 'completed';
            this.stepStatuses[this.currentStep - 1].endTime = new Date().toISOString();
        }

        this.stepStatuses[this.currentStep].status = 'in-progress';
        this.stepStatuses[this.currentStep].startTime = new Date().toISOString();

        this.currentStep++;
        App.showToast(`开始第${this.currentStep}层：${this.stepStatuses[this.currentStep - 1].name}`, 'info');
        this.render();
    },

    resetProcess() {
        this.currentStep = 0;
        this.initializeStepStatuses();
        App.showToast('工序已重置', 'success');
        this.render();
    }
};
