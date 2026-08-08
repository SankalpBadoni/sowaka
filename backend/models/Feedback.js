const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  reviewCycleId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ReviewCycle',
    required: true
  },
  reviewerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  revieweeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['Pending', 'Submitted'],
    default: 'Pending'
  },
  metrics: {
    ownership: {
      score: { type: Number, min: 1, max: 5 },
      comment: { type: String }
    },
    communication: {
      score: { type: Number, min: 1, max: 5 },
      comment: { type: String }
    },
    qualityOfWork: {
      score: { type: Number, min: 1, max: 5 },
      comment: { type: String }
    },
    teamwork: {
      score: { type: Number, min: 1, max: 5 },
      comment: { type: String }
    },
    reliability: {
      score: { type: Number, min: 1, max: 5 },
      comment: { type: String }
    }
  }
}, { timestamps: true });

// Compound index for highly performant HR dashboard queries tracking completion
feedbackSchema.index({ companyId: 1, reviewCycleId: 1, status: 1 });

module.exports = mongoose.model('Feedback', feedbackSchema);
