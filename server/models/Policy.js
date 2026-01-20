const mongoose = require('mongoose');

const policySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    
    // Global Policy
    globalPolicy: {
      maxActiveOffers: {
        type: Number,
        default: -1, // -1 means unlimited
      },
      attemptsForFirstOffer: {
        type: Number,
        default: -1, 
      },
      attemptsForAdditionalOffers: {
        type: Number,
        default: -1,
      },
    },
    
    // Category-wise policies
    categories: [
      {
        name: {
          type: String,
          enum: [
            'IT Services',
            'Core',
            'Dream',
            'Marquee',
            'Regular Intern',
            'UnClassified',
          ],
        },
        maxOffers: Number,
        attemptsForFirstOffer: Number,
        attemptsForAdditionalOffers: Number,
        ignoreOtherCategories: {
          type: Boolean,
          default: false,
        },
        
        // Percentage bands
        percentageBands: [
          {
            start: Number,
            end: Number,
            percentage: Number,
            description: String,
          },
        ],
        
        // Eligibility mapping
        eligibilityMapping: {
          allowedCategories: [String],
        },
        
        // Priority
        priority: Number,
      },
    ],
    
    // Hiring Hierarchy
    hiringHierarchy: [String],
    
    // Is Active
    isActive: {
      type: Boolean,
      default: true,
    },
    
    // Academic Year
    academicYear: String,
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Policy', policySchema);