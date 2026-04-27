const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const contentRoutes = require('./routes/contentRoutes');
const errorHandler = require('./middleware/errorHandler');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());

// CORS - Allow all origins (for development)
app.use(cors());

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100
});
app.use('/api/', limiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Routes
app.use('/api', contentRoutes);

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error handling
app.use(errorHandler);

// Start server
const HOST = '0.0.0.0';
app.listen(PORT, HOST, async () => {
    console.log(`Server running on http://${HOST}:${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    
    /* 
    // Log schema for debugging
    const db = require('./config/database');
    try {
        const [tables] = await db.query('SHOW TABLES');
        console.log('--- DATABASE SCHEMA ---');
        for (const tableObj of tables) {
            const tableName = Object.values(tableObj)[0];
            const [columns] = await db.query(`DESCRIBE ${tableName}`);
            console.log(`Table: ${tableName}`);
            columns.forEach(c => console.log(`  - ${c.Field}: ${c.Type}`));
        }
        console.log('-----------------------');
    } catch (err) {
        console.error('Could not log schema:', err.message);
    }
    */
});