const mongoose = require('mongoose');

const citizenSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  phone:    { type: String, required: true, unique: true },
  email:    { type: String, trim: true, lowercase: true },
  password: { type: String, required: true },
  address:  { type: String },
  ward:     { type: Number },
  zone:     { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Citizen', citizenSchema);
