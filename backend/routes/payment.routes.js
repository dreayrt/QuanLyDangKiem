const router = require('express').Router();
const paymentController = require('../controllers/payment.controller');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// User
router.post('/', auth, paymentController.createPayment);
router.get('/my', auth, paymentController.getMyPayments);
router.get('/schedule/:scheduleId', auth, paymentController.getPaymentBySchedule);

// Staff/Admin confirm payment
router.put('/:id/confirm', auth, roleCheck('STAFF', 'ADMIN'), paymentController.confirmPayment);

// Simulate online payment callback
router.post('/callback', paymentController.onlinePaymentCallback);

module.exports = router;
