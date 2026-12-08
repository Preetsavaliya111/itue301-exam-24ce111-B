require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // Seed Doctors (at least 3, one with isAvailable: false)
    const doctorsCount = await Doctor.countDocuments();
    if (doctorsCount === 0) {
      await Doctor.insertMany([
        {
          name: 'Dr. Aarav Mehta',
          specialization: 'Cardiology',
          consultationFee: 500,
          isAvailable: true,
        },
        {
          name: 'Dr. Priya Nair',
          specialization: 'Dermatology',
          consultationFee: 600,
          isAvailable: true,
        },
        {
          name: 'Dr. Rohan Kulkarni',
          specialization: 'Orthopedics',
          consultationFee: 750,
          isAvailable: false,
        },
        {
          name: 'Dr. Sneha Joshi',
          specialization: 'Pediatrics',
          consultationFee: 450,
          isAvailable: true,
        },
      ]);
      console.log('Seeded 4 doctors (1 with isAvailable: false).');
    } else {
      console.log(`Doctors collection already has ${doctorsCount} records. Skipping doctor seed.`);
    }

    // Seed Doctor User Account (role: 'doctor' set directly in DB)
    const doctorEmail = 'doctor@medislot.com';
    let doctorUser = await User.findOne({ email: doctorEmail });
    if (!doctorUser) {
      const hashedPassword = await bcrypt.hash('Doctor@123', 10);
      doctorUser = await User.create({
        name: 'Dr. Aarav Mehta',
        email: doctorEmail,
        password: hashedPassword,
        phone: '9876543210',
        role: 'doctor',
      });
      console.log('Seeded doctor login account: doctor@medislot.com / Doctor@123');
    } else {
      console.log('Doctor login account already exists.');
    }

    // Link Dr. Aarav Mehta doctor profile to doctor user account
    await Doctor.updateOne(
      { name: 'Dr. Aarav Mehta', userId: null },
      { $set: { userId: doctorUser._id } }
    );

    // Seed Sample Patient Account
    const patientEmail = 'patient@medislot.com';
    const existingPatientUser = await User.findOne({ email: patientEmail });
    if (!existingPatientUser) {
      const hashedPassword = await bcrypt.hash('Patient@123', 10);
      await User.create({
        name: 'Karan Shah',
        email: patientEmail,
        password: hashedPassword,
        phone: '9123456789',
        role: 'patient',
      });
      console.log('Seeded patient login account: patient@medislot.com / Patient@123');
    } else {
      console.log('Patient login account already exists.');
    }

    await mongoose.disconnect();
    console.log('Seeding completed.');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
};

seedData();
