const ProcessPage = {
    selectedComponent: null,
    selectedParadigm: null,
    environment: { temperature: 25, humidity: 60 },
    currentStep: 0,
    stepStatuses: [],
    startTime: null,
    linkedArchiveId: null,
    riskWarnings: [],

    storageKey: function() {
        const compId = this.selectedComponent ? this.selectedComponent.id : 'none';
        const paraId = this.selectedParadigm ? this.selectedParadigm.id : 'none';
        return 'processState_' + compId + '_' + paraId;
    },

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

        if (this.selectedParadigm) {
            this.loadProcessState();
        }
    },

    loadProcessState() {
        const key = this.storageKey();
        const saved = Storage.get(key);

        if (saved && saved.stepStatuses && saved.stepStatuses.length > 0
            && saved.selectedParadigmId === this.selectedParadigm.id
            && saved.selectedComponentId === (this.selectedComponent ? this.selectedComponent.id : null)) {

            this.stepStatuses = saved.stepStatuses;
            this.currentStep = saved.currentStep || 0;
            this.linkedArchiveId = saved.linkedArchiveId || null;
            this.riskWarnings = saved.riskWarnings || [];
        } else {
            this.initializeStepStatuses();
            this.currentStep = 0;
            this.linkedArchiveId = null;
            this.riskWarnings = [];
        }
    },

    saveProcessState() {
        const key = this.storageKey();
        Storage.set(key, {
            stepStatuses: this.stepStatuses,
            currentStep: this.currentStep,
            selectedParadigmId: this.selectedParadigm.id,
            selectedComponentId: this.selectedComponent ? this.selectedComponent.id : null,
            linkedArchiveId: this.linkedArchiveId,
            riskWarnings: this.riskWarnings,
            environment: this.environment,
            lastUpdateTime: new Date().toISOString()
        });
    },

    initializeStepStatuses() {
        this.stepStatuses = this.selectedParadigm.layers.map((layer, idx) => ({
            ...layer,
            status: 'pending',
            startTime: null,
            endTime: null,
            actualDryHours: 0,
            temperature: null,
            humidity: null,
            riskRecorded: false
        }));
    },

    render() {
        const body = document.getElementById('processPageBody');
        if (!body) return;

        const savedTimeInfo = this.getLastSavedInfo();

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
                ${savedTimeInfo ? `
                    <div style="padding-left: 20px; border-left: 2px solid #d2b48c; font-size: 12px; color: #888; line-height: 1.6;">
                        <div>💾 ${savedTimeInfo}</div>
                        ${this.linkedArchiveId ? `<div>📎 已关联档案</div>` : ''}
                        ${this.riskWarnings.length > 0 ? `<div style="color: #f5222d;">⚠️ ${this.riskWarnings.length}条风险记录</div>` : ''}
                    </div>
                ` : ''}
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
                        <div class="form-group">
                            <label>关联工艺档案</label>
                            <select id="processArchiveSelect">
                                <option value="">-- 不关联（独立记录） --</option>
                                ${this.getArchiveOptions()}
                            </select>
                        </div>
                    </div>
                    <div style="margin-top: 12px; font-size: 13px; color: #666;">
                        💡 提示：工序进度会自动保存，关闭后再打开可恢复到上次步骤。建议关联档案以便将风险记录同步到档案中。
                    </div>
                </div>
            </div>

            <div class="card">
                <div class="card-header">
                    <h3>披灰工序流程</h3>
                    <div class="btn-group">
                        <button class="btn btn-small btn-secondary" id="resetProcessBtn">重置工序</button>
                        <button class="btn btn-small btn-primary" id="nextStepBtn">下一步 →</button>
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

    getLastSavedInfo() {
        const key = this.storageKey();
        const saved = Storage.get(key);
        if (saved && saved.lastUpdateTime) {
            return '上次保存: ' + App.formatDate(saved.lastUpdateTime);
        }
        const completedCount = this.stepStatuses.filter(s => s.status === 'completed').length;
        if (completedCount > 0) {
            return `进度: ${completedCount}/${this.stepStatuses.length}层已完成`;
        }
        return null;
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

    getArchiveOptions() {
        const archives = Storage.getArchives();
        const componentId = this.selectedComponent ? this.selectedComponent.id : null;
        const available = componentId
            ? archives.filter(a => a.componentId === componentId)
            : archives;

        return available.map(a => {
            const selected = this.linkedArchiveId === a.id ? 'selected' : '';
            const component = Storage.getComponentById(a.componentId);
            return `<option value="${a.id}" ${selected}>${a.archiveNo} - ${a.constructionSection || (component ? component.name : '未知')}</option>`;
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
                                <span class="step-status">
                                    ${this.getStepStatusBadge(step.status)}
                                    ${step.riskRecorded ? '<span style="color: #f5222d; margin-left: 6px;">⚠️</span>' : ''}
                                </span>
                            </div>
                            <div style="font-size: 13px; color: #666; margin-bottom: 8px;">
                                ${step.purpose} | 厚度: ${step.thickness}mm
                            </div>
                            <div style="display: flex; gap: 20px; flex-wrap: wrap; font-size: 12px; color: #888;">
                                <span>标准干燥: ${step.dryHours}h</span>
                                <span>预计干燥: ${this.calcActualDryTime(step.dryHours).toFixed(1)}h</span>
                                ${step.startTime ? `<span>开始: ${this.formatTime(step.startTime)}</span>` : ''}
                                ${step.endTime ? `<span>完成: ${this.formatTime(step.endTime)}</span>` : ''}
                                ${step.temperature ? `<span>温度: ${step.temperature}°C</span>` : ''}
                                ${step.humidity ? `<span>湿度: ${step.humidity}%</span>` : ''}
                            </div>
                            ${step.status === 'in-progress' ? `
                                <div style="margin-top: 8px;">
                                    <div class="progress-bar">
                                        <div class="progress-fill" style="width: ${this.getStepProgress(idx)}%;"></div>
                                    </div>
                                    <div style="font-size: 11px; color: #888; margin-top: 4px;">
                                        干燥进度: ${this.getStepProgress(idx).toFixed(0)}% 
                                        (已${this.getElapsedHours(idx).toFixed(1)}h / 需${this.calcActualDryTime(step.dryHours).toFixed(1)}h)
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

    getElapsedHours(idx) {
        const step = this.stepStatuses[idx];
        if (!step.startTime) return 0;
        const endTime = step.endTime ? new Date(step.endTime).getTime() : Date.now();
        return (endTime - new Date(step.startTime).getTime()) / (1000 * 60 * 60);
    },

    getStepProgress(idx) {
        const step = this.stepStatuses[idx];
        if (step.status === 'completed') return 100;
        if (!step.startTime) return 0;

        const actualDryHours = this.calcActualDryTime(step.dryHours);
        const elapsed = this.getElapsedHours(idx);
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
                        <th>状态</th>
                    </tr>
                </thead>
                <tbody>
                    ${layers.map((layer, idx) => {
                        const step = this.stepStatuses[idx] || {};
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
                                <td>${this.getStepStatusBadge(step.status || 'pending')}</td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
                <tfoot>
                    <tr style="font-weight: 600; background: #faf0e6;">
                        <td colspan="3">合计</td>
                        <td>${totalStdHours}h</td>
                        <td>${totalActualHours.toFixed(1)}h</td>
                        <td colspan="2">
                            ${totalActualHours > totalStdHours ? '+' : ''}
                            ${(((totalActualHours - totalStdHours) / totalStdHours) * 100).toFixed(1)}%
                            （约 ${(totalActualHours / 8).toFixed(1)} 个工作日）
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
                <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid #e8e8e8; font-size: 12px; color: #888;">
                    💡 温度越低、湿度越高，干燥时间越长；反之越短。
                    偏离适宜范围越远，空鼓开裂风险越高。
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
                category: '环境',
                message: '环境温度过低，灰料固化缓慢，可能导致起壳脱落，建议采取保温措施。'
            });
        }

        if (this.environment.temperature > 35) {
            risks.push({
                level: 'high',
                category: '环境',
                message: '环境温度过高，灰料表面快速失水，易产生龟裂，建议洒水养护。'
            });
        }

        if (this.environment.humidity > 80) {
            risks.push({
                level: 'high',
                category: '环境',
                message: '环境湿度过高，灰料干燥缓慢，易产生霉变和空鼓，建议通风排湿。'
            });
        }

        if (this.environment.humidity < 20) {
            risks.push({
                level: 'medium',
                category: '环境',
                message: '环境湿度过低，灰料失水过快，易产生开裂，建议增加洒水养护频率。'
            });
        }

        if (this.selectedComponent && this.selectedComponent.surfaceCondition === 'weathered') {
            risks.push({
                level: 'medium',
                category: '基层',
                message: '构件表面风化，建议适当增加捉缝灰厚度，确保基层牢固。'
            });
        }

        if (this.selectedComponent && this.selectedComponent.surfaceCondition === 'damaged') {
            risks.push({
                level: 'high',
                category: '基层',
                message: '构件表面破损严重，需先进行修补找平，否则易产生空鼓脱落。'
            });
        }

        const undriedRisk = this.checkUndriedLayerRisk();
        if (undriedRisk) {
            risks.push(undriedRisk);
        }

        if (this.riskWarnings.length > 0) {
            risks.push({
                level: 'critical',
                category: '历史记录',
                message: `本工序已有 ${this.riskWarnings.length} 次风险操作记录（未干即上层），请检查对应层位的质量。`
            });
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
                    const levelData = DizhangData.riskLevels[risk.level] || DizhangData.riskLevels.medium;
                    return `
                        <div class="risk-item" style="border-left: 4px solid ${levelData.color};">
                            <div class="risk-indicator" style="background: ${levelData.color};"></div>
                            <div>
                                <span class="tag" style="background: ${levelData.color}20; color: ${levelData.color}; border-color: ${levelData.color};">
                                    ${levelData.label}
                                </span>
                                <span style="font-size: 12px; color: #888; margin-left: 8px;">${risk.category}</span>
                                <div style="margin-top: 4px; font-size: 13px; color: #555;">${risk.message}</div>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    },

    checkUndriedLayerRisk() {
        if (this.currentStep <= 1) return null;

        const prevIdx = this.currentStep - 2;
        if (prevIdx < 0) return null;

        const prevStep = this.stepStatuses[prevIdx];
        if (!prevStep) return null;

        const actualDryHours = this.calcActualDryTime(prevStep.dryHours);
        const elapsed = this.getElapsedHours(prevIdx);

        if (elapsed < actualDryHours * 0.8 && prevStep.status === 'completed') {
            return {
                level: 'critical',
                category: '干燥不足',
                layerIndex: prevStep.order,
                elapsed: elapsed,
                required: actualDryHours,
                message: `第${prevStep.order}层「${prevStep.name}」仅干燥${elapsed.toFixed(1)}小时（需${actualDryHours.toFixed(1)}小时），已记录为风险操作！`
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
                this.linkedArchiveId = null;
                this.loadProcessState();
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
                this.linkedArchiveId = null;
                this.riskWarnings = [];
                this.saveProcessState();
                this.render();
            });
        }

        const archiveSelect = document.getElementById('processArchiveSelect');
        if (archiveSelect) {
            archiveSelect.addEventListener('change', (e) => {
                this.linkedArchiveId = e.target.value || null;
                this.saveProcessState();
                App.showToast(this.linkedArchiveId ? '已关联工艺档案' : '已取消关联', 'info');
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
                if (confirm('确定要重置工序进度吗？已保存的进度将被清除。')) {
                    this.resetProcess();
                }
            });
        }
    },

    nextStep() {
        if (this.currentStep >= this.stepStatuses.length) {
            if (confirm('所有工序已完成！是否同步完成状态到关联档案？')) {
                if (this.linkedArchiveId) {
                    this.syncAllLayersToArchive();
                }
            }
            App.showToast('所有工序已完成 🎉', 'success');
            return;
        }

        let riskRecordedThisStep = false;

        if (this.currentStep > 0) {
            const prevIdx = this.currentStep - 1;
            const prevStep = this.stepStatuses[prevIdx];
            const actualDryHours = this.calcActualDryTime(prevStep.dryHours);
            const elapsed = this.getElapsedHours(prevIdx);

            if (elapsed < actualDryHours * 0.8) {
                const requiredWait = (actualDryHours * 0.8 - elapsed).toFixed(1);
                const userConfirm = confirm(
`⚠️ 干燥时间不足警告！

上一层「${prevStep.name}」仅干燥了 ${elapsed.toFixed(1)} 小时
标准干燥时间需 ${prevStep.dryHours}h，按当前环境需 ${actualDryHours.toFixed(1)}h
建议至少等待 ${actualDryHours.toFixed(1)}h（80%需 ${(actualDryHours * 0.8).toFixed(1)}h）
还需等待约 ${requiredWait} 小时

干燥不足强行施工将导致空鼓、起壳、脱落等严重质量问题！

确定要强行进入下一层吗？（此操作将作为风险记录永久保存）`
                );

                if (!userConfirm) {
                    return;
                }

                const riskRecord = {
                    level: 'critical',
                    layerIndex: prevStep.order,
                    layerName: prevStep.name,
                    time: new Date().toISOString(),
                    message: `第${prevStep.order}层「${prevStep.name}」未充分干燥即开始上层施工。实际仅干燥${elapsed.toFixed(1)}h，需${actualDryHours.toFixed(1)}h，差额${(actualDryHours - elapsed).toFixed(1)}h。`,
                    environment: {
                        temperature: this.environment.temperature,
                        humidity: this.environment.humidity
                    },
                    elapsedHours: elapsed.toFixed(1),
                    requiredHours: actualDryHours.toFixed(1)
                };

                this.riskWarnings.push(riskRecord);
                this.stepStatuses[prevIdx].riskRecorded = true;
                riskRecordedThisStep = true;

                if (this.linkedArchiveId) {
                    ArchivePage.addRiskToArchive(this.linkedArchiveId, riskRecord);
                    if (ArchivePage.updateArchiveLayer) {
                        ArchivePage.updateArchiveLayer(this.linkedArchiveId, prevIdx, { riskRecorded: true });
                    }
                }

                App.showToast('⚠️ 风险操作已记录！请加强质量检查', 'warning');
            }
        }

        if (this.currentStep > 0) {
            const prevIdx = this.currentStep - 1;
            this.stepStatuses[prevIdx].status = 'completed';
            this.stepStatuses[prevIdx].endTime = new Date().toISOString();

            if (this.linkedArchiveId && ArchivePage.updateArchiveLayer) {
                ArchivePage.updateArchiveLayer(this.linkedArchiveId, prevIdx, {
                    status: 'completed',
                    endTime: this.stepStatuses[prevIdx].endTime
                });
            }
        }

        const now = new Date().toISOString();
        this.stepStatuses[this.currentStep].status = 'in-progress';
        this.stepStatuses[this.currentStep].startTime = now;
        this.stepStatuses[this.currentStep].temperature = this.environment.temperature;
        this.stepStatuses[this.currentStep].humidity = this.environment.humidity;
        this.stepStatuses[this.currentStep].actualDryHours = this.calcActualDryTime(this.stepStatuses[this.currentStep].dryHours).toFixed(1);

        if (this.linkedArchiveId && ArchivePage.updateArchiveLayer) {
            ArchivePage.updateArchiveLayer(this.linkedArchiveId, this.currentStep, {
                status: 'in-progress',
                startTime: now,
                temperature: this.environment.temperature,
                humidity: this.environment.humidity,
                actualDryHours: this.stepStatuses[this.currentStep].actualDryHours
            });
        }

        this.currentStep++;
        this.saveProcessState();

        App.showToast(
            riskRecordedThisStep
                ? `⚠️ 已记录风险，开始第${this.currentStep}层：${this.stepStatuses[this.currentStep - 1].name}`
                : `开始第${this.currentStep}层：${this.stepStatuses[this.currentStep - 1].name}`,
            'info'
        );
        this.render();
    },

    syncAllLayersToArchive() {
        if (!this.linkedArchiveId) return;
        this.stepStatuses.forEach((step, idx) => {
            ArchivePage.updateArchiveLayer(this.linkedArchiveId, idx, {
                status: step.status,
                startTime: step.startTime,
                endTime: step.endTime,
                temperature: step.temperature,
                humidity: step.humidity,
                actualDryHours: step.actualDryHours,
                riskRecorded: step.riskRecorded
            });
        });
    },

    resetProcess() {
        this.currentStep = 0;
        this.initializeStepStatuses();
        this.riskWarnings = [];
        this.saveProcessState();
        App.showToast('工序已重置，进度已清除', 'success');
        this.render();
    }
};
