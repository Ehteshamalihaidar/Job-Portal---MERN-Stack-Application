const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    
    // Resume submitted
    resume: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resume',
      required: true,
    },
    
    // Answers to company questions
    answers: [
      {
        question: String,
        answer: String,
      },
    ],
    
    // Application Status
    status: {
      type: String,
      enum: [
        'Applied',
        'Under Review',
        'Shortlisted',
        'Rejected',
        'Selected',
        'Offer Extended',
        'Offer Accepted',
        'Offer Rejected',
      ],
      default: 'Applied',
    },
    
    // Round-wise status
    roundStatus: [
      {
        roundName: String,
        status: {
          type: String,
          enum: ['PENDING', 'IN_PROCESS', 'CLEARED', 'REJECTED'],
        },
        updatedAt: {
          type: Date,
          default: Date.now,
        },
        feedback: String,
      },
    ],
    
    // Latest round
    currentRound: String,
    
    // Rejection reason
    rejectionReason: String,
  },
  {
    timestamps: true,
  }
);

// Compound index to prevent duplicate applications
applicationSchema.index({ job: 1, student: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);