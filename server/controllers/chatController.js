const ChatSession = require('../models/ChatSession');

// GET /api/chat/:complaintId
const getSession = async (req, res) => {
  try {
    const session = await ChatSession.findOne({ complaintId: req.params.complaintId });
    if (!session) return res.status(404).json({ message: 'Chat session not found' });
    res.json(session);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/chat/:complaintId/message
const sendMessage = async (req, res) => {
  try {
    const { content, senderName } = req.body;
    const sender = req.user.role === 'citizen' ? 'citizen' : 'admin';

    const session = await ChatSession.findOneAndUpdate(
      { complaintId: req.params.complaintId },
      {
        $push: { messages: { sender, senderName, content } },
        lastActivity: new Date()
      },
      { new: true }
    );
    if (!session) return res.status(404).json({ message: 'Chat session not found' });
    res.json(session);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/chat/admin/all  (admin sees all sessions for their department)
const getAllSessions = async (req, res) => {
  try {
    const filter = req.query.department ? { department: req.query.department } : {};
    const sessions = await ChatSession.find(filter).sort({ lastActivity: -1 });
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getSession, sendMessage, getAllSessions };
