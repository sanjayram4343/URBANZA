const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  sender:     { type: String, enum: ['citizen', 'admin'], required: true },
  senderName: { type: String, required: true },
  content:    { type: String, required: true },
}, { timestamps: true });

const chatSessionSchema = new mongoose.Schema({
  complaintId:         { type: mongoose.Schema.Types.ObjectId, ref: 'Complaint', required: true },
  citizenId:           { type: mongoose.Schema.Types.ObjectId, ref: 'Citizen', required: true },
  citizenName:         { type: String, required: true },
  citizenPhone:        { type: String, required: true },
  department:          { type: String, required: true },
  complaintType:       { type: String },
  complaintDescription:{ type: String },
  location:            { type: String },
  status:              { type: String, enum: ['open', 'closed'], default: 'open' },
  messages:            [messageSchema],
  lastActivity:        { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('ChatSession', chatSessionSchema);
