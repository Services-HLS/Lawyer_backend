const Article = require('../models/Article');
const Topic = require('../models/Topic');
const Book = require('../models/Book');
const Podcast = require('../models/Podcast');
const About = require('../models/About');

const models = {
    article: Article,
    topic: Topic,
    book: Book,
    podcast: Podcast,
    about: About
};

// GET /api/content?action=list&type=article
const getContent = async (req, res) => {
    try {
        const { type, action, id, slug } = req.query;

        if (!type || !models[type]) {
            return res.status(400).json({ error: "Missing or invalid type parameter" });
        }

        const model = models[type];

        // Handle different actions
        if (action === 'single') {
            if (id) {
                const data = await model.findById(id);
                if (!data) {
                    return res.status(404).json({ error: "Content not found" });
                }
                return res.json(data);
            } else if (slug) {
                const data = await model.findBySlug(slug);
                if (!data) {
                    return res.status(404).json({ error: "Content not found" });
                }
                return res.json(data);
            } else {
                return res.status(400).json({ error: "Missing id or slug parameter" });
            }
        }

        // action === 'list' or no action specified
        const { status, mode } = req.query;
        let data;
        
        let fields = ['*'];
        if (mode === 'summary') {
            fields = ['id', 'title', 'slug', 'description', 'status', 'publish_date', 'category', 'updated_at', 'author', 'featured_image', 'cover_image'];
            if (type === 'topic') fields.push('icon', 'article_count');
            if (type === 'podcast') fields.push('episode_number', 'duration');
        }

        if (status === 'all') {
            data = await model.findAllWithStatus(fields);
        } else {
            data = await model.findAll(status || 'published', fields);
        }
        
        return res.json(data);

    } catch (error) {
        console.error('Error in getContent:', error);
        res.status(500).json({ error: error.toString() });
    }
};

// POST /api/content
const createContent = async (req, res) => {
    try {
        const { type, ...data } = req.body;

        if (!type || !models[type]) {
            return res.status(400).json({ error: "Missing or invalid type" });
        }

        const model = models[type];
        
        // Generate id if not provided
        if (!data.id) {
            data.id = Date.now().toString(36) + Math.random().toString(36).substr(2);
        }
        
        // Set timestamps
        data.createdAt = new Date().toISOString();
        data.updatedAt = new Date().toISOString();
        
        const newContent = await model.create(data);

        res.json({ success: true, data: newContent });

    } catch (error) {
        console.error('Error in createContent:', error);
        const errorStr = error.toString();
        if (errorStr.includes('Duplicate entry')) {
            return res.status(400).json({ 
                error: "Duplicate entry found. A content with this slug already exists. Please use a unique title or slug." 
            });
        }
        res.status(500).json({ error: errorStr });
    }
};

// PUT /api/content/:type/:id
const updateContent = async (req, res) => {
    try {
        const { type, id } = req.params;
        const updateData = req.body;

        if (!type || !models[type]) {
            return res.status(400).json({ error: "Invalid type" });
        }

        const model = models[type];
        updateData.updatedAt = new Date().toISOString();
        
        const updated = await model.update(id, updateData);

        if (!updated) {
            return res.status(404).json({ error: "Content not found" });
        }

        res.json({ success: true, data: updated });

    } catch (error) {
        console.error('Error in updateContent:', error);
        res.status(500).json({ error: error.toString() });
    }
};

// DELETE /api/content/:type/:id
const deleteContent = async (req, res) => {
    try {
        const { type, id } = req.params;

        if (!type || !models[type]) {
            return res.status(400).json({ error: "Invalid type" });
        }

        const model = models[type];
        const deleted = await model.delete(id);

        if (!deleted) {
            return res.status(404).json({ error: "Content not found" });
        }

        res.json({ success: true });

    } catch (error) {
        console.error('Error in deleteContent:', error);
        res.status(500).json({ error: error.toString() });
    }
};

// PATCH /api/content/:type/:id/status
const updateStatus = async (req, res) => {
    try {
        const { type, id } = req.params;
        const { status } = req.body;

        if (!type || !models[type]) {
            return res.status(400).json({ error: "Invalid type" });
        }

        if (!['draft', 'published'].includes(status)) {
            return res.status(400).json({ error: "Invalid status" });
        }

        const model = models[type];
        const updated = await model.updateStatus(id, status);

        if (!updated) {
            return res.status(404).json({ error: "Content not found" });
        }

        res.json({ success: true });

    } catch (error) {
        console.error('Error in updateStatus:', error);
        res.status(500).json({ error: error.toString() });
    }
};

module.exports = {
    getContent,
    createContent,
    updateContent,
    deleteContent,
    updateStatus
};