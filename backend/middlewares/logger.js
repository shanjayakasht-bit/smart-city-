const { createLogger, format, transports } = require('winston');
const DailyRotateFile = require('winston-daily-rotate-file');
const path  = require('path');
const config = require('../config');

const { combine, timestamp, printf, colorize, errors } = format;

const logFormat = printf(({ level, message, timestamp: ts, stack }) => {
    return `${ts} [${level}]: ${stack || message}`;
});

const logger = createLogger({
    level: config.logs.level,
    format: combine(
        timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        errors({ stack: true }),
        logFormat
    ),
    transports: [
        new transports.Console({
            format: combine(colorize(), timestamp({ format: 'HH:mm:ss' }), logFormat),
        }),
        new DailyRotateFile({
            dirname:       path.join(__dirname, '..', config.logs.dir),
            filename:      'app-%DATE%.log',
            datePattern:   'YYYY-MM-DD',
            maxSize:       '20m',
            maxFiles:      '14d',
            zippedArchive: true,
        }),
        new DailyRotateFile({
            dirname:       path.join(__dirname, '..', config.logs.dir),
            filename:      'error-%DATE%.log',
            datePattern:   'YYYY-MM-DD',
            level:         'error',
            maxSize:       '20m',
            maxFiles:      '30d',
            zippedArchive: true,
        }),
    ],
    exitOnError: false,
});

module.exports = logger;
