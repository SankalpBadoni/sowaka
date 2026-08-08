const express = require('express');
const router = express.Router();
const { getDirectReports, getMyProfile } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.get('/direct-reports', protect, getDirectReports);
router.get('/me', protect, getMyProfile);

module.exports = router;
