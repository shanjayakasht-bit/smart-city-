const router = require('express').Router();

// ── Route Groups ──────────────────────────────────────────────────────────────
const authRoutes      = require('./authRoutes');
const alertRoutes     = require('./alertRoutes');
const analyticsRoutes = require('./analyticsRoutes');

// ── Individual sensor controllers (legacy + new ingest) ───────────────────────
const trafficCtrl    = require('../controllers/trafficController');
const energyCtrl     = require('../controllers/energyController');
const utilityCtrl    = require('../controllers/utilityController');
const emergencyCtrl  = require('../controllers/emergencyController');
const wasteCtrl      = require('../controllers/wasteController');
const healthcareCtrl = require('../controllers/healthcareController');
const sensorCtrl     = require('../controllers/sensorController');
const { authenticate }     = require('../middlewares/auth');
const { authorizeMinRole } = require('../middlewares/rbac');
const { body }             = require('express-validator');
const { validate }         = require('../middlewares/validate');

// ── Auth ──────────────────────────────────────────────────────────────────────
router.use('/v1/auth', authRoutes);

// ── Alerts ────────────────────────────────────────────────────────────────────
router.use('/v1/alerts', alertRoutes);

// ── Analytics ─────────────────────────────────────────────────────────────────
router.use('/v1/analytics', analyticsRoutes);

// ── Sensor List ───────────────────────────────────────────────────────────────
router.get('/v1/sensors', authenticate, sensorCtrl.getAllSensors);

// ── Python Simulation Ingest (API-key protected, no JWT needed) ───────────────
router.post(
    '/v1/sensors/ingest',
    [
        body('sensor_id').isInt({ min: 1, max: 6 }).withMessage('sensor_id must be 1-6'),
        body('reading_value').isNumeric().withMessage('reading_value must be numeric'),
    ],
    validate,
    sensorCtrl.ingest
);

// ── Sensor Data Endpoints (preserved for frontend backward-compat) ─────────────
router.get('/v1/traffic',            trafficCtrl.getTrafficData);
router.get('/v1/traffic/analytics',  trafficCtrl.getTrafficAnalytics);
router.get('/v1/water',              utilityCtrl.getWaterData);
router.get('/v1/power',              utilityCtrl.getPowerData);
router.get('/v1/energy',             energyCtrl.getEnergyData);
router.get('/v1/emergency',          emergencyCtrl.getEmergencyStatus);
router.get('/v1/waste',              wasteCtrl.getWasteLevel);
router.get('/v1/healthcare',         healthcareCtrl.getHospitalStats);

module.exports = router;
