const User = require('../models/User');
const { checkEligibility } = require('../utils/eligibility');

async function getProfile(req, res) {
  res.json({ user: req.user.toSafeObject() });
}

async function updateProfile(req, res, next) {
  try {
    const allowed = [
      'name', 'phone', 'bloodGroup', 'age', 'weightKg', 'gender',
      'location', 'isDonor', 'isAvailable', 'lastDonationDate', 'medicalFlags'
    ];
    const updates = {};
    allowed.forEach((key) => {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    });

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true
    });
    res.json({ user: user.toSafeObject() });
  } catch (err) {
    next(err);
  }
}

async function eligibilityCheck(req, res) {
  const profile = { ...req.user.toSafeObject(), ...req.body };
  const result = checkEligibility(profile);
  res.json(result);
}

async function listDonors(req, res, next) {
  try {
    const { bloodGroup, city, available } = req.query;
    const filter = { isDonor: true };
    if (bloodGroup) filter.bloodGroup = bloodGroup;
    if (city) filter['location.city'] = new RegExp(city, 'i');
    if (available !== undefined) filter.isAvailable = available === 'true';

    const donors = await User.find(filter).select('-password').limit(200);
    res.json({ count: donors.length, donors });
  } catch (err) {
    next(err);
  }
}

module.exports = { getProfile, updateProfile, eligibilityCheck, listDonors };
