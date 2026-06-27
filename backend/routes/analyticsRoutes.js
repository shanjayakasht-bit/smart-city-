const router       = require('express').Router();
const { query }    = require('express-validator');
const analyticsCtrl = require('../controllers/analyticsController');
const { authenticate }     = require('../middlewares/auth');
const { authorizeMinRole } = require('../middlewares/rbac');
const { validate }         = require('../middlewares/validate');

// All analytics require at least citizen login
router.use(authenticate);

// GET /api/v1/analytics/overview
router.get('/overview', analyticsCtrl.getOverview);

// GET /api/v1/analytics/report?period=daily&range=30
router.get(
    '/report',
    authorizeMinRole('operator'),
    [
        query('period').optional().isIn(['hourly','daily','weekly','monthly','yearly']),
        query('range').optional().isInt({ min: 1, max: 365 }),
    ],
    validate,
    analyticsCtrl.getReport
);

// GET /api/v1/analytics/:sensor/recent?limit=50
router.get(
    '/:sensor/recent',
    [query('limit').optional().isInt({ min: 1, max: 500 })],
    validate,
    analyticsCtrl.getRecentReadings
);

// GET /api/v1/analytics/:sensor/historical?period=daily&range=30
router.get(
    '/:sensor/historical',
    [
        query('period').optional().isIn(['hourly','daily','weekly','monthly','yearly']),
        query('range').optional().isInt({ min: 1, max: 365 }),
    ],
    validate,
    analyticsCtrl.getHistorical
);

module.exports = router;
