const CityModel      = require('../models/cityModel');
const AlertModel     = require('../models/alertModel');
const { getIO }      = require('../utils/socketManager');
const { getMockReading } = require('../utils/mockData');
const { asyncHandler }   = require('../middlewares/errorHandler');
const logger             = require('../middlewares/logger');

const SENSOR_ID = 1;

exports.getTrafficData = asyncHandler(async (req, res) => {
    const row = await CityModel.getLatestReading(SENSOR_ID);
    res.json(row || getMockReading(SENSOR_ID));
});

exports.getTrafficAnalytics = asyncHandler(async (req, res) => {
    const stats = await CityModel.getAverageMetrics(SENSOR_ID);
    res.json(stats || { average_val: 45, unit: 'mph' });
});

/** Called by Python ingest endpoint — persists + broadcasts */
exports.ingestTrafficData = async (value) => {
    try {
        const row = await CityModel.insertSensorReading(SENSOR_ID, value, 'mph');
        getIO().emit('sensor:update', { sensor: 'traffic', ...row });

        if (value < 15) {
            const id = await AlertModel.create({
                sensor_id:  SENSOR_ID,
                alert_type: 'Low Traffic Speed',
                severity:   'warning',
                message:    `Traffic speed critically low: ${value} mph at Main Street`,
            });
            const alert = await AlertModel.findById(id);
            getIO().emit('alert:new', alert);
        }
    } catch (err) {
        logger.error('Traffic ingest error: ' + err.message);
    }
};
