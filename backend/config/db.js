const mysql  = require('mysql2/promise');
const config = require('./index');

const pool = mysql.createPool({
    host:               config.db.host,
    user:               config.db.user,
    password:           config.db.password,
    database:           config.db.database,
    port:               config.db.port,
    connectionLimit:    config.db.connectionLimit,
    connectTimeout:     config.db.connectTimeout,
    waitForConnections: config.db.waitForConnections,
    queueLimit:         config.db.queueLimit,
    // Reconnect automatically on lost connection
    enableKeepAlive:    true,
    keepAliveInitialDelay: 0,
    timezone:           'Z',
});

pool.on('connection', () => {
    if (config.env === 'development') {
        require('./index');
    }
});

module.exports = pool;
