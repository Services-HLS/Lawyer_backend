const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const contentRoutes = require('./routes/contentRoutes');
const errorHandler = require('./middleware/errorHandler');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8080;
const HOST = '0.0.0.0';

// Security middleware
app.use(helmet({
    contentSecurityPolicy: false, // Easier for API testing
}));

// CORS - Essential for Vercel -> Railway communication
app.use(cors({
    origin: '*', // Allows your Vercel frontend to talk to this backend
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check - IMPORTANT: Railway uses this to activate your domain
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK', message: 'Backend is running' });
});

app.get('/', (req, res) => {
    res.status(200).send('Lawyer Backend API is Live');
});

// Routes
app.use('/api', contentRoutes);

// Error handling
app.use(errorHandler);

// Start server (Local) or Export (Vercel)
if (process.env.VERCEL) {
    // Vercel serverless functions require the app to be exported
    module.exports = app;
} else {
    // Local / Railway startup
    app.listen(PORT, HOST, () => {
        console.log(`🚀 Server ready at http://${HOST}:${PORT}`);
        console.log(`📡 Public URL: ${process.env.RAILWAY_STATIC_URL || 'Check Dashboard'}`);
    });
}