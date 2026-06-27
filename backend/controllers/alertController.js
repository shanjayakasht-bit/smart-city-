const AlertModel = require('../models/alertModel');
const { getIO }  = require('../utils/socketManager');
const logger     = require('../middlewares/logger');
const { AppError, asyncHandler } = require('../middlewares/errorHandler');

exports.createAlert = asyncHandler(async (req, res) => {
    const { sensor_id, alert_type, severity, message } = req.body;

    const id    = await AlertModel.create({ sensor_id, alert_type, severity, message });
    const alert = await AlertModel.findById(id);

    // Broadcast to all connected clients in real-time
    getIO().emit('alert:new', alert);
    logger.warn(`Alert created [${severity}]: ${message}`);

    res.status(201).json({ success: true, alert });
});

exports.listAlerts = asyncHandler(async (req, res) => {
    const { status, severity, limit = 50, offset = 0 } = req.query;

    const alerts = await AlertModel.list({
        status:   status   || null,
        severity: severity || null,
        limit:    parseInt(limit, 10),
        offset:   parseInt(offset, 10),
    });

    const activeCount = await AlertModel.countActive();

    res.json({ success: true, total: alerts.length, activeCount, alerts });
});

exports.getAlert = asyncHandler(async (req, res) => {
    const alert = await AlertModel.findById(req.params.id);
    if (!alert) throw new AppError('Alert not found', 404);
    res.json({ success: true, alert });
});

exports.acknowledgeAlert = asyncHandler(async (req, res) => {
    const updated = await AlertModel.acknowledge(req.params.id, req.user.id);
    if (!updated) throw new AppError('Alert not found or already processed', 404);

    const alert = await AlertModel.findById(req.params.id);
    getIO().emit('alert:updated', alert);
    logger.info(`Alert ${req.params.id} acknowledged by user ${req.user.id}`);

    res.json({ success: true, alert });
});

exports.resolveAlert = asyncHandler(async (req, res) => {
    const updated = await AlertModel.resolve(req.params.id, req.user.id);
    if (!updated) throw new AppError('Alert not found or already resolved', 404);

    const alert = await AlertModel.findById(req.params.id);
    getIO().emit('alert:updated', alert);
    logger.info(`Alert ${req.params.id} resolved by user ${req.user.id}`);

    res.json({ success: true, alert });
});

exports.getHistory = asyncHandler(async (req, res) => {
    const { days = 7, limit = 100 } = req.query;
    const history = await AlertModel.getHistory({ days: parseInt(days, 10), limit: parseInt(limit, 10) });
    res.json({ success: true, history });
});

exports.getSummary = asyncHandler(async (req, res) => {
    const { days = 7 } = req.query;
    const summary = await AlertModel.getSummaryByDay(parseInt(days, 10));
    res.json({ success: true, summary });
});
