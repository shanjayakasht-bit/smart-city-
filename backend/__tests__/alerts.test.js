const request = require('supertest');
const { app, server } = require('../server');

let adminToken = '';
let alertId    = 0;

afterAll((done) => server.close(done));

beforeAll(async () => {
    const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: 'admin@smartcity.com', password: 'Admin@123' });

    adminToken = res.body.accessToken || '';
});

describe('POST /api/v1/alerts', () => {
    it('creates alert when authenticated as admin', async () => {
        const res = await request(app)
            .post('/api/v1/alerts')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
                alert_type: 'Test Alert',
                severity:   'warning',
                message:    'Automated test alert — please ignore',
            });

        expect(res.statusCode).toBe(201);
        expect(res.body.success).toBe(true);
        expect(res.body.alert.id).toBeDefined();
        alertId = res.body.alert.id;
    });

    it('rejects unauthenticated request', async () => {
        const res = await request(app)
            .post('/api/v1/alerts')
            .send({ alert_type: 'X', severity: 'info', message: 'test' });

        expect(res.statusCode).toBe(401);
    });

    it('rejects invalid severity', async () => {
        const res = await request(app)
            .post('/api/v1/alerts')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ alert_type: 'X', severity: 'ultra', message: 'test' });

        expect(res.statusCode).toBe(422);
    });
});

describe('GET /api/v1/alerts', () => {
    it('lists alerts for authenticated user', async () => {
        const res = await request(app)
            .get('/api/v1/alerts')
            .set('Authorization', `Bearer ${adminToken}`);

        expect(res.statusCode).toBe(200);
        expect(Array.isArray(res.body.alerts)).toBe(true);
    });

    it('filters by severity', async () => {
        const res = await request(app)
            .get('/api/v1/alerts?severity=warning')
            .set('Authorization', `Bearer ${adminToken}`);

        expect(res.statusCode).toBe(200);
        res.body.alerts.forEach((a) => expect(a.severity).toBe('warning'));
    });
});

describe('GET /api/v1/alerts/:id', () => {
    it('returns the specific alert', async () => {
        if (!alertId) return;
        const res = await request(app)
            .get(`/api/v1/alerts/${alertId}`)
            .set('Authorization', `Bearer ${adminToken}`);

        expect(res.statusCode).toBe(200);
        expect(res.body.alert.id).toBe(alertId);
    });
});

describe('PATCH /api/v1/alerts/:id/acknowledge', () => {
    it('acknowledges an active alert', async () => {
        if (!alertId) return;
        const res = await request(app)
            .patch(`/api/v1/alerts/${alertId}/acknowledge`)
            .set('Authorization', `Bearer ${adminToken}`);

        expect(res.statusCode).toBe(200);
        expect(res.body.alert.status).toBe('acknowledged');
    });
});

describe('PATCH /api/v1/alerts/:id/resolve', () => {
    it('resolves an alert', async () => {
        if (!alertId) return;
        const res = await request(app)
            .patch(`/api/v1/alerts/${alertId}/resolve`)
            .set('Authorization', `Bearer ${adminToken}`);

        expect(res.statusCode).toBe(200);
        expect(res.body.alert.status).toBe('resolved');
    });
});

describe('GET /api/v1/alerts/history', () => {
    it('returns alert history', async () => {
        const res = await request(app)
            .get('/api/v1/alerts/history?days=7')
            .set('Authorization', `Bearer ${adminToken}`);

        expect(res.statusCode).toBe(200);
        expect(Array.isArray(res.body.history)).toBe(true);
    });
});
