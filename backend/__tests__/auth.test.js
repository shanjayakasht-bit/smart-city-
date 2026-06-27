/**
 * Auth API tests
 * Requires a running MySQL instance with the schema applied.
 * Set TEST_DB_* env vars or use the same .env values.
 */
const request = require('supertest');
const { app, server } = require('../server');

let accessToken  = '';
let refreshToken = '';

const TEST_USER = {
    username: `testuser_${Date.now()}`,
    email:    `test_${Date.now()}@smartcity.com`,
    password: 'TestPass@123',
};

afterAll((done) => server.close(done));

describe('POST /api/v1/auth/register', () => {
    it('should register a new user', async () => {
        const res = await request(app)
            .post('/api/v1/auth/register')
            .send(TEST_USER);

        expect(res.statusCode).toBe(201);
        expect(res.body.success).toBe(true);
        expect(res.body.userId).toBeDefined();
    });

    it('should reject duplicate email', async () => {
        const res = await request(app)
            .post('/api/v1/auth/register')
            .send(TEST_USER);

        expect(res.statusCode).toBe(409);
        expect(res.body.success).toBe(false);
    });

    it('should reject weak password', async () => {
        const res = await request(app)
            .post('/api/v1/auth/register')
            .send({ ...TEST_USER, email: 'other@test.com', password: 'weak' });

        expect(res.statusCode).toBe(422);
        expect(res.body.errors).toBeDefined();
    });
});

describe('POST /api/v1/auth/login', () => {
    it('should login with valid credentials', async () => {
        const res = await request(app)
            .post('/api/v1/auth/login')
            .send({ email: TEST_USER.email, password: TEST_USER.password });

        expect(res.statusCode).toBe(200);
        expect(res.body.accessToken).toBeDefined();
        expect(res.body.refreshToken).toBeDefined();
        expect(res.body.user.email).toBe(TEST_USER.email);

        accessToken  = res.body.accessToken;
        refreshToken = res.body.refreshToken;
    });

    it('should reject wrong password', async () => {
        const res = await request(app)
            .post('/api/v1/auth/login')
            .send({ email: TEST_USER.email, password: 'WrongPass@999' });

        expect(res.statusCode).toBe(401);
        expect(res.body.success).toBe(false);
    });

    it('should reject unknown email', async () => {
        const res = await request(app)
            .post('/api/v1/auth/login')
            .send({ email: 'nobody@test.com', password: 'TestPass@123' });

        expect(res.statusCode).toBe(401);
    });
});

describe('GET /api/v1/auth/me', () => {
    it('should return current user with valid token', async () => {
        const res = await request(app)
            .get('/api/v1/auth/me')
            .set('Authorization', `Bearer ${accessToken}`);

        expect(res.statusCode).toBe(200);
        expect(res.body.user.email).toBe(TEST_USER.email);
    });

    it('should reject missing token', async () => {
        const res = await request(app).get('/api/v1/auth/me');
        expect(res.statusCode).toBe(401);
    });
});

describe('POST /api/v1/auth/refresh', () => {
    it('should issue new token pair with valid refresh token', async () => {
        const res = await request(app)
            .post('/api/v1/auth/refresh')
            .send({ refreshToken });

        expect(res.statusCode).toBe(200);
        expect(res.body.accessToken).toBeDefined();
        expect(res.body.refreshToken).toBeDefined();
    });

    it('should reject invalid refresh token', async () => {
        const res = await request(app)
            .post('/api/v1/auth/refresh')
            .send({ refreshToken: 'invalid.token.here' });

        expect(res.statusCode).toBe(403);
    });
});

describe('POST /api/v1/auth/logout', () => {
    it('should logout successfully', async () => {
        const res = await request(app)
            .post('/api/v1/auth/logout')
            .send({ refreshToken });

        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
    });
});
