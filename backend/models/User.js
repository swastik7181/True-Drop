const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    phone: { type: String, required: true, trim: true },
    role: { type: String, enum: ['donor', 'recipient', 'admin'], default: 'donor' },

    bloodGroup: { type: String, enum: BLOOD_GROUPS, required: true },
    age: { type: Number, min: 16, max: 100 },
    weightKg: { type: Number, min: 20 },
    gender: { type: String, enum: ['male', 'female', 'other'] },

    location: {
      address: { type: String, default: '' },
      city: { type: String, default: '' },
      state: { type: String, default: '' },
      lat: { type: Number, default: null },
      lng: { type: Number, default: null }
    },

    isDonor: { type: Boolean, default: true },
    isAvailable: { type: Boolean, default: true },
    lastDonationDate: { type: Date, default: null },

    medicalFlags: {
      hasChronicIllness: { type: Boolean, default: false },
      recentSurgery: { type: Boolean, default: false },
      recentTattooOrPiercing: { type: Boolean, default: false },
      isPregnantOrNursing: { type: Boolean, default: false },
      onBloodThinners: { type: Boolean, default: false }
    },

    donationCount: { type: Number, default: 0 },
    rating: { type: Number, default: 5, min: 0, max: 5 },

    isVerified: { type: Boolean, default: false }
  },
  { timestamps: true }
);

UserSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

UserSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

UserSchema.methods.toSafeObject = function toSafeObject() {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', UserSchema);
module.exports.BLOOD_GROUPS = BLOOD_GROUPS;
