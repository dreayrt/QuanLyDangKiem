const router = require('express').Router();
const centerController = require('../controllers/center.controller');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// Public
router.get('/', centerController.getCenters);
router.get('/:id', centerController.getCenter);

// Time slots
router.get('/:centerId/slots', auth, centerController.getTimeSlots);

// Admin only
router.post('/', auth, roleCheck('ADMIN'), centerController.createCenter);
router.put('/:id', auth, roleCheck('ADMIN'), centerController.updateCenter);
router.delete('/:id', auth, roleCheck('ADMIN'), centerController.deleteCenter);

// Time slot management (Admin)
router.post('/slots', auth, roleCheck('ADMIN'), centerController.createTimeSlot);
router.post('/slots/generate', auth, roleCheck('ADMIN'), centerController.generateDaySlots);
router.put('/slots/:id', auth, roleCheck('ADMIN'), centerController.updateTimeSlot);
router.delete('/slots/:id', auth, roleCheck('ADMIN'), centerController.deleteTimeSlot);

module.exports = router;
