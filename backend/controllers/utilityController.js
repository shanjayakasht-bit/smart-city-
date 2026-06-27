const CityModel          = require('../models/cityModel');
const AlertModel         = require('../models/alertModel');
const { getIO }          = require('../utils/socketManager');
const { getMockReading } = require('../utils/mockData');
const { asyncHandler }   = require('../middlewares/errorHandler');
const logger             = require('../middlewares/logger');

const WATER_SENSOR_ID = 3;
const POWER_SENSOR_ID = 2;

exports.getWaterData = asyncHandler(async (req, res) => {
    const row = await CityModel.getLatestReading(WATER_SENSOR_ID);
    res.json(row || getMockReading(WATER_SENSOR_ID));
});

exports.getPowerData = asyncHandler(async (req, res) => {
    const row = await CityModel.getLatestReading(POWER_SENSOR_ID);
    res.json(row || getMockReading(POWER_SENSOR_ID));
});

exports.ingestWaterData = async (value) => {
    try {
        const row = await CityModel.insertSensorReading(WATER_SENSOR_ID, value, '%');
        getIO().emit('sensor:update', { sensor: 'water', ...row });

        if (value < 20) {
            const id = await AlertModel.create({
                sensor_id:  WATER_SENSOR_ID,
                alert_type: 'Low Water Supply',
                severity:   'emergency',
                message:    `Critical water supply shortage: ${value}% at Main Reservoir`,
            });
            const alert = await AlertModel.findById(id);
            getIO().emit('alert:new', alert);
        }
    } catch (err) {
        logger.error('Water ingest error: ' + err.message);
    }
};