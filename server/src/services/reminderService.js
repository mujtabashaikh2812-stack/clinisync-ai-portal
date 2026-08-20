const prisma = require('../config/db');

/**
 * Check upcoming appointments within the next 24 hours and create in-app reminder notifications
 */
async function checkAndSendReminders() {
  try {
    const now = new Date();
    const in24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    // Find upcoming appointments in the next 24 hours
    const upcomingAppointments = await prisma.appointment.findMany({
      where: {
        status: { in: ['scheduled', 'confirmed'] },
        slotStart: {
          gte: now,
          lte: in24Hours,
        },
      },
      include: {
        doctor: { include: { user: { select: { fullName: true } } } },
        patient: { select: { id: true, fullName: true } },
      },
    });

    let count = 0;
    for (const appt of upcomingAppointments) {
      // Check if notification already exists for this appointment
      const existing = await prisma.notification.findFirst({
        where: {
          userId: appt.patientId,
          type: 'reminder',
          relatedId: appt.id,
        },
      });

      if (!existing) {
        const timeStr = new Date(appt.slotStart).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const doctorName = appt.doctor?.user?.fullName || 'your doctor';

        await prisma.notification.create({
          data: {
            userId: appt.patientId,
            type: 'reminder',
            title: 'Upcoming Appointment Reminder',
            body: `Reminder: You have an appointment with ${doctorName} scheduled for today at ${timeStr}.`,
            relatedId: appt.id,
          },
        });
        count++;
      }
    }

    return { processedCount: upcomingAppointments.length, remindersSent: count };
  } catch (err) {
    console.error('checkAndSendReminders error:', err);
    return { processedCount: 0, remindersSent: 0, error: err.message };
  }
}

module.exports = {
  checkAndSendReminders,
};
