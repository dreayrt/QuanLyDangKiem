const router = require('express').Router();
const notificationController = require('../controllers/notification.controller');
const auth = require('../middleware/auth');

router.get('/', auth, notificationController.getMyNotifications);
router.get('/unread-count', auth, notificationController.getUnreadCount);
router.delete('/:id', auth, notificationController.deleteNotification);

module.exports = router;
