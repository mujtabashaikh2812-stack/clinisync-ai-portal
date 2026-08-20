const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding with realistic demo accounts...');

  const defaultPasswordHash = await bcrypt.hash('Password123!', 10);

  // 1. Seed Patients
  console.log('Seeding Patient Accounts...');
  const patient1 = await prisma.user.upsert({
    where: { email: 'patient@example.com' },
    update: {},
    create: {
      email: 'patient@example.com',
      passwordHash: defaultPasswordHash,
      fullName: 'Jane Patient',
      role: 'patient',
      phone: '+1 555-0101',
    },
  });

  const patient2 = await prisma.user.upsert({
    where: { email: 'sarah.patient@example.com' },
    update: {},
    create: {
      email: 'sarah.patient@example.com',
      passwordHash: defaultPasswordHash,
      fullName: 'Sarah Connor',
      role: 'patient',
      phone: '+1 555-0102',
    },
  });

  const patient3 = await prisma.user.upsert({
    where: { email: 'michael.patient@example.com' },
    update: {},
    create: {
      email: 'michael.patient@example.com',
      passwordHash: defaultPasswordHash,
      fullName: 'Michael Scott',
      role: 'patient',
      phone: '+1 555-0103',
    },
  });

  // 2. Seed Doctors
  console.log('Seeding Doctor Accounts & Profiles...');

  // Doctor 1: Cardiology
  const doctorUser1 = await prisma.user.upsert({
    where: { email: 'dr.cardio@example.com' },
    update: {},
    create: {
      email: 'dr.cardio@example.com',
      passwordHash: defaultPasswordHash,
      fullName: 'Dr. Alice Cardiology',
      role: 'doctor',
      phone: '+1 555-0201',
    },
  });

  const docProfile1 = await prisma.doctorProfile.upsert({
    where: { userId: doctorUser1.id },
    update: {},
    create: {
      userId: doctorUser1.id,
      specialization: 'Cardiology',
      bio: 'Board-certified cardiologist specializing in cardiovascular wellness and preventive heart health.',
      location: '77 Heart & Vascular Plaza',
      city: 'New York',
      fee: 150.00,
      experienceYears: 12,
      languages: JSON.stringify(['English', 'Spanish']),
      ratingAvg: 4.9,
      ratingCount: 24,
      isVerified: true,
    },
  });

  // Doctor 2: Dermatology
  const doctorUser2 = await prisma.user.upsert({
    where: { email: 'dr.derm@example.com' },
    update: {},
    create: {
      email: 'dr.derm@example.com',
      passwordHash: defaultPasswordHash,
      fullName: 'Dr. Bob Dermatology',
      role: 'doctor',
      phone: '+1 555-0202',
    },
  });

  const docProfile2 = await prisma.doctorProfile.upsert({
    where: { userId: doctorUser2.id },
    update: {},
    create: {
      userId: doctorUser2.id,
      specialization: 'Dermatology',
      bio: 'Experienced dermatologist offering comprehensive medical, surgical, and cosmetic skin care.',
      location: '12 Skin & Wellness Center',
      city: 'Los Angeles',
      fee: 120.00,
      experienceYears: 8,
      languages: JSON.stringify(['English']),
      ratingAvg: 4.8,
      ratingCount: 18,
      isVerified: true,
    },
  });

  // Doctor 3: Pediatrics
  const doctorUser3 = await prisma.user.upsert({
    where: { email: 'dr.peds@example.com' },
    update: {},
    create: {
      email: 'dr.peds@example.com',
      passwordHash: defaultPasswordHash,
      fullName: 'Dr. Clara Pediatrics',
      role: 'doctor',
      phone: '+1 555-0203',
    },
  });

  const docProfile3 = await prisma.doctorProfile.upsert({
    where: { userId: doctorUser3.id },
    update: {},
    create: {
      userId: doctorUser3.id,
      specialization: 'Pediatrics',
      bio: 'Compassionate pediatrician focused on adolescent development and preventive child healthcare.',
      location: '404 Children Medical Hub',
      city: 'Chicago',
      fee: 100.00,
      experienceYears: 10,
      languages: JSON.stringify(['English', 'French']),
      ratingAvg: 5.0,
      ratingCount: 31,
      isVerified: true,
    },
  });

  // 3. Seed Availability Schedules for Doctors
  console.log('Seeding Doctor Consultation Hours...');
  const defaultShifts = [
    { dayOfWeek: 1, startTime: '09:00', endTime: '17:00', slotMinutes: 30 },
    { dayOfWeek: 2, startTime: '09:00', endTime: '17:00', slotMinutes: 30 },
    { dayOfWeek: 3, startTime: '09:00', endTime: '17:00', slotMinutes: 30 },
    { dayOfWeek: 4, startTime: '09:00', endTime: '17:00', slotMinutes: 30 },
    { dayOfWeek: 5, startTime: '09:00', endTime: '16:00', slotMinutes: 30 },
  ];

  for (const docProfile of [docProfile1, docProfile2, docProfile3]) {
    await prisma.doctorAvailability.deleteMany({ where: { doctorId: docProfile.id } });
    await prisma.doctorAvailability.createMany({
      data: defaultShifts.map((s) => ({ doctorId: docProfile.id, ...s })),
    });
  }

  // 4. Seed Admin Account
  console.log('Seeding Admin Account...');
  await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      passwordHash: defaultPasswordHash,
      fullName: 'Admin System Operator',
      role: 'admin',
      phone: '+1 555-0999',
    },
  });

  // 5. Seed Sample Appointments
  console.log('Seeding Demo Appointments...');
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(10, 0, 0, 0);

  const tomorrowEnd = new Date(tomorrow.getTime() + 30 * 60 * 1000);

  await prisma.appointment.upsert({
    where: {
      uq_doctor_slot: {
        doctorId: docProfile1.id,
        slotStart: tomorrow,
      },
    },
    update: {},
    create: {
      patientId: patient1.id,
      doctorId: docProfile1.id,
      slotStart: tomorrow,
      slotEnd: tomorrowEnd,
      status: 'confirmed',
      reason: 'Routine annual cardiac checkup and blood pressure review',
    },
  });

  console.log('✅ Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
