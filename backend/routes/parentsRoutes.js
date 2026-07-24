const express = require('express');
const router = express.Router();
const { getParents, createParent, getParentDashboard, createMeetingRequest, getMeetingRequests, getTeacherMeetingRequests, updateMeetingRequestStatus } = require('../controllers/parentsController');
const { authenticate, authorize } = require('../middleware/authMiddleware');

router.get('/', authenticate, authorize(['admin', 'teacher']), getParents);
router.get('/dashboard', authenticate, authorize(['parent']), getParentDashboard);
router.post('/', authenticate, authorize(['admin']), createParent);

// Meeting request endpoints
router.post('/meeting-request', authenticate, authorize(['admin', 'teacher', 'parent']), createMeetingRequest);
router.get('/meeting-requests', authenticate, authorize(['parent']), getMeetingRequests);
router.get('/teacher/meeting-requests', authenticate, authorize(['teacher']), getTeacherMeetingRequests);
router.put('/meeting-request/status', authenticate, authorize(['parent']), updateMeetingRequestStatus);

module.exports = router;
