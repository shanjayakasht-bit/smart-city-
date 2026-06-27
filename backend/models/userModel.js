const db     = require('../config/db');
const bcrypt = require('bcryptjs');

const UserModel = {
    async findByEmail(email) {
        const [rows] = await db.execute(
            'SELECT * FROM users WHERE email = ? LIMIT 1',
            [email]
        );
        return rows[0] || null;
    },

    async findById(id) {
        const [rows] = await db.execute(
            'SELECT id, username, email, role, is_active, last_login, created_at FROM users WHERE id = ? LIMIT 1',
            [id]
        );
        return rows[0] || null;
    },

    async create({ username, email, password, role = 'citizen' }) {
        const hash = await bcrypt.hash(password, 12);
        const [result] = await db.execute(
            'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
            [username, email, hash, role]
        );
        return result.insertId;
    },

    async verifyPassword(plainText, hash) {
        return bcrypt.compare(plainText, hash);
    },

    async updateLastLogin(id) {
        await db.execute(
            'UPDATE users SET last_login = NOW() WHERE id = ?',
            [id]
        );
    },

    async storeRefreshToken(userId, token, expiresAt) {
        await db.execute(
            'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, ?)',
            [userId, token, expiresAt]
        );
    },

    async findRefreshToken(token) {
        const [rows] = await db.execute(
            'SELECT * FROM refresh_tokens WHERE token = ? AND expires_at > NOW() LIMIT 1',
            [token]
        );
        return rows[0] || null;
    },

    async deleteRefreshToken(token) {
        await db.execute('DELETE FROM refresh_tokens WHERE token = ?', [token]);
    },

    async deleteAllUserRefreshTokens(userId) {
        await db.execute('DELETE FROM refresh_tokens WHERE user_id = ?', [userId]);
    },

    async list({ limit = 50, offset = 0 } = {}) {
        const [rows] = await db.execute(
            'SELECT id, username, email, role, is_active, last_login, created_at FROM users ORDER BY created_at DESC LIMIT ? OFFSET ?',
            [limit, offset]
        );
        return rows;
    },

    async updateRole(id, role) {
        const [result] = await db.execute(
            'UPDATE users SET role = ? WHERE id = ?',
            [role, id]
        );
        return result.affectedRows > 0;
    },

    async deactivate(id) {
        await db.execute('UPDATE users SET is_active = FALSE WHERE id = ?', [id]);
    },
};

module.exports = UserModel;
