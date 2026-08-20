const { z } = require('zod');
const prisma = require('../config/db');

// Validation Schemas
const updateProfileSchema = z.object({
  specialization: z.string().min(2, 'Specialization is required').optional(),
  bio: z.string().optional(),
  location: z.string().min(2, 'Location is required').optional(),
  city: z.string().min(2, 'City is required').optional(),
  fee: z.number().positive('Fee must be a positive number').optional(),
  experienceYears: z.number().nonnegative().optional(),
  languages: z.array(z.string()).optional(),
});

const availabilitySlotSchema = z.object({
  dayOfWeek: z.number().min(0).max(6), // 0 = Sunday
  startTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Format must be HH:MM'),
  endTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Format must be HH:MM'),
  slotMinutes: z.number().positive().default(30),
});

const setAvailabilitySchema = z.object({
  slots: z.array(availabilitySlotSchema),
});

/**
 * Search and Filter Doctors (Public/Patient)
 * Single composable query with pagination (avoiding N+1 queries)
 */
async function getDoctors(req, res) {
  try {
    const page = Math.max(1, parseInt(req.query.page || '1', 10));
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit || '10', 10)));
    const skip = (page - 1) * limit;

    const {
      specialization,
      city,
      minFee,
      maxFee,
      minExperience,
      language,
      search,
    } = req.query;

    // Build Composable Where Object
    const where = {
      user: {
        isActive: true,
        deletedAt: null,
      },
    };

    if (specialization) {
      where.specialization = { equals: specialization, mode: 'insensitive' };
    }

    if (city) {
      where.city = { contains: city, mode: 'insensitive' };
    }

    if (minFee || maxFee) {
      where.fee = {};
      if (minFee) where.fee.gte = parseFloat(minFee);
      if (maxFee) where.fee.lte = parseFloat(maxFee);
    }

    if (minExperience) {
      where.experienceYears = { gte: parseInt(minExperience, 10) };
    }

    if (language) {
      where.languages = { contains: language };
    }

    if (search) {
      where.OR = [
        { user: { fullName: { contains: search, mode: 'insensitive' } } },
        { specialization: { contains: search, mode: 'insensitive' } },
        { bio: { contains: search, mode: 'insensitive' } },
        { city: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Execute query & count in a single database transaction
    const [doctors, total] = await prisma.$transaction([
      prisma.doctorProfile.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ ratingAvg: 'desc' }, { experienceYears: 'desc' }],
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              email: true,
              phone: true,
            },
          },
          availability: true,
        },
      }),
      prisma.doctorProfile.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit) || 1;

    return res.json({
      doctors,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (err) {
    console.error('getDoctors error:', err);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch doctors',
    });
  }
}

/**
 * Get Doctor Details by ID (Public/Patient)
 */
async function getDoctorById(req, res) {
  try {
    const { id } = req.params;

    const doctor = await prisma.doctorProfile.findFirst({
      where: {
        OR: [{ id }, { userId: id }],
        user: { isActive: true, deletedAt: null },
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
          },
        },
        availability: true,
      },
    });

    if (!doctor) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Doctor profile not found',
      });
    }

    return res.json({ doctor });
  } catch (err) {
    console.error('getDoctorById error:', err);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch doctor profile',
    });
  }
}

/**
 * Update Doctor Profile (Doctor-Only, RBAC)
 */
async function updateProfile(req, res) {
  try {
    const parseResult = updateProfileSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Validation Error',
        details: parseResult.error.errors,
      });
    }

    // Find Doctor Profile belonging to logged-in user
    const profile = await prisma.doctorProfile.findUnique({
      where: { userId: req.user.id },
    });

    if (!profile) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Doctor profile does not exist for this account',
      });
    }

    const updatedProfile = await prisma.doctorProfile.update({
      where: { id: profile.id },
      data: parseResult.data,
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
          },
        },
      },
    });

    return res.json({
      message: 'Profile updated successfully',
      doctor: updatedProfile,
    });
  } catch (err) {
    console.error('updateProfile error:', err);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to update doctor profile',
    });
  }
}

/**
 * Set Doctor Availability Schedule (Doctor-Only, RBAC)
 */
async function updateAvailability(req, res) {
  try {
    const parseResult = setAvailabilitySchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Validation Error',
        details: parseResult.error.errors,
      });
    }

    const profile = await prisma.doctorProfile.findUnique({
      where: { userId: req.user.id },
    });

    if (!profile) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Doctor profile not found',
      });
    }

    // Replace current availability slots with new slots in transaction
    const newSlots = await prisma.$transaction(async (tx) => {
      await tx.doctorAvailability.deleteMany({
        where: { doctorId: profile.id },
      });

      if (parseResult.data.slots.length > 0) {
        await tx.doctorAvailability.createMany({
          data: parseResult.data.slots.map((slot) => ({
            doctorId: profile.id,
            dayOfWeek: slot.dayOfWeek,
            startTime: slot.startTime,
            endTime: slot.endTime,
            slotMinutes: slot.slotMinutes || 30,
          })),
        });
      }

      return tx.doctorAvailability.findMany({
        where: { doctorId: profile.id },
        orderBy: { dayOfWeek: 'asc' },
      });
    });

    return res.json({
      message: 'Availability schedule updated',
      availability: newSlots,
    });
  } catch (err) {
    console.error('updateAvailability error:', err);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to update availability schedule',
    });
  }
}

/**
 * Get Doctor Availability Schedule (Public/Patient)
 */
async function getAvailability(req, res) {
  try {
    const { id } = req.params;

    const doctor = await prisma.doctorProfile.findFirst({
      where: { OR: [{ id }, { userId: id }] },
    });

    if (!doctor) {
      return res.status(404).json({ error: 'Not Found', message: 'Doctor not found' });
    }

    const availability = await prisma.doctorAvailability.findMany({
      where: { doctorId: doctor.id },
      orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
    });

    return res.json({ doctorId: doctor.id, availability });
  } catch (err) {
    console.error('getAvailability error:', err);
    return res.status(500).json({ error: 'Internal Server Error', message: 'Failed to fetch availability' });
  }
}

module.exports = {
  getDoctors,
  getDoctorById,
  updateProfile,
  updateAvailability,
  getAvailability,
};
