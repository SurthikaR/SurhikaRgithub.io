const express = require('express');
const cors = require('cors');
const { connectDB } = require('./config/db');
require('dotenv').config();

const app = express();

// Request Logger
app.use((req, res, next) => {
    console.log(`[DEBUG-INDEX] Request received: ${req.method} ${req.url}`);
    next();
});

app.get('/', (req, res) => {
    console.log('[DEBUG-INDEX] Root route hit');
    res.send('Backend is running');
});

// CORS config
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database Connection
require('./models'); // Load associations
connectDB();

console.log("ANTIGRAVITY STARTUP CHECK - FORCED UPDATE");

// Routes
console.log("[DEBUG-INDEX] Registering Auth Routes...");
app.use('/api/auth', require('./routes/authRoutes'));

console.log("[DEBUG-INDEX] Registering User Routes...");
app.use('/api/users', require('./routes/userRoutes'));

console.log("[DEBUG-INDEX] Registering Ticket Routes...");
app.use('/api/tickets', (req, res, next) => {
    console.log(`[DEBUG-INDEX] Entering /api/tickets middleware for ${req.url}`);
    next();
}, require('./routes/ticketRoutes'));

console.log("[DEBUG-INDEX] Registering Notification Routes...");
app.use('/api/notifications', require('./routes/notificationRoutes'));

// Fallback for unhandled routes
app.use((req, res) => {
    console.log(`[DEBUG-INDEX] Unhandled route fell through: ${req.method} ${req.url}`);
    res.status(404).json({ message: 'Route not found (Fallthrough)' });
});

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

process.on('SIGINT', () => {
    console.log('Received SIGINT. Press Control-D to exit.');
});
