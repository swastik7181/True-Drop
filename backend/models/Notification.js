const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: ['match_found', 'request_update', 'booking_update', 'system'],
      default: 'system'
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    relatedRequest: { type: mongoose.Schema.Types.ObjectId, ref: 'BloodRequest', default: null },
    relatedBooking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', default: null },
    isRead: { type: Boolean, default: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Notification', NotificationSchema);
