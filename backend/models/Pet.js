const mongoose = require('mongoose');

const petSchema = new mongoose.Schema({
  name: { type: String, required: true },
  species: {
    type: String,
    enum: ['Cat', 'Dog', 'Bird', 'Rabbit', 'Other'],
    required: true,
  },
  ageYears: { type: Number, min: 0 },
  description: { type: String },
  imageUrl: { type: String },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['available', 'adopted'], default: 'available' },
}, { timestamps: true });

module.exports = mongoose.model('Pet', petSchema);