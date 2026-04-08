const BaseModel = require('./BaseModel');

class Book extends BaseModel {
    constructor() {
        super('books');
    }

    async findAll(status = 'published') {
        const rows = await super.findAll(status);
        return rows.map(row => this.transformDataFromDB(row));
    }

    async findById(id) {
        const row = await super.findById(id);
        return this.transformDataFromDB(row);
    }

    transformDataFromDB(data) {
        if (!data) return data;
        const transformed = super.transformDataFromDB(data);
        transformed.type = 'book';
        return transformed;
    }
}

module.exports = new Book();