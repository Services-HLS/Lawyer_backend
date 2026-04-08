const BaseModel = require('./BaseModel');
const db = require('../config/database');

class Article extends BaseModel {
    constructor() {
        super('articles');
    }

    async findAll(status = 'published') {
        const rows = await super.findAll(status);
        return rows.map(row => this.transformDataFromDB(row));
    }

    async findAllWithStatus() {
        const rows = await super.findAllWithStatus();
        return rows.map(row => this.transformDataFromDB(row));
    }

    async findById(id) {
        const row = await super.findById(id);
        return this.transformDataFromDB(row);
    }

    async findBySlug(slug) {
        const row = await super.findBySlug(slug);
        return this.transformDataFromDB(row);
    }

    async create(data) {
        const result = await super.create(data);
        return result;
    }

    async update(id, data) {
        const result = await super.update(id, data);
        return result;
    }

    transformDataFromDB(data) {
        if (!data) return data;
        const transformed = super.transformDataFromDB(data);
        
        // Ensure type is set
        transformed.type = 'article';
        
        return transformed;
    }
}

module.exports = new Article();