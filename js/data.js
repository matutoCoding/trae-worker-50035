const DizhangData = {
    woodTypes: [
        { id: 'pine', name: '松木', hardness: '软', density: 0.45, porosity: '高', baseAbsorption: 1.2 },
        { id: 'fir', name: '杉木', hardness: '软', density: 0.38, porosity: '高', baseAbsorption: 1.3 },
        { id: 'cypress', name: '柏木', hardness: '中', density: 0.55, porosity: '中', baseAbsorption: 1.0 },
        { id: 'elm', name: '榆木', hardness: '中', density: 0.65, porosity: '中', baseAbsorption: 0.9 },
        { id: 'oak', name: '柞木', hardness: '硬', density: 0.78, porosity: '低', baseAbsorption: 0.7 },
        { id: 'teak', name: '楠木', hardness: '中', density: 0.62, porosity: '低', baseAbsorption: 0.8 }
    ],

    surfaceConditions: [
        { id: 'new', name: '新料面', condition: '完好', factor: 1.0, description: '表面平整光洁，无损伤' },
        { id: 'weathered', name: '风化面', condition: '一般', factor: 1.3, description: '表面轻度风化，木纹显露' },
        { id: 'cracked', name: '开裂面', condition: '较差', factor: 1.5, description: '有细裂缝，需捉缝处理' },
        { id: 'damaged', name: '破损面', condition: '差', factor: 1.8, description: '缺损较多，需填补找平' },
        { id: 'old_repair', name: '旧修补面', condition: '较差', factor: 1.4, description: '原有地仗残留，需清理打磨' }
    ],

    targetGrades: [
        { id: 'grade_a', name: '一麻五灰（上等）', level: 'A', quality: '高档', description: '用于主要殿堂、梁枋大木' },
        { id: 'grade_b', name: '一麻四灰（中等）', level: 'B', quality: '中档', description: '用于一般殿宇、门窗装修' },
        { id: 'grade_c', name: '单披灰（次等）', level: 'C', quality: '低档', description: '用于次要构件、隐蔽部位' },
        { id: 'grade_d', name: '三道灰（简易）', level: 'D', quality: '简易', description: '用于临时性建筑' }
    ],

    paradigms: {
        '一麻五灰': {
            name: '一麻五灰',
            grade: '上等',
            totalThickness: 15,
            layers: [
                { name: '捉缝灰', order: 1, thickness: 2, purpose: '填补缝隙', dryHours: 24 },
                { name: '扫荡灰（通灰）', order: 2, thickness: 3, purpose: '找平打底', dryHours: 24 },
                { name: '麻层', order: 3, thickness: 2, purpose: '麻丝粘结', dryHours: 48, isFiber: true },
                { name: '压麻灰', order: 4, thickness: 3, purpose: '覆盖麻层', dryHours: 24 },
                { name: '中灰', order: 5, thickness: 2, purpose: '找平细化', dryHours: 24 },
                { name: '细灰', order: 6, thickness: 2, purpose: '表面收光', dryHours: 36 },
                { name: '钻灰', order: 7, thickness: 1, purpose: '打磨钻生', dryHours: 48 }
            ],
            fiberType: '麻丝',
            fiberOverlap: 10,
            description: '传统最高等级地仗做法，一麻五灰七层做法'
        },
        '一麻四灰': {
            name: '一麻四灰',
            grade: '中等',
            totalThickness: 12,
            layers: [
                { name: '捉缝灰', order: 1, thickness: 2, purpose: '填补缝隙', dryHours: 24 },
                { name: '通灰', order: 2, thickness: 3, purpose: '找平打底', dryHours: 24 },
                { name: '麻层', order: 3, thickness: 2, purpose: '麻丝粘结', dryHours: 48, isFiber: true },
                { name: '压麻灰', order: 4, thickness: 2, purpose: '覆盖麻层', dryHours: 24 },
                { name: '中灰', order: 5, thickness: 2, purpose: '找平细化', dryHours: 24 },
                { name: '细灰', order: 6, thickness: 1, purpose: '表面收光', dryHours: 36 }
            ],
            fiberType: '麻丝',
            fiberOverlap: 10,
            description: '中级地仗做法，一麻四灰六层做法'
        },
        '单披灰': {
            name: '单披灰',
            grade: '次等',
            totalThickness: 8,
            layers: [
                { name: '捉缝灰', order: 1, thickness: 2, purpose: '填补缝隙', dryHours: 18 },
                { name: '通灰', order: 2, thickness: 2, purpose: '找平打底', dryHours: 18 },
                { name: '中灰', order: 3, thickness: 2, purpose: '找平细化', dryHours: 18 },
                { name: '细灰', order: 4, thickness: 2, purpose: '表面收光', dryHours: 24 }
            ],
            fiberType: null,
            fiberOverlap: 0,
            description: '次等地仗做法，单披灰四层做法'
        },
        '三道灰': {
            name: '三道灰',
            grade: '简易',
            totalThickness: 5,
            layers: [
                { name: '底灰', order: 1, thickness: 2, purpose: '打底找平', dryHours: 12 },
                { name: '中灰', order: 2, thickness: 2, purpose: '找平细化', dryHours: 12 },
                { name: '面灰', order: 3, thickness: 1, purpose: '表面收光', dryHours: 18 }
            ],
            fiberType: null,
            fiberOverlap: 0,
            description: '简易地仗做法，三道灰三层做法'
        }
    },

    ashMaterials: {
        '捉缝灰': {
            recipe: { '砖灰（粗）': 50, '白面': 10, '油满': 25, '血料': 15 },
            density: 1.6,
            particleSize: '粗',
            standardDeviation: 5
        },
        '扫荡灰（通灰）': {
            recipe: { '砖灰（中粗）': 55, '白面': 8, '油满': 22, '血料': 15 },
            density: 1.55,
            particleSize: '中粗',
            standardDeviation: 5
        },
        '通灰': {
            recipe: { '砖灰（中粗）': 55, '白面': 8, '油满': 22, '血料': 15 },
            density: 1.55,
            particleSize: '中粗',
            standardDeviation: 5
        },
        '压麻灰': {
            recipe: { '砖灰（中）': 50, '白面': 10, '油满': 25, '血料': 15 },
            density: 1.5,
            particleSize: '中',
            standardDeviation: 5
        },
        '中灰': {
            recipe: { '砖灰（中细）': 52, '白面': 8, '油满': 20, '血料': 20 },
            density: 1.45,
            particleSize: '中细',
            standardDeviation: 5
        },
        '细灰': {
            recipe: { '砖灰（细）': 55, '白面': 5, '油满': 18, '血料': 22 },
            density: 1.4,
            particleSize: '细',
            standardDeviation: 5
        },
        '钻灰': {
            recipe: { '砖灰（极细）': 60, '白面': 3, '油满': 15, '血料': 22 },
            density: 1.35,
            particleSize: '极细',
            standardDeviation: 5
        },
        '底灰': {
            recipe: { '砖灰（粗）': 55, '白面': 10, '油满': 20, '血料': 15 },
            density: 1.55,
            particleSize: '粗',
            standardDeviation: 5
        },
        '面灰': {
            recipe: { '砖灰（细）': 58, '白面': 5, '油满': 15, '血料': 22 },
            density: 1.4,
            particleSize: '细',
            standardDeviation: 5
        }
    },

    fiberMaterials: {
        '麻丝': {
            unitWeight: 0.5,
            standardWidth: 100,
            overlapRatio: 0.1,
            usagePerSqm: 0.8
        },
        '麻布': {
            unitWeight: 0.3,
            standardWidth: 90,
            overlapRatio: 0.08,
            usagePerSqm: 1.2
        },
        '夏布': {
            unitWeight: 0.2,
            standardWidth: 80,
            overlapRatio: 0.1,
            usagePerSqm: 0.6
        }
    },

    environmentFactors: {
        temperature: {
            optimal: { min: 15, max: 25, label: '适宜' },
            low: { min: 5, max: 15, label: '偏低', dryFactor: 1.5, riskFactor: 1.2 },
            high: { min: 25, max: 35, label: '偏高', dryFactor: 0.7, riskFactor: 1.3 },
            extremeLow: { min: -10, max: 5, label: '过低', dryFactor: 2.5, riskFactor: 2.0 },
            extremeHigh: { min: 35, max: 45, label: '过高', dryFactor: 0.5, riskFactor: 2.5 }
        },
        humidity: {
            optimal: { min: 40, max: 60, label: '适宜' },
            low: { min: 20, max: 40, label: '偏低', dryFactor: 0.8, riskFactor: 1.1 },
            high: { min: 60, max: 80, label: '偏高', dryFactor: 1.3, riskFactor: 1.2 },
            extremeLow: { min: 0, max: 20, label: '过低', dryFactor: 0.6, riskFactor: 1.5 },
            extremeHigh: { min: 80, max: 100, label: '过高', dryFactor: 2.0, riskFactor: 2.0 }
        }
    },

    riskLevels: {
        low: { level: '低', color: '#52c41a', label: '安全' },
        medium: { level: '中', color: '#faad14', label: '注意' },
        high: { level: '高', color: '#f5222d', label: '警告' },
        critical: { level: '极高', color: '#722ed1', label: '危险' }
    },

    componentTypes: [
        { id: 'liang', name: '梁', category: '大木' },
        { id: 'fang', name: '枋', category: '大木' },
        { id: 'zhu', name: '柱', category: '大木' },
        { id: 'dougong', name: '斗拱', category: '大木' },
        { id: 'men', name: '门', category: '装修' },
        { id: 'chuang', name: '窗', category: '装修' },
        { id: 'geduan', name: '隔扇', category: '装修' },
        { id: 'pingan', name: '牌匾', category: '装修' },
        { id: 'shuti', name: '垂花柱', category: '大木' },
        { id: 'yaqian', name: '檐椽', category: '大木' }
    ]
};
