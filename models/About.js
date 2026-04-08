const BaseModel = require('./BaseModel');

class About extends BaseModel {
    constructor() {
        super('about');
    }

    async getAbout() {
        const [rows] = await db.query(
            `SELECT * FROM about WHERE status = 'published' LIMIT 1`
        );
        return rows[0] ? this.transformDataFromDB(rows[0]) : null;
    }

    async updateAbout(data) {
        const about = await this.getAbout();
        if (about) {
            return this.update(about.id, data);
        } else {
            return this.create(data);
        }
    }

    transformDataFromDB(data) {
        if (!data) return data;
        const transformed = super.transformDataFromDB(data);
        transformed.type = 'about';
        return transformed;
    }
}

module.exports = new About();