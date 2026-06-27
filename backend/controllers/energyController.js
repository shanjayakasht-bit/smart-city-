const CityModel          = require('../models/cityModel');
const AlertModel         = require('../models/alertModel');
const { getIO }          = require('../utils/socketManager');
const { getMockReading } = require('../utils/mockData');
const { asyncHandler }   = require('../middlewares/errorHandler');
const logger             = require('../middlewares/logger');

const SENSOR_ID = 2;

exports.getEnergyData = asyncHandler(async (req, res) => {
    const row = await CityModel.getLatestReading(SENSOR_ID);
    res.json(row || getMockReading(SENSOR_ID));
});

exports.ingestEnergyData = async (value) => {
    try {
        const row = await CityModel.insertSensorReading(SENSOR_ID, value, 'kW');
        getIO().emit('sensor:update', { sensor: 'energy', ...row });

        if (value > 490) {
            const id = await AlertModel.create({
                sensor_id:  SENSOR_ID,
                alert_type: 'High Grid Load',
                severity:   'critical',
                message:    `Power grid overload detected: ${value} kW at Substation A`,
            });
            const alert = await AlertModel.findById(id);
            getIO().emit('alert:new', alert);
        }
    } catch (err) {
        logger.error('Energy ingest error: ' + err.message);
    }
};