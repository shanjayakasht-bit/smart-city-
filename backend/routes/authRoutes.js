const router      = require('express').Router();
const rateLimit   = require('express-rate-limit');
const { body }    = require('express-validator');
const authCtrl    = require('../controllers/authController');
const { authenticate } = require('../middlewares/auth');
const { validate }     = require('../middlewares/validate');
const config           = require('../config');

const authLimiter = rateLimit({
    windowMs: config.rateLimit.windowMs,
    max:      config.rateLimit.authMax,
    message:  { success: false, message: 'Too many auth attempts, please try again later' },
    standardHeaders: true,
    legacyHeaders:   false,
});

// POST /api/v1/auth/register
router.post(
    '/register',
    authLimiter,
    [
        body('username').trim().isLength({ min: 3, max: 50 }).withMessage('Username must be 3-50 characters'),
        body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
        body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
            .matches(/[A-Z]/).withMessage('Password must contain an uppercase letter')
            .matches(/[0-9]/).withMessage('Password must contain a number'),
    ],
    validate,
    authCtrl.register
);

// POST /api/v1/auth/login
router.post(
    '/login',
    authLimiter,
    [
        body('email').isEmail().normalizeEmail(),
        body('password').notEmpty().withMessage('Password required'),
    ],
    validate,
    authCtrl.login
);

// POST /api/v1/auth/refresh
router.post('/refresh', authCtrl.refresh);

// POST /api/v1/auth/logout
router.post('/logout', authCtrl.logout);

// POST /api/v1/auth/logout-all  (requires auth)
router.post('/logout-all', authenticate, authCtrl.logoutAll);

// GET /api/v1/auth/me
router.get('/me', authenticate, authCtrl.getMe);

module.exports = router;
