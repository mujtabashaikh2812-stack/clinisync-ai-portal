const request = require('supertest');
const app = require('../src/app');
const { generateAccessToken } = require('../src/utils/token');

// Mock Prisma Client
jest.mock('../src/config/db', () => {
  const mockDoctorProfiles = [
    {
      id: 'doc-1',
      userId: 'user-doc-1',
      specialization: 'Cardiology',
      bio: 'Expert cardiologist with 10 years experience',
      location: '77 Heart Ave',
      city: 'Metropolis',
      fee: 200,
      experienceYears: 10,
      languages: ['English', 'Spanish'],
      ratingAvg: 4.9,
      ratingCount: 15,
      isVerified: true,
      user: {
        id: 'user-doc-1',
        fullName: 'Dr. Alice Cardiology',
        email: 'alice@hospital.com',
        phone: '555-0101',
        isActive: true,
        deletedAt: null,
      },
      availability: [],
    },
    {
      id: 'doc-2',
      userId: 'user-doc-2',
      specialization: 'Dermatology',
      bio: 'Skin care and dermatology specialist',
      location: '12 Skin Blvd',
      city: 'Gotham',
      fee: 100,
      experienceYears: 5,
      languages: ['English'],
      ratingAvg: 4.7,
      ratingCount: 8,
      isVerified: true,
      user: {
        id: 'user-doc-2',
        fullName: 'Dr. Bob Dermatology',
        email: 'bob@hospital.com',
        phone: '555-0102',
        isActive: true,
        deletedAt: null,
      },
      availability: [],
    },
  ];

  return {
    doctorProfile: {
      findMany: jest.fn(async ({ where, skip, take }) => {
        let results = [...mockDoctorProfiles];
        if (where?.specialization?.equals) {
          results = results.filter(
            (d) => d.specialization.toLowerCase() === where.specialization.equals.toLowerCase()
          );
        }
        if (where?.city?.contains) {
          results = results.filter((d) =>
            d.city.toLowerCase().includes(where.city.contains.toLowerCase())
          );
        }
        if (where?.fee?.lte) {
          results = results.filter((d) => d.fee <= where.fee.lte);
        }
        return results.slice(skip || 0, (skip || 0) + (take || 10));
      }),
      count: jest.fn(async () => mockDoctorProfiles.length),
      findFirst: jest.fn(async ({ where }) => {
        return mockDoctorProfiles.find((d) => d.id === where?.OR?.[0]?.id || d.userId === where?.userId) || null;
      }),
      findUnique: jest.fn(async ({ where }) => {
        return mockDoctorProfiles.find((d) => d.userId === where.userId) || null;
      }),
      update: jest.fn(async ({ where, data }) => {
        const doc = mockDoctorProfiles.find((d) => d.id === where.id);
        if (doc) Object.assign(doc, data);
        return doc;
      }),
    },
    doctorAvailability: {
      deleteMany: jest.fn(async () => ({ count: 0 })),
      createMany: jest.fn(async () => ({ count: 1 })),
      findMany: jest.fn(async () => []),
    },
    $transaction: jest.fn(async (arg) => {
      if (Array.isArray(arg)) {
        return Promise.all(arg);
      }
      const txPrisma = require('../src/config/db');
      return arg(txPrisma);
    }),
  };
});

describe('Doctor Profile & Search/Filter API', () => {
  let patientToken = '';
  let doctorToken = '';

  beforeAll(() => {
    patientToken = generateAccessToken({
      id: 'patient-uuid-1',
      email: 'patient@test.com',
      role: 'patient',
      fullName: 'Patient Test',
    });

    doctorToken = generateAccessToken({
      id: 'user-doc-1',
      email: 'alice@hospital.com',
      role: 'doctor',
      fullName: 'Dr. Alice Cardiology',
    });
  });

  it('GET /api/doctors — should list doctors with pagination metadata', async () => {
    const res = await request(app).get('/api/doctors?page=1&limit=10');

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('doctors');
    expect(res.body).toHaveProperty('pagination');
    expect(res.body.pagination.page).toEqual(1);
    expect(res.body.doctors.length).toBeGreaterThan(0);
  });

  it('GET /api/doctors — should filter doctors by specialization', async () => {
    const res = await request(app).get('/api/doctors?specialization=Cardiology');

    expect(res.statusCode).toEqual(200);
    expect(res.body.doctors.length).toEqual(1);
    expect(res.body.doctors[0].specialization).toEqual('Cardiology');
  });

  it('GET /api/doctors — should filter doctors by fee limit', async () => {
    const res = await request(app).get('/api/doctors?maxFee=150');

    expect(res.statusCode).toEqual(200);
    expect(res.body.doctors.length).toEqual(1);
    expect(res.body.doctors[0].specialization).toEqual('Dermatology');
  });

  it('GET /api/doctors/:id — should return doctor profile details', async () => {
    const res = await request(app).get('/api/doctors/doc-1');

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('doctor');
    expect(res.body.doctor.id).toEqual('doc-1');
  });

  it('RBAC Assertion: patient CANNOT update doctor profile (403 Forbidden)', async () => {
    const res = await request(app)
      .put('/api/doctors/profile')
      .set('Authorization', `Bearer ${patientToken}`)
      .send({ bio: 'Attempted patient edit' });

    expect(res.statusCode).toEqual(403);
    expect(res.body.error).toEqual('Forbidden');
  });

  it('Doctor CAN update their own profile (200 OK)', async () => {
    const res = await request(app)
      .put('/api/doctors/profile')
      .set('Authorization', `Bearer ${doctorToken}`)
      .send({ bio: 'Updated bio for Dr Alice' });

    expect(res.statusCode).toEqual(200);
    expect(res.body.message).toEqual('Profile updated successfully');
  });
});
