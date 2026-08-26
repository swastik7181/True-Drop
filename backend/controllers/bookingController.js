const Booking = require('../models/Booking');
const BloodRequest = require('../models/BloodRequest');
const Notification = require('../models/Notification');

async function createBooking(req, res, next) {
  try {
    const { requestId, scheduledAt, location, unitsCommitted, notes } = req.body;
    if (!requestId || !scheduledAt || !location) {
      return res.status(400).json({ message: 'requestId, scheduledAt and location are required.' });
    }

    const request = await BloodRequest.findById(requestId);
    if (!request) return res.status(404).json({ message: 'Blood request not found.' });

    const booking = await Booking.create({
      request: requestId,
      donor: req.user._id,
      scheduledAt,
      location,
      unitsCommitted: unitsCommitted || 1,
      notes
    });

    const notification = await Notification.create({
      user: request.requester,
      type: 'booking_update',
      title: 'A donor has booked a slot for your request',
      message: `${req.user.name} booked a donation slot on ${new Date(scheduledAt).toLocaleString()}.`,
      relatedRequest: request._id,
      relatedBooking: booking._id
    });

    const io = req.app.get('io');
    if (io) io.to(`user:${request.requester}`).emit('notification', notification);

    res.status(201).json({ booking });
  } catch (err) {
    next(err);
  }
}

async function myBookings(req, res, next) {
  try {
    const bookings = await Booking.find({ donor: req.user._id })
      .populate('request')
      .sort({ scheduledAt: 1 });
    res.json({ count: bookings.length, bookings });
  } catch (err) {
    next(err);
  }
}

async function updateBookingStatus(req, res, next) {
  try {
    const { status } = req.body;
    const booking = await Booking.findById(req.params.id).populate('request');
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });

    const isDonor = String(booking.donor) === String(req.user._id);
    const isRequester = String(booking.request.requester) === String(req.user._id);
    if (!isDonor && !isRequester && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to modify this booking.' });
    }

    booking.status = status;
    await booking.save();

    if (status === 'completed') {
      const request = await BloodRequest.findById(booking.request._id);
      request.unitsFulfilled += booking.unitsCommitted;
      if (request.unitsFulfilled >= request.unitsNeeded) request.status = 'fulfilled';
      else request.status = 'partially_fulfilled';
      await request.save();
    }

    res.json({ booking });
  } catch (err) {
    next(err);
  }
}

module.exports = { createBooking, myBookings, updateBookingStatus };
