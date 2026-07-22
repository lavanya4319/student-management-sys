const express = require('express');
const router = express.Router();
const { getParents, createParent } = require('../controllers/parentsController');
const { authenticate, authorize } = require('../middleware/authMiddleware');

router.get('/', authenticate, authorize(['admin']), getParents);
router.post('/', authenticate, authorize(['admin']), createParent);

module.exports = router;
