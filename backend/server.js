require('dotenv').config();
const http       = require('http');
const express    = require('express');
const { Server } = require('socket.io');
const helmet     = require('helmet');
const cors       = require('cors');
const morgan     = require('morgan');
const rateLimit  = require('express-rate-limit');

const config        = require('./config');
const routes        = require('./routes/index');
const socketManager = require('./utils/socketManager');
const logger        = require('./middlewares/logger');
const { errorHandler } = require('./middlewares/errorHandler');

const app    = express();
const server = http.createServer(app);

// ── Socket.IO ────────────────────────────────────────────────────────────────
const io = new Server(server, {
    cors: {
        origin:  config.cors.origins,
        methods: ['GET', 'POST'],
    },
    transports: ['websocket', 'polling'],
});
socketManager.init(io);

io.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.id}`);
    socket.on('disconnect', () => logger.info(`Socket disconnected: ${socket.id}`));
});

// ── Security Headers ─────────────────────────────────────────────────────────
app.use(helmet({
    crossOriginEmbedderPolicy: false,
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            connectSrc: ["'self'", ...config.cors.origins],
            imgSrc:     ["'self'", 'data:'],
            scriptSrc:  ["'self'"],
        },
    },
}));

// ── CORS ─────────────────────────────────────────────────────────────────────
app.use(cors({
    origin:      config.cors.origins,
    methods:     ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Simulation-Key'],
    credentials: true,
}));

// ── Request Parsing ───────────────────────────────────────────────────────────
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// ── HTTP Request Logging ─────────────────────────────────────────────────────
app.use(morgan('combined', {
    stream: { write: (msg) => logger.info(msg.trim()) },
    skip:   (req) => req.url === '/health',
}));

// ── Global Rate Limiter ───────────────────────────────────────────────────────
app.use(rateLimit({
    windowMs:        config.rateLimit.windowMs,
    max:             config.rateLimit.max,
    standardHeaders: true,
    legacyHeaders:   false,
    message:         { success: false, message: 'Too many requests, please slow down' },
}));

// ── Health Check ──────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
    res.json({ status: 'ok', uptime: process.uptime(), timestamp: new Date().toISOString() });
});

// ── API Routes ────────────────────────────────────────────────────────────────
app.use('/api', routes);

// ── 404 Handler ───────────────────────────────────────────────────────────────
app.use((req, res) => {
    res.status(404).json({ success: false, message: `Route ${req.method} ${req.originalUrl} not found` });
});

// ── Centralized Error Handler (MUST be last) ──────────────────────────────────
app.use(errorHandler);

// ── Start ─────────────────────────────────────────────────────────────────────
server.listen(config.port, () => {
    logger.info(`🚀 Smart City Server running on port ${config.port} [${config.env}]`);
    logger.info(`🔌 Socket.IO ready`);
});

// Handle port-in-use and other server-level errors without crashing
server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        logger.error(`❌ Port ${config.port} is already in use. Stop the other process first, then restart.`);
    } else {
        logger.error(`Server error: ${err.message}`);
    }
    process.exit(1);
});

// Handle unhandled promise rejections gracefully
process.on('unhandledRejection', (err) => {
    logger.error('Unhandled rejection: ' + err.message);
    server.close(() => process.exit(1));
});

module.exports = { app, server };
