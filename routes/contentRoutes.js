const express = require('express');
const router = express.Router();
const {
    getContent,
    createContent,
    updateContent,
    deleteContent,
    updateStatus
} = require('../controllers/contentController');

// GET routes - matches your frontend call: ${APPS_SCRIPT_URL}?action=list&type=${type}
router.get('/content', getContent);

// POST routes
router.post('/content', createContent);

// PUT routes
router.put('/content/:type/:id', updateContent);

// DELETE routes
router.delete('/content/:type/:id', deleteContent);

// PATCH routes
router.patch('/content/:type/:id/status', updateStatus);

// OPTIONS route for CORS preflight
router.options('/content', (req, res) => {
    res.status(200).end();
});

module.exports = router;