const express = require('express');
const auth = require('../middleware/auth');
const { createRequest, listMyRequests, withdrawRequest } = require('../controllers/requestController');

const router = express.Router();


router.post('/', auth, createRequest);
router.get('/mine', auth, listMyRequests);   // must come BEFORE /:id
router.delete('/:id', auth, withdrawRequest);

module.exports = router;
