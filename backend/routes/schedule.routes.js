const router = require('express').Router();
const scheduleController = require('../controllers/schedule.controller');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// User
router.post('/', auth, scheduleController.bookAppointment);
router.get('/my', auth, scheduleController.getMySchedules);
router.put('/:id/cancel', auth, scheduleController.cancelSchedule);

// Staff/Admin
router.get('/all', auth, roleCheck('STAFF', 'ADMIN'), scheduleController.getAllSchedules);

module.exports = router;
