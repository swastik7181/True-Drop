/**
 * Seed script - populates the database with demo users and requests.
 * Run with: npm run seed
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const BloodRequest = require('../models/BloodRequest');

const donors = [
  { name: 'Aarav Sharma', email: 'aarav@example.com', password: 'password123', phone: '9990000001', bloodGroup: 'O-', age: 28, weightKg: 72, gender: 'male', location: { city: 'Gurugram', lat: 28.4595, lng: 77.0266 } },
  { name: 'Isha Verma', email: 'isha@example.com', password: 'password123', phone: '9990000002', bloodGroup: 'A+', age: 24, weightKg: 58, gender: 'female', location: { city: 'Delhi', lat: 28.6139, lng: 77.2090 } },
  { name: 'Rohan Gupta', email: 'rohan@example.com', password: 'password123', phone: '9990000003', bloodGroup: 'B+', age: 35, weightKg: 80, gender: 'male', location: { city: 'Gurugram', lat: 28.4089, lng: 77.3178 } },
  { name: 'Meera Nair', email: 'meera@example.com', password: 'password123', phone: '9990000004', bloodGroup: 'AB+', age: 30, weightKg: 62, gender: 'female', location: { city: 'Noida', lat: 28.5355, lng: 77.3910 } },
  { name: 'Kabir Singh', email: 'kabir@example.com', password: 'password123', phone: '9990000005', bloodGroup: 'O+', age: 40, weightKg: 90, gender: 'male', location: { city: 'Gurugram', lat: 28.4744, lng: 77.0400 } }
];

const recipientUser = {
  name: 'City Hospital Admin', email: 'recipient@example.com', password: 'password123',
  phone: '9990000099', bloodGroup: 'O+', role: 'recipient', location: { city: 'Gurugram', lat: 28.45, lng: 77.03 }
};

async function seed() {
  await connectDB();
  await User.deleteMany({});
  await BloodRequest.deleteMany({});

  const createdDonors = await User.create(donors);
  const recipient = await User.create(recipientUser);

  await BloodRequest.create({
    requester: recipient._id,
    patientName: 'Demo Patient',
    bloodGroup: 'O+',
    unitsNeeded: 2,
    urgency: 'critical',
    hospital: { name: 'City Hospital', city: 'Gurugram', lat: 28.4595, lng: 77.0266 },
    contactPhone: '9990000099'
  });

  console.log(`Seeded ${createdDonors.length} donors, 1 recipient/admin user, and 1 demo request.`);
  console.log('Demo login: recipient@example.com / password123 (recipient)');
  console.log('Demo login: aarav@example.com / password123 (donor, O-)');
  await mongoose.connection.close();
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
