const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  roles: [{
    type: String,
    enum: ['Employee', 'Manager', 'HR', 'Admin'],
    required: true
  }],
  managerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  }
}, { timestamps: true });

// Compound index to quickly fetch direct reports for a manager within a company
userSchema.index({ companyId: 1, managerId: 1 });

module.exports = mongoose.model('User', userSchema);
