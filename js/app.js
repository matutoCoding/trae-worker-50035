const App = {
    currentPage: 'component',
    selectedComponentId: null,

    init() {
        this.setupNavigation();
        this.updateDate();
        this.loadEnvironment();
        ComponentPage.init();
        MixturePage.init();
        ProcessPage.init();
        ArchivePage.init();
        ParadigmPage.init();
        this.selectedComponentId = Storage.getSelectedComponentId();
    },

    setupNavigation() {
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', () => {
                const page = item.dataset.page;
                this.switchPage(page);
            });
        });
    },

    switchPage(page) {
        this.currentPage = page;

        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.toggle('active', item.dataset.page === page);
        });

        document.querySelectorAll('.page').forEach(p => {
            p.classList.remove('active');
        });
        document.getElementById('page-' + page).classList.add('active');

        if (page === 'component') ComponentPage.refresh();
        if (page === 'mixture') MixturePage.refresh();
        if (page === 'process') ProcessPage.refresh();
        if (page === 'archive') ArchivePage.refresh();
        if (page === 'paradigm') ParadigmPage.refresh();
    },

    updateDate() {
        const now = new Date();
        const dateStr = now.toLocaleDateString('zh-CN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            weekday: 'long'
        });
        document.getElementById('currentDate').textContent = dateStr;
    },

    loadEnvironment() {
        const env = Storage.getCurrentEnvironment();
        this.updateWeatherDisplay(env.temperature, env.humidity);
    },

    updateWeatherDisplay(temp, humidity) {
        document.getElementById('weatherInfo').textContent = `温度: ${temp}°C | 湿度: ${humidity}%`;
    },

    showToast(message, type = 'info') {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 2500);
    },

    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) modal.classList.add('show');
    },

    hideModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) modal.classList.remove('show');
    },

    getTemperatureFactor(temp) {
        const factors = DizhangData.environmentFactors.temperature;
        if (temp >= factors.extremeLow.min && temp < factors.extremeLow.max) return factors.extremeLow;
        if (temp >= factors.low.min && temp < factors.low.max) return factors.low;
        if (temp >= factors.optimal.min && temp <= factors.optimal.max) return factors.optimal;
        if (temp > factors.high.min && temp <= factors.high.max) return factors.high;
        if (temp > factors.extremeHigh.min && temp <= factors.extremeHigh.max) return factors.extremeHigh;
        return factors.optimal;
    },

    getHumidityFactor(humidity) {
        const factors = DizhangData.environmentFactors.humidity;
        if (humidity >= factors.extremeLow.min && humidity < factors.extremeLow.max) return factors.extremeLow;
        if (humidity >= factors.low.min && humidity < factors.low.max) return factors.low;
        if (humidity >= factors.optimal.min && humidity <= factors.optimal.max) return factors.optimal;
        if (humidity > factors.high.min && humidity <= factors.high.max) return factors.high;
        if (humidity > factors.extremeHigh.min && humidity <= factors.extremeHigh.max) return factors.extremeHigh;
        return factors.optimal;
    },

    calculateDryTime(baseHours, temp, humidity) {
        const tempFactor = this.getTemperatureFactor(temp);
        const humidFactor = this.getHumidityFactor(humidity);
        const tempDryFactor = tempFactor.dryFactor || 1;
        const humidDryFactor = humidFactor.dryFactor || 1;
        return baseHours * tempDryFactor * humidDryFactor;
    },

    calculateRiskLevel(temp, humidity, layerIndex) {
        const tempFactor = this.getTemperatureFactor(temp);
        const humidFactor = this.getHumidityFactor(humidity);
        const tempRisk = tempFactor.riskFactor || 1;
        const humidRisk = humidFactor.riskFactor || 1;
        let totalRisk = tempRisk * humidRisk;

        if (layerIndex <= 2) {
            totalRisk *= 1.1;
        }

        if (totalRisk < 1.2) return 'low';
        if (totalRisk < 1.6) return 'medium';
        if (totalRisk < 2.0) return 'high';
        return 'critical';
    },

    calculateMixtureDeviation(layerName, actualRecipe) {
        const standard = DizhangData.ashMaterials[layerName];
        if (!standard) return { deviations: {}, overall: 0, isHigh: false };

        const deviations = {};
        let totalDeviation = 0;
        let count = 0;

        for (const [material, standardValue] of Object.entries(standard.recipe)) {
            const actualValue = actualRecipe[material] || 0;
            const dev = Math.abs(actualValue - standardValue);
            const devPercent = (dev / standardValue) * 100;
            deviations[material] = {
                standard: standardValue,
                actual: actualValue,
                deviation: dev,
                deviationPercent: devPercent.toFixed(1)
            };
            totalDeviation += devPercent;
            count++;
        }

        const overallDeviation = count > 0 ? totalDeviation / count : 0;
        return {
            deviations,
            overall: overallDeviation.toFixed(1),
            isHigh: overallDeviation > standard.standardDeviation * 2,
            isMedium: overallDeviation > standard.standardDeviation
        };
    },

    calculateFiberUsage(area, fiberType, overlapRatio) {
        const fiberData = DizhangData.fiberMaterials[fiberType];
        if (!fiberData) return { length: 0, weight: 0, area: 0, overlap: 0, stdWidth: 0, overlapCm: 0 };

        const stdWidthMeters = fiberData.standardWidth / 100;
        const effectiveWidthMeters = stdWidthMeters * (1 - overlapRatio);
        const length = effectiveWidthMeters > 0 ? area / effectiveWidthMeters : 0;
        const weight = area * fiberData.usagePerSqm;
        const totalArea = area * (1 + overlapRatio);
        const overlapCm = (fiberData.standardWidth * overlapRatio).toFixed(1);

        return {
            length: length.toFixed(2),
            weight: weight.toFixed(2),
            area: totalArea.toFixed(2),
            overlap: (overlapRatio * 100).toFixed(0),
            stdWidth: fiberData.standardWidth,
            overlapCm: overlapCm
        };
    },

    calculateMaterialList(component, paradigm) {
        if (!component || !paradigm) return [];

        const area = component.area || 0;
        const surfaceFactor = component.surfaceFactor || 1;
        const materials = [];

        paradigm.layers.forEach(layer => {
            if (layer.isFiber) return;

            const ashData = DizhangData.ashMaterials[layer.name];
            if (!ashData) return;

            const volume = (area * layer.thickness * 0.001) * surfaceFactor;
            const weight = volume * ashData.density * 1000;

            for (const [material, ratio] of Object.entries(ashData.recipe)) {
                const materialWeight = (weight * ratio) / 100;
                const existing = materials.find(m => m.name === material);
                if (existing) {
                    existing.amount += materialWeight;
                } else {
                    materials.push({
                        name: material,
                        amount: materialWeight,
                        unit: 'kg'
                    });
                }
            }
        });

        if (paradigm.fiberType) {
            const fiberData = DizhangData.fiberMaterials[paradigm.fiberType];
            if (fiberData) {
                const fiberUsage = this.calculateFiberUsage(
                    area,
                    paradigm.fiberType,
                    paradigm.fiberOverlap / 100
                );
                materials.push({
                    name: paradigm.fiberType,
                    amount: parseFloat(fiberUsage.weight),
                    unit: 'kg'
                });
            }
        }

        return materials.map(m => ({
            ...m,
            amount: m.amount.toFixed(2)
        }));
    },

    generateId(prefix) {
        return prefix + '_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    },

    formatDate(dateStr) {
        const date = new Date(dateStr);
        return date.toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
};

document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
