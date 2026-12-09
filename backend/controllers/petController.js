const mongoose = require('mongoose');
const Pet = require('../models/Pet');
const AdoptionRequest = require('../models/AdoptionRequest');

// The allowed values come from the schema, so this file never drifts from the model.
const SPECIES = Pet.schema.path('species').enumValues;

// Owner name only — never the email or the hashed password — on anything we return.
const OWNER_FIELDS = 'name';

/**
 * Check the form fields before Mongoose does, so the user gets a sentence that
 * tells them what to fix instead of a stack trace or "Validation failed".
 * Returns an array of readable problems; empty means the input is fine.
 */
function validatePetInput(body) {
  const errors = [];

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (!name) errors.push("Please enter the pet's name.");

  const rawSpecies = typeof body.species === 'string' ? body.species.trim() : '';
  if (!rawSpecies) {
    errors.push(`Please choose a species: ${SPECIES.join(', ')}.`);
  } else if (!SPECIES.some((s) => s.toLowerCase() === rawSpecies.toLowerCase())) {
    errors.push(`"${rawSpecies}" is not a species we accept. Choose one of: ${SPECIES.join(', ')}.`);
  }

  const age = body.ageYears;
  if (age !== undefined && age !== null && String(age).trim() !== '') {
    const num = Number(age);
    if (Number.isNaN(num)) errors.push('Age must be a number of years, for example 2 or 1.5.');
    else if (num < 0) errors.push('Age cannot be negative.');
  }

  const imageUrl = typeof body.imageUrl === 'string' ? body.imageUrl.trim() : '';
  if (imageUrl) {
    // A full web address, or a path inside the app itself (e.g. /pets/simba.jpg).
    const inAppPath = imageUrl.startsWith('/') && !imageUrl.startsWith('//') && imageUrl.length > 1;
    // A photo the user chose from their computer.
    const fromComputer = /^data:image\/(jpeg|png|gif|webp);base64,[A-Za-z0-9+/=]+$/.test(imageUrl);
    let ok = inAppPath || fromComputer;
    if (!ok) {
      try {
        const parsed = new URL(imageUrl);
        ok = parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch (err) {
        ok = false;
      }
    }
    if (!ok) errors.push('Please choose a photo from your computer, or use a link starting with http:// or https://.');
  }

  return errors;
}

/** Turn anything Mongoose throws into one sentence a person can read. */
function readableDbError(err) {
  if (err.name === 'ValidationError') {
    return Object.values(err.errors)
      .map((e) => {
        if (e.path === 'species') return `Species must be one of: ${SPECIES.join(', ')}.`;
        if (e.path === 'name') return "Please enter the pet's name.";
        if (e.path === 'ageYears') return 'Age must be a number of years, 0 or more.';
        return e.message;
      })
      .join(' ');
  }
  return 'Something went wrong on our side. Please try again.';
}

/** Readable age for the cards, e.g. "2 years old" or "Under a year". */
function ageLabel(ageYears) {
  if (ageYears === undefined || ageYears === null) return null;
  if (ageYears === 0) return 'Under a year';
  return ageYears === 1 ? '1 year old' : `${ageYears} years old`;
}

// POST /api/pets — post a pet for adoption (logged in only).
exports.createPet = async (req, res) => {
  const problems = validatePetInput(req.body);
  if (problems.length > 0) {
    return res.status(400).json({ message: problems.join(' ') });
  }

  if (!mongoose.Types.ObjectId.isValid(req.userId)) {
    return res.status(401).json({ message: 'Your session is not valid. Please log in again.' });
  }

  try {
    const rawSpecies = req.body.species.trim();

    const pet = await Pet.create({
      name: req.body.name.trim(),
      // Store the schema's own spelling even if the form sent "cat".
      species: SPECIES.find((s) => s.toLowerCase() === rawSpecies.toLowerCase()),
      ageYears:
        req.body.ageYears === undefined ||
        req.body.ageYears === null ||
        String(req.body.ageYears).trim() === ''
          ? undefined
          : Number(req.body.ageYears),
      description: typeof req.body.description === 'string' ? req.body.description.trim() : undefined,
      imageUrl: typeof req.body.imageUrl === 'string' ? req.body.imageUrl.trim() || undefined : undefined,
      // The owner always comes from the logged-in user's token, never from the form.
      owner: req.userId,
      status: 'available',
    });

    const populated = await pet.populate('owner', OWNER_FIELDS);
    res.status(201).json({ pet: withAgeLabel(populated) });
  } catch (err) {
    res.status(400).json({ message: readableDbError(err) });
  }
};

// GET /api/pets — every pet still looking for a home, newest first.
exports.listAvailablePets = async (req, res) => {
  try {
    const pets = await Pet.find({ status: 'available' })
      .sort({ createdAt: -1 })
      .populate('owner', OWNER_FIELDS);
    res.json({ pets: pets.map(withAgeLabel), count: pets.length });
  } catch (err) {
    res.status(500).json({ message: readableDbError(err) });
  }
};

// GET /api/pets/:id — one pet on its own page.
exports.getPet = async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(404).json({ message: 'We could not find that pet.' });
  }
  try {
    const pet = await Pet.findById(req.params.id).populate('owner', OWNER_FIELDS);
    if (!pet) {
      return res.status(404).json({ message: 'We could not find that pet.' });
    }
    res.json({ pet: withAgeLabel(pet) });
  } catch (err) {
    res.status(500).json({ message: readableDbError(err) });
  }
};

