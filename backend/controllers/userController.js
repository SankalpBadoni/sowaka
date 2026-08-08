const User = require('../models/User');

const getDirectReports = async (req, res) => {
  try {
    const directReports = await User.find({
      companyId: req.user.companyId,
      managerId: req.user._id
    }).select('-password');
    
    res.json(directReports);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

module.exports = { getDirectReports, getMyProfile };
