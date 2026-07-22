const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const { getNotifications, createNotification } = require('../controllers/notificationsController');

router.get('/', authenticate, getNotifications);
router.post('/', authenticate, createNotification);

module.exports = router;
