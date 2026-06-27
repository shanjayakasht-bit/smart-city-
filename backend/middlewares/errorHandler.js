const logger = require('./logger');
const config = require('../config');

/**
 * Centralized Express error handler.
 * Must be registered LAST: app.use(errorHandler)
 */
const errorHandler = (err, req, res, next) => { // eslint-disable-line no-unused-vars
    logger.error(`${req.method} ${req.originalUrl} — ${err.message}`, { stack: err.stack });

    const statusCode = err.statusCode || err.status || 500;
    const message    = err.isOperational ? err.message : 'Internal Server Error';

    res.status(statusCode).json({
        success: false,
        message,
        ...(config.env === 'development' && { stack: err.stack }),
    });
};

/** Throw this from controllers for predictable HTTP errors. */
class AppError extends Error {
    constructor(message, statusCode = 500) {
        super(message);
        this.statusCode    = statusCode;
        this.isOperational = true;
        Error.captureStackTrace(this, this.constructor);
    }
}

/** Wraps async route handlers so thrown errors reach errorHandler. */
const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = { errorHandler, AppError, asyncHandler };
