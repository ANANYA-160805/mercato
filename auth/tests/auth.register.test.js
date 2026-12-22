const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const userModel = require('../src/models/user.model');

jest.setTimeout(300000);

let mongoServer;

beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create({
        binary: { version: '8.0.17' }
    });
    await mongoose.connect(mongoServer.getUri());
});

afterEach(async () => {
    if (mongoose.connection.readyState === 1) {
        await userModel.deleteMany({});
    }
});

afterAll(async () => {
    await mongoose.disconnect();
    if (mongoServer) {
        await mongoServer.stop();
    }
});

describe('POST /auth/register', () => {
    const registration = {
        username: 'test-user',
        email: 'test-user@example.com',
        password: 'secure-password',
        fullName: {
            firstName: 'Test',
            lastName: 'User'
        }
    };

    test('registers a user and persists a hashed password', async () => {
        const response = await request(app)
            .post('/auth/register')
            .send(registration);

        expect(response.status).toBe(201);
        expect(response.body.user).toMatchObject({
            username: registration.username,
            email: registration.email,
            fullName: registration.fullName,
            role: 'user'
        });
        expect(response.body.user.password).toBeUndefined();

        const storedUser = await userModel.findOne({ email: registration.email });
        expect(storedUser).not.toBeNull();
        expect(storedUser.password).not.toBe(registration.password);
        await expect(bcrypt.compare(registration.password, storedUser.password)).resolves.toBe(true);
    });

    test('rejects requests with missing registration fields', async () => {
        const response = await request(app)
            .post('/auth/register')
            .send({ username: registration.username });

        expect(response.status).toBe(400);
        expect(await userModel.countDocuments()).toBe(0);
    });

    test('rejects duplicate usernames or email addresses', async () => {
        await userModel.create({
            ...registration,
            password: await bcrypt.hash(registration.password, 10)
        });

        const response = await request(app)
            .post('/auth/register')
            .send({ ...registration, email: 'another@example.com' });

        expect(response.status).toBe(409);
        expect(await userModel.countDocuments()).toBe(1);
    });

    test('rejects an email address that is already registered', async () => {
        await userModel.create({
            ...registration,
            password: await bcrypt.hash(registration.password, 10)
        });

        const response = await request(app)
            .post('/auth/register')
            .send({ ...registration, username: 'another-user' });

        expect(response.status).toBe(409);
        expect(await userModel.countDocuments()).toBe(1);
    });
});
