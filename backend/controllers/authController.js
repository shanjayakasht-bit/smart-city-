const jwt        = require('jsonwebtoken');
const config     = require('../config');
const UserModel  = require('../models/userModel');
const logger     = require('../middlewares/logger');
const { AppError, asyncHandler } = require('../middlewares/errorHandler');

const signAccessToken = (user) =>
    jwt.sign(
        { id: user.id, email: user.email, role: user.role, username: user.username },
        config.jwt.accessSecret,
        { expiresIn: config.jwt.accessExpiresIn }
    );

const signRefreshToken = (user) =>
    jwt.sign(
        { id: user.id },
        config.jwt.refreshSecret,
        { expiresIn: config.jwt.refreshExpiresIn }
    );

const getRefreshExpiry = () => {
    // Parse "7d" → Date 7 days from now
    const ms  = 7 * 24 * 60 * 60 * 1000;
    return new Date(Date.now() + ms);
};

exports.register = asyncHandler(async (req, res) => {
    const { username, email, password, role } = req.body;

    const existing = await UserModel.findByEmail(email);
    if (existing) {
        throw new AppError('Email already registered', 409);
    }

    // Only admins can create non-citizen accounts
    const assignedRole = req.user?.role === 'admin' && role ? role : 'citizen';
    const userId = await UserModel.create({ username, email, password, role: assignedRole });

    logger.info(`New user registered: ${email} (${assignedRole})`);
    res.status(201).json({ success: true, message: 'User registered successfully', userId });
});

exports.login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const user = await UserModel.findByEmail(email);
    if (!user || !user.is_active) {
        throw new AppError('Invalid credentials', 401);
    }

    const valid = await UserModel.verifyPassword(password, user.password_hash);
    if (!valid) {
        throw new AppError('Invalid credentials', 401);
    }

    await UserModel.updateLastLogin(user.id);

    const accessToken  = signAccessToken(user);
    const refreshToken = signRefreshToken(user);

    await UserModel.storeRefreshToken(user.id, refreshToken, getRefreshExpiry());

    logger.info(`User logged in: ${email}`);

    res.json({
        success: true,
        accessToken,
        refreshToken,
        user: {
            id:       user.id,
            username: user.username,
            email:    user.email,
            role:     user.role,
        },
    });
});

exports.refresh = asyncHandler(async (req, res) => {
    const { refreshToken } = req.body;
    if (!refreshToken) throw new AppError('Refresh token required', 400);

    // Validate token signature first
    let decoded;
    try {
        decoded = jwt.verify(refreshToken, config.jwt.refreshSecret);
    } catch {
        throw new AppError('Invalid refresh token', 403);
    }

    // Check it exists in DB (not revoked)
    const stored = await UserModel.findRefreshToken(refreshToken);
    if (!stored) throw new AppError('Refresh token revoked or expired', 403);

    const user = await UserModel.findById(decoded.id);
    if (!user || !user.is_active) throw new AppError('User not found', 404);

    // Rotate: delete old, issue new pair
    await UserModel.deleteRefreshToken(refreshToken);

    const newAccessToken  = signAccessToken(user);
    const newRefreshToken = signRefreshToken(user);
    await UserModel.storeRefreshToken(user.id, newRefreshToken, getRefreshExpiry());

    res.json({ success: true, accessToken: newAccessToken, refreshToken: newRefreshToken });
});

exports.logout = asyncHandler(async (req, res) => {
    const { refreshToken } = req.body;
    if (refreshToken) {
        await UserModel.deleteRefreshToken(refreshToken);
    }
    res.json({ success: true, message: 'Logged out successfully' });
});

exports.logoutAll = asyncHandler(async (req, res) => {
    await UserModel.deleteAllUserRefreshTokens(req.user.id);
    res.json({ success: true, message: 'Logged out from all devices' });
});

exports.getMe = asyncHandler(async (req, res) => {
    const user = await UserModel.findById(req.user.id);
    if (!user) throw new AppError('User not found', 404);
    res.json({ success: true, user });
});
