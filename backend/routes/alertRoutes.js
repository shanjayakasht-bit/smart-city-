const router    = require('express').Router();
const { body, query } = require('express-validator');
const alertCtrl = require('../controllers/alertController');
const { authenticate }    = require('../middlewares/auth');
const { authorize }       = require('../middlewares/rbac');
const { validate }        = require('../middlewares/validate');

// All alert routes require authentication
router.use(authenticate);

// GET /api/v1/alerts — list with optional ?status=active&severity=critical
router.get(
    '/',
    [
        query('status').optional().isIn(['active','acknowledged','resolved']),
        query('severity').optional().isIn(['info','warning','critical','emergency']),
        query('limit').optional().isInt({ min: 1, max: 200 }),
        query('offset').optional().isInt({ min: 0 }),
    ],
    validate,
    alertCtrl.listAlerts
);

// GET /api/v1/alerts/history
router.get('/history', alertCtrl.getHistory);

// GET /api/v1/alerts/summary
router.get('/summary', alertCtrl.getSummary);

// GET /api/v1/alerts/:id
router.get('/:id', alertCtrl.getAlert);

// POST /api/v1/alerts  (operator+ only)
router.post(
    '/',
    authorize('admin', 'operator', 'emergency_officer'),
    [
        body('alert_type').notEmpty().withMessage('alert_type required'),
        body('severity').isIn(['info','warning','critical','emergency']).withMessage('Invalid severity'),
        body('message').trim().isLength({ min: 5 }).withMessage('Message too short'),
        body('sensor_id').optional().isInt(),
    ],
    validate,
    alertCtrl.createAlert
);

// PATCH /api/v1/alerts/:id/acknowledge
router.patch(
    '/:id/acknowledge',
    authorize('admin', 'operator', 'emergency_officer'),
    alertCtrl.acknowledgeAlert
);

// PATCH /api/v1/alerts/:id/resolve
router.patch(
    '/:id/resolve',
    authorize('admin', 'operator', 'emergency_officer'),
    alertCtrl.resolveAlert
);

module.exports = router;
