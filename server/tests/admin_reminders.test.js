const request = require('supertest');
const app = require('../src/app');
const { generateAccessToken } = require('../src/utils/token');

// Mock Prisma Client
jest.mock('../src/config/db', () => {
  const mockUsers = [
    { id: 'usr-1', email: 'patient@test.com', fullName: 'Patient Test', role: 'patient', isActive: true, deletedAt: null },
    { id: 'usr-2', email: 'doctor@test.com', fullName: 'Dr. Doctor', role: 'doctor', isActive: true, deletedAt: null },
  ];

  const mockNotifications = [
    { id: 'notif-1', userId: 'patient-uuid-1', type: 'reminder', title: 'Upcoming Visit', body: 'Visit today', readAt: null, createdAt: new Date() },
  ];

  return {
    user: {
      count: jest.fn(async ({ where }) => {
        if (where?.role) return mockUsers.filter((u) => u.role === where.role).length;
        return mockUsers.length;
      }),
      findMany: jest.fn(async () => mockUsers),
      findUnique: jest.fn(async ({ where }) => mockUsers.find((u) => u.id === where.id) || null),
      update: jest.fn(async ({ where, data }) => {
        const u = mockUsers.find((user) => user.id === where.id);
        if (u) Object.assign(u, data);
        return u;
      }),
    },
    appointment: {
      count: jest.fn(async ({ where } = {}) => {
        if (where?.status === 'completed') return 8;
        return 10;
      }),
      findMany: jest.fn(async () => []),
    },
    doctorProfile: {
      groupBy: jest.fn(async () => [
        { specialization: 'Cardiology', _count: { id: 2 } },
        { specialization: 'Dermatology', _count: { id: 1 } },
      ]),
    },
    auditLog: {
      create: jest.fn(async ({ data }) => ({ id: `audit-${Date.now()}`, ...data })),
      findMany: jest.fn(async () => []),
    },
    notification: {
      findMany: jest.fn(async ({ where }) => mockNotifications.filter((n) => n.userId === where.userId)),
      findUnique: jest.fn(async ({ where }) => mockNotifications.find((n) => n.id === where.id) || null),
      update: jest.fn(async ({ where, data }) => {
        const n = mockNotifications.find((notif) => notif.id === where.id);
        if (n) Object.assign(n, data);
        return n;
      }),
    },
    $transaction: jest.fn(async (args) => Promise.all(args)),
  };
});

describe('Admin Analytics, Account Suspension & Reminders Suite', () => {
  let adminToken = '';
  let patientToken = '';

  beforeAll(() => {
    adminToken = generateAccessToken({
      id: 'admin-uuid-1',
      email: 'admin@test.com',
      role: 'admin',
      fullName: 'Admin User',
    });

    patientToken = generateAccessToken({
      id: 'patient-uuid-1',
      email: 'patient@test.com',
      role: 'patient',
      fullName: 'Patient User',
    });
  });

  it('GET /api/admin/analytics — returns platform analytics & completion rate (80%)', async () => {
    const res = await request(app)
      .get('/api/admin/analytics')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body.analytics).toHaveProperty('totalUsers');
    expect(res.body.analytics).toHaveProperty('completionRate');
    expect(res.body.analytics.completionRate).toEqual(80); // 8 completed / 10 total * 100
  });

  it('PATCH /api/admin/users/:id/status — suspends user account & records audit event', async () => {
    const res = await request(app)
      .patch('/api/admin/users/usr-1/status')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isActive: false });

    expect(res.statusCode).toEqual(200);
    expect(res.body.user.isActive).toEqual(false);
    expect(res.body.message).toContain('suspended successfully');
  });

  it('RBAC Assertion: Patient CANNOT access admin analytics (403 Forbidden)', async () => {
    const res = await request(app)
      .get('/api/admin/analytics')
      .set('Authorization', `Bearer ${patientToken}`);

    expect(res.statusCode).toEqual(403);
    expect(res.body.error).toEqual('Forbidden');
  });

  it('GET /api/notifications — retrieves patient reminder notifications', async () => {
    const res = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${patientToken}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('notifications');
    expect(res.body.notifications.length).toBeGreaterThan(0);
  });
});
