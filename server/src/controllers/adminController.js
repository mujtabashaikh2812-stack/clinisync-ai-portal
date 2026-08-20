const prisma = require('../config/db');
const { logAuditAction } = require('../utils/auditLogger');

/**
 * Get Admin Platform Analytics (Admin Only)
 */
async function getAdminAnalytics(req, res) {
  try {
    const [
      totalUsers,
      totalPatients,
      totalDoctors,
      totalAppointments,
      completedAppointments,
      specializationGroups,
      recentAuditLogs,
    ] = await prisma.$transaction([
      prisma.user.count({ where: { deletedAt: null } }),
      prisma.user.count({ where: { role: 'patient', deletedAt: null } }),
      prisma.user.count({ where: { role: 'doctor', deletedAt: null } }),
      prisma.appointment.count(),
      prisma.appointment.count({ where: { status: 'completed' } }),
      prisma.doctorProfile.groupBy({
        by: ['specialization'],
        _count: { id: true },
      }),
      prisma.auditLog.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: { actor: { select: { fullName: true, email: true } } },
      }),
    ]);

    const completionRate = totalAppointments > 0
      ? parseFloat(((completedAppointments / totalAppointments) * 100).toFixed(1))
      : 0;

    const specializationStats = specializationGroups.map((g) => ({
      specialization: g.specialization,
      count: g._count.id,
    }));

    return res.json({
      analytics: {
        totalUsers,
        totalPatients,
        totalDoctors,
        totalAppointments,
        completedAppointments,
        completionRate,
        specializationStats,
      },
      recentAuditLogs,
    });
  } catch (err) {
    console.error('getAdminAnalytics error:', err);
    return res.status(500).json({ error: 'Internal Server Error', message: 'Failed to fetch admin analytics' });
  }
}

/**
 * Get Paginated User Accounts (Admin Only)
 */
async function getUsers(req, res) {
  try {
    const page = Math.max(1, parseInt(req.query.page || '1', 10));
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit || '10', 10)));
    const skip = (page - 1) * limit;

    const { role, search } = req.query;
    const where = { deletedAt: null };

    if (role) where.role = role;
    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [users, total] = await prisma.$transaction([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          fullName: true,
          role: true,
          phone: true,
          isActive: true,
          createdAt: true,
          doctorProfile: { select: { specialization: true, city: true } },
        },
      }),
      prisma.user.count({ where }),
    ]);

    return res.json({
      users,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (err) {
    console.error('getUsers error:', err);
    return res.status(500).json({ error: 'Internal Server Error', message: 'Failed to fetch users' });
  }
}

/**
 * Suspend / Activate User Account (Admin Only)
 */
async function updateUserStatus(req, res) {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (typeof isActive !== 'boolean') {
      return res.status(400).json({ error: 'Bad Request', message: 'isActive boolean field is required' });
    }

    const targetUser = await prisma.user.findUnique({ where: { id } });
    if (!targetUser) {
      return res.status(404).json({ error: 'Not Found', message: 'User account not found' });
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: { isActive },
      select: { id: true, email: true, fullName: true, role: true, isActive: true },
    });

    // Log Audit Event
    await logAuditAction({
      actorId: req.user.id,
      action: isActive ? 'user.activate' : 'user.suspend',
      targetType: 'User',
      targetId: id,
      metadata: { email: targetUser.email, role: targetUser.role },
    });

    return res.json({
      message: `User account ${isActive ? 'activated' : 'suspended'} successfully`,
      user: updatedUser,
    });
  } catch (err) {
    console.error('updateUserStatus error:', err);
    return res.status(500).json({ error: 'Internal Server Error', message: 'Failed to update user account status' });
  }
}

module.exports = {
  getAdminAnalytics,
  getUsers,
  updateUserStatus,
};
