const router = require('express').Router();
const adminController = require('../controllers/admin.controller');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// User management
router.get('/users', auth, roleCheck('ADMIN'), adminController.getUsers);
router.post('/users', auth, roleCheck('ADMIN'), adminController.createUser);
router.put('/users/:id', auth, roleCheck('ADMIN'), adminController.updateUser);
router.delete('/users/:id', auth, roleCheck('ADMIN'), adminController.deleteUser);

// Vehicle type / regulation management
router.get('/vehicle-types', auth, roleCheck('ADMIN'), adminController.getVehicleTypes);
router.post('/vehicle-types', auth, roleCheck('ADMIN'), adminController.createVehicleType);
router.put('/vehicle-types/:id', auth, roleCheck('ADMIN'), adminController.updateVehicleType);
router.delete('/vehicle-types/:id', auth, roleCheck('ADMIN'), adminController.deleteVehicleType);

module.exports = router;
