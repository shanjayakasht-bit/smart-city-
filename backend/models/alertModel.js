const db = require('../config/db');

const AlertModel = {
    async create({ sensor_id = null, alert_type, severity = 'info', message }) {
        const [result] = await db.execute(
            `INSERT INTO alerts (sensor_id, alert_type, severity, message, status)
             VALUES (?, ?, ?, ?, 'active')`,
            [sensor_id, alert_type, severity, message]
        );
        return result.insertId;
    },

    async findById(id) {
        const [rows] = await db.execute(
            `SELECT a.*, s.module as sensor_module, s.location as sensor_location
             FROM alerts a
             LEFT JOIN sensors s ON a.sensor_id = s.sensor_id
             WHERE a.id = ? LIMIT 1`,
            [id]
        );
        return rows[0] || null;
    },

    async list({ status = null, severity = null, limit = 50, offset = 0 } = {}) {
        let query = `
            SELECT a.*, s.module as sensor_module, s.location as sensor_location
            FROM alerts a
            LEFT JOIN sensors s ON a.sensor_id = s.sensor_id
            WHERE 1=1
        `;
        const params = [];

        if (status) {
            query += ' AND a.status = ?';
            params.push(status);
        }
        if (severity) {
            query += ' AND a.severity = ?';
            params.push(severity);
        }

        query += ' ORDER BY a.created_at DESC LIMIT ? OFFSET ?';
        params.push(limit, offset);

        const [rows] = await db.execute(query, params);
        return rows;
    },

    async countActive() {
        const [rows] = await db.execute(
            "SELECT COUNT(*) as count FROM alerts WHERE status = 'active'"
        );
        return rows[0].count;
    },

    async acknowledge(id, userId) {
        const [result] = await db.execute(
            `UPDATE alerts SET status = 'acknowledged', resolved_by = ?, updated_at = NOW()
             WHERE id = ? AND status = 'active'`,
            [userId, id]
        );
        return result.affectedRows > 0;
    },

    async resolve(id, userId) {
        const [result] = await db.execute(
            `UPDATE alerts SET status = 'resolved', resolved_at = NOW(), resolved_by = ?, updated_at = NOW()
             WHERE id = ? AND status != 'resolved'`,
            [userId, id]
        );
        return result.affectedRows > 0;
    },

    async getHistory({ days = 7, limit = 100 } = {}) {
        const [rows] = await db.execute(
            `SELECT a.*, s.module as sensor_module
             FROM alerts a
             LEFT JOIN sensors s ON a.sensor_id = s.sensor_id
             WHERE a.created_at > NOW() - INTERVAL ? DAY
             ORDER BY a.created_at DESC
             LIMIT ?`,
            [days, limit]
        );
        return rows;
    },

    async getSummaryByDay(days = 7) {
        const [rows] = await db.execute(
            `SELECT DATE(created_at) as date, severity, COUNT(*) as count
             FROM alerts
             WHERE created_at > NOW() - INTERVAL ? DAY
             GROUP BY DATE(created_at), severity
             ORDER BY date DESC`,
            [days]
        );
        return rows;
    },
};

module.exports = AlertModel;
