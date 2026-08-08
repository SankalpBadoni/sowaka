const Feedback = require('../models/Feedback');
const ReviewCycle = require('../models/ReviewCycle');

const getMyFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.find({
      companyId: req.user.companyId,
      revieweeId: req.user._id,
      status: 'Submitted'
    }).populate('reviewCycleId', 'name month year').sort({ createdAt: -1 });

    res.json(feedback);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getPendingTeamReviews = async (req, res) => {
  try {
    // Get active review cycle
    const activeCycle = await ReviewCycle.findOne({
      companyId: req.user.companyId,
      status: 'Active'
    });

    if (!activeCycle) {
      return res.json([]);
    }

    const pendingFeedback = await Feedback.find({
      companyId: req.user.companyId,
      reviewerId: req.user._id,
      reviewCycleId: activeCycle._id,
      status: 'Pending'
    }).populate('revieweeId', 'name email');

    res.json(pendingFeedback);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const submitFeedback = async (req, res) => {
  try {
    const { id } = req.params;
    const { metrics } = req.body;

    const feedback = await Feedback.findOne({
      _id: id,
      reviewerId: req.user._id,
      companyId: req.user.companyId,
      status: 'Pending'
    });

    if (!feedback) {
      return res.status(404).json({ message: 'Pending feedback not found or unauthorized' });
    }

    feedback.metrics = metrics;
    feedback.status = 'Submitted';
    
    const updatedFeedback = await feedback.save();
    res.json(updatedFeedback);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getHRPendingDashboard = async (req, res) => {
  try {
    // HR wants to see managers who haven't submitted feedback for the active cycle
    const activeCycle = await ReviewCycle.findOne({
      companyId: req.user.companyId,
      status: 'Active'
    });

    if (!activeCycle) {
      return res.json({ message: 'No active review cycle', data: [] });
    }

    const pendingFeedbacks = await Feedback.find({
      companyId: req.user.companyId,
      reviewCycleId: activeCycle._id,
      status: 'Pending'
    }).populate('reviewerId', 'name email')
      .populate('revieweeId', 'name email');

    // Group by manager
    const managersMap = new Map();
    pendingFeedbacks.forEach(fb => {
      if (fb.reviewerId) {
        if (!managersMap.has(fb.reviewerId._id.toString())) {
          managersMap.set(fb.reviewerId._id.toString(), {
            manager: fb.reviewerId,
            pendingCount: 0,
            pendingReports: []
          });
        }
        const data = managersMap.get(fb.reviewerId._id.toString());
        data.pendingCount++;
        data.pendingReports.push(fb.revieweeId);
      }
    });

    const result = Array.from(managersMap.values());
    res.json(result);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getMyFeedback,
  getPendingTeamReviews,
  submitFeedback,
  getHRPendingDashboard
};
