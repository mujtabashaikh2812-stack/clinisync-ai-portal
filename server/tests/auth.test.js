const request = require('supertest');
const app = require('../src/app');
const prisma = require('../src/config/db');

// Mock Prisma Client for unit/integration tests without requiring live DB connection during test run
jest.mock('../src/config/db', () => {
  const mockUsers = [];
  const mockRefreshTokens = [];

  return {
    user: {
      findUnique: jest.fn(async ({ where }) => {
        return mockUsers.find((u) => u.email === where.email || u.id === where.id) || null;
      }),
      create: jest.fn(async ({ data }) => {
        const newUser = {
          id: `user-uuid-${Date.now()}-${Math.random()}`,
          email: data.email,
          passwordHash: data.passwordHash,
          fullName: data.fullName,
          role: data.role || 'patient',
          phone: data.phone || null,
          isActive: true,
          emailVerified: false,
          deletedAt: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        mockUsers.push(newUser);
        return newUser;
      }),
    },
    doctorProfile: {
      create: jest.fn(async ({ data }) => {
        return { id: `doc-profile-${Date.now()}`, ...data };
      }),
    },
    refreshToken: {
      create: jest.fn(async ({ data }) => {
        const token = { id: `ref-token-${Date.now()}`, ...data, revoked: false };
        mockRefreshTokens.push(token);
        return token;
      }),
      findFirst: jest.fn(async ({ where }) => {
        return mockRefreshTokens.find((t) => t.userId === where.userId && !t.revoked) || null;
      }),
      update: jest.fn(async ({ where, data }) => {
        const token = mockRefreshTokens.find((t) => t.id === where.id);
        if (token) Object.assign(token, data);
        return token;
      }),
      updateMany: jest.fn(async () => ({ count: 1 })),
    },
    $transaction: jest.fn(async (cb) => {
      const txPrisma = require('../src/config/db');
      return cb(txPrisma);
    }),
  };
});

describe('Auth & RBAC Endpoints', () => {
  let patientAccessToken = '';
  let doctorAccessToken = '';

  const testPatient = {
    email: 'patient@example.com',
    password: 'Password123!',
    fullName: 'Jane Patient',
    role: 'patient',
  };

  const testDoctor = {
    email: 'doctor@example.com',
    password: 'Password123!',
    fullName: 'Dr. John Smith',
    role: 'doctor',
    specialization: 'Cardiology',
    location: '123 Health St',
    city: 'Metropolis',
    fee: 150,
  };

  it('should register a new patient successfully', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(testPatient);

    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('accessToken');
    expect(res.body.user.email).toEqual(testPatient.email);
    expect(res.body.user.role).toEqual('patient');
  });

  it('should register a new doctor with profile details', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(testDoctor);

    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('accessToken');
    expect(res.body.user.email).toEqual(testDoctor.email);
    expect(res.body.user.role).toEqual('doctor');
  });

  it('should login patient and return access token', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: testPatient.email,
        password: testPatient.password,
      });

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('accessToken');
    patientAccessToken = res.body.accessToken;
  });

  it('should login doctor and return access token', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: testDoctor.email,
        password: testDoctor.password,
      });

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('accessToken');
    doctorAccessToken = res.body.accessToken;
  });

  it('should reject login with wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: testPatient.email,
        password: 'WrongPassword!',
      });

    expect(res.statusCode).toEqual(401);
    expect(res.body.error).toEqual('Unauthorized');
  });

  it('should return patient user profile when authenticated', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${patientAccessToken}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body.user.email).toEqual(testPatient.email);
  });

  it('RBAC assertion: patient CANNOT access admin-only endpoint (403 Forbidden)', async () => {
    const res = await request(app)
      .get('/api/auth/admin-only')
      .set('Authorization', `Bearer ${patientAccessToken}`);

    expect(res.statusCode).toEqual(403);
    expect(res.body.error).toEqual('Forbidden');
    expect(res.body.message).toContain('Access denied');
  });

  it('RBAC assertion: patient CANNOT access doctor-only endpoint (403 Forbidden)', async () => {
    const res = await request(app)
      .get('/api/auth/doctor-only')
      .set('Authorization', `Bearer ${patientAccessToken}`);

    expect(res.statusCode).toEqual(403);
    expect(res.body.error).toEqual('Forbidden');
  });

  it('RBAC assertion: doctor CAN access doctor-only endpoint (200 OK)', async () => {
    const res = await request(app)
      .get('/api/auth/doctor-only')
      .set('Authorization', `Bearer ${doctorAccessToken}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body.message).toEqual('Welcome Doctor!');
  });
});
