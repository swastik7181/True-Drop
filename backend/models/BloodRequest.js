const mongoose = require('mongoose');

const BloodRequestSchema = new mongoose.Schema(
  {
    requester: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    patientName: { type: String, required: true },
    bloodGroup: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
      required: true
    },
    unitsNeeded: { type: Number, required: true, min: 1, default: 1 },
    urgency: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
    hospital: {
      name: { type: String, required: true },
      address: { type: String, default: '' },
      city: { type: String, default: '' },
      lat: { type: Number, default: null },
      lng: { type: Number, default: null }
    },
    contactPhone: { type: String, required: true },
    notes: { type: String, default: '' },
    neededBy: { type: Date, default: null },

    status: {
      type: String,
      enum: ['open', 'partially_fulfilled', 'fulfilled', 'expired', 'cancelled'],
      default: 'open'
    },
    unitsFulfilled: { type: Number, default: 0 },

    matchedDonors: [
      {
        donor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        score: Number,
        distanceKm: Number,
        notifiedAt: Date
      }
    ]
  },
  { timestamps: true }
);

BloodRequestSchema.index({ bloodGroup: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model('BloodRequest', BloodRequestSchema);
