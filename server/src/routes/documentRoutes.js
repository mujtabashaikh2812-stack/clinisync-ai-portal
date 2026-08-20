const express = require('express');
const {
  uploadMiddleware,
  uploadDocument,
  getDocuments,
  getDocumentDownloadUrl,
  summarizeDocument,
  streamPrivateFile,
  deleteDocument,
} = require('../controllers/documentController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Upload document (Multer handles multipart parsing & validation)
router.post('/upload', authenticate, (req, res, next) => {
  uploadMiddleware(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: 'Bad Request', message: err.message });
    }
    next();
  });
}, uploadDocument);

// List patient documents
router.get('/', authenticate, getDocuments);

// Request AI Summarization (Server-to-Server)
router.post('/:id/summarize', authenticate, summarizeDocument);

// Get short-lived signed access URL
router.get('/:id/download-url', authenticate, getDocumentDownloadUrl);

// Secure file streaming endpoint (requires valid short-lived token in query string)
router.get('/:id/view-file', streamPrivateFile);

// Delete document (soft delete)
router.delete('/:id', authenticate, deleteDocument);

module.exports = router;
