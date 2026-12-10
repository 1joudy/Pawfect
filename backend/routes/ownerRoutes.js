
const express = require('express');
const auth = require('../middleware/auth');

const {
  listReceivedRequests,
  acceptRequest,
  rejectRequest
} = require('../controllers/requestController');

const router = express.Router();

// View received adoption requests
router.get('/requests', auth, listReceivedRequests);

// Accept an adoption request
router.patch('/requests/:id/accept', auth, acceptRequest);

// Reject an adoption request
router.patch('/requests/:id/reject', auth, rejectRequest);

module.exports = router;
