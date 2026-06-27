const CityModel          = require('../models/cityModel');
const AlertModel         = require('../models/alertModel');
const { getIO }          = require('../utils/socketManager');
const { getMockReading } = require('../utils/mockData');
const { asyncHandler }   = require('../middlewares/errorHandler');
const logger             = require('../middlewares/logger');

const SENSOR_ID = 6;

exports.getEmergencyStatus = asyncHandler(async (req, res) => {
    const row = await CityModel.getLatestReading(SENSOR_ID);
    res.json(row || getMockReading(SENSOR_ID));
});

exports.ingestEmergencyData = async (value, description = 'Emergency detected') => {
    try {
        const row = await CityModel.insertSensorReading(SENSOR_ID, value, 'ALERT');
        getIO().emit('sensor:update', { sensor: 'emergency', ...row });

        if (value === 1) {
            const id = await AlertModel.create({
                sensor_id:  SENSOR_ID,
                alert_type: 'Emergency',
                severity:   'emergency',
                message:    description,
            });
            const alert = await AlertModel.findById(id);
            getIO().emit('alert:new', alert);
            logger.warn('EMERGENCY ALERT triggered: ' + description);
        }
    } catch (err) {
        logger.error('Emergency ingest error: ' + err.message);
    }
};