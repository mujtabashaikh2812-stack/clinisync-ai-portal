const request = require('supertest');
const app = require('../src/app');
const { generateAccessToken } = require('../src/utils/token');

// Mock Prisma Client
jest.mock('../src/config/db', () => {
  const mockAppointments = [];

  return {
    doctorProfile: {
      findFirst: jest.fn(async ({ where }) => ({
        id: 'doc-1',
        userId: 'user-doc-1',
        specialization: 'Cardiology',
        availability: [
          { dayOfWeek: 1, startTime: '09:00', endTime: '12:00', slotMinutes: 30 },
        ],
      })),
      findUnique: jest.fn(async () => ({ id: 'doc-1', userId: 'user-doc-1' })),
    },
    appointment: {
      create: jest.fn(async ({ data }) => {
        const slotKey = `${data.doctorId}_${new Date(data.slotStart).toISOString()}`;
        // Simulate DB Unique Constraint Violation (P2002) if slot already exists
        const exists = mockAppointments.some(
          (a) => a.doctorId === data.doctorId && new Date(a.slotStart).toISOString() === new Date(data.slotStart).toISOString() && a.status !== 'cancelled'
        );

        if (exists) {
          const p2002Error = new Error('Unique constraint failed on uq_doctor_slot');
          p2002Error.code = 'P2002';
          throw p2002Error;
        }

        const newAppt = {
          id: `appt-${Date.now()}-${Math.random()}`,
          patientId: data.patientId,
          doctorId: data.doctorId,
          slotStart: data.slotStart,
          slotEnd: data.slotEnd,
          status: data.status || 'scheduled',
          reason: data.reason || '',
          notes: null,
          createdAt: new Date(),
          updatedAt: new Date(),
          doctor: { user: { fullName: 'Dr. Alice Cardiology', email: 'alice@hospital.com' } },
          patient: { id: data.patientId, fullName: 'Patient One', email: 'patient1@test.com' },
        };
        mockAppointments.push(newAppt);
        return newAppt;
      }),
      findMany: jest.fn(async ({ where }) => {
        let results = [...mockAppointments];
        if (where?.patientId) results = results.filter((a) => a.patientId === where.patientId);
        if (where?.doctorId) results = results.filter((a) => a.doctorId === where.doctorId);
        if (where?.status?.not) results = results.filter((a) => a.status !== where.status.not);
        return results;
      }),
      findUnique: jest.fn(async ({ where }) => {
        return mockAppointments.find((a) => a.id === where.id) || null;
      }),
      update: jest.fn(async ({ where, data }) => {
        const appt = mockAppointments.find((a) => a.id === where.id);
        if (appt) Object.assign(appt, data);
        return appt;
      }),
    },
  };
});

describe('Appointment Booking & Concurrency Suite', () => {
  let patientToken1 = '';
  let patientToken2 = '';

  const futureSlotStart = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(); // 7 days in future

  beforeAll(() => {
    patientToken1 = generateAccessToken({
      id: 'patient-uuid-1',
      email: 'patient1@test.com',
      role: 'patient',
      fullName: 'Patient One',
    });

    patientToken2 = generateAccessToken({
      id: 'patient-uuid-2',
      email: 'patient2@test.com',
      role: 'patient',
      fullName: 'Patient Two',
    });
  });

  it('GET /api/appointments/slots — should generate available 30-min time slots', async () => {
    const res = await request(app).get('/api/appointments/slots?doctorId=doc-1&date=2026-08-24'); // Monday

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('slots');
    expect(res.body.slots.length).toBeGreaterThan(0);
    expect(res.body.slots[0]).toHaveProperty('isAvailable');
  });

  it('CONCURRENCY TEST: Parallel booking requests for exact same slot yield 1 Success (201) and 1 Conflict (409)', async () => {
    const targetSlot = futureSlotStart;

    // Fire parallel requests concurrently
    const [res1, res2] = await Promise.all([
      request(app)
        .post('/api/appointments')
        .set('Authorization', `Bearer ${patientToken1}`)
        .send({ doctorId: 'doc-1', slotStart: targetSlot, reason: 'Checkup P1' }),
      request(app)
        .post('/api/appointments')
        .set('Authorization', `Bearer ${patientToken2}`)
        .send({ doctorId: 'doc-1', slotStart: targetSlot, reason: 'Checkup P2' }),
    ]);

    const statusCodes = [res1.statusCode, res2.statusCode].sort();
    expect(statusCodes).toEqual([201, 409]);

    const conflictRes = res1.statusCode === 409 ? res1 : res2;
    expect(conflictRes.body.error).toEqual('Conflict');
    expect(conflictRes.body.message).toContain('already been booked');
  });

  it('RBAC Assertion: Patient 2 CANNOT cancel Patient 1 appointment (403 Forbidden)', async () => {
    // First, list Patient 1's appointments to get ID
    const listRes = await request(app)
      .get('/api/appointments')
      .set('Authorization', `Bearer ${patientToken1}`);

    const apptId = listRes.body.appointments[0].id;

    // Patient 2 attempts cancellation
    const cancelRes = await request(app)
      .patch(`/api/appointments/${apptId}/status`)
      .set('Authorization', `Bearer ${patientToken2}`)
      .send({ status: 'cancelled' });

    expect(cancelRes.statusCode).toEqual(403);
    expect(cancelRes.body.error).toEqual('Forbidden');
  });

  it('Enforces 2-hour cancellation cutoff for upcoming appointments', async () => {
    // Mock an appointment happening in 1 hour
    const nearSlotStart = new Date(Date.now() + 1 * 60 * 60 * 1000).toISOString();
    const bookRes = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${patientToken1}`)
      .send({ doctorId: 'doc-1', slotStart: nearSlotStart, reason: 'Urgent' });

    const apptId = bookRes.body.appointment.id;

    // Patient 1 attempts to cancel < 2 hours before
    const cancelRes = await request(app)
      .patch(`/api/appointments/${apptId}/status`)
      .set('Authorization', `Bearer ${patientToken1}`)
      .send({ status: 'cancelled' });

    expect(cancelRes.statusCode).toEqual(400);
    expect(cancelRes.body.message).toContain('within 2 hours');
  });
});
