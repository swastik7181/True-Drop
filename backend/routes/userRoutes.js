const express = require('express');
const { getProfile, updateProfile, eligibilityCheck, listDonors } = require('../controllers/userController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/me', protect, getProfile);
router.put('/me', protect, updateProfile);
router.post('/eligibility-check', protect, eligibilityCheck);
router.get('/donors', protect, listDonors);

module.exports = router;
