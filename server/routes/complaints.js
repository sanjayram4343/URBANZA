const router = require('express').Router();
const { protect, adminOnly } = require('../middleware/auth');
const { createComplaint, getComplaints, getComplaintById, updateStatus, getStats } = require('../controllers/complaintController');

router.post('/',           protect,              createComplaint);
router.get('/',            protect,              getComplaints);
router.get('/stats',       protect, adminOnly,   getStats);
router.get('/:id',         protect,              getComplaintById);
router.patch('/:id/status',protect, adminOnly,   updateStatus);

module.exports = router;
