const express = require('express');
const auth = require('../middleware/auth');
const { createPet, listAvailablePets, getPet } = require('../controllers/petController');

const router = express.Router();

// Use case 2 — post a pet for adoption.
router.post('/', auth, createPet);

// Browsing pets: the list of available pets and one pet's own page.
router.get('/', listAvailablePets);
router.get('/:id', getPet);

module.exports = router;
