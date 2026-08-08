const mongoose = require('mongoose');

const reviewCycleSchema = new mongoose.Schema({
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  month: {
    type: String,
    required: true
  },
  year: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['Active', 'Closed'],
    default: 'Active'
  }
}, { timestamps: true });

// Compound index to quickly find review cycles for a company
reviewCycleSchema.index({ companyId: 1, status: 1 });

module.exports = mongoose.model('ReviewCycle', reviewCycleSchema);
