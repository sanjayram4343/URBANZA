const Complaint = require('../models/Complaint');
const ChatSession = require('../models/ChatSession');
const { getDepartmentFromType, getEstimatedResolution, generateTags } = require('../utils/complaintHelpers');

// POST /api/complaints
const createComplaint = async (req, res) => {
  try {
    const { type, description, location, urgency, attachments, userLocation, ward, zone, pincode, landmarks } = req.body;
    const complaint = await Complaint.create({
      citizenId:   req.user.id,
      citizenName: req.body.citizenName,
      citizenPhone:req.body.citizenPhone,
      type, description, location, urgency, attachments, userLocation, ward, zone, pincode, landmarks,
      department:          getDepartmentFromType(type),
      priority:            urgency,
      tags:                generateTags(type, description),
      estimatedResolution: getEstimatedResolution(urgency),
    });

    // Auto-create chat session
    await ChatSession.create({
      complaintId:          complaint._id,
      citizenId:            req.user.id,
      citizenName:          req.body.citizenName,
      citizenPhone:         req.body.citizenPhone,
      department:           complaint.department,
      complaintType:        type,
      complaintDescription: description,
      location,
      messages: [{
        sender: 'admin', senderName: `${complaint.department} Admin`,
        content: `Hello ${req.body.citizenName}! Your complaint about "${type}" has been received. We'll resolve it soon.`
      }]
    });

    res.status(201).json(complaint);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/complaints  (admin: all | citizen: own)
const getComplaints = async (req, res) => {
  try {
    const filter = req.user.role === 'citizen' ? { citizenId: req.user.id } : {};
    if (req.query.status)     filter.status     = req.query.status;
    if (req.query.department) filter.department = req.query.department;
    if (req.query.type)       filter.type       = req.query.type;

    const complaints = await Complaint.find(filter).sort({ createdAt: -1 });
    res.json(complaints);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/complaints/:id
const getComplaintById = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
    res.json(complaint);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PATCH /api/complaints/:id/status
const updateStatus = async (req, res) => {
  try {
    const { status, assignedTo } = req.body;
    const update = { status, lastUpdated: new Date() };
    if (assignedTo) update.assignedTo = assignedTo;
    if (status === 'Resolved') update.actualResolution = new Date();

    const complaint = await Complaint.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
    res.json(complaint);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/complaints/stats
const getStats = async (req, res) => {
  try {
    const filter = req.query.department ? { department: req.query.department } : {};
    const [byStatus, byType, byUrgency, total] = await Promise.all([
      Complaint.aggregate([{ $match: filter }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
      Complaint.aggregate([{ $match: filter }, { $group: { _id: '$type',   count: { $sum: 1 } } }]),
      Complaint.aggregate([{ $match: filter }, { $group: { _id: '$urgency',count: { $sum: 1 } } }]),
      Complaint.countDocuments(filter),
    ]);
    res.json({ total, byStatus, byType, byUrgency });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createComplaint, getComplaints, getComplaintById, updateStatus, getStats };
