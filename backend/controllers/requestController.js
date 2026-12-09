const mongoose = require('mongoose');
const AdoptionRequest = require('../models/AdoptionRequest');
const Pet = require('../models/Pet');


exports.createRequest = async (req, res) => {
  const { petId, message } = req.body;
  
  if (!mongoose.Types.ObjectId.isValid(petId)) {
    return res.status(404).json({ message: 'We could not find that pet.' });
  }
  try {
    const pet = await Pet.findById(petId);
    if (!pet) {
      return res.status(404).json({ message: 'We could not find that pet.' });
    }
    if (pet.status === 'adopted') {
      return res.status(400).json({ message: 'This pet has already been adopted.' });
    }
    
    if (pet.owner.toString() === req.userId) {
      return res.status(400).json({ message: 'You cannot request to adopt your own pet.' });
    }
    
    const existing = await AdoptionRequest.findOne({ pet: petId, applicant: req.userId, status: 'pending' });
    if (existing) {
      return res.status(409).json({ message: 'You already sent a request for this pet.' });
    }
    
    const request = await AdoptionRequest.create({ pet: petId, applicant: req.userId, message });
    res.status(201).json({ request });
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong. Please try again.' });
  }
};


exports.listMyRequests = async (req, res) => {
  try {
    const requests = await AdoptionRequest.find({ applicant: req.userId })
      .populate('pet', 'name species status imageUrl') 
      .sort({ createdAt: -1 });                         
    res.json({ requests });
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong. Please try again.' });
  }
};


exports.withdrawRequest = async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(404).json({ message: 'We could not find that request.' });
  }
  try {
    const request = await AdoptionRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'We could not find that request.' });
    }
    
    if (request.applicant.toString() !== req.userId) {
      return res.status(403).json({ message: 'This is not your request.' });
    }
    if (request.status !== 'pending') {
      return res.status(400).json({ message: 'You can only withdraw a request that is still pending.' });
    }
    await request.deleteOne();
    res.json({ message: 'Request withdrawn.' });
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong. Please try again.' });
  }
};