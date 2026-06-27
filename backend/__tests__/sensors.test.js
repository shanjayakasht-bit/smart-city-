const request = require('supertest');
const { app, server } = require('../server');

const SIM_KEY = process.env.SIMULATION_API_KEY || 'sim-dev-key-change-in-production';

afterAll((done) => server.close(done));

describe('GET /api/v1/traffic', () => {
    it('returns reading_value or mock', async () => {
        const res = await request(app).get('/api/v1/traffic');
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty('reading_value');
    });
});

describe('GET /api/v1/energy', () => {
    it('returns reading_value or mock', async () => {
        const res = await request(app).get('/api/v1/energy');
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty('reading_value');
    });
});

describe('GET /api/v1/water', () => {
    it('returns reading_value', async () => {
        const res = await request(app).get('/api/v1/water');
        expect(res.statusCode).toBe(200);
    });
});

describe('GET /api/v1/waste', () => {
    it('returns reading_value', async () => {
        const res = await request(app).get('/api/v1/waste');
        expect(res.statusCode).toBe(200);
    });
});

describe('GET /api/v1/healthcare', () => {
    it('returns reading_value', async () => {
        const res = await request(app).get('/api/v1/healthcare');
        expect(res.statusCode).toBe(200);
    });
});

describe('GET /api/v1/emergency', () => {
    it('returns reading_value', async () => {
        const res = await request(app).get('/api/v1/emergency');
        expect(res.statusCode).toBe(200);
    });
});

describe('POST /api/v1/sensors/ingest', () => {
    it('accepts valid reading with correct API key', async () => {
        const res = await request(app)
            .post('/api/v1/sensors/ingest')
            .set('X-Simulation-Key', SIM_KEY)
            .send({ sensor_id: 1, reading_value: 45 });

        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
    });

    it('rejects wrong API key', async () => {
        const res = await request(app)
            .post('/api/v1/sensors/ingest')
            .set('X-Simulation-Key', 'wrong-key')
            .send({ sensor_id: 1, reading_value: 45 });

        expect(res.statusCode).toBe(401);
    });

    it('rejects missing sensor_id', async () => {
        const res = await request(app)
            .post('/api/v1/sensors/ingest')
            .set('X-Simulation-Key', SIM_KEY)
            .send({ reading_value: 45 });

        expect(res.statusCode).toBe(422);
    });

    it('rejects invalid sensor_id (out of range)', async () => {
        const res = await request(app)
            .post('/api/v1/sensors/ingest')
            .set('X-Simulation-Key', SIM_KEY)
            .send({ sensor_id: 99, reading_value: 45 });

        expect(res.statusCode).toBe(422);
    });
});

describe('GET /health', () => {
    it('returns 200 ok', async () => {
        const res = await request(app).get('/health');
        expect(res.statusCode).toBe(200);
        expect(res.body.status).toBe('ok');
    });
});
