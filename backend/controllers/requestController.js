const BloodRequest = require('../models/BloodRequest');
const Notification = require('../models/Notification');
const User = require('../models/User');
const { matchDonorsToRequest } = require('../utils/matching');

async function createRequest(req, res, next) {
  try {
    const { patientName, bloodGroup, unitsNeeded, urgency, hospital, contactPhone, notes, neededBy } = req.body;

    if (!patientName || !bloodGroup || !hospital?.name || !contactPhone) {
      return res.status(400).json({
        message: 'patientName, bloodGroup, hospital.name and contactPhone are required.'
      });
    }

    const request = await BloodRequest.create({
      requester: req.user._id,
      patientName,
      bloodGroup,
      unitsNeeded: unitsNeeded || 1,
      urgency: urgency || 'medium',
      hospital,
      contactPhone,
      notes,
      neededBy
    });

    // --- AI-powered donor matching ---
    const candidateDonors = await User.find({ isDonor: true, isAvailable: true });
    const matches = matchDonorsToRequest(candidateDonors, request, 15);

    request.matchedDonors = matches.map((m) => ({
      donor: m.donor._id,
      score: m.score,
      distanceKm: m.distanceKm,
      notifiedAt: new Date()
    }));
    await request.save();

    // --- Real-time notifications ---
    const io = req.app.get('io');
    const notifications = await Notification.insertMany(
      matches.map((m) => ({
        user: m.donor._id,
        type: 'match_found',
        title: `Blood needed: ${request.bloodGroup} at ${hospital.name}`,
        message: `You are a ${m.score >= 70 ? 'strong' : 'possible'} match (score ${m.score}) for a ${request.urgency} request needing ${request.unitsNeeded} unit(s) of ${request.bloodGroup}.`,
        relatedRequest: request._id
      }))
    );

    if (io) {
      notifications.forEach((n) => {
        io.to(`user:${n.user}`).emit('notification', n);
      });
      io.emit('request:new', { requestId: request._id, bloodGroup: request.bloodGroup, urgency: request.urgency });
    }

    res.status(201).json({ request, matchedDonorCount: matches.length });
  } catch (err) {
    next(err);
  }
}

async function listRequests(req, res, next) {
  try {
    const { status, bloodGroup, mine } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (bloodGroup) filter.bloodGroup = bloodGroup;
    if (mine === 'true') filter.requester = req.user._id;

    const requests = await BloodRequest.find(filter)
      .populate('requester', 'name email phone')
      .sort({ urgency: -1, createdAt: -1 })
      .limit(200);
    res.json({ count: requests.length, requests });
  } catch (err) {
    next(err);
  }
}

async function getRequest(req, res, next) {
  try {
    const request = await BloodRequest.findById(req.params.id)
      .populate('requester', 'name email phone')
      .populate('matchedDonors.donor', 'name bloodGroup phone rating');
    if (!request) return res.status(404).json({ message: 'Request not found.' });
    res.json({ request });
  } catch (err) {
    next(err);
  }
}

async function myMatches(req, res, next) {
  try {
    const requests = await BloodRequest.find({
      'matchedDonors.donor': req.user._id,
      status: { $in: ['open', 'partially_fulfilled'] }
    }).sort({ createdAt: -1 });
    res.json({ count: requests.length, requests });
  } catch (err) {
    next(err);
  }
}

async function updateRequestStatus(req, res, next) {
  try {
    const { status, unitsFulfilled } = req.body;
    const request = await BloodRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found.' });

    const isOwner = String(request.requester) === String(req.user._id);
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only the requester or an admin can update this request.' });
    }

    if (status) request.status = status;
    if (unitsFulfilled !== undefined) request.unitsFulfilled = unitsFulfilled;
    await request.save();

    const io = req.app.get('io');
    if (io) io.emit('request:updated', { requestId: request._id, status: request.status });

    res.json({ request });
  } catch (err) {
    next(err);
  }
}

module.exports = { createRequest, listRequests, getRequest, myMatches, updateRequestStatus };
