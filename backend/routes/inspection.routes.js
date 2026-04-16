const router = require('express').Router();
const inspectionController = require('../controllers/inspection.controller');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// Staff submits result
router.post('/result', auth, roleCheck('STAFF', 'ADMIN'), inspectionController.submitResult);

// Get inspection history for a vehicle
router.get('/history/:vehicleId', auth, inspectionController.getVehicleHistory);

// Admin: get all results
router.get('/all', auth, roleCheck('ADMIN'), inspectionController.getAllResults);

module.exports = router;
