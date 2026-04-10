const router = require('express').Router();
const { protect, adminOnly } = require('../middleware/auth');
const { getSession, sendMessage, getAllSessions } = require('../controllers/chatController');

router.get('/admin/all',          protect, adminOnly, getAllSessions);
router.get('/:complaintId',       protect,            getSession);
router.post('/:complaintId/message', protect,         sendMessage);

module.exports = router;
