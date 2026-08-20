const path = require('path');
const fs = require('fs');
const jsonwebtoken = require('jsonwebtoken');

const PRIVATE_UPLOADS_DIR = path.join(__dirname, '../../uploads/private');

// Ensure private uploads directory exists
if (!fs.existsSync(PRIVATE_UPLOADS_DIR)) {
  fs.mkdirSync(PRIVATE_UPLOADS_DIR, { recursive: true });
}

const SIGNED_URL_SECRET = process.env.JWT_SECRET || 'dev-access-jwt-secret-key-36-healthcare';

/**
 * Generate a short-lived signed URL for a private document
 * Valid for 15 minutes
 */
function generateSignedUrl(documentId, userId, expirationMinutes = 15) {
  const token = jsonwebtoken.sign(
    {
      documentId,
      userId,
      type: 'document_access',
    },
    SIGNED_URL_SECRET,
    { expiresIn: `${expirationMinutes}m` }
  );

  return `/api/documents/${documentId}/view-file?token=${token}`;
}

/**
 * Verify a document access token
 */
function verifySignedToken(token) {
  try {
    const payload = jsonwebtoken.verify(token, SIGNED_URL_SECRET);
    if (payload.type !== 'document_access') {
      throw new Error('Invalid token type');
    }
    return payload;
  } catch (err) {
    return null;
  }
}

/**
 * Get absolute disk path for a file key
 */
function getFilePath(fileKey) {
  const safeKey = path.basename(fileKey);
  return path.join(PRIVATE_UPLOADS_DIR, safeKey);
}

module.exports = {
  PRIVATE_UPLOADS_DIR,
  generateSignedUrl,
  verifySignedToken,
  getFilePath,
};
