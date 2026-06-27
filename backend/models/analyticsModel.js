const db = require('../config/db');

const AnalyticsModel = {
    /** Last N readings for a sensor — used by real-time charts */
    async getRecentReadings(sensorId, limit = 50) {
        const [rows] = await db.execute(
            `SELECT reading_value, unit, recorded_at
             FROM sensor_data
             WHERE sensor_id = ?
             ORDER BY recorded_at DESC
             LIMIT ?`,
            [sensorId, limit]
        );
        return rows.reverse(); // chronological for charts
    },

    /** Hourly averages for the past N hours */
    async getHourlyAverages(sensorId, hours = 24) {
        const [rows] = await db.execute(
            `SELECT
                DATE_FORMAT(recorded_at, '%Y-%m-%d %H:00:00') as bucket,
                AVG(reading_value)  as avg_value,
                MAX(reading_value)  as max_value,
                MIN(reading_value)  as min_value,
                COUNT(*)            as count,
                unit
             FROM sensor_data
             WHERE sensor_id = ? AND recorded_at > NOW() - INTERVAL ? HOUR
             GROUP BY bucket, unit
             ORDER BY bucket ASC`,
            [sensorId, hours]
        );
        return rows;
    },

    /** Daily averages for the past N days */
    async getDailyAverages(sensorId, days = 30) {
        const [rows] = await db.execute(
            `SELECT
                DATE(recorded_at)   as bucket,
                AVG(reading_value)  as avg_value,
                MAX(reading_value)  as max_value,
                MIN(reading_value)  as min_value,
                COUNT(*)            as count,
                unit
             FROM sensor_data
             WHERE sensor_id = ? AND recorded_at > NOW() - INTERVAL ? DAY
             GROUP BY DATE(recorded_at), unit
             ORDER BY bucket ASC`,
            [sensorId, days]
        );
        return rows;
    },

    /** Weekly averages for the past N weeks */
    async getWeeklyAverages(sensorId, weeks = 12) {
        const [rows] = await db.execute(
            `SELECT
                YEARWEEK(recorded_at, 1)          as week_key,
                MIN(DATE(recorded_at))             as bucket,
                AVG(reading_value)                 as avg_value,
                MAX(reading_value)                 as max_value,
                MIN(reading_value)                 as min_value,
                COUNT(*)                           as count,
                unit
             FROM sensor_data
             WHERE sensor_id = ? AND recorded_at > NOW() - INTERVAL ? WEEK
             GROUP BY week_key, unit
             ORDER BY week_key ASC`,
            [sensorId, weeks]
        );
        return rows;
    },

    /** Monthly averages for the past N months */
    async getMonthlyAverages(sensorId, months = 12) {
        const [rows] = await db.execute(
            `SELECT
                DATE_FORMAT(recorded_at, '%Y-%m')  as bucket,
                AVG(reading_value)                  as avg_value,
                MAX(reading_value)                  as max_value,
                MIN(reading_value)                  as min_value,
                COUNT(*)                            as count,
                unit
             FROM sensor_data
             WHERE sensor_id = ? AND recorded_at > NOW() - INTERVAL ? MONTH
             GROUP BY bucket, unit
             ORDER BY bucket ASC`,
            [sensorId, months]
        );
        return rows;
    },

    /** Yearly averages — all available data */
    async getYearlyAverages(sensorId) {
        const [rows] = await db.execute(
            `SELECT
                YEAR(recorded_at)   as bucket,
                AVG(reading_value)  as avg_value,
                MAX(reading_value)  as max_value,
                MIN(reading_value)  as min_value,
                COUNT(*)            as count,
                unit
             FROM sensor_data
             WHERE sensor_id = ?
             GROUP BY YEAR(recorded_at), unit
             ORDER BY bucket ASC`,
            [sensorId]
        );
        return rows;
    },

    /** All-sensors snapshot for dashboard summary */
    async getAllSensorsLatest() {
        const [rows] = await db.execute(
            `SELECT s.sensor_id, s.module, s.location, s.status,
                    sd.reading_value, sd.unit, sd.recorded_at
             FROM sensors s
             LEFT JOIN sensor_data sd ON s.sensor_id = sd.sensor_id
             WHERE sd.id = (
                 SELECT MAX(id) FROM sensor_data WHERE sensor_id = s.sensor_id
             ) OR sd.id IS NULL`
        );
        return rows;
    },
};

module.exports = AnalyticsModel;
