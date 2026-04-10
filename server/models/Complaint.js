const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
  citizenId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Citizen', required: true },
  citizenName: { type: String, required: true },
  citizenPhone:{ type: String, required: true },
  type:        { type: String, required: true },
  description: { type: String, required: true },
  location:    { type: String, required: true },
  urgency:     { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
  priority:    { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
  status:      { type: String, enum: ['Pending', 'In Progress', 'Resolved', 'Rejected'], default: 'Pending' },
  department:  { type: String },
  assignedTo:  { type: String },
  ward:        { type: Number },
  zone:        { type: String },
  pincode:     { type: String },
  landmarks:   [String],
  tags:        [String],
  attachments: { type: Number, default: 0 },
  userLocation:{ lat: Number, lng: Number },
  estimatedResolution: { type: Date },
  actualResolution:    { type: Date },
  satisfactionRating:  { type: Number, min: 1, max: 5 },
  isPublic:    { type: Boolean, default: true },
  relatedComplaints: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Complaint' }],
}, { timestamps: true });

module.exports = mongoose.model('Complaint', complaintSchema);
