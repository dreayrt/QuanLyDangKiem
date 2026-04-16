const router = require('express').Router();
const vehicleController = require('../controllers/vehicle.controller');
const auth = require('../middleware/auth');

router.get('/types', vehicleController.getVehicleTypes);
router.get('/', auth, vehicleController.getMyVehicles);
router.get('/:id', auth, vehicleController.getVehicle);
router.post('/', auth, vehicleController.createVehicle);
router.put('/:id', auth, vehicleController.updateVehicle);
router.delete('/:id', auth, vehicleController.deleteVehicle);

module.exports = router;
