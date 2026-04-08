const db = require('../config/database');

class BaseModel {
    constructor(tableName) {
        this.tableName = tableName;
    }

    async findAll(status = 'published', fields = ['*']) {
        const selectFields = Array.isArray(fields) ? fields.join(', ') : fields;
        const [rows] = await db.query(
            `SELECT ${selectFields} FROM ${this.tableName} WHERE status = ? ORDER BY created_at DESC`,
            [status]
        );
        return rows;
    }

    async findAllWithStatus(fields = ['*']) {
        const selectFields = Array.isArray(fields) ? fields.join(', ') : fields;
        const [rows] = await db.query(
            `SELECT ${selectFields} FROM ${this.tableName} ORDER BY created_at DESC`
        );
        return rows;
    }

    async findById(id) {
        const [rows] = await db.query(
            `SELECT * FROM ${this.tableName} WHERE id = ?`,
            [id]
        );
        return rows[0];
    }

    async findBySlug(slug) {
        const [rows] = await db.query(
            `SELECT * FROM ${this.tableName} WHERE slug = ?`,
            [slug]
        );
        return rows[0];
    }

    async create(data) {
        const id = data.id || Date.now().toString();
        
        // Transform data based on table
        const transformedData = this.transformDataForDB(data);
        
        const columns = Object.keys({ id, ...transformedData });
        const values = Object.values({ id, ...transformedData });
        const placeholders = columns.map(() => '?').join(', ');

        const query = `INSERT INTO ${this.tableName} (${columns.join(', ')}) VALUES (${placeholders})`;
        
        await db.query(query, values);
        return { id, ...data };
    }

    async update(id, data) {
        const transformedData = this.transformDataForDB(data);
        const updates = Object.keys(transformedData);
        
        if (updates.length === 0) return this.findById(id);
        
        const setClause = updates.map(key => `${this.camelToSnake(key)} = ?`).join(', ');
        const values = [...Object.values(transformedData), id];

        const query = `UPDATE ${this.tableName} SET ${setClause}, updated_at = NOW() WHERE id = ?`;
        await db.query(query, values);
        
        return this.findById(id);
    }

    async delete(id) {
        const [result] = await db.query(
            `DELETE FROM ${this.tableName} WHERE id = ?`,
            [id]
        );
        return result.affectedRows > 0;
    }

    async updateStatus(id, status) {
        const [result] = await db.query(
            `UPDATE ${this.tableName} SET status = ?, updated_at = NOW() WHERE id = ?`,
            [status, id]
        );
        return result.affectedRows > 0;
    }

    // Helper methods to be overridden by child classes
    transformDataForDB(data) {
        const transformed = {};
        for (const [key, value] of Object.entries(data)) {
            const snakeKey = this.camelToSnake(key);
            
            if (key === 'tags' && Array.isArray(value)) {
                transformed[snakeKey] = value.join(', ');
            } else if ((key === 'platformLinks' || key === 'galleryImages' || key === 'topicIds') && typeof value === 'object') {
                transformed[snakeKey] = JSON.stringify(value);
            } else if (key !== 'id' && key !== 'type' && key !== 'createdAt' && key !== 'updatedAt') {
                transformed[snakeKey] = value;
            }
        }
        return transformed;
    }

    transformDataFromDB(data) {
        if (!data) return data;
        const transformed = {};
        for (const [key, value] of Object.entries(data)) {
            const camelKey = this.snakeToCamel(key);
            
            if (key === 'tags' && value) {
                transformed[camelKey] = typeof value === 'string' ? value.split(',').map(t => t.trim()) : [];
            } else if ((key === 'platform_links' || key === 'gallery_images' || key === 'topic_ids') && value) {
                try {
                    transformed[this.snakeToCamel(key)] = typeof value === 'string' ? JSON.parse(value) : value;
                } catch {
                    transformed[this.snakeToCamel(key)] = value;
                }
            } else if (key === 'featured_image') {
                transformed.featuredImage = value;
            } else if (key === 'cover_image') {
                transformed.coverImage = value;
            } else if (key === 'audio_url') {
                transformed.audioUrl = value;
            } else if (key === 'buy_link') {
                transformed.buyLink = value;
            } else if (key === 'episode_number') {
                transformed.episodeNumber = value;
            } else if (key === 'guest_name') {
                transformed.guestName = value;
            } else if (key === 'article_count') {
                transformed.articleCount = value;
            } else if (key === 'publish_date') {
                transformed.publishDate = value;
            } else if (key === 'publication_date') {
                transformed.publicationDate = value;
            } else if (key === 'created_at') {
                transformed.createdAt = value;
            } else if (key === 'updated_at') {
                transformed.updatedAt = value;
            } else {
                transformed[camelKey] = value;
            }
        }
        return transformed;
    }

    camelToSnake(str) {
        return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
    }

    snakeToCamel(str) {
        return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
    }
}

module.exports = BaseModel;