const express = require('express');
const { createBooking, myBookings, updateBookingStatus } = require('../controllers/bookingController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, createBooking);
router.get('/mine', protect, myBookings);
router.patch('/:id/status', protect, updateBookingStatus);

module.exports = router;
