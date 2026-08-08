const express = require('express');
const router = express.Router();
const { getMyFeedback, getPendingTeamReviews, submitFeedback, getHRPendingDashboard } = require('../controllers/feedbackController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/my-feedback', protect, getMyFeedback);
router.get('/team-reviews', protect, authorize('Manager', 'Admin', 'HR'), getPendingTeamReviews);
router.put('/:id/submit', protect, authorize('Manager', 'Admin', 'HR'), submitFeedback);
router.get('/hr-dashboard', protect, authorize('HR', 'Admin'), getHRPendingDashboard);

module.exports = router;
