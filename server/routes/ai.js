const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { aiChat } = require('../controllers/aiController');

router.post('/chat', protect, aiChat);

module.exports = router;
