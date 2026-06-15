const Storage = {
    PREFIX: 'dizhang_',

    get(key) {
        try {
            const data = localStorage.getItem(this.PREFIX + key);
            return data ? JSON.parse(data) : null;
        } catch (e) {
            console.error('Storage get error:', e);
            return null;
        }
    },

    set(key, value) {
        try {
            localStorage.setItem(this.PREFIX + key, JSON.stringify(value));
            return true;
        } catch (e) {
            console.error('Storage set error:', e);
            return false;
        }
    },

    remove(key) {
        try {
            localStorage.removeItem(this.PREFIX + key);
            return true;
        } catch (e) {
            console.error('Storage remove error:', e);
            return false;
        }
    },

    getComponents() {
        return this.get('components') || [];
    },

    saveComponents(components) {
        return this.set('components', components);
    },

    addComponent(component) {
        const components = this.getComponents();
        component.id = component.id || 'comp_' + Date.now();
        component.createTime = component.createTime || new Date().toISOString();
        component.updateTime = new Date().toISOString();
        components.push(component);
        this.saveComponents(components);
        return component;
    },

    updateComponent(id, updates) {
        const components = this.getComponents();
        const index = components.findIndex(c => c.id === id);
        if (index > -1) {
            components[index] = { ...components[index], ...updates, updateTime: new Date().toISOString() };
            this.saveComponents(components);
            return components[index];
        }
        return null;
    },

    deleteComponent(id) {
        const components = this.getComponents();
        const filtered = components.filter(c => c.id !== id);
        this.saveComponents(filtered);
        return filtered;
    },

    getComponentById(id) {
        const components = this.getComponents();
        return components.find(c => c.id === id) || null;
    },

    getArchives() {
        return this.get('archives') || [];
    },

    saveArchives(archives) {
        return this.set('archives', archives);
    },

    addArchive(archive) {
        const archives = this.getArchives();
        archive.id = archive.id || 'arch_' + Date.now();
        archive.createTime = archive.createTime || new Date().toISOString();
        archives.push(archive);
        this.saveArchives(archives);
        return archive;
    },

    updateArchive(id, updates) {
        const archives = this.getArchives();
        const index = archives.findIndex(a => a.id === id);
        if (index > -1) {
            archives[index] = { ...archives[index], ...updates };
            this.saveArchives(archives);
            return archives[index];
        }
        return null;
    },

    deleteArchive(id) {
        const archives = this.getArchives();
        const filtered = archives.filter(a => a.id !== id);
        this.saveArchives(filtered);
        return filtered;
    },

    getParadigms() {
        const custom = this.get('paradigms') || [];
        const defaults = Object.keys(DizhangData.paradigms).map(key => ({
            id: 'default_' + key,
            name: key,
            ...DizhangData.paradigms[key],
            isDefault: true
        }));
        return [...defaults, ...custom];
    },

    saveParadigms(paradigms) {
        const custom = paradigms.filter(p => !p.isDefault);
        return this.set('paradigms', custom);
    },

    addParadigm(paradigm) {
        const custom = this.get('paradigms') || [];
        paradigm.id = paradigm.id || 'para_' + Date.now();
        paradigm.isDefault = false;
        custom.push(paradigm);
        this.set('paradigms', custom);
        return paradigm;
    },

    deleteParadigm(id) {
        const custom = this.get('paradigms') || [];
        const filtered = custom.filter(p => p.id !== id);
        this.set('paradigms', filtered);
        return filtered;
    },

    getCurrentEnvironment() {
        return this.get('environment') || { temperature: 25, humidity: 60 };
    },

    saveEnvironment(env) {
        return this.set('environment', env);
    },

    getSelectedComponentId() {
        return this.get('selectedComponentId');
    },

    setSelectedComponentId(id) {
        return this.set('selectedComponentId', id);
    }
};
