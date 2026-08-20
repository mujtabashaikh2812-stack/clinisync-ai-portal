const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const prisma = require('../config/db');
const { PRIVATE_UPLOADS_DIR, generateSignedUrl, verifySignedToken, getFilePath } = require('../utils/storage');
const { requestDocumentSummary } = require('../services/aiService');

// Configure Multer Storage (Private Directory)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, PRIVATE_UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueKey = `doc_${crypto.randomUUID()}${ext}`;
    cb(null, uniqueKey);
  },
});

// Multer File Filter (PDF, JPG, PNG only, max 10MB)
const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
  if (allowedMimeTypes.includes(file.mimetype.toLowerCase())) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only PDF, JPG, and PNG documents are accepted.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB limit
});

/**
 * Upload Document Controller
 */
async function uploadDocument(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Bad Request', message: 'No file uploaded or file type is invalid' });
    }

    const { patientId: targetPatientId } = req.body;
    let patientId = req.user.id;

    if (req.user.role === 'doctor' && targetPatientId) {
      patientId = targetPatientId;
    }

    const document = await prisma.document.create({
      data: {
        patientId,
        uploadedBy: req.user.id,
        fileKey: req.file.filename,
        fileName: req.file.originalname,
        mimeType: req.file.mimetype,
        sizeBytes: req.file.size,
        status: 'uploaded',
      },
    });

    return res.status(201).json({
      message: 'Document uploaded successfully',
      document: {
        id: document.id,
        fileName: document.fileName,
        mimeType: document.mimeType,
        sizeBytes: document.sizeBytes,
        status: document.status,
        createdAt: document.createdAt,
      },
    });
  } catch (err) {
    console.error('uploadDocument error:', err);
    return res.status(500).json({ error: 'Internal Server Error', message: 'Failed to upload document' });
  }
}

/**
 * List Documents (Patient or Doctor)
 */
async function getDocuments(req, res) {
  try {
    const { patientId: queryPatientId } = req.query;
    let patientId = req.user.id;

    if (req.user.role === 'doctor') {
      if (!queryPatientId) {
        return res.status(400).json({ error: 'Bad Request', message: 'patientId query parameter is required for doctor access' });
      }
      patientId = queryPatientId;
    }

    const documents = await prisma.document.findMany({
      where: {
        patientId,
        deletedAt: null,
      },
      orderBy: { createdAt: 'desc' },
      include: {
        summary: true,
      },
    });

    return res.json({ documents });
  } catch (err) {
    console.error('getDocuments error:', err);
    return res.status(500).json({ error: 'Internal Server Error', message: 'Failed to fetch documents' });
  }
}

/**
 * Get Short-Lived Signed Download URL (Authenticated & Authorized Only)
 */
async function getDocumentDownloadUrl(req, res) {
  try {
    const { id } = req.params;

    const document = await prisma.document.findUnique({
      where: { id },
    });

    if (!document || document.deletedAt) {
      return res.status(404).json({ error: 'Not Found', message: 'Document not found' });
    }

    if (req.user.role === 'patient' && document.patientId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden', message: 'You cannot access another patient\'s document' });
    }

    const signedUrl = generateSignedUrl(document.id, req.user.id, 15);
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

    return res.json({
      signedUrl,
      expiresAt,
      fileName: document.fileName,
      mimeType: document.mimeType,
    });
  } catch (err) {
    console.error('getDocumentDownloadUrl error:', err);
    return res.status(500).json({ error: 'Internal Server Error', message: 'Failed to generate download URL' });
  }
}

/**
 * Request AI Document Summarization (Server-to-Server)
 */
