const { z } = require('zod');
const prisma = require('../config/db');

// Input Validation Schemas
const createAppointmentSchema = z.object({
  doctorId: z.string().min(1, 'Doctor ID is required'),
  slotStart: z.string().refine((val) => !isNaN(Date.parse(val)), 'slotStart must be a valid datetime string'),
  reason: z.string().optional(),
});

const updateStatusSchema = z.object({
  status: z.enum(['scheduled', 'confirmed', 'completed', 'cancelled', 'no_show']),
  notes: z.string().optional(),
});

/**
 * Get Available Booking Time Slots for a Doctor on a specific Date (Public/Patient)
 */
async function getAvailableSlots(req, res) {
  try {
    const { doctorId, date } = req.query;
    if (!doctorId || !date) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'doctorId and date (YYYY-MM-DD) query parameters are required',
      });
    }

    const targetDate = new Date(date);
    if (isNaN(targetDate.getTime())) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Invalid date format. Use YYYY-MM-DD',
      });
    }

    const dayOfWeek = targetDate.getUTCDay(); // 0 = Sunday

    // Fetch Doctor Profile and Availability Template
    const doctor = await prisma.doctorProfile.findFirst({
      where: { OR: [{ id: doctorId }, { userId: doctorId }] },
      include: {
        availability: {
          where: { dayOfWeek },
        },
      },
    });

    if (!doctor) {
      return res.status(404).json({ error: 'Not Found', message: 'Doctor profile not found' });
    }

    if (!doctor.availability || doctor.availability.length === 0) {
      return res.json({ doctorId: doctor.id, date, slots: [] });
    }

    // Fetch existing non-cancelled appointments for this doctor on the specified day
    const startOfDay = new Date(targetDate);
    startOfDay.setUTCHours(0, 0, 0, 0);

    const endOfDay = new Date(targetDate);
    endOfDay.setUTCHours(23, 59, 59, 999);

    const existingAppointments = await prisma.appointment.findMany({
      where: {
        doctorId: doctor.id,
        status: { not: 'cancelled' },
        slotStart: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
      select: { slotStart: true, slotEnd: true },
    });

    const bookedStarts = new Set(
      existingAppointments.map((a) => new Date(a.slotStart).toISOString())
    );

    // Generate Slots based on availability rules
    const slots = [];
    for (const shift of doctor.availability) {
      const [startHour, startMin] = shift.startTime.split(':').map(Number);
      const [endHour, endMin] = shift.endTime.split(':').map(Number);
      const slotMinutes = shift.slotMinutes || 30;

      const current = new Date(targetDate);
      current.setUTCHours(startHour, startMin, 0, 0);

      const shiftEnd = new Date(targetDate);
      shiftEnd.setUTCHours(endHour, endMin, 0, 0);

      while (current < shiftEnd) {
        const slotStartIso = current.toISOString();
        const slotEnd = new Date(current.getTime() + slotMinutes * 60 * 1000);
        const isBooked = bookedStarts.has(slotStartIso);

        slots.push({
          slotStart: slotStartIso,
          slotEnd: slotEnd.toISOString(),
          isAvailable: !isBooked,
        });

        current.setTime(current.getTime() + slotMinutes * 60 * 1000);
      }
    }

    return res.json({ doctorId: doctor.id, date, slots });
  } catch (err) {
    console.error('getAvailableSlots error:', err);
    return res.status(500).json({ error: 'Internal Server Error', message: 'Failed to fetch available slots' });
  }
}

/**
 * Book Appointment (Patient Only)
 * Uses DB unique constraint `uq_doctor_slot` to atomically prevent double-booking
 */
