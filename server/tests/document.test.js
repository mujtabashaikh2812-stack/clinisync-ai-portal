const request = require('supertest');
const app = require('../src/app');
const { generateAccessToken } = require('../src/utils/token');

// Mock Prisma Client
jest.mock('../src/config/db', () => {
  const mockDocs = [
    {
      id: 'doc-uuid-1',
      patientId: 'patient-uuid-1',
      uploadedBy: 'patient-uuid-1',
      fileKey: 'doc_sample.pdf',
      fileName: 'blood_test_report.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 1024,
      status: 'uploaded',
      deletedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      summary: null,
    },
  ];

  return {
    document: {
      create: jest.fn(async ({ data }) => {
        const newDoc = {
          id: `doc-uuid-${Date.now()}`,
          ...data,
          deletedAt: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        mockDocs.push(newDoc);
        return newDoc;
      }),
      findMany: jest.fn(async ({ where }) => {
        return mockDocs.filter((d) => d.patientId === where.patientId && !d.deletedAt);
      }),
      findUnique: jest.fn(async ({ where }) => {
        return mockDocs.find((d) => d.id === where.id) || null;
      }),
      update: jest.fn(async ({ where, data }) => {
        const doc = mockDocs.find((d) => d.id === where.id);
        if (doc) Object.assign(doc, data);
        return doc;
      }),
    },
  };
});

describe('Document Upload & Private Storage Suite', () => {
  let patientToken1 = '';
  let patientToken2 = '';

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

  it('POST /api/documents/upload — uploads valid PDF document', async () => {
    const res = await request(app)
      .post('/api/documents/upload')
      .set('Authorization', `Bearer ${patientToken1}`)
      .attach('file', Buffer.from('%PDF-1.4 sample content'), 'lab_report.pdf');

    expect(res.statusCode).toEqual(201);
    expect(res.body.message).toEqual('Document uploaded successfully');
    expect(res.body.document.fileName).toEqual('lab_report.pdf');
  });

  it('POST /api/documents/upload — rejects invalid MIME type (.txt)', async () => {
    const res = await request(app)
      .post('/api/documents/upload')
      .set('Authorization', `Bearer ${patientToken1}`)
      .attach('file', Buffer.from('Plain text content'), 'notes.txt');

    expect(res.statusCode).toEqual(400);
    expect(res.body.message).toContain('Invalid file type');
  });

  it('GET /api/documents/:id/download-url — generates short-lived signed access URL', async () => {
    const res = await request(app)
      .get('/api/documents/doc-uuid-1/download-url')
      .set('Authorization', `Bearer ${patientToken1}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('signedUrl');
    expect(res.body.signedUrl).toContain('/view-file?token=');
    expect(res.body).toHaveProperty('expiresAt');
  });

  it('RBAC Assertion: Patient 2 CANNOT generate download URL for Patient 1 document (403 Forbidden)', async () => {
    const res = await request(app)
      .get('/api/documents/doc-uuid-1/download-url')
      .set('Authorization', `Bearer ${patientToken2}`);

    expect(res.statusCode).toEqual(403);
    expect(res.body.error).toEqual('Forbidden');
  });
});
