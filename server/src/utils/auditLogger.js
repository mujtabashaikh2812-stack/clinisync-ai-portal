const prisma = require('../config/db');

/**
 * Log Critical System/Medical Actions into AuditLog Table
 */
async function logAuditAction({ actorId, action, targetType, targetId, metadata }) {
  try {
    return await prisma.auditLog.create({
      data: {
        actorId: actorId || null,
        action,
        targetType: targetType || null,
        targetId: targetId || null,
        metadata: metadata || null,
      },
    });
  } catch (err) {
    console.error('[auditLogger] Failed to write audit log:', err);
    return null;
  }
}

module.exports = {
  logAuditAction,
};
