const express = require('express');
const router = express.Router();
const { getAssignmentsSummary } = require('../controllers/assignmentsController');
const { authenticate, authorize } = require('../middleware/authMiddleware');

router.get('/summary', authenticate, authorize(['admin','teacher']), getAssignmentsSummary);

module.exports = router;