// --- Use case 3: Manage my pets (Marwan Shalaby) ---

// Finds the pet and makes sure it belongs to the logged-in user.
async function findOwnPet(req, res) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    res.status(404).json({ message: 'We could not find that pet.' });
    return null;
  }
  const pet = await Pet.findById(req.params.id);
  if (!pet) {
    res.status(404).json({ message: 'We could not find that pet.' });
    return null;
  }
  if (pet.owner.toString() !== String(req.userId)) {
    res.status(403).json({ message: 'You can only edit or delete pets you posted.' });
    return null;
  }
  return pet;
}

// Shows all the pets the user has posted, newest first.
exports.listMyPets = async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.userId)) {
    return res.status(401).json({ message: 'Your session is not valid. Please log in again.' });
  }
  try {
    const pets = await Pet.find({ owner: req.userId })
      .sort({ createdAt: -1 })
      .populate('owner', OWNER_FIELDS);
    res.json({ pets: pets.map(withAgeLabel), count: pets.length });
  } catch (err) {
    res.status(500).json({ message: readableDbError(err) });
  }
};

// Saves the owner's changes to a pet's details.
exports.updatePet = async (req, res) => {
  const problems = validatePetInput(req.body);
  if (problems.length > 0) {
    return res.status(400).json({ message: problems.join(' ') });
  }

  try {
    const pet = await findOwnPet(req, res);
    if (!pet) return;

    const rawSpecies = req.body.species.trim();
    pet.name = req.body.name.trim();
    pet.species = SPECIES.find((s) => s.toLowerCase() === rawSpecies.toLowerCase());
    // Leaving a field empty removes it.
    pet.ageYears =
      req.body.ageYears === undefined ||
      req.body.ageYears === null ||
      String(req.body.ageYears).trim() === ''
        ? undefined
        : Number(req.body.ageYears);
    pet.description =
      typeof req.body.description === 'string' ? req.body.description.trim() || undefined : undefined;
    pet.imageUrl =
      typeof req.body.imageUrl === 'string' ? req.body.imageUrl.trim() || undefined : undefined;

    await pet.save();
    const populated = await pet.populate('owner', OWNER_FIELDS);
    res.json({ pet: withAgeLabel(populated) });
  } catch (err) {
    res.status(400).json({ message: readableDbError(err) });
  }
};

// Deletes the owner's pet and any adoption requests for it.
exports.deletePet = async (req, res) => {
  try {
    const pet = await findOwnPet(req, res);
    if (!pet) return;

    await AdoptionRequest.deleteMany({ pet: pet._id });
    await pet.deleteOne();
    res.json({ message: `${pet.name} was deleted.`, id: pet._id });
  } catch (err) {
    res.status(500).json({ message: readableDbError(err) });
  }
};

/** Attach the friendly age text to the JSON we send, never to what is stored. */
function withAgeLabel(pet) {
  const plain = pet.toObject ? pet.toObject() : pet;
  return { ...plain, ageLabel: ageLabel(plain.ageYears) };
}
