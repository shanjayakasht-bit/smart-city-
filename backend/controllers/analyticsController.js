const AnalyticsModel = require('../models/analyticsModel');
const { AppError, asyncHandler } = require('../middlewares/errorHandler');

const SENSOR_MAP = {
    traffic:    1,
    energy:     2,
    water:      3,
    waste:      4,
    healthcare: 5,
    emergency:  6,
};

const resolveSensorId = (param) => {
    if (!isNaN(param)) return parseInt(param, 10);
    const id = SENSOR_MAP[param?.toLowerCase()];
    if (!id) throw new AppError(`Unknown sensor '${param}'`, 400);
    return id;
};

exports.getOverview = asyncHandler(async (req, res) => {
    const data = await AnalyticsModel.getAllSensorsLatest();
    res.json({ success: true, sensors: data });
});

exports.getRecentReadings = asyncHandler(async (req, res) => {
    const sensorId = resolveSensorId(req.params.sensor);
    const limit    = parseInt(req.query.limit, 10) || 50;
    const data     = await AnalyticsModel.getRecentReadings(sensorId, Math.min(limit, 500));
    res.json({ success: true, sensorId, data });
});

exports.getHistorical = asyncHandler(async (req, res) => {
    const sensorId = resolveSensorId(req.params.sensor);
    const period   = req.query.period || 'daily';

    let data;
    switch (period) {
        case 'hourly':
            data = await AnalyticsModel.getHourlyAverages(sensorId, parseInt(req.query.range, 10) || 24);
            break;
        case 'daily':
            data = await AnalyticsModel.getDailyAverages(sensorId, parseInt(req.query.range, 10) || 30);
            break;
        case 'weekly':
            data = await AnalyticsModel.getWeeklyAverages(sensorId, parseInt(req.query.range, 10) || 12);
            break;
        case 'monthly':
            data = await AnalyticsModel.getMonthlyAverages(sensorId, parseInt(req.query.range, 10) || 12);
            break;
        case 'yearly':
            data = await AnalyticsModel.getYearlyAverages(sensorId);
            break;
        default:
            throw new AppError(`Unknown period '${period}'. Use hourly|daily|weekly|monthly|yearly`, 400);
    }

    res.json({ success: true, sensorId, period, data });
});

exports.getReport = asyncHandler(async (req, res) => {
    const period = req.query.period || 'daily';
    const range  = parseInt(req.query.range, 10) || 30;

    const sensorIds = Object.values(SENSOR_MAP);
    const report    = {};

    for (const [name, id] of Object.entries(SENSOR_MAP)) {
        try {
            switch (period) {
                case 'hourly':  report[name] = await AnalyticsModel.getHourlyAverages(id, range);  break;
                case 'daily':   report[name] = await AnalyticsModel.getDailyAverages(id, range);   break;
                case 'weekly':  report[name] = await AnalyticsModel.getWeeklyAverages(id, range);  break;
                case 'monthly': report[name] = await AnalyticsModel.getMonthlyAverages(id, range); break;
                case 'yearly':  report[name] = await AnalyticsModel.getYearlyAverages(id);         break;
                default:        report[name] = [];
            }
        } catch {
            report[name] = [];
        }
    }

    res.json({ success: true, period, range, generatedAt: new Date().toISOString(), report });
});
