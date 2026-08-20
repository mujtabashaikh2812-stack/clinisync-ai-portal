const request = require('supertest');
const app = require('../src/app');
const { generateAccessToken } = require('../src/utils/token');

// Mock Prisma Client
jest.mock('../src/config/db', () => {
  const mockDocs = [
    {
      id: 'doc-ai-1',
      patientId: 'patient-uuid-1',
      uploadedBy: 'patient-uuid-1',
      fileKey: 'doc_blood.pdf',
      fileName: 'blood_test_results.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 2048,
      status: 'uploaded',
      deletedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  const mockSummaries = [];

  return {
    document: {
      findUnique: jest.fn(async ({ where }) => {
        return mockDocs.find((d) => d.id === where.id) || null;
      }),
      update: jest.fn(async ({ where, data }) => {
        const doc = mockDocs.find((d) => d.id === where.id);
        if (doc) Object.assign(doc, data);
        return doc;
      }),
    },
    documentSummary: {
      upsert: jest.fn(async ({ where, create, update }) => {
        let summary = mockSummaries.find((s) => s.documentId === where.documentId);
        if (summary) {
          Object.assign(summary, update);
        } else {
          summary = { id: `sum-${Date.now()}`, ...create };
          mockSummaries.push(summary);
        }
        return summary;
      }),
    },
  };
});

describe('AI Summarization & Clinical Disclaimer Suite', () => {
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

  it('POST /api/documents/:id/summarize — generates structured plain-language summary with clinical disclaimer', async () => {
    const res = await request(app)
      .post('/api/documents/doc-ai-1/summarize')
      .set('Authorization', `Bearer ${patientToken1}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('summary');
    expect(res.body.summary).toHaveProperty('documentType');
    expect(res.body.summary).toHaveProperty('keyInformation');
    expect(res.body.summary).toHaveProperty('flaggedValues');
    expect(res.body.summary).toHaveProperty('suggestedFollowUp');
    expect(res.body.summary).toHaveProperty('rawModelOutput'); // JSONB persisted

    // Check mandatory clinical disclaimer
    expect(res.body.disclaimer).toContain('This summary is AI-generated and for informational purposes only.');
  });

  it('RBAC Assertion: Patient 2 CANNOT request AI summary for Patient 1 document (403 Forbidden)', async () => {
    const res = await request(app)
      .post('/api/documents/doc-ai-1/summarize')
      .set('Authorization', `Bearer ${patientToken2}`);

    expect(res.statusCode).toEqual(403);
    expect(res.body.error).toEqual('Forbidden');
  });
});