async function createAppointment(req, res) {
  try {
    const parseResult = createAppointmentSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Validation Error',
        details: parseResult.error.errors,
      });
    }

    const { doctorId, slotStart: slotStartStr, reason } = parseResult.data;
    const slotStart = new Date(slotStartStr);
    const slotEnd = new Date(slotStart.getTime() + 30 * 60 * 1000); // 30 mins default

    // Verify doctor exists
    const doctor = await prisma.doctorProfile.findFirst({
      where: { OR: [{ id: doctorId }, { userId: doctorId }] },
    });

    if (!doctor) {
      return res.status(404).json({ error: 'Not Found', message: 'Doctor not found' });
    }

    try {
      const appointment = await prisma.appointment.create({
        data: {
          patientId: req.user.id,
          doctorId: doctor.id,
          slotStart,
          slotEnd,
          status: 'scheduled',
          reason: reason || '',
        },
        include: {
          doctor: {
            include: { user: { select: { fullName: true, email: true } } },
          },
          patient: { select: { id: true, fullName: true, email: true } },
        },
      });

      return res.status(201).json({
        message: 'Appointment booked successfully',
        appointment,
      });
    } catch (dbErr) {
      // Prisma error P2002 indicates Unique Constraint violation on `uq_doctor_slot`
      if (dbErr.code === 'P2002') {
        return res.status(409).json({
          error: 'Conflict',
          message: 'This time slot has already been booked by another patient. Please select a different slot.',
        });
      }
      throw dbErr;
    }
  } catch (err) {
    console.error('createAppointment error:', err);
    return res.status(500).json({ error: 'Internal Server Error', message: 'Failed to book appointment' });
  }
}

/**
 * List User Appointments (Patient / Doctor / Admin)
 */
async function getAppointments(req, res) {
  try {
    const { status } = req.query;
    const where = {};

    if (status) {
      where.status = status;
    }

    if (req.user.role === 'patient') {
      where.patientId = req.user.id;
    } else if (req.user.role === 'doctor') {
      const doctorProfile = await prisma.doctorProfile.findUnique({
        where: { userId: req.user.id },
      });
      if (!doctorProfile) {
        return res.status(404).json({ error: 'Not Found', message: 'Doctor profile not found' });
      }
      where.doctorId = doctorProfile.id;
    }
    // Admin sees all appointments

    const appointments = await prisma.appointment.findMany({
      where,
      orderBy: { slotStart: 'desc' },
      include: {
        doctor: {
          include: {
            user: { select: { id: true, fullName: true, email: true, phone: true } },
          },
        },
        patient: {
          select: { id: true, fullName: true, email: true, phone: true },
        },
      },
    });

    return res.json({ appointments });
  } catch (err) {
    console.error('getAppointments error:', err);
    return res.status(500).json({ error: 'Internal Server Error', message: 'Failed to fetch appointments' });
  }
}

/**
 * Update Appointment Status / Add Notes (Patient, Doctor, Admin)
 */
async function updateAppointmentStatus(req, res) {
  try {
    const { id } = req.params;
    const parseResult = updateStatusSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Validation Error',
        details: parseResult.error.errors,
      });
    }

    const { status, notes } = parseResult.data;

    const appointment = await prisma.appointment.findUnique({
      where: { id },
      include: { doctor: true },
    });

    if (!appointment) {
      return res.status(404).json({ error: 'Not Found', message: 'Appointment not found' });
    }

    // RBAC Ownership Check
    if (req.user.role === 'patient') {
      if (appointment.patientId !== req.user.id) {
        return res.status(403).json({ error: 'Forbidden', message: 'You cannot modify this appointment' });
      }
      if (status !== 'cancelled') {
        return res.status(403).json({ error: 'Forbidden', message: 'Patients can only cancel appointments' });
      }

      // Enforce 2-Hour Cancellation Cutoff
      const now = new Date();
      const cutoffMs = 2 * 60 * 60 * 1000;
      if (new Date(appointment.slotStart).getTime() - now.getTime() < cutoffMs) {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'Appointments cannot be cancelled within 2 hours of the scheduled time.',
        });
      }
    } else if (req.user.role === 'doctor') {
      if (appointment.doctorId !== appointment.doctor.id || appointment.doctor.userId !== req.user.id) {
        return res.status(403).json({ error: 'Forbidden', message: 'You can only manage your own patient appointments' });
      }
    }

    const updated = await prisma.appointment.update({
      where: { id },
      data: {
        status,
        ...(notes !== undefined ? { notes } : {}),
      },
      include: {
        doctor: { include: { user: { select: { fullName: true } } } },
        patient: { select: { fullName: true, email: true } },
      },
    });

    return res.json({
      message: `Appointment status updated to ${status}`,
      appointment: updated,
    });
  } catch (err) {
    console.error('updateAppointmentStatus error:', err);
    return res.status(500).json({ error: 'Internal Server Error', message: 'Failed to update appointment' });
  }
}

module.exports = {
  getAvailableSlots,
  createAppointment,
  getAppointments,
  updateAppointmentStatus,
};
