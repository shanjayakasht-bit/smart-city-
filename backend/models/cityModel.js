const db = require('../config/db');

const CityModel = {
    async getCityOverview() {
        const [rows] = await db.execute(
            `SELECT s.module, s.location, sd.reading_value, sd.unit, sd.recorded_at
             FROM sensors s
             LEFT JOIN sensor_data sd ON s.sensor_id = sd.sensor_id
             WHERE sd.recorded_at = (
                 SELECT MAX(recorded_at) FROM sensor_data WHERE sensor_id = s.sensor_id
             ) OR sd.recorded_at IS NULL`
        );
        return rows;
    },

    async getAverageMetrics(sensorId) {
        const [rows] = await db.execute(
            `SELECT AVG(reading_value) as average_val, unit
             FROM sensor_data
             WHERE sensor_id = ? AND recorded_at > NOW() - INTERVAL 1 HOUR`,
            [sensorId]
        );
        return rows[0];
    },

    async getEmergencyLogCount() {
        const [rows] = await db.execute(
            `SELECT COUNT(*) as alert_count
             FROM sensor_data
             WHERE sensor_id = 6 AND reading_value = 1
             AND recorded_at > NOW() - INTERVAL 1 DAY`
        );
        return rows[0];
    },

    /** Insert a new sensor reading and return the inserted row */
    async insertSensorReading(sensorId, readingValue, unit) {
        const [result] = await db.execute(
            'INSERT INTO sensor_data (sensor_id, reading_value, unit) VALUES (?, ?, ?)',
            [sensorId, readingValue, unit]
        );
        const [rows] = await db.execute(
            'SELECT id, sensor_id, reading_value, unit, recorded_at FROM sensor_data WHERE id = ?',
            [result.insertId]
        );
        return rows[0];
    },

    async getLatestReading(sensorId) {
        const [rows] = await db.execute(
            `SELECT reading_value, unit, recorded_at
             FROM sensor_data WHERE sensor_id = ?
             ORDER BY recorded_at DESC LIMIT 1`,
            [sensorId]
        );
        return rows[0] || null;
    },
};

module.exports = CityModel;
