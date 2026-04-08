const parseTags = (tags) => {
    if (!tags) return [];
    if (Array.isArray(tags)) return tags;
    if (typeof tags === 'string') return tags.split(',').map(t => t.trim());
    return [];
};

const formatDate = (date) => {
    return new Date(date).toISOString();
};

const generateId = () => {
    return Date.now().toString();
};

module.exports = {
    parseTags,
    formatDate,
    generateId
};