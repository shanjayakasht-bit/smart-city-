const jwt    = require('jsonwebtoken');
const config = require('../config');

/**
 * Verifies the Bearer JWT in the Authorization header.
 * On success, attaches decoded payload to req.user.
 */
const authenticate = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token      = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ success: false, message: 'Access token required' });
    }

    try {
        const decoded = jwt.verify(token, config.jwt.accessSecret);
        req.user = decoded;
        next();
    } catch (err) {
        if (err.name === 'TokenExpiredError') {
            return res.status(401).json({ success: false, message: 'Access token expired' });
        }
        return res.status(403).json({ success: false, message: 'Invalid access token' });
    }
};

module.exports = { authenticate };
