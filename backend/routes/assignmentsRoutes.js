const express = require('express');
const router = express.Router();
const { getAssignmentsSummary, getAssignments, createAssignment, getAssignmentReview } = require('../controllers/assignmentsController');
const { authenticate, authorize } = require('../middleware/authMiddleware');

router.get('/summary', authenticate, authorize(['admin','teacher']), getAssignmentsSummary);
router.get('/', authenticate, getAssignments);
router.post('/', authenticate, authorize(['admin','teacher']), createAssignment);
router.get('/:id/review', authenticate, authorize(['admin','teacher']), getAssignmentReview);

module.exports = router;
