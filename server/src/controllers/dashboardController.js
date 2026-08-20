const prisma = require('../config/db');

/**
 * Get Patient Dashboard Overview (Patient Only)
 */
async function getPatientDashboard(req, res) {
  try {
    const patientId = req.user.id;
    const now = new Date();

    const [
      upcomingCount,
      completedCount,
      documentsCount,
      unreadNotificationsCount,
      nextAppointment,
      recentAppointments,
    ] = await prisma.$transaction([
      prisma.appointment.count({
        where: {
          patientId,
          status: { in: ['scheduled', 'confirmed'] },
          slotStart: { gte: now },
        },
      }),
      prisma.appointment.count({
        where: {
          patientId,
          status: 'completed',
        },
      }),
      prisma.document.count({
        where: {
          patientId,
          deletedAt: null,
        },
      }),
      prisma.notification.count({
        where: {
          userId: patientId,
          readAt: null,
        },
      }),
      prisma.appointment.findFirst({
        where: {
          patientId,
          status: { in: ['scheduled', 'confirmed'] },
          slotStart: { gte: now },
        },
        orderBy: { slotStart: 'asc' },
        include: {
          doctor: {
            include: {
              user: { select: { fullName: true, email: true, phone: true } },
            },
          },
        },
      }),
      prisma.appointment.findMany({
        where: { patientId },
        take: 5,
        orderBy: { slotStart: 'desc' },
        include: {
          doctor: {
            include: {
              user: { select: { fullName: true } },
            },
          },
        },
      }),
    ]);

    return res.json({
      upcomingAppointmentsCount: upcomingCount,
      completedAppointmentsCount: completedCount,
      documentsCount,
      unreadNotificationsCount,
      nextAppointment,
      recentAppointments,
    });
  } catch (err) {
    console.error('getPatientDashboard error:', err);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to load patient dashboard metrics',
    });
  }
}

/**
 * Get Doctor Dashboard Overview (Doctor Only)
 */
async function getDoctorDashboard(req, res) {
  try {
    const doctorProfile = await prisma.doctorProfile.findUnique({
      where: { userId: req.user.id },
    });

    if (!doctorProfile) {
      return res.status(404).json({ error: 'Not Found', message: 'Doctor profile not found' });
    }

    const doctorId = doctorProfile.id;
    const now = new Date();

    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date(now);
    endOfToday.setHours(23, 59, 59, 999);

    const [
      todayCount,
      pendingCount,
      todaySchedule,
      upcomingAppointments,
      distinctPatients,
    ] = await prisma.$transaction([
      prisma.appointment.count({
        where: {
          doctorId,
          status: { not: 'cancelled' },
          slotStart: { gte: startOfToday, lte: endOfToday },
        },
      }),
      prisma.appointment.count({
        where: {
          doctorId,
          status: 'scheduled',
        },
      }),
      prisma.appointment.findMany({
        where: {
          doctorId,
          status: { not: 'cancelled' },
          slotStart: { gte: startOfToday, lte: endOfToday },
        },
        orderBy: { slotStart: 'asc' },
        include: {
          patient: { select: { id: true, fullName: true, email: true, phone: true } },
        },
      }),
      prisma.appointment.findMany({
        where: {
          doctorId,
          status: { not: 'cancelled' },
          slotStart: { gt: endOfToday },
        },
        take: 5,
        orderBy: { slotStart: 'asc' },
        include: {
          patient: { select: { id: true, fullName: true } },
        },
      }),
      prisma.appointment.groupBy({
        by: ['patientId'],
        where: { doctorId },
      }),
    ]);

    return res.json({
      todayAppointmentsCount: todayCount,
      pendingConfirmationsCount: pendingCount,
      totalPatientsCount: distinctPatients.length,
      ratingAvg: doctorProfile.ratingAvg,
      ratingCount: doctorProfile.ratingCount,
      todaySchedule,
      upcomingAppointments,
    });
  } catch (err) {
    console.error('getDoctorDashboard error:', err);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to load doctor dashboard metrics',
    });
  }
}

module.exports = {
  getPatientDashboard,
  getDoctorDashboard,
};