async function summarizeDocument(req, res) {
  try {
    const { id } = req.params;

    const document = await prisma.document.findUnique({
      where: { id },
    });

    if (!document || document.deletedAt) {
      return res.status(404).json({ error: 'Not Found', message: 'Document not found' });
    }

    if (req.user.role === 'patient' && document.patientId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden', message: 'You cannot summarize another patient\'s document' });
    }

    // Set document status to processing
    await prisma.document.update({
      where: { id },
      data: { status: 'processing' },
    });

    try {
      // Invoke AI Microservice (Server-to-Server)
      const summaryResult = await requestDocumentSummary(document);

      // Save summary & raw model output (JSONB) into DB
      const summary = await prisma.documentSummary.upsert({
        where: { documentId: document.id },
        update: {
          documentType: summaryResult.document_type,
          keyInformation: summaryResult.key_information,
          flaggedValues: summaryResult.flagged_values,
          suggestedFollowUp: summaryResult.suggested_follow_up,
          rawModelOutput: summaryResult.raw_model_output,
          modelName: summaryResult.model_name,
        },
        create: {
          documentId: document.id,
          documentType: summaryResult.document_type,
          keyInformation: summaryResult.key_information,
          flaggedValues: summaryResult.flagged_values,
          suggestedFollowUp: summaryResult.suggested_follow_up,
          rawModelOutput: summaryResult.raw_model_output,
          modelName: summaryResult.model_name,
        },
      });

      // Update status to summarized
      await prisma.document.update({
        where: { id },
        data: { status: 'summarized' },
      });

      return res.json({
        message: 'AI summarization completed',
        summary,
        disclaimer: summaryResult.disclaimer,
      });
    } catch (aiErr) {
      console.error('AI summarization failed:', aiErr);
      await prisma.document.update({
        where: { id },
        data: { status: 'failed' },
      });
      return res.status(502).json({
        error: 'Bad Gateway',
        message: 'AI summarization service failed. Document saved with failed status; retry available.',
      });
    }
  } catch (err) {
    console.error('summarizeDocument error:', err);
    return res.status(500).json({ error: 'Internal Server Error', message: 'Failed to process summarization' });
  }
}

/**
 * Stream Private File via Signed Token (Zero Public Bucket Access)
 */
async function streamPrivateFile(req, res) {
  try {
    const { id } = req.params;
    const { token } = req.query;

    if (!token) {
      return res.status(401).json({ error: 'Unauthorized', message: 'Signed access token is required' });
    }

    const payload = verifySignedToken(token);
    if (!payload || payload.documentId !== id) {
      return res.status(403).json({ error: 'Forbidden', message: 'Signed token is invalid or expired' });
    }

    const document = await prisma.document.findUnique({
      where: { id },
    });

    if (!document || document.deletedAt) {
      return res.status(404).json({ error: 'Not Found', message: 'Document not found' });
    }

    const filePath = getFilePath(document.fileKey);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Not Found', message: 'Physical file not found on disk' });
    }

    res.setHeader('Content-Type', document.mimeType);
    res.setHeader('Content-Disposition', `inline; filename="${document.fileName}"`);
    return fs.createReadStream(filePath).pipe(res);
  } catch (err) {
    console.error('streamPrivateFile error:', err);
    return res.status(500).json({ error: 'Internal Server Error', message: 'Failed to stream document' });
  }
}

/**
 * Soft Delete Document
 */
async function deleteDocument(req, res) {
  try {
    const { id } = req.params;

    const document = await prisma.document.findUnique({
      where: { id },
    });

    if (!document || document.deletedAt) {
      return res.status(404).json({ error: 'Not Found', message: 'Document not found' });
    }

    if (req.user.role === 'patient' && document.patientId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden', message: 'You cannot delete this document' });
    }

    await prisma.document.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    return res.json({ message: 'Document deleted successfully' });
  } catch (err) {
    console.error('deleteDocument error:', err);
    return res.status(500).json({ error: 'Internal Server Error', message: 'Failed to delete document' });
  }
}

module.exports = {
  uploadMiddleware: upload.single('file'),
  uploadDocument,
  getDocuments,
  getDocumentDownloadUrl,
  summarizeDocument,
  streamPrivateFile,
  deleteDocument,
};
