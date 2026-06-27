const CityModel          = require('../models/cityModel');
const AlertModel         = require('../models/alertModel');
const { getIO }          = require('../utils/socketManager');
const { getMockReading } = require('../utils/mockData');
const { asyncHandler }   = require('../middlewares/errorHandler');
const logger             = require('../middlewares/logger');

const SENSOR_ID = 5;

exports.getHospitalStats = asyncHandler(async (req, res) => {
    const row = await CityModel.getLatestReading(SENSOR_ID);
    res.json(row || getMockReading(SENSOR_ID));
});

exports.ingestHealthcareData = async (value) => {
    try {
        const row = await CityModel.insertSensorReading(SENSOR_ID, value, 'beds');
        getIO().emit('sensor:update', { sensor: 'healthcare', ...row });

        if (value < 10) {
            const id = await AlertModel.create({
                sensor_id:  SENSOR_ID,
                alert_type: 'Hospital Capacity',
                severity:   'critical',
                message:    `City General Hospital critically low: only ${value} beds available`,
            });
            const alert = await AlertModel.findById(id);
            getIO().emit('alert:new', alert);
        }
    } catch (err) {
        logger.error('Healthcare ingest error: ' + err.message);
    }
};