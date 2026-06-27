require('dotenv').config();

const config = {
    env: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT, 10) || 5000,

    db: {
        host:     process.env.DB_HOST     || 'localhost',
        user:     process.env.DB_USER     || 'root',
        password: process.env.DB_PASS     || '',
        database: process.env.DB_NAME     || 'smart_city_db',
        port:     parseInt(process.env.DB_PORT, 10) || 3306,
        connectionLimit:    parseInt(process.env.DB_POOL_LIMIT, 10) || 10,
        connectTimeout:     10000,
        waitForConnections: true,
        queueLimit:         0,
    },

    jwt: {
        accessSecret:      process.env.JWT_ACCESS_SECRET  || 'change-me-access-secret',
        refreshSecret:     process.env.JWT_REFRESH_SECRET || 'change-me-refresh-secret',
        accessExpiresIn:   process.env.JWT_ACCESS_EXPIRES  || '15m',
        refreshExpiresIn:  process.env.JWT_REFRESH_EXPIRES || '7d',
    },

    cors: {
        origins: (process.env.CORS_ORIGINS || 'http://localhost:3000').split(','),
    },

    rateLimit: {
        windowMs:  parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10)  || 15 * 60 * 1000,
        max:       parseInt(process.env.RATE_LIMIT_MAX, 10)         || 100,
        authMax:   parseInt(process.env.RATE_LIMIT_AUTH_MAX, 10)    || 10,
    },

    simulation: {
        apiKey: process.env.SIMULATION_API_KEY || 'sim-key-change-me',
    },

    logs: {
        level: process.env.LOG_LEVEL || 'info',
        dir:   process.env.LOG_DIR   || 'logs',
    },
};

module.exports = config;
