const config     = require('../config');
const CityModel  = require('../models/cityModel');
const { asyncHandler, AppError } = require('../middlewares/errorHandler');

const trafficCtrl    = require('./trafficController');
const energyCtrl     = require('./energyController');
const utilityCtrl    = require('./utilityController');
const wasteCtrl      = require('./wasteController');
const healthcareCtrl = require('./healthcareController');
const emergencyCtrl  = require('./emergencyController');

const INGEST_MAP = {
    1: (v, d) => trafficCtrl.ingestTrafficData(v, d),
    2: (v, d) => energyCtrl.ingestEnergyData(v, d),
    3: (v, d) => utilityCtrl.ingestWaterData(v, d),
    4: (v, d) => wasteCtrl.ingestWasteData(v, d),
    5: (v, d) => healthcareCtrl.ingestHealthcareData(v, d),
    6: (v, d) => emergencyCtrl.ingestEmergencyData(v, d),
};

/**
 * POST /api/v1/sensors/ingest
 * Used by Python simulation scripts.
 * Requires X-Simulation-Key header matching SIMULATION_API_KEY env var.
 *
 * Body: { sensor_id: number, reading_value: number, description?: string }
 */
exports.ingest = asyncHandler(async (req, res) => {
    const apiKey = req.headers['x-simulation-key'];
    if (apiKey !== config.simulation.apiKey) {
        throw new AppError('Invalid simulation API key', 401);
    }

    const { sensor_id, reading_value, description } = req.body;
    const sensorId = parseInt(sensor_id, 10);

    if (!INGEST_MAP[sensorId]) {
        throw new AppError(`Unknown sensor_id: ${sensorId}`, 400);
    }

    await INGEST_MAP[sensorId](reading_value, description);

    res.json({ success: true, sensor_id: sensorId, reading_value });
});

/** GET /api/v1/sensors — list all sensors with latest reading */
exports.getAllSensors = asyncHandler(async (req, res) => {
    const sensors = await CityModel.getCityOverview();
    res.json({ success: true, sensors });
});
