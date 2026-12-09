const express = require('express');
const auth = require('../middleware/auth');
const {
  createPet,
  listAvailablePets,
  getPet,
  listMyPets,
  updatePet,
  deletePet,
} = require('../controllers/petController');

const router = express.Router();

// Use case 2 — post a pet for adoption.
router.post('/', auth, createPet);

// Use case 3 — manage my pets: see, edit and delete your own pets.
router.get('/mine', auth, listMyPets);
router.put('/:id', auth, updatePet);
router.delete('/:id', auth, deletePet);

// Browsing pets: the list of available pets and one pet's own page.
router.get('/', listAvailablePets);
router.get('/:id', getPet);

module.exports = router;
