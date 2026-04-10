const router = require('express').Router();
const { registerCitizen, loginCitizen, loginAdmin } = require('../controllers/authController');

router.post('/citizen/register', registerCitizen);
router.post('/citizen/login',    loginCitizen);
router.post('/admin/login',      loginAdmin);

module.exports = router;
