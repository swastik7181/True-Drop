const express = require('express');
const {
  createRequest,
  listRequests,
  getRequest,
  myMatches,
  updateRequestStatus
} = require('../controllers/requestController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, createRequest);
router.get('/', protect, listRequests);
router.get('/matches/mine', protect, myMatches);
router.get('/:id', protect, getRequest);
router.patch('/:id/status', protect, updateRequestStatus);

module.exports = router;
