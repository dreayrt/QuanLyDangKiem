const router = require('express').Router();
const statsController = require('../controllers/stats.controller');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

router.get('/dashboard', auth, roleCheck('ADMIN'), statsController.getDashboardStats);
router.get('/centers', auth, roleCheck('ADMIN'), statsController.getCenterStats);
router.get('/monthly', auth, roleCheck('ADMIN'), statsController.getMonthlyStats);

module.exports = router;
