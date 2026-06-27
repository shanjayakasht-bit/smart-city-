const CityModel          = require('../models/cityModel');
const AlertModel         = require('../models/alertModel');
const { getIO }          = require('../utils/socketManager');
const { getMockReading } = require('../utils/mockData');
const { asyncHandler }   = require('../middlewares/errorHandler');
const logger             = require('../middlewares/logger');

const SENSOR_ID = 4;

exports.getWasteLevel = asyncHandler(async (req, res) => {
    const row = await CityModel.getLatestReading(SENSOR_ID);
    res.json(row || getMockReading(SENSOR_ID));
});

exports.ingestWasteData = async (value) => {
    try {
        const row = await CityModel.insertSensorReading(SENSOR_ID, value, '%');
        getIO().emit('sensor:update', { sensor: 'waste', ...row });

        if (value >= 85) {
            const severity = value >= 95 ? 'emergency' : 'warning';
            const id = await AlertModel.create({
                sensor_id:  SENSOR_ID,
                alert_type: 'High Waste Level',
                severity,
                message:    `Waste bin ${value}% full at Sector 7. Immediate collection required.`,
            });
            const alert = await AlertModel.findById(id);
            getIO().emit('alert:new', alert);
        }
    } catch (err) {
        logger.error('Waste ingest error: ' + err.message);
    }
};