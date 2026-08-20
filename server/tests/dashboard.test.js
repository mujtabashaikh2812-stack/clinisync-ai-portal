const request = require('supertest');
const app = require('../src/app');
const { generateAccessToken } = require('../src/utils/token');

// Mock Prisma Client
jest.mock('../src/config/db', () => {
  return {
    doctorProfile: {
      findUnique: jest.fn(async ({ where }) => ({
        id: 'doc-profile-1',
        userId: 'user-doc-1',
        ratingAvg: 4.8,
        ratingCount: 12,
        specialization: 'Cardiology',
      })),
    },
    appointment: {
      count: jest.fn(async () => 3),
      findFirst: jest.fn(async () => ({
        id: 'next-appt-1',
        slotStart: new Date(Date.now() + 24 * 60 * 60 * 1000),
        status: 'scheduled',
        doctor: { user: { fullName: 'Dr. Alice Cardiology' } },
      })),
      findMany: jest.fn(async () => []),
      groupBy: jest.fn(async () => [{ patientId: 'patient-1' }]),
    },
    document: {
      count: jest.fn(async () => 2),
    },
    notification: {
      count: jest.fn(async () => 1),
    },
    $transaction: jest.fn(async (args) => Promise.all(args)),
  };
});

describe('Dashboard Metrics & RBAC Suite', () => {
  let patientToken = '';
  let doctorToken = '';

  beforeAll(() => {
    patientToken = generateAccessToken({
      id: 'patient-uuid-1',
      email: 'patient@test.com',
      role: 'patient',
      fullName: 'Patient User',
    });

    doctorToken = generateAccessToken({
      id: 'user-doc-1',
      email: 'doctor@test.com',
      role: 'doctor',
      fullName: 'Doctor User',
    });
  });

  it('GET /api/dashboard/patient — returns patient dashboard metrics (200 OK)', async () => {
    const res = await request(app)
      .get('/api/dashboard/patient')
      .set('Authorization', `Bearer ${patientToken}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('upcomingAppointmentsCount');
    expect(res.body).toHaveProperty('completedAppointmentsCount');
    expect(res.body).toHaveProperty('nextAppointment');
  });

  it('GET /api/dashboard/doctor — returns doctor dashboard metrics (200 OK)', async () => {
    const res = await request(app)
      .get('/api/dashboard/doctor')
      .set('Authorization', `Bearer ${doctorToken}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('todayAppointmentsCount');
    expect(res.body).toHaveProperty('totalPatientsCount');
    expect(res.body).toHaveProperty('todaySchedule');
  });

  it('RBAC Assertion: Patient CANNOT access doctor dashboard (403 Forbidden)', async () => {
    const res = await request(app)
      .get('/api/dashboard/doctor')
      .set('Authorization', `Bearer ${patientToken}`);

    expect(res.statusCode).toEqual(403);
    expect(res.body.error).toEqual('Forbidden');
  });

  it('RBAC Assertion: Doctor CANNOT access patient dashboard (403 Forbidden)', async () => {
    const res = await request(app)
      .get('/api/dashboard/patient')
      .set('Authorization', `Bearer ${doctorToken}`);

    expect(res.statusCode).toEqual(403);
    expect(res.body.error).toEqual('Forbidden');
  });
});
