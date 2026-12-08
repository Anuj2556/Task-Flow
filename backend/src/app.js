const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const db = require('./Config/db');
const authRoutes = require('./Routes/auth.routes');
const taskRoutes = require('./Routes/tasks.routes');

const app = express();
app.set('trust proxy', 1);

// Middlewares
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            connectSrc: ["'self'", process.env.FRONTEND_URL || 'http://localhost:5173'],
            imgSrc: ["'self'", 'data:', 'https:'],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'"],
            fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        },
    },
    crossOriginEmbedderPolicy: false,
}));
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173'
}));
app.use(express.json());

// Routes
app.get('/health', async (req, res) => {
    try {
        await db.query('SELECT 1');
        return res.status(200).json({ status: 'ok' });
    } catch (err) {
        console.error('Health check database query failed:', err.message);
        return res.status(503).json({ status: 'error', message: 'Database unavailable' });
    }
});
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// 404 Handler
app.use((req, res) => {
    res.status(404).json({
        message: 'Route not found'
    });
});

// Central Error Handler
app.use((err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    console.error('Unhandled Application Error:', err);
    const statusCode = Number.isInteger(err.status) && err.status >= 400 && err.status < 500
        ? err.status
        : 500;
    const message = statusCode < 500
        ? err.message
        : 'An unexpected internal error occurred';

    res.status(statusCode).json({ message });
});

module.exports = app;

// Only start the server when run directly (not when imported for tests)
if (require.main === module) {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
        console.log(`Server Started Successfully on port ${PORT}`);
    });
}
